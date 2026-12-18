import { PDFDocument, PDFName, PDFNumber, StandardFonts, degrees, rgb, type PDFFont, type PDFImage, type PDFPage } from 'pdf-lib'
import type { Local, Output } from './catalog'
import { stem } from './catalog'
import { box, encode, fail, openImage, pen } from './engine'
import { ranges } from './pdf'

export type StampConfig = {
  mode: 'watermark' | 'numbers'
  text: string
  pages: string
  start: number
  format: 'number' | 'page' | 'total'
  opacity: number // 1–100 percent
  position: 'top-left' | 'top-center' | 'top-right' | 'center' | 'bottom-left' | 'bottom-center' | 'bottom-right'
  angle: number // degrees counterclockwise as viewed
  size: number // font size or logo width in points
  color: string // #RRGGBB
  logo?: File | null
}

type Anchor = { x: number; y: number; scale: number; angle: number }
type Mark = {
  width: number
  height: number
  draw: (page: PDFPage, anchor: Anchor) => void
}

// Work in the visible, rotated crop box first. Convert its coordinates back
// into the PDF's unrotated user space only after fitting and aligning the mark.
function place(page: PDFPage, mark: Mark, config: StampConfig, t: Local) {
  const media = page.getMediaBox(), crop = page.getCropBox()
  const x0 = Math.max(media.x, crop.x), y0 = Math.max(media.y, crop.y)
  const x1 = Math.min(media.x + media.width, crop.x + crop.width)
  const y1 = Math.min(media.y + media.height, crop.y + crop.height)
  const turn = ((page.getRotation().angle % 360) + 360) % 360
  const unit = page.node.lookupMaybe(PDFName.of('UserUnit'), PDFNumber)?.asNumber() ?? 1
  if (!(x1 > x0 && y1 > y0 && unit > 0) || turn % 90 !== 0) {
    fail(t('This PDF has an invalid page box or rotation.', 'इस PDF में पन्ने का आकार या घुमाव सही नहीं है।'))
  }
  const width = turn % 180 ? y1 - y0 : x1 - x0
  const height = turn % 180 ? x1 - x0 : y1 - y0
  const margin = Math.min(18 / unit, Math.min(width, height) * 0.04)
  const a = config.angle * Math.PI / 180, c = Math.cos(a), s = Math.sin(a)
  const spanX = Math.abs(c) * mark.width + Math.abs(s) * mark.height
  const spanY = Math.abs(s) * mark.width + Math.abs(c) * mark.height
  const scale = Math.min(1 / unit, (width - 2 * margin) / spanX, (height - 2 * margin) / spanY)
  const insetX = margin + scale * spanX / 2, insetY = margin + scale * spanY / 2
  const pos = config.position
  const cx = pos.endsWith('left') ? insetX : pos.endsWith('right') ? width - insetX : width / 2
  const cy = pos.startsWith('top') ? height - insetY : pos.startsWith('bottom') ? insetY : height / 2
  const u = cx - scale * (mark.width * c - mark.height * s) / 2
  const v = cy - scale * (mark.width * s + mark.height * c) / 2
  const [x, y] = turn === 90 ? [x1 - v, y0 + u] : turn === 180 ? [x1 - u, y1 - v]
    : turn === 270 ? [x0 + v, y1 - u] : [x0 + u, y0 + v]
  mark.draw(page, { x, y, scale, angle: turn + config.angle })
}

function picture(image: PDFImage, width: number, height: number, opacity: number): Mark {
  return {
    width, height,
    draw: (page, { x, y, scale, angle }) => page.drawImage(image, {
      x, y, width: width * scale, height: height * scale, opacity, rotate: degrees(angle)
    })
  }
}

async function logoMark(doc: PDFDocument, logo: File, o: StampConfig, t: Local) {
  const image = await openImage(logo, t)
  try {
    const ratio = Math.min(1, 2400 / Math.max(image.width, image.height))
    const canvas = box(Math.max(1, Math.round(image.width * ratio)), Math.max(1, Math.round(image.height * ratio)), t)
    const g = pen(canvas)
    g.imageSmoothingQuality = 'high'
    g.drawImage(image, 0, 0, canvas.width, canvas.height)
    const jpeg = logo.type === 'image/jpeg'
    const data = await (await encode(canvas, jpeg ? 'jpeg' : 'png', .96)).arrayBuffer()
    canvas.width = 0
    const embedded = jpeg ? await doc.embedJpg(data) : await doc.embedPng(data)
    return picture(embedded, o.size, o.size * image.height / image.width, o.opacity / 100)
  } finally {
    image.close()
  }
}

// Rasterize only the new label. The browser handles shaping, ligatures and
// fallback fonts. Native text, links and vectors in the document stay intact.
async function textMark(doc: PDFDocument, label: string, o: StampConfig, t: Local) {
  const font = '700 128px "DM Sans Variable", "Noto Sans Devanagari Variable", Arial, sans-serif'
  await document.fonts?.load(font, label).catch(() => undefined)
  const canvas = box(1, 1, t), g = pen(canvas)
  g.font = font
  g.textAlign = 'left'
  const metrics = g.measureText(label)
  const left = Math.max(0, metrics.actualBoundingBoxLeft) + 5
  const top = Math.max(0, metrics.actualBoundingBoxAscent) + 5
  const w = left + Math.max(metrics.width, metrics.actualBoundingBoxRight) + 5
  const h = top + Math.max(0, metrics.actualBoundingBoxDescent) + 5
  const ratio = Math.min(4096 / w, 1536 / h, Math.max(0.5, 4 * o.size / 128))
  canvas.width = Math.ceil(w * ratio)
  canvas.height = Math.ceil(h * ratio)
  g.scale(ratio, ratio)
  g.font = font
  g.textAlign = 'left'
  g.fillStyle = o.color
  g.fillText(label, left, top)
  const bytes = await (await encode(canvas, 'png')).arrayBuffer()
  canvas.width = 0
  const embedded = await doc.embedPng(bytes)
  await embedded.embed()
  return picture(embedded, w * o.size / 128, h * o.size / 128, o.opacity / 100)
}

// Use searchable vector text for page labels supported by the standard font.
function numberMark(font: PDFFont, label: string, o: StampConfig): Mark {
  const channels = [1, 3, 5].map(i => parseInt(o.color.slice(i, i + 2), 16) / 255)
  const color = rgb(channels[0], channels[1], channels[2])
  const height = font.heightAtSize(o.size)
  const descent = height - font.heightAtSize(o.size, { descender: false })
  return {
    width: font.widthOfTextAtSize(label, o.size), height,
    draw: (page, { x, y, scale, angle }) => {
      const rad = angle * Math.PI / 180
      page.drawText(label, {
        x: x - scale * descent * Math.sin(rad), y: y + scale * descent * Math.cos(rad),
        size: o.size * scale, font, color, opacity: o.opacity / 100, rotate: degrees(angle)
      })
    }
  }
}

function pageLabel(n: number, end: number, format: StampConfig['format'], t: Local) {
  if (format === 'number') return String(n)
  if (format === 'page') return t('Page ' + n, 'पृष्ठ ' + n)
  return t('Page ' + n + ' of ' + end, 'पृष्ठ ' + n + ' / ' + end)
}

export async function stampPDF(file: File, options: StampConfig, t: Local): Promise<Output> {
  const o = options, numbered = o.mode === 'numbers'
  if (!(o.opacity >= 1 && o.opacity <= 100 && o.size > 0 && o.size <= 10000) || !Number.isFinite(o.angle)) {
    fail(t('Check the size, opacity and angle.', 'आकार, अपारदर्शिता और कोण जाँचें।'))
  }
  if (numbered && (!Number.isSafeInteger(o.start) || o.start < 0 || o.start > 999999999)) {
    fail(t('Enter a whole starting number from 0 to 999999999.', 'शुरुआती संख्या 0 से 999999999 तक का पूर्ण अंक रखें।'))
  }
  if ((numbered || !o.logo) && !/^#[a-f0-9]{6}$/i.test(o.color)) {
    fail(t('Choose a valid text color.', 'टेक्स्ट का सही रंग चुनें।'))
  }
  const label = o.text.replace(/\s+/g, ' ').trim()
  if (!numbered && !o.logo && (!label || label.length > 200)) {
    fail(t('Enter 1–200 characters or choose a logo.', '1–200 अक्षर लिखें या लोगो चुनें।'))
  }
  const doc = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false })
  const total = doc.getPageCount()
  const selection = o.pages.replace(/[०-९]/g, ch => String(ch.charCodeAt(0) - 2406)).replace(/[–—]/g, '-')
  const picked = ranges(selection, total, t).sort((a, b) => a - b)
  if (!picked.length) fail(t('Choose at least one page.', 'कम से कम एक पन्ना चुनें।'))
  const last = o.start + picked.length - 1
  let fixed: Mark | undefined, font: PDFFont | undefined
  if (!numbered) {
    fixed = o.logo ? await logoMark(doc, o.logo, o, t) : await textMark(doc, label, o, t)
  } else if (/^[\x20-\x7e]+$/.test(pageLabel(o.start, last, o.format, t))) {
    font = await doc.embedFont(StandardFonts.Helvetica)
  }
  for (const [index, pageNo] of picked.entries()) {
    let mark = fixed
    if (!mark) {
      const text = pageLabel(o.start + index, last, o.format, t)
      mark = font ? numberMark(font, text, o) : await textMark(doc, text, o, t)
    }
    place(doc.getPage(pageNo), mark, o, t)
    if (index % 40 === 39) await new Promise<void>(done => setTimeout(done, 0))
  }
  const bytes = await doc.save({ addDefaultPage: false, updateFieldAppearances: false })
  return {
    name: stem(file.name) + (numbered ? '-numbered.pdf' : '-watermarked.pdf'),
    blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
    info: picked.length + ' / ' + total + t(' pages updated', ' पन्ने बदले गए')
  }
}
