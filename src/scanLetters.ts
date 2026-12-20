import type {Draft,Line,Place,Rect} from './editCanvas'

// The font of an invisible search layer may have no connection to the print.
// Only sample isolated, labelled glyphs. Nothing is retained beyond this page.
type Ink = {luminance:Uint8ClampedArray;stride:number;rect:Rect;ink:Rect}
type Sampler = (v:Place,line:Line)=>Ink|undefined
type Shape = {w:number;h:number;mask:Uint8ClampedArray}
type Letter = Shape & {char:string;line:Line;bottom:number;gap:number}
type Template = Shape & {ascent:number;density:number}
type Word = {letters:Letter[];baseline:number;left:number}
const words=new WeakMap<Line,Word|null>()
const alphabet=/^[a-zA-Z0-9]+$/
const baselineChar=/^[^gjpqyQ]$/
const printable=/^[a-zA-Z0-9 .,!?&'()\-/:]+$/
const median=(values:number[])=>values.sort((a,b)=>a-b)[Math.floor(values.length/2)]
const clamp=(x:number,lo:number,hi:number)=>Math.max(lo,Math.min(x,hi))

// Require one separated column group per character. Touching print, drawn
// lines, logos, ligatures and unrecognised scripts stay with the font renderer.
function split(view:Place,line:Line,read:Sampler):Word|null{
  if(!alphabet.test(line.text)||line.text.length>32)return null
  const sample=read(view,line)
  if(!sample)return null
  const {luminance,stride,rect,ink}=sample
  if(rect.h<7||rect.h>125||rect.w>1500)return null
  const origin=Math.round(ink.y*view.canvas.height/view.h)-rect.y
  const cols=new Uint8Array(rect.w)
  for(let y=rect.y;y<rect.y+rect.h;y++)for(let x=0;x<rect.w;x++){
    cols[x]=Math.max(cols[x],luminance[y*stride+rect.x+x])
  }
  const ranges:{start:number;end:number}[]=[]
  for(const threshold of [125,155,100,180]){
    ranges.length=0
    let x=0
    while(x<rect.w){
      if(cols[x]<threshold){x++;continue}
      const start=x++
      while(x<rect.w&&cols[x]>=threshold)x++
      ranges.push({start:rect.x+start,end:rect.x+x})
    }
    if(ranges.length===line.text.length)break
  }
  if(ranges.length!==line.text.length)return null
  const letters:Letter[]=[]
  for(const [i,{start,end}] of ranges.entries()){
    let top=Infinity,bottom=-1
    for(let y=rect.y;y<rect.y+rect.h;y++)for(let x=start;x<end;x++){
      if(luminance[y*stride+x]<106)continue
      top=Math.min(y,top);bottom=Math.max(y,bottom)
    }
    const w=end-start,h=1+bottom-top
    if(w>125||h<4)return null
    // Keep the softer edge of the original print as a one-pixel border.
    const mask=new Uint8ClampedArray((w+2)*(h+2))
    for(let j=0;j<h+2;j++)for(let k=0;k<w+2;k++){
      const x=start+k-1,y=top+j-1
      if(x<0||x>=stride||y<0||y*stride+x>=luminance.length)continue
      const value=luminance[y*stride+x]
      mask[j*(w+2)+k]=value<13?0:value
    }
    letters.push({w,h,mask,line,char:line.text[i],bottom:origin+bottom+1,
      gap:i===0?0:start-ranges[i-1].end})
  }
  const bases=letters.filter(l=>baselineChar.test(l.char)).map(l=>l.bottom)
  return bases.length?{letters,baseline:median(bases),left:ranges[0].start-rect.x}:null
}
function word(view:Place,line:Line,read:Sampler){
  if(!words.has(line))words.set(line,split(view,line,read))
  return words.get(line)
}

function density(s:Shape){
  let sum=0
  for(let i=1;i<=s.h;i++)for(let j=1;j<=s.w;j++)sum+=s.mask[i*(s.w+2)+j]
  return sum/(s.w*s.h*255)
}
function template(ctx:CanvasRenderingContext2D,char:string):Template|undefined{
  const m=ctx.measureText(char)
  const w=Math.ceil(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)
  const h=Math.ceil(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
  if(w<1||h<1||w>150||h>150)return
  ctx.clearRect(0,0,w+2,h+2)
  ctx.fillText(char,m.actualBoundingBoxLeft+1,m.actualBoundingBoxAscent+1)
  const rgba=ctx.getImageData(0,0,w+2,h+2).data
  const mask=new Uint8ClampedArray((w+2)*(h+2))
  for(let i=0;i<mask.length;i++)mask[i]=rgba[i*4+3]
  return {w,h,mask,ascent:m.actualBoundingBoxAscent,density:density({w,h,mask})}
}
function similarity(letter:Letter,ref:Template){
  let error=0
  for(let y=0;y<letter.h;y++){
    const row=(1+Math.floor((y+.5)*ref.h/letter.h))*(ref.w+2)
    for(let x=0;x<letter.w;x++){
      const a=letter.mask[(y+1)*(letter.w+2)+x+1],b=ref.mask[row+1+Math.floor((x+.5)*ref.w/letter.w)]
      error+=Math.abs(a-b)
    }
  }
  return error/(255*letter.w*letter.h)
}
// Estimate the local cap height, spacing and stroke weight from the selected
// baseline. Another row may contribute a letter only if its shapes agree.
function reference(view:Place,line:Line,read:Sampler,ref:(char:string)=>Template|undefined,em:number,exclude:boolean){
  const row=line.row?.words||line.words||[line]
  const near=row.filter(l=>l===line||Math.abs(l.size-line.size)<line.size*.35).slice(0,35)
  const points:number[]=[],gaps:number[]=[],anchors:{x:number;y:number}[]=[],weights:number[]=[]
  const pairs=new Map<string,number>()
  // A short row may have only one isolatable word. Borrow size and spacing
  // evidence from nearby rows, but never their vertical positions.
  const next=view.lines.filter(l=>l.scan&&Math.abs(l.size-line.size)<line.size*.22&&
    Math.abs(l.baseline-line.baseline)<line.size*4&&Math.abs(l.baseline-line.baseline)>line.size*.4).slice(0,24)
  for(const l of [...near,...next]){
    const onRow=near.includes(l)
    if(!onRow&&points.length>=5)break
    if(exclude&&l===line)continue
    const w=word(view,l,read)
    if(!w)continue
    const bottoms:number[]=[]
    for(const [index,letter] of w.letters.entries()){
      const t=ref(letter.char)
      if(!t)continue
      const scale=100*letter.h/t.h
      if(Math.abs(em-scale)>em*.25||similarity(letter,t)>.34)continue
      points.push(scale)
      if(letter.gap>0&&letter.gap<.32*em){
        gaps.push(letter.gap)
        const pair=l.text.slice(index-1,index+1)
        if(l===line||!pairs.has(pair))pairs.set(pair,letter.gap)
      }
      weights.push(density(letter)-t.density)
      if(onRow&&baselineChar.test(letter.char))bottoms.push(letter.bottom)
    }
    if(bottoms.length)anchors.push({x:l.x+l.w/2,y:median(bottoms)})
  }
  if(points.length<3)return
  const local=word(view,line,read)
  // Estimate the slight tilt of a scanned line from the other words.
  const slopes:number[]=[]
  for(const [i,a] of anchors.entries())for(const b of anchors.slice(i+1)){
    if(Math.abs(b.x-a.x)<line.size*3)continue
    const slope=(b.y-a.y)/(b.x-a.x)
    if(Math.abs(slope)<.08*view.canvas.height/view.h)slopes.push(slope)
  }
  const slope=slopes.length?median(slopes):0
  const baseline=anchors.length?Math.round(median(anchors.map(p=>p.y+slope*(line.x+line.w/2-p.x))))
    :Math.round(line.baseline*view.canvas.height/view.h)
  return {em:median(points),gap:gaps.length?median(gaps):Math.max(1,Math.round(em*.11)),pairs,weight:median(weights),
    baseline:local&&Math.abs(local.baseline-baseline)<=em*(exclude ? .07 : .12)?local.baseline:baseline}
}

type Candidate = {letter:Letter;score:number;descent:number}
function chooseLetters(view:Place,line:Line,text:string,read:Sampler,ref:(c:string)=>Template|undefined,
    style:NonNullable<ReturnType<typeof reference>>,exclude:boolean){
  const wanted=new Set([...text].filter(c=>alphabet.test(c)))
  const priority=(l:Line)=>l===line?0:Math.abs(l.baseline-line.baseline)+.04*Math.abs(l.x-line.x)
  const sources=view.lines.filter(l=>l.scan&&Math.abs(l.size-line.size)<.43*line.size&&
    l.text.length<=32&&[...l.text].some(c=>wanted.has(c))).sort((a,b)=>priority(a)-priority(b)).slice(0,100)
  const found=new Map<string,Candidate>()
  for(const source of sources){
    if(exclude&&source===line)continue
    const w=word(view,source,read)
    if(!w)continue
    for(const letter of w.letters){
      const c=letter.char
      if(!wanted.has(c))continue
      const t=ref(c)
      if(!t)continue
      const height=t.h*style.em/100,width=t.w*style.em/100
      const dy=Math.abs(letter.h-height),dx=Math.abs(letter.w-width)
      if(dy>Math.max(2,height*.17)||dx>Math.max(2.1,width*.28))continue
      const descent=letter.bottom-w.baseline
      if(Math.abs(descent-(t.h-t.ascent)*style.em/100)>Math.max(2.1,.11*style.em))continue
      const weight=Math.abs(density(letter)-t.density-style.weight)
      const mismatch=similarity(letter,t)
      if(mismatch>.32||weight>.21)continue
      const score=mismatch+weight*.42+(dy+.5*dx)/style.em*.7+
        (source===line?-.13:source.row&&source.row===line.row?-.06:Math.min(.04,priority(source)*.00017))
      if((found.get(c)?.score??Infinity)>score)found.set(c,{letter,descent:baselineChar.test(c)&&source!==line?0:descent,score})
    }
  }
  return found
}

// Missing characters use the chosen typeface at the measured size. Integrate
// the high-resolution coverage instead of splicing a sharp screen glyph into
// a soft scan. Keep each whole word together for scripts that require shaping.
function substitute(t:Template,em:number,weight:number){
  const w=Math.max(1,Math.round(t.w*em/100)),h=Math.max(1,Math.round(t.h*em/100))
  const mask=new Uint8ClampedArray((w+2)*(h+2))
  for(let y=0;y<h+2;y++)for(let x=0;x<w+2;x++){
    let sum=0
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
      const u=Math.floor((x-1.3+.4*j)*t.w/w),v=Math.floor((y-1.3+.4*i)*t.h/h)
      if(u>=0&&u<t.w&&v>=0&&v<t.h)sum+=t.mask[(v+1)*(t.w+2)+u+1]
    }
    const value=sum/25
    mask[y*(w+2)+x]=value*(1+clamp(weight*4,-.25,.75)*(1-value/255))
  }
  return {letter:{w,h,mask},descent:Math.round((t.h-t.ascent)*em/100)}
}
export type PrintedWord = {
  pieces:{letter:Shape;x:number;descent:number;before:number}[]
  width:number;ascent:number;descent:number;baseline:number;matched:number;total:number;gap:number
}
export function printedWord(view:Place,line:Line,d:Draft,css:string,text:string,read:Sampler,room:number):PrintedWord|undefined{
  if(d.usePrint===false||!printable.test(text)||text.length>96||d.italic)return
  const em=d.size*view.canvas.height/view.h
  if(em<10||em>110)return
  const c=document.createElement('canvas');c.width=160;c.height=160
  const g=c.getContext('2d',{willReadFrequently:true})!
  g.font=css
  const templates=new Map<string,Template|undefined>()
  const ref=(char:string)=>{
    if(!templates.has(char))templates.set(char,template(g,char))
    return templates.get(char)
  }
  // A previously edited word may be the only incorrect typeface on its row.
  // Rematching must not train on the very pixels the user wants to replace.
  const style=reference(view,line,read,ref,em,!!d.rematch)
  if(!style)return
  const choices=chooseLetters(view,line,text,read,ref,style,!!d.rematch)
  const pieces:PrintedWord['pieces']=[]
  let width=0,matched=0,ascent=0,descent=0,space=0
  const value=text.trim()
  for(const [i,char] of [...value].entries()){
    if(char===' '){space+=Math.round(.42*style.em);continue}
    const t=ref(char)
    if(!t)return
    const match=choices.get(char)
    const item=match||substitute(t,style.em,style.weight)
    if(match)matched++
    const glyph=item.letter
    const pair=value.slice(i-1,i+1)
    const before=width?space||style.pairs.get(pair)||style.gap:0
    space=0
    width+=before
    pieces.push({letter:glyph,x:width,descent:item.descent,before})
    ascent=Math.max(ascent,glyph.h-item.descent)
    descent=Math.max(descent,item.descent)
    width+=glyph.w
  }
  c.width=0
  if(!matched||width>8000)return
  // For a font-only correction the old character centres are useful anchors.
  // No ink from the replaced word is used. Reject squeezed or merged layouts.
  const original=value===line.text&&word(view,line,read)
  if(original&&original.letters.length===pieces.length){
    const positions:number[]=[]
    let cursor=original.left
    for(const [i,l] of original.letters.entries()){
      cursor+=l.gap
      positions.push(Math.round(cursor+(l.w-pieces[i].letter.w)/2))
      cursor+=l.w
    }
    const aligned=positions.map((x,i)=>x-positions[0])
    const extent=aligned.at(-1)!+pieces.at(-1)!.letter.w
    if(Math.abs(extent-width)<Math.max(4,width*.09)&&extent<=room+.01&&
      aligned.every((x,i)=>i===0||x>=aligned[i-1]+pieces[i-1].letter.w+1)){
      pieces.forEach((piece,i)=>{piece.x=aligned[i]})
      width=extent
    }
  }
  // Spend a small amount of tracking before resampling the actual letters.
  // Never remove the last gap or collapse a word boundary.
  const spare=width-Math.floor(room+.001)
  let removed=0
  const reducible=pieces.filter(piece=>piece.before>1&&piece.before<=style.gap*2)
  const tighten=Math.min(reducible.length,Math.max(0,spare))
  let visited=0
  for(const piece of pieces){
    if(tighten&&piece.before>1&&piece.before<=style.gap*2){
      removed=Math.round(++visited*tighten/reducible.length)
    }
    piece.x-=removed
  }
  return {pieces,width:width-removed,ascent,descent,baseline:style.baseline,matched,total:pieces.length,gap:style.gap}
}
// Draw the alpha samples at whole-pixel positions whenever space permits.
// The preview and export use this same canvas. Only the colour comes from
// the controls, never a rectangular patch of the donor's background.
export function paintPrint(ctx:CanvasRenderingContext2D,word:PrintedWord,x:number,y:number,width:number,color:string){
  const c=document.createElement('canvas')
  c.width=word.width+2;c.height=word.ascent+word.descent+2
  const g=c.getContext('2d')!,image=g.createImageData(c.width,c.height)
  const [r,green,b]=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16))
  for(const {letter,x:offset,descent} of word.pieces){
    const top=word.ascent+descent-letter.h
    for(let j=0;j<letter.h+2;j++)for(let i=0;i<letter.w+2;i++){
      const k=4*((top+j)*c.width+offset+i)
      image.data[k]=r;image.data[k+1]=green;image.data[k+2]=b
      image.data[k+3]=Math.max(image.data[k+3],letter.mask[j*(letter.w+2)+i])
    }
  }
  g.putImageData(image,0,0)
  ctx.drawImage(c,Math.round(x)-1,Math.round(y)-word.ascent-1,Math.round(width)+2,c.height)
  c.width=0
}
