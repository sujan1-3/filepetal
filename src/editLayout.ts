import type {Line, Rect} from './editCanvas'
import type {TextRun} from './textEdit'

const key = (s:string) => s.trim().replace(/\s+/g,' ')
const horizontal = (a:Line,b:Line) => a.x-b.x

function joined(words:Line[]):Line {
  if(words.length===1)return words[0]
  const first=words[0],last=words.at(-1)!
  const top=Math.min(...words.map(w=>w.y)),bottom=Math.max(...words.map(w=>w.y+w.h))
  return {x:first.x,y:top,w:last.x+last.w-first.x,h:bottom-top,baseline:first.baseline,
    text:words.map(w=>w.text).join(' '),family:first.family,size:Math.max(...words.map(w=>w.size)),
    scan:true,words,limits:{
      x:first.limits!.x,w:last.limits!.x+last.limits!.w-first.limits!.x,
      y:Math.max(...words.map(w=>w.limits!.y)),
      h:Math.min(...words.map(w=>w.limits!.y+w.limits!.h))-Math.max(...words.map(w=>w.limits!.y))
    }}
}

// Keep separate columns apart and bound each word by the gap to its neighbours.
// The source order of OCR words can be quite different from the reading order.
function rows(scans:Line[],width:number,height:number) {
  const bands:Line[][]=[]
  for(const word of scans.sort((a,b)=>a.baseline-b.baseline||horizontal(a,b))){
    const band=bands.at(-1),first=band?.[0]
    if(band&&first&&word.baseline-first.baseline<=Math.min(word.size,first.size)*.27)band.push(word)
    else bands.push([word])
  }
  // A letterhead and a second column often have overlapping baselines.
  // Only a line above or below the same horizontal span can bound this word.
  function neighbor(word:Line,index:number,step:number){
    for(let i=index+step;i>=0&&i<bands.length&&Math.abs(i-index)<12;i+=step){
      if(Math.abs(bands[i][0].baseline-word.baseline)>word.size*2)break
      const other=bands[i].find(b=>b.x<word.x+word.w&&b.x+b.w>word.x)
      if(other)return other.baseline
    }
  }
  for(const [index,band] of bands.entries()){
    band.sort(horizontal)
    let group:Line[]=[]
    function finish(){
      if(group.length>1){
        const row=joined(group)
        for(const word of group)word.row=row
      }
      group=[]
    }
    for(const [i,line] of band.entries()){
      const {x,baseline,size,w}=line,prev=band[i-1],next=band[i+1]
      const padding=Math.min(5,size*.27)
      const left=Math.max(0,x-padding,prev?(prev.x+prev.w+x)/2:0)
      const right=Math.min(width,x+w+padding,next?(next.x+x+w)/2:width)
      const before=neighbor(line,index,-1),after=neighbor(line,index,1)
      const top=Math.max(0,baseline-size*1.07,before?before+(baseline-before)*.22:0)
      const bottom=Math.min(height,baseline+size*.36,after?baseline+(after-baseline)*.22:height)
      line.limits={x:left,y:top,w:Math.max(.5,right-left),h:Math.max(.5,bottom-top)}
      if(prev && (x-prev.x-prev.w>Math.max(prev.size,size)*1.55 || group.length>=120))finish()
      group.push(line)
    }
    finish()
  }
  return bands.flat()
}

type Convert=(x:number,y:number)=>number[]
export function matchLines(lines:Line[],runs:TextRun[],convert:Convert,unit:number,width:number,height:number,hasImage:boolean) {
  const keyed=new Map<string,TextRun[]>()
  const scans:Line[]=[]
  for(const run of runs){
    const {position:p}=run
    if(run.hidden&&p&&hasImage){
      const [x,y]=convert(p.x,p.y),size=p.height*unit,w=p.width*unit
      if(x>=0&&y>=0&&x<width&&y<height&&w>0&&size>=1&&size<=1000){
        scans.push({x,y:y-.84*size,w:Math.min(w,width-x),h:size*1.06,baseline:y,size,
          family:'sans-serif',text:key(run.text),scan:true,run})
      }
    }
    const k=key(run.text)
    const group=keyed.get(k)
    if(group)group.push(run)
    else keyed.set(k,[run])
  }
  const counts=new Map<string,number>()
  for(const line of lines){
    const k=key(line.text)
    counts.set(k,(counts.get(k)||0)+1)
  }
  // Limit comparisons on pages made of thousands of identical labels.
  const anchors=new Map<number,Line[]>()
  for(const scan of scans){
    const bin=Math.floor(scan.baseline/2)
    if(!anchors.has(bin))anchors.set(bin,[])
    anchors.get(bin)!.push(scan)
  }
  const ordinary:Line[]=[]
  for(const line of lines){
    const k=key(line.text),group=keyed.get(k)||[]
    // pdf.js may merge several words, even when the PDF has a separate text
    // matrix for each one. Expose the positioned OCR words once, in full.
    let covered=false
    if(scans.length){
      const bin=Math.floor(line.baseline/2)
      for(let j=bin-1;j<=bin+1&&!covered;j++)covered=!!anchors.get(j)?.some(s=>
        Math.abs(s.baseline-line.baseline)<1.1 && s.x<line.x+line.w && s.x+s.w>line.x &&
        (s.text.startsWith(k)||k.startsWith(s.text)||Math.abs(s.x-line.x)<1))
    }
    if(covered)continue
    const matching=group.length>512?[]:group.filter(run=>{
      const p=run.position
      if(!p)return false
      const [x,y]=convert(p.x,p.y)
      return Math.abs(x-line.x)<1 && Math.abs(y-line.baseline)<1
    })
    const run=matching.length===1?matching[0]:group.length===1&&counts.get(k)===1&&!group[0].position?group[0]:undefined
    if(run&&!run.hidden)line.run=run
    ordinary.push(line)
  }
  return [...ordinary,...rows(scans,width,height)].sort((a,b)=>a.baseline-b.baseline||horizontal(a,b))
}

export function searchLines(lines:Line[]) {
  return [...new Set(lines.map(line=>line.row||line))]
}

// Changing one word in the line editor should leave its neighbours' printed
// pixels and searchable text intact. Allow room to reflow a longer insertion.
export function changedSpan(line:Line,text:string) {
  if(!line.words)return {target:line,text}
  const words=line.words,after=text.trim().split(/\s+/)
  let i=0,j=0
  while(i<words.length&&words[i].text===after[i])i++
  while(i+j<words.length&&i+j<after.length&&words[words.length-j-1].text===after[after.length-j-1])j++
  const slice=()=>after.slice(i,after.length-j).join(' ')
  const original=()=>words.slice(i,words.length-j)
  while((i||j)&&(i+j===words.length||slice().length>original().map(w=>w.text).join(' ').length*1.3)){
    if(j)j--
    else i--
  }
  return {target:joined(original()),text:slice()}
}

export function clip(rect:Rect,w:number,h:number){
  const x=Math.max(0,Math.min(w-1,Math.floor(rect.x))),y=Math.max(0,Math.min(h-1,Math.floor(rect.y)))
  return {x,y,w:Math.max(1,Math.min(w,Math.ceil(rect.x+rect.w))-x),h:Math.max(1,Math.min(h,Math.ceil(rect.y+rect.h))-y)}
}
