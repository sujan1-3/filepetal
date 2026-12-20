import {
  PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFNumber, PDFRawStream, PDFString,
  StandardFontEmbedder, StandardFonts, decodePDFRawStream, type PDFObject, type PDFRef,
} from 'pdf-lib'

/** Page is 1-based. Occurrence is 0-based per page and exact complete text run. */
export type TextChange = { page: number; before: string; after: string; occurrence?: number; searchWidth?: number; searchOffset?: number; room?: number }
type Position = { x: number; y: number; width: number; height: number }
export type TextRun = {
  text: string; font: string; occurrence: number; editable: boolean; reason?: string
  hidden: boolean; position?: Position
}
type Token = { raw: string; start: number; end: number }
type Font = {
  name: string; bytes: number; widths: Map<number, number>; fallback?: number
  chars: Map<number, string>; codes: Map<string, number>; builtin: boolean
  searchCodes?: Map<string, number>
  verify?: () => void
}
type Matrix = [number, number, number, number, number, number]
const identity: Matrix = [1,0,0,1,0,0]
function compose([a,b,c,d,e,f]: Matrix, [u,v,w,x,y,z]: Matrix): Matrix {
  return [a*u+c*v,b*u+d*v,a*w+c*x,b*w+d*x,a*y+c*z+e,b*y+d*z+f]
}
const offset = (matrix: Matrix, x: number, y: number) => compose(matrix, [1,0,0,1,x,y])
type State = {
  font?: Font; size: number; scale: number; render: number; charGap: number; wordGap: number
  transform: Matrix; leading: number; rise: number
}
type Source = { ref: PDFRef; original: string }
type Run = TextRun & { source: Source; state: State; start: number; end: number; advance: number; first: number; last: number; prefix: string }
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
    // Some scanners undercount a CMap block. Read through its matching
    // terminator, validating every record against the independent budget.
    const end = op.replace('begin', 'end')
    let records = 0
    while (items[i + 1] !== end) {
      check(++records <= 65536)
      const a = code(items[++i]), b = op === 'beginbfchar' ? a : code(items[++i])
      const entry = items[++i]
      check(b >= a)
      for (let id = a; id <= b; id++) {
        if (entry === '[') bind(id, items[++i], 0)
        else bind(id, entry, id - a)
      }
      if (entry === '[') check(items[++i] === ']')
    }
    check(records >= n)
    i++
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
// A ToUnicode entry alone is not proof of an embedded glyph. When a letter
// hasn't been used on this page, verify the font program, the PDF's encoding,
// and the glyph outline before permitting it in a visible replacement.
function embeddedCodes(d:PDFDict, font:Font) {
  const cid=font.bytes===2
  const base=cid?d.lookup(name('DescendantFonts'),PDFArray).lookup(0,PDFDict):d
  if(str(get(base,'Subtype'))!==(cid?'CIDFontType2':'TrueType'))return
  const descriptor=base.lookupMaybe(name('FontDescriptor'),PDFDict)
  const file=descriptor&&get(descriptor,'FontFile2')
  if(!(file instanceof PDFRawStream))return
  const data=decodePDFRawStream(file).getBytes(10_000_001)
  if(data.byteLength>10_000_000)return
  const v=new DataView(data.buffer,data.byteOffset,data.byteLength)
  const u16=(n:number)=>v.getUint16(n),u32=(n:number)=>v.getUint32(n)
  check(u32(0)===0x10000&&u16(4)<=256)
  const tables=new Map<string,number>()
  for(let i=0;i<u16(4);i++){
    const p=12+i*16,offset=u32(p+8)
    check(offset+u32(p+12)<=data.length)
    tables.set(String.fromCharCode(...data.subarray(p,p+4)),offset)
  }
  const table=(id:string)=>{const p=tables.get(id);check(p);return p}
  const count=u16(table('maxp')+4),loca=table('loca'),long=u16(table('head')+50)
  const offset=(gid:number)=>long?u32(loca+gid*4):u16(loca+gid*2)*2
  const glyf=table('glyf')
  const present=(gid:number,char:string)=>gid>0&&gid<count&&
    (char===' '||offset(gid+1)>offset(gid)&&glyf+offset(gid+1)<=data.length)
  let glyph:(code:number,char:string)=>number
  if(cid){
    const mapping=get(base,'CIDToGIDMap')
    if(mapping instanceof PDFRawStream){
      const bytes=decodePDFRawStream(mapping).getBytes(131073)
      check(bytes.length<=131072)
      glyph=code=>code*2+1<bytes.length?bytes[2*code]*256+bytes[2*code+1]:0
    }else{
      check(!mapping||str(mapping)==='Identity')
      glyph=code=>code
    }
  }else{
    const encoding=get(d,'Encoding')
    check(!encoding||str(encoding)==='WinAnsiEncoding')
    const cmap=table('cmap'),n=u16(cmap+2)
    check(n<=64)
    // Format 6 is common in simple ReportLab subsets. Format 4 is the
    // Windows Unicode BMP mapping. Skip unusual or ambiguous encodings.
    const lookups:Array<(code:number,char:string)=>number>=[]
    for(let i=0;i<n;i++){
      const p=cmap+4+i*8,platform=u16(p),id=u16(p+2),start=cmap+u32(p+4)
      if(platform===1&&id===0&&u16(start)===6&&!encoding){
        const first=u16(start+6),length=u16(start+8)
        lookups.push(code=>code>=first&&code<first+length?u16(start+10+2*(code-first)):0)
      }
      if((platform===0||platform===3&&id===1)&&u16(start)===4){
        const segments=u16(start+6)/2,end=start+14,begin=end+segments*2+2
        const delta=begin+segments*2,range=delta+segments*2
        check(Number.isInteger(segments)&&segments<=8192)
        lookups.push((code,char)=>{
          const cp=char.charCodeAt(0)
          if(!encoding&&code!==cp)return 0
          let lo=0,hi=segments
          while(lo<hi){const m=(lo+hi)>>1;if(u16(end+2*m)<cp)lo=m+1;else hi=m}
          if(lo===segments||cp<u16(begin+2*lo))return 0
          const entry=range+2*lo,rel=u16(entry)
          const gid=rel?u16(entry+rel+2*(cp-u16(begin+2*lo))):cp
          return gid?(gid+u16(delta+2*lo))&65535:0
        })
      }
    }
    glyph=(code,char)=>lookups.map(fn=>fn(code,char)).find(Boolean)||0
  }
  const verified=new Map<string,number>()
  for(const [code,char] of font.chars){
    if(font.codes.has(char)||!(font.widths.get(code)!>0)||!present(glyph(code,char),char))continue
    verified.set(char,verified.has(char)?-1:code)
  }
  for(const [char,code] of verified)font.codes.set(char,code)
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
  const font:Font={name:base,chars,codes,widths,fallback,builtin,bytes}
  if(!builtin)font.verify=()=>{
    font.verify=undefined
    try{embeddedCodes(d,font)}catch{/* An unsupported font keeps the observed glyphs only. */}
  }
  return font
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
      // Retain observed glyphs even when the embedded font program is unsupported.
      if (!font.builtin) {
        const old = font.codes.get(char)
        font.codes.set(char, old === undefined || old === code ? code : -1)
      }
      text += char
      advance += metric
    }
  }
  const hidden = state.render === 3
  const editable = !largeGap && text.length <= 4096 && shapingFree.test(text)
    && state.scale > 0 && state.size > 0 && state.render >= 0 && state.render <= 2
    && advance > 0 && Number.isFinite(advance)
  return {text, advance, first, last, editable, hidden, reason: editable ? undefined : unsupported}
}
// Record the horizontal baseline in page coordinates. OCR words often have
// different horizontal and vertical scales, plus an invisible trailing space.
function positionOf(state: State, matrix: Matrix, run: NonNullable<ReturnType<typeof collect>>): Position | undefined {
  const [a,b,c,d,x,y] = compose(state.transform, offset(matrix,0,state.rise))
  const factor = state.size * state.scale / 100000
  if (a <= 0 || d <= 0 || Math.abs(b) > a*.01 || Math.abs(c) > d*.01 || factor <= 0) return
  let advance = run.advance
  const trailing = run.text.match(/ +$/)?.[0].length || 0
  const space = state.font?.codes.get(' ')
  if (trailing && space !== undefined && space >= 0) advance -= trailing * width(space,state)
  const box = {x:x-run.first*a*factor, y, width:advance*a*factor, height:d*state.size}
  if (Object.values(box).every(Number.isFinite) && box.width > 0 && box.height > 0) return box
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
  const cache = new Map<PDFName, Font | undefined>()
  const results: Run[] = [], stack: State[] = []
  let state: State = { size: 0, scale: 100, render: 0, charGap: 0, wordGap: 0, transform: identity, leading: 0, rise: 0 }
  let lineMatrix = identity, matrix: Matrix | undefined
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
        case 'cm': state.transform = compose(state.transform, [num(0), num(1), num(2), num(3), num(4), num(5)]); break
        case 'BT': check(!inText); inText = true; matrix = lineMatrix = identity; break
        case 'ET': check(inText); inText = false; break
        case 'Tm': matrix = lineMatrix = [num(0), num(1), num(2), num(3), num(4), num(5)]; break
        case 'TD': case 'Td':
          if (op === 'TD') state.leading = -num(1)
          matrix = lineMatrix = offset(lineMatrix, num(0), num(1))
          break
        case 'T*': matrix = lineMatrix = offset(lineMatrix, 0, -state.leading); break
        case 'TL': state.leading = num(0); break
        case 'Ts': state.rise = num(0); break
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
        case '"': case "'": case 'TJ': case 'Tj': {
          const nextLine = op === '"' || op === "'"
          if (op === '"') { state.wordGap = num(0); state.charGap = num(1) }
          if (nextLine) matrix = lineMatrix = offset(lineMatrix, 0, -state.leading)
          if (!inText || !state.font) { matrix = undefined; break }
          const args = op === 'TJ' ? operands.slice(1, -1) : op === '"' ? operands.slice(2) : operands
          check(op === 'TJ' ? operands[0]?.raw === '[' && operands.at(-1)?.raw === ']' :
            args.length === 1 && stringToken(args[0].raw))
          const run = collect(args, state)
          if (!run) { matrix = undefined; break }
          const position = matrix && positionOf(state, matrix, run)
          if (matrix) matrix = offset(matrix, (run.advance-run.first-run.last)*state.size*state.scale/100000, 0)
          // A producer may split the same line across consecutive Tj/TJ
          // operations. Only join when literally no other operator intervenes.
          const prev=results.at(-1)
          if(prev && prev.source===source && !nextLine && !run.hidden && prev.editable && run.editable
            && prev.last===0 && run.first===0 && prev.text.length+run.text.length<=4096
            && !source.original.slice(prev.end,operands[0].start).trim()){
            prev.text+=run.text
            prev.advance+=run.advance
            prev.last=run.last
            prev.end=tok.end
            if(position&&prev.position)prev.position.width=position.x+position.width-prev.position.x
            break
          }
          if (!run.text.trim()) break
          results.push({...run, position, occurrence:0, source, state: {...state}, font: state.font.name,
            prefix: nextLine ? (op === '"' ? operands[0].raw+' Tw '+operands[1].raw+' Tc ' : '')+'T* ' : '',
            start: operands[0].start, end: tok.end})
          break
        }
      }
      operands.length = 0
    }
    check(depth === 0 && operands.length === 0)
  }
  check(!inText && !stack.length)
  const counts=new Map<string,number>()
  for(const run of results){
    run.occurrence=counts.get(run.text)||0
    counts.set(run.text,run.occurrence+1)
  }
  return results
}

function decimal(n: number) {
  check(Number.isFinite(n) && Math.abs(n) < 1e9)
  return String(Number(n.toFixed(5)))
}
// The hidden search layer only needs a reversible Unicode mapping. Never use
// unobserved codes from that mapping for visible, possibly subsetted fonts.
function searchCodes(font: Font) {
  if (!font.searchCodes) {
    const map = new Map<string, number>()
    for (const [code, char] of font.chars) {
      if (!map.has(char) || code === char.charCodeAt(0)) map.set(char, code)
    }
    font.searchCodes = map
  }
  return font.searchCodes
}
function replacement(run: Run, after: string, searchWidth?: number, room=1, searchOffset=0) {
  const search = searchWidth !== undefined
  if (search) check(run.hidden && run.position && Number.isFinite(searchWidth) && searchWidth >= 0)
  else check(run.editable, run.reason)
  check(typeof after === 'string' && after.length <= 4096 && (search || shapingFree.test(after)),
    'The new text needs unsupported characters or complex shaping.')
  if (!search && after === run.text) return run.source.original.slice(run.start, run.end)
  const font = run.state.font!
  const codes = search ? searchCodes(font) : font.codes
  const trailing = search ? run.text.match(/ +$/)?.[0] || '' : ''
  const space = codes.get(' ')
  const padding = trailing && space !== undefined ? width(space, run.state) * trailing.length : 0
  let hex = '', widthNow = 0
  for (const char of after ? after + trailing : '') {
    if(!search&&!codes.has(char))font.verify?.()
    const cid = codes.get(char)
    check(cid !== undefined && cid >= 0, 'The original font is missing a required glyph.')
    const w = width(cid, run.state)
    check(Number.isFinite(w) && w > 0, 'This glyph has no reliable width.')
    widthNow += w
    hex += cid.toString(16).padStart(font.bytes * 2, '0')
  }
  // Use the measured space first. Restore the original text scale and compensate
  // the cursor so later runs keep their anchors.
  check(Number.isFinite(room)&&room>=1)
  const fit = search && widthNow > padding
    ? searchWidth / run.position!.width * (run.advance - padding) / (widthNow - padding)
    : widthNow > run.advance*room ? run.advance*room / widthNow : 1
  check(fit > 0 && (search || fit >= 0.76), 'This edit is too wide. Use shorter text.')
  // Moving a scan word into the clear space beside it must also move its
  // search highlight. Undo the shift after the word for the following text.
  const shift=search&&after?searchOffset*(run.advance-padding)/run.position!.width:0
  check(Number.isFinite(shift))
  const move = (n: number) => Math.abs(n) < 0.00001 ? '' : '[' + decimal(n) + '] TJ'
  const show = hex ? '<' + hex.toUpperCase() + '> Tj' : ''
  const {scale} = run.state
  return [
    run.prefix, move(run.first-shift),
    fit !== 1 ? decimal(scale * fit) + ' Tz' : '',
    show,
    fit !== 1 ? decimal(scale) + ' Tz' : '',
    move(run.last + shift + widthNow * fit - run.advance),
  ].filter(Boolean).join(' ')
}

const details = new WeakMap<TextRun, Run>()
/** An unsupported page or a scan may have no directly replaceable text. */
export async function inspectText(input: Uint8Array, page: number): Promise<TextRun[]> {
  const doc = await PDFDocument.load(input, {updateMetadata: false})
  return pageRuns(doc, page).map(run => {
    const {text, font, occurrence, editable, reason, position, hidden} = run
    const visible = {text, font, occurrence, editable, reason, position, hidden}
    details.set(visible, run)
    return visible
  })
}
/** Pass the same object returned by inspectText. Nothing is saved. */
export function replacementIssue(run: TextRun, after: string, searchWidth?: number,room=1): string | undefined {
  try {
    const info = details.get(run)
    check(info)
    replacement(info, after, searchWidth,room)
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
  for (const {page, before, after, occurrence, searchWidth,searchOffset,room} of changes) {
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
    ops.set(run, replacement(run, after, searchWidth,room,searchOffset))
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
