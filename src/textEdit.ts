import {
  PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFNumber, PDFRawStream, PDFString,
  StandardFontEmbedder, StandardFonts, decodePDFRawStream, type PDFObject, type PDFRef,
} from 'pdf-lib'

/** Page is 1-based. Occurrence is 0-based per page and exact complete text run. */
export type TextChange = { page: number; before: string; after: string; occurrence?: number }
export type TextRun = { text: string; font: string; occurrence: number; editable: boolean; reason?: string }
type Token = { raw: string; start: number; end: number }
type Font = {
  name: string; bytes: number; widths: Map<number, number>; fallback?: number
  chars: Map<number, string>; codes: Map<string, number>; builtin: boolean
}
type State = { font?: Font; size: number; scale: number; render: number; charGap: number; wordGap: number }
type Source = { ref: PDFRef; original: string }
type Run = TextRun & { source: Source; state: State; start: number; end: number; advance: number; first: number; last: number }
const name = PDFName.of
const unsupported = 'This text cannot be edited with its original font.'
function check(test: unknown, reason = unsupported): asserts test {
  if (!test) throw new Error(reason)
}
function number(v: PDFObject | undefined) {
  check(v instanceof PDFNumber)
  return v.asNumber()
}
const str = (v: PDFObject | undefined) => v instanceof PDFName ? v.decodeText() : ''
const get = (d: PDFDict, key: string) => d.lookup(name(key))
const numeric = /^[+-]?(?:\d+\.?\d*|\.\d+)$/
const stringToken = (x: string) => x.startsWith('(') || (x.startsWith('<') && x !== '<<')
const gap = /[\0\t\n\f\r ]/
const delimiter = /[\0\t\n\f\r ()<>[\]{}/%]/
function contents(stream: PDFRawStream, limit: number) {
  const bytes = decodePDFRawStream(stream).getBytes(limit + 1)
  check(bytes.length <= limit, 'This page is too complex for same-font editing.')
  // PDF strings carry binary glyph IDs. A UTF-8 or Windows-1252 conversion loses bytes.
  let s = ''
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return s
}

function* tokens(s: string): Generator<Token> {
  let i = 0, count = 0
  while (i < s.length) {
    const start = i, ch = s[i++]
    if (gap.test(ch)) continue
    if (ch === '%') {
      while (i < s.length && s[i] !== '\n' && s[i] !== '\r') i++
      continue
    }
    if (ch === '(') {
      let level = 1
      while (level && i < s.length) {
        const c = s[i++]
        if (c === '\\') i++
        else if (c === '(') level++
        else if (c === ')') level--
      }
      check(!level)
    } else if ((ch === '<' || ch === '>') && s[i] === ch) i++
    else if (ch === '<') {
      i = s.indexOf('>', i) + 1
      check(i > start && /^[\da-fA-F\0\t\n\f\r ]*$/.test(s.slice(start + 1, i - 1)))
    } else if (ch === '/' || !delimiter.test(ch)) {
      while (i < s.length && !delimiter.test(s[i])) i++
    }
    check(++count <= 300000)
    yield { raw: s.slice(start, i), start, end: i }
  }
}
function asBytes(raw: string) {
  return raw[0] === '('
    ? PDFString.of(raw.slice(1, -1).replace(/\r\n?/g, '\n')).asBytes()
    : PDFHexString.of(raw.slice(1, -1).replace(/[\0\t\n\f\r ]/g, '')).asBytes()
}

// Only fixed-width single-byte encodings and Identity-H are reversible here.
// Never equate Unicode code points with the glyph indices of a subset font.
function unicodeMap(stream: PDFRawStream, width: number) {
  check(!get(stream.dict, 'UseCMap'))
  const items = Array.from(tokens(contents(stream, 1_500_000)), t => t.raw)
  const mapping = new Map<number, string>()
  let budget = 65536
  const code = (t: string) => {
    check(/^<[0-9a-fA-F]+>$/.test(t) && t.length === width * 2 + 2)
    return parseInt(t.slice(1, -1), 16)
  }
  const bind = (id: number, destination: string, offset: number) => {
    check(--budget >= 0 && /^<[\da-fA-F]+>$/.test(destination))
    if (destination.length !== 6) return // ligature or surrogate pair
    const u = parseInt(destination.slice(1,-1), 16) + offset
    if (u > 65535 || u < 32 || (u >= 0xd800 && u <= 0xdfff) || u === 0xfffd) return
    check(!mapping.has(id))
    mapping.set(id, String.fromCharCode(u))
  }
  for (let i = 0; i < items.length; i++) {
    const op = items[i]
    check(op !== 'usecmap')
    if (op !== 'beginbfchar' && op !== 'beginbfrange') continue
    const n = Number(items[i - 1])
    check(Number.isInteger(n) && n > 0 && n <= 65536)
    for (let j = 0; j < n; j++) {
      const a = code(items[++i]), b = op === 'beginbfchar' ? a : code(items[++i])
      const entry = items[++i]
      check(b >= a)
      for (let id = a; id <= b; id++) {
        if (entry === '[') bind(id, items[++i], 0)
        else bind(id, entry, id - a)
      }
      if (entry === '[') check(items[++i] === ']')
    }
    check(items[++i] === op.replace('begin', 'end'))
  }
  return mapping
}
function compositeWidths(d: PDFDict, widths: Map<number, number>) {
  const a = get(d, 'W')
  let budget = 65536
  if (a instanceof PDFArray) {
    for (let k = 0; k < a.size();) {
      const from = number(a.lookup(k++)), next = a.lookup(k++)
      if (next instanceof PDFArray) {
        for (let j = 0; j < next.size(); j++) widths.set(from + j, number(next.lookup(j)))
      } else {
        const end = number(next), w = number(a.lookup(k++))
        for (let code = from; code <= end; code++) {
          check(--budget >= 0)
          widths.set(code, w)
        }
      }
    }
  }
  return get(d, 'DW') ? number(get(d, 'DW')) : 1000
}
function readFont(d: PDFDict): Font {
  const type = str(get(d, 'Subtype')), base = str(get(d, 'BaseFont'))
  const enc = get(d, 'Encoding'), map = get(d, 'ToUnicode'), cid = type === 'Type0'
  const bytes = cid ? 2 : 1
  const builtin = type === 'Type1' && Object.values(StandardFonts).includes(base as StandardFonts)
    && !['Symbol', 'ZapfDingbats'].includes(base) && !map && !get(d, 'FontDescriptor')
  check(base && (cid || type === 'Type1' || type === 'TrueType'))
  const chars = map instanceof PDFRawStream ? unicodeMap(map, bytes) : new Map<number,string>()
  const widths = new Map<number, number>()
  let fallback: number | undefined
  if (cid) {
    check(str(enc) === 'Identity-H' && chars.size)
    const descendants = get(d, 'DescendantFonts')
    check(descendants instanceof PDFArray && descendants.size() === 1)
    fallback = compositeWidths(descendants.lookup(0, PDFDict), widths)
    chars.delete(0)
  } else {
    const widthsArray = get(d, 'Widths')
    if (widthsArray instanceof PDFArray) {
      const first = number(get(d, 'FirstChar'))
      check(widthsArray.size() <= 256)
      for (let j = 0; j < widthsArray.size(); j++) widths.set(first + j, number(widthsArray.lookup(j)))
    } else check(builtin)
    if (!map) {
      const win = str(enc) === 'WinAnsiEncoding'
      check(win || (!enc && builtin))
      const emb = StandardFontEmbedder.for((builtin ? base : 'Helvetica') as Parameters<typeof StandardFontEmbedder.for>[0])
      for (const cp of emb.encoding.supportedCodePoints) {
        const {code, name: glyph} = emb.encoding.encodeUnicodeCodePoint(cp)
        if (!win && (code < 32 || code > 126 || code === 39 || code === 96)) continue
        if (builtin && !widthsArray) widths.set(code, emb.font.getWidthOfGlyph(glyph) || 0)
        chars.set(code, String.fromCodePoint(cp))
      }
    }
  }
  const codes = new Map<string,number>()
  if (builtin) for (const [c, char] of chars) codes.set(char, c)
  return { name: base, chars, codes, widths, fallback, builtin, bytes }
}

const shapingFree = /^[\u0020-\u007e\u00a0-\u024f\u0370-\u052f\u1e00-\u1eff\u2010-\u206f\u20a0-\u20cf\u2100-\u214f\u2190-\u22ff\u3000-\u30ff\u3400-\u9fff\uac00-\ud7a3]*$/u
function width(code: number, state: State) {
  const f = state.font!
  const units = f.widths.get(code) ?? f.fallback
  if (!units || units <= 0) return NaN
  return units + (state.charGap + (code === 32 && f.bytes === 1 ? state.wordGap : 0)) * 1000 / state.size
}
function collect(parts: Token[], state: State) {
  const font = state.font!
  let text = '', advance = 0, first = 0, last = 0, largeGap = false
  let started = false
  for (const {raw} of parts) {
    if (numeric.test(raw)) {
      if (started) last += Number(raw)
      else first += Number(raw)
      continue
    }
    check(stringToken(raw))
    const b = asBytes(raw)
    if (b.length % font.bytes) return
    if (b.length && started) {
      if (Math.abs(last) > 160) largeGap = true
      advance -= last
      last = 0
    }
    for (let k = 0; k < b.length; k += font.bytes) {
      started = true
      const code = font.bytes === 1 ? b[k] : b[k] * 256 + b[k + 1]
      const char = font.chars.get(code)
      if (!char) return
      const metric = width(code, state)
      if (!Number.isFinite(metric) || metric <= 0) return
      // For nonstandard fonts only trust glyphs actually used on this page in this font.
      if (!font.builtin) {
        const old = font.codes.get(char)
        font.codes.set(char, old === undefined || old === code ? code : -1)
      }
      text += char
      advance += metric
    }
  }
  if (!text.trim()) return
  const editable = !largeGap && text.length <= 4096 && shapingFree.test(text)
    && state.scale > 0 && state.size > 0 && state.render >= 0 && state.render <= 2
    && advance > 0 && Number.isFinite(advance)
  return {text, advance, first, last, editable, reason: editable ? undefined : unsupported}
}
function streams(doc: PDFDocument, page: number) {
  check(Number.isInteger(page) && page > 0 && page <= doc.getPageCount(), 'Invalid page number.')
  const seen = new Set<PDFObject>(), shared = new Set<PDFObject>()
  let wanted: PDFObject[] = []
  for (const [i,p] of doc.getPages().entries()) {
    const root = p.node.Contents()
    const all = root instanceof PDFArray ? root.asArray().map(o => doc.context.lookup(o)!) : root ? [root] : []
    if (i === page - 1) wanted = all
    for (const item of all) {
      if (seen.has(item)) shared.add(item)
      seen.add(item)
    }
  }
  let remaining = 8_000_000
  return wanted.map(stream => {
    check(stream instanceof PDFRawStream)
    check(!shared.has(stream), 'This page shares content with another page.')
    check(stream.dict.keys().every(k => ['Length','Filter','DecodeParms'].includes(k.decodeText())))
    const ref = doc.context.getObjectRef(stream)
    check(ref)
    const original = contents(stream, remaining)
    remaining -= original.length
    return {ref, original}
  })
}
function pageRuns(doc: PDFDocument, page: number) {
  const sources = streams(doc, page)
  const resources = doc.getPage(page - 1).node.Resources()
  const fonts = resources?.lookupMaybe(PDFName.Font, PDFDict)
  const cache = new Map<PDFName, Font | undefined>(), counts = new Map<string, number>()
  const results: Run[] = [], stack: State[] = []
  let state: State = { size: 0, scale: 100, render: 0, charGap: 0, wordGap: 0 }
  let inText = false
  function lookup(key: string) {
    if (!fonts || !key.startsWith('/')) return
    const k = name(key.slice(1))
    if (!cache.has(k)) {
      check(cache.size < 120)
      try { cache.set(k, readFont(fonts.lookup(k, PDFDict))) }
      catch { cache.set(k, undefined) }
    }
    return cache.get(k)
  }
  for (const source of sources) {
    const operands: Token[] = []
    let depth = 0
    const num = (i: number) => {
      const x = operands[i]?.raw
      check(x && numeric.test(x) && Number.isFinite(Number(x)))
      return Number(x)
    }
    for (const tok of tokens(source.original)) {
      const op = tok.raw
      if (op.startsWith('/') && name(op.slice(1)).decodeText() === 'ActualText') throw new Error(unsupported)
      if (op === '[' || op === '<<') depth++
      if (depth || stringToken(op) || op.startsWith('/') || numeric.test(op)) {
        operands.push(tok)
        if (op === ']' || op === '>>') depth--
        continue
      }
      switch (op) {
        case 'BI': throw new Error('Pages with inline images need a different editing method.')
        case 'q': stack.push({...state}); break
        case 'Q': check(stack.length); state = stack.pop()!; break
        case 'BT': check(!inText); inText = true; break
        case 'ET': check(inText); inText = false; break
        case 'Tf': state.font = lookup(operands[0].raw); state.size = num(1); break
        case 'Tz': state.scale = num(0); break
        case 'Tc': state.charGap = num(0); break
        case 'Tw': state.wordGap = num(0); break
        case 'Tr': state.render = num(0); break
        case 'gs': {
          const ext = resources?.lookupMaybe(PDFName.ExtGState, PDFDict)
          const gs = ext?.lookupMaybe(name(operands[0].raw.slice(1)), PDFDict)
          if (!gs || gs.has(PDFName.Font)) state.font = undefined
          break
        }
        case 'BDC': {
          const key = operands[1]?.raw
          if (key?.startsWith('/')) {
            const props = resources?.lookupMaybe(name('Properties'), PDFDict)
            const tag = props?.lookupMaybe(name(key.slice(1)), PDFDict)
            check(!tag?.has(name('ActualText')))
          }
          break
        }
        case '"': state.wordGap = num(0); state.charGap = num(1); break
        case 'TJ': case 'Tj': {
          if (!inText || !state.font) break
          const args = op === 'TJ' ? operands.slice(1, -1) : operands
          check(op === 'TJ' ? operands[0]?.raw === '[' && operands.at(-1)?.raw === ']' :
            args.length === 1 && stringToken(args[0].raw))
          const run = collect(args, state)
          if (!run) break
          const occurrence = counts.get(run.text) || 0
          counts.set(run.text, occurrence + 1)
          results.push({...run, occurrence, source, state: {...state}, font: state.font.name,
            start: operands[0].start, end: tok.end})
          break
        }
      }
      operands.length = 0
    }
    check(depth === 0 && operands.length === 0)
  }
  check(!inText && !stack.length)
  return results
}

function decimal(n: number) {
  check(Number.isFinite(n) && Math.abs(n) < 1e9)
  return String(Number(n.toFixed(5)))
}
function replacement(run: Run, after: string) {
  check(run.editable, run.reason)
  check(typeof after === 'string' && after.length <= 4096 && shapingFree.test(after),
    'The new text needs unsupported characters or complex shaping.')
  if (after === run.text) return run.source.original.slice(run.start, run.end)
  const font = run.state.font!
  let hex = '', widthNow = 0
  for (const char of after) {
    const cid = font.codes.get(char)
    check(cid !== undefined && cid >= 0, 'The original font is missing a required glyph.')
    const w = width(cid, run.state)
    check(Number.isFinite(w) && w > 0, 'This glyph has no reliable width.')
    widthNow += w
    hex += cid.toString(16).padStart(font.bytes * 2, '0')
  }
  // Fit a moderately longer edit into the same advance box. Restore the caller's
  // text scale and compensate the cursor so later runs keep their original anchors.
  const fit = widthNow > run.advance ? run.advance / widthNow : 1
  check(fit >= 0.76, 'This edit is too wide. Use shorter text.')
  const move = (n: number) => Math.abs(n) < 0.00001 ? '' : '[' + decimal(n) + '] TJ'
  const show = hex ? '<' + hex.toUpperCase() + '> Tj' : ''
  const {scale} = run.state
  return [
    move(run.first),
    fit < 1 ? decimal(scale * fit) + ' Tz' : '',
    show,
    fit < 1 ? decimal(scale) + ' Tz' : '',
    move(run.last + widthNow * fit - run.advance),
  ].filter(Boolean).join(' ')
}

const details = new WeakMap<TextRun, Run>()
/** An unsupported page or a scan may have no directly replaceable text. */
export async function inspectText(input: Uint8Array, page: number): Promise<TextRun[]> {
  const doc = await PDFDocument.load(input, {updateMetadata: false})
  return pageRuns(doc, page).map(run => {
    const {text, font, occurrence, editable, reason} = run
    const visible = {text, font, occurrence, editable, reason}
    details.set(visible, run)
    return visible
  })
}
/** Pass the same object returned by inspectText. Nothing is saved. */
export function replacementIssue(run: TextRun, after: string): string | undefined {
  try {
    const info = details.get(run)
    check(info)
    replacement(info, after)
  } catch (e) {
    return e instanceof Error ? e.message : unsupported
  }
}
/** Apply changes atomically. This edits visible page text. It is not a redaction tool. */
export async function replaceText(input: Uint8Array, changes: TextChange[]): Promise<Uint8Array> {
  if (!changes.length) return input.slice()
  const doc = await PDFDocument.load(input, {updateMetadata: false})
  const pages = new Map<number, Run[]>()
  const edits = new Map<Source, Map<Run, string>>()
  for (const {page, before, after, occurrence} of changes) {
    let runs = pages.get(page)
    if (!runs) {
      runs = pageRuns(doc, page)
      pages.set(page, runs)
    }
    const matches = runs.filter(r => r.text === before && (occurrence === undefined || occurrence === r.occurrence))
    check(matches.length === 1, 'Select one complete and unambiguous text run.')
    const run = matches[0]
    let ops = edits.get(run.source)
    if (!ops) {
      ops = new Map()
      edits.set(run.source, ops)
    }
    check(!ops.has(run), 'One text run was changed twice.')
    ops.set(run, replacement(run, after))
  }
  for (const [source, ops] of edits) {
    let cursor = 0
    const pieces: string[] = []
    for (const [run, content] of [...ops].sort(([a],[b]) => a.start - b.start)) {
      check(run.start >= cursor)
      pieces.push(source.original.slice(cursor, run.start), ' ', content, ' ')
      cursor = run.end
    }
    pieces.push(source.original.slice(cursor))
    const data = pieces.join('')
    const bytes = new Uint8Array(data.length)
    for (let i = 0; i < data.length; i++) bytes[i] = data.charCodeAt(i)
    doc.context.assign(source.ref, doc.context.flateStream(bytes))
  }
  return doc.save({updateFieldAppearances:false, addDefaultPage:false})
}
