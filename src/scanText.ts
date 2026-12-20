import type {Draft, Line, Place, Rect} from './editCanvas'
import {changedSpan,clip} from './editLayout'
import {replacementIssue} from './textEdit'
import {paintPrint,printedWord} from './scanLetters'

export const faces = [
  ['Arial','Arial'],['Calibri','Calibri'],['Verdana','Verdana'],['Tahoma','Tahoma'],
  ['Trebuchet MS','Trebuchet MS'],['Times New Roman','Times New Roman'],['Georgia','Georgia'],
  ['Courier New','Courier New']
]
type Face = {family:string;bold:boolean;italic:boolean}
type Sample = Face & {size:number;color:string;bg:string;baseline:number;ink:Rect;clear:Rect;stretch:number}
const samples = new WeakMap<Line,Sample>()
const candidates = new WeakMap<Line,Map<string,{score:number;sample:Sample}>>()
const rowStyle = new WeakMap<Line,Sample>()
const neighborStyles = new WeakMap<Line,Sample>()
const constrain = (n:number,min:number,max:number) => Math.max(min,Math.min(max,n))
const round = (n:number) => Math.round(n*10)/10
const css = ({family,bold,italic}:Face,px:number) =>
  (italic?'italic ':'')+(bold?'bold ':'')+px+'px "'+family+'", "Noto Sans Devanagari Variable", sans-serif'
const hex = (data:Uint8ClampedArray,i:number) =>
  '#'+Array.from(data.slice(i,i+3),c=>c.toString(16).padStart(2,'0')).join('')

function bounds(data:Uint8ClampedArray,w:number,h:number,threshold:number){
  let x0=w,y0=h,x1=-1,y1=-1
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(data[y*w+x]<threshold)continue
    x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
  }
  if(x1<x0||y1<y0)return
  return {x:x0,y:y0,w:x1-x0+1,h:y1-y0+1}
}

// Use the local paper and ink colours. Text-mode 3 fonts are often generic
// monospace placeholders with a width and height unrelated to the print.
function measure(v:Place,word:Line){
  const sx=v.canvas.width/v.w,sy=v.canvas.height/v.h
  const a=word.limits||word
  const r=clip({x:a.x*sx,y:a.y*sy,w:a.w*sx,h:a.h*sy},v.canvas.width,v.canvas.height)
  if(r.w*r.h>650000)return
  const {data}=v.canvas.getContext('2d')!.getImageData(r.x,r.y,r.w,r.h)
  const luminance=new Uint8ClampedArray(r.w*r.h),bins=new Uint32Array(256),at=new Uint32Array(256)
  for(let i=0;i<luminance.length;i++){
    const j=i*4
    const value=luminance[i]=Math.round(data[j]*.299+data[j+1]*.587+data[j+2]*.114)
    bins[value]++;at[value]=j
  }
  const quantile=(p:number)=>{
    let sum=0
    for(let n=0;n<256;n++)if((sum+=bins[n])>p*luminance.length)return n
    return 255
  }
  const dark=quantile(.012),paper=quantile(.86)
  if(paper-dark<40)return
  for(let i=0;i<luminance.length;i++)luminance[i]=255*(paper-luminance[i])/(paper-dark)
  const rect=bounds(luminance,r.w,r.h,104)
  if(!rect||rect.w<1||rect.h<2)return
  const ink={x:(r.x+rect.x)/sx,y:(r.y+rect.y)/sy,w:rect.w/sx,h:rect.h/sy}
  const pad=Math.max(.6,Math.min(1.6,word.size*.1))
  const x=Math.max(a.x,ink.x-pad),y=Math.max(a.y,ink.y-pad)
  const clear={x,y,w:Math.min(a.x+a.w,ink.x+ink.w+pad)-x,h:Math.min(a.y+a.h,ink.y+ink.h+pad)-y}
  return {color:hex(data,at[dark]),bg:hex(data,at[paper]),ink,clear,rect,luminance,stride:r.w}
}

type Patch = NonNullable<ReturnType<typeof measure>>
// Score each local face against the actual silhouettes. The fitted height and
// baseline come from rendered ink (including descenders), not the OCR box.
function closest(p:Patch,line:Line) {
  const {text,size}=line
  const results=new Map<string,{score:number;sample:Sample}>()
  candidates.set(line,results)
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=100
  const g=canvas.getContext('2d',{willReadFrequently:true})!
  const W=Math.min(p.rect.w,360),H=Math.min(p.rect.h,60)
  let best=Infinity,choice:Sample|undefined
  for(const [family] of faces)for(const bold of [false,true])for(const italic of [false,true]){
    const face={family,bold,italic}
    const em=42
    g.font=css(face,em)
    const m=g.measureText(text),w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
    if(w<=0||h<=0)continue
    const pointSize=p.ink.h/h*em,stretch=p.ink.w*h/(w*p.ink.h)
    if(pointSize>size*2||pointSize<size*.34||stretch<.52||stretch>1.8)continue
    g.clearRect(0,0,W,H)
    g.save()
    g.scale(W/w,H/h)
    g.fillText(text,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent)
    g.restore()
    const alpha=g.getImageData(0,0,W,H).data
    let difference=0
    for(let y=0;y<H;y++){
      const offset=(p.rect.y+Math.floor((y+.5)*p.rect.h/H))*p.stride+p.rect.x
      for(let x=0;x<W;x++){
        const d=p.luminance[offset+Math.floor((x+.5)*p.rect.w/W)]-alpha[(y*W+x)*4+3]
        difference+=d*d
      }
    }
    const score=difference/(W*H*65025)+.14*Math.abs(Math.log(stretch))
    const sample={...face,size:round(pointSize),stretch:constrain(stretch,.85,1.15),
      color:p.color,bg:p.bg,baseline:p.ink.y+m.actualBoundingBoxAscent*pointSize/em,ink:p.ink,clear:p.clear}
    results.set(family+bold+italic,{score,sample})
    if(score<best){best=score;choice=sample}
  }
  canvas.width=0
  return choice
}

function sample(v:Place,line:Line):Sample {
  const previous=samples.get(line)
  if(previous)return previous
  const p=measure(v,line)
  const guess:Sample={
    family:'Arial',bold:false,italic:false,color:p?.color||'#000000',bg:p?.bg||'#ffffff',
    size:round(line.size*.85),baseline:line.baseline,ink:p?.ink||line,clear:p?.clear||line,stretch:1
  }
  const match=p&&line.text.length<=64&&line.text.length>=3?closest(p,line):undefined
  const result=match||guess
  samples.set(line,result)
  return result
}

function representative(words:Line[]) {
  const score=(l:Line)=>Math.min(l.text.length,10)-Math.abs(l.text.length-9)*.1
  return words.reduce((a,b)=>score(b)>score(a)?b:a)
}

function median(values:number[]){
  values.sort((a,b)=>a-b)
  return values[Math.floor(values.length/2)]
}
// Short words alone are poor evidence for a typeface. Compare several
// longer words on this baseline and keep a consistent fit while typing.
function rowMatch(v:Place,line:Line,exclude=false){
  const row=line.row||line
  if(!row.words)return sample(v,line)
  const cache=exclude?neighborStyles:rowStyle,key=exclude?line:row
  const cached=cache.get(key)
  if(cached)return cached
  const nearby=exclude?row.words.filter(w=>w!==line):row.words
  const reference=representative(nearby)
  const words=nearby.filter(w=>w.text.length>=4&&w.text.length<=64)
    .sort((a,b)=>b.text.length-a.text.length).slice(0,7)
  const scores=new Map<string,{total:number;fits:Sample[]}>()
  for(const word of words){
    sample(v,word)
    for(const [key,{sample:fit,score}] of candidates.get(word)||[]){
      const result=scores.get(key)||{total:0,fits:[]}
      result.total+=score;result.fits.push(fit);scores.set(key,result)
    }
  }
  let best=Infinity,result=sample(v,reference)
  for(const {total,fits} of scores.values()){
    const score=total/fits.length+(words.length-fits.length)*.035
    if(score>=best)continue
    best=score
    const mid=(key:'size'|'stretch'|'baseline')=>median(fits.map(f=>f[key]))
    result={...fits[0],size:mid('size'),stretch:mid('stretch'),baseline:mid('baseline')}
  }
  cache.set(key,result)
  return result
}

export function scanStyle(v:Place,line:Line,exclude=false){
  const {size,family,bold,italic,color,bg}=rowMatch(v,line,exclude)
  const height=line.limits?.h||line.h
  return {size:Math.min(size,Math.max(1,round(height))),family,bold,italic,color,bg,usePrint:true}
}

export function scanPlan(v:Place,d:Draft){
  if(!d.line?.scan)return
  const {target,text}=changedSpan(d.line,d.text)
  const words=target.words||[target],first=words[0],last=words.at(-1)!
  const left=sample(v,first),right=sample(v,last)
  const basis=rowMatch(v,d.line,d.rematch)
  const limits=target.limits||target
  const sx=v.canvas.width/v.w,sy=v.canvas.height/v.h
  const edge=right.ink.x+right.ink.w
  const originalWidth=edge-left.ink.x
  // Never shrink glyphs merely to fit an old OCR box. Use the clear part of
  // the adjacent gaps first, keeping a one-pixel edge inside the word limits.
  // With repeated edits, halving the remaining gap on each save would
  // eventually join two words. Reserve a space against the printed edges.
  const row=first.row?.words
  const prev=row?.[row.indexOf(first)-1],next=row?.[row.indexOf(last)+1]
  const before=prev&&sample(v,prev).ink,after=next&&sample(v,next).ink
  const gap=Math.max(2/sx,basis.size*.26)
  const start=Math.min(left.ink.x,Math.max((Math.ceil(limits.x*sx)+1)/sx,before?before.x+before.w+gap:0))
  const end=Math.max(edge,Math.min((Math.floor((limits.x+limits.w)*sx)-1)/sx,after?after.x-gap:v.w))
  const available=Math.max(1/sx,end-start)
  const g=v.canvas.getContext('2d')!
  g.save()
  g.font=css(d,100)
  const m=g.measureText(text)
  g.restore()
  const matched=printedWord(v,target,d,css(d,100),text,measure,available*sx)
  const print=matched&&matched.ascent+matched.descent<=limits.h*sy?matched:undefined
  const ascent=print?print.ascent/sy:m.actualBoundingBoxAscent*d.size/100
  const descent=print?print.descent/sy:m.actualBoundingBoxDescent*d.size/100
  const width=print?print.width/sx:(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)*d.size/100
  const stretch=print?1:d.family===basis.family?basis.stretch:1
  const fit=width>0?Math.min(stretch,available/width):1
  const local=d.rematch?basis:sample(v,representative(words))
  const preferred=print?print.baseline/sy:Math.abs(local.baseline-basis.baseline)<1.5&&target.text.length>=4?local.baseline:basis.baseline
  const baseline=constrain(preferred,limits.y+ascent,limits.y+limits.h-descent)+d.shift
  const top=baseline-ascent,bottom=baseline+descent
  const areas=words.map(word=>sample(v,word).clear)
  const y=Math.max(limits.y,Math.min(top-.8,...areas.map(a=>a.y)))
  const base=Math.min(limits.y+limits.h,Math.max(bottom+.8,...areas.map(a=>a.y+a.h)))
  const actual=Math.max(0,width*fit)
  const inkLeft=constrain(left.ink.x-Math.max(0,actual-originalWidth)/2,start,end-actual)
  const x=Math.min(left.clear.x,inkLeft-1/sx)
  const clear={x,y,w:Math.max(right.clear.x+right.clear.w,inkLeft+actual+1/sx)-x,h:base-y}
  const changes=words.map((w,i)=>{
    const run=w.run!
    return {before:run.text,after:i?'':text,occurrence:run.occurrence,searchWidth:i?0:actual/v.unit,
      searchOffset:i?0:(inkLeft-w.x)/v.unit}
  })
  const issue=words.some((w,i)=>replacementIssue(w.run!,changes[i].after,changes[i].searchWidth))
  const area=clip({x:clear.x*sx,y:clear.y*sy,w:clear.w*sx,h:clear.h*sy},v.canvas.width,v.canvas.height)
  return {text,area,inkLeft,baseline,fit,leading:m.actualBoundingBoxLeft*d.size/100,changes,issue,print,
    tight:fit<.87*stretch,tooTall:!!text&&(top<limits.y-.01||bottom>limits.y+limits.h+.01)}
}
export type ScanPlan=NonNullable<ReturnType<typeof scanPlan>>

export function paintScan(g:CanvasRenderingContext2D,d:Draft,plan:ScanPlan){
  const {area,inkLeft,baseline,fit,leading,text}=plan
  const {a:sx,d:sy}=g.getTransform()
  g.save()
  g.resetTransform()
  g.fillStyle=d.bg
  g.fillRect(area.x,area.y,area.w,area.h)
  if(plan.print)paintPrint(g,plan.print,inkLeft*sx,baseline*sy,plan.print.width*fit,d.color)
  g.restore()
  if(!text||plan.print)return
  g.fillStyle=d.color
  g.font=css(d,100)
  g.textBaseline='alphabetic'
  g.translate(inkLeft,baseline)
  g.scale(fit*d.size/100,d.size/100)
  g.fillText(text,leading*100/d.size,0)
}
