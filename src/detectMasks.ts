import {box,pen} from './engine'
import type {Local} from './catalog'
import type {Mark,Point} from './sheetTools'
import type {PDFPageProxy} from 'pdfjs-dist'
import type {Worker} from 'tesseract.js'

type Rect={x0:number,y0:number,x1:number,y1:number}
type Word=Rect&{text:string}
const clamp=(n:number)=>Math.min(1,Math.max(0,n))
function mask(r:Rect,W:number,H:number,kind:'digits'|'qr'):Mark{
 return {kind,points:[{x:clamp(r.x0/W),y:clamp(r.y0/H)},{x:clamp(r.x1/W),y:clamp(r.y1/H)}]}
}
function union(words:Rect[]){
 return {x0:Math.min(...words.map(w=>w.x0)),x1:Math.max(...words.map(w=>w.x1)),y0:Math.min(...words.map(w=>w.y0)),y1:Math.max(...words.map(w=>w.y1))}
}
// Join split PDF runs on the same baseline. Number matching is deliberately
// local to one line and checks both boundaries, to avoid a partial match in a VID.
export function digitMasks(words:Word[],W:number,H:number){
 const rows:{items:Word[],y:number}[]=[]
 for(const w of words.sort((a,b)=>(a.y0+a.y1)-(b.y0+b.y1))){
  if(!w.text.trim()||w.x1<=w.x0||w.y1<=w.y0)continue
  const cy=(w.y0+w.y1)/2,row=rows.at(-1)
  if(row&&Math.abs(cy-row.y)<(w.y1-w.y0)*.5)row.items.push(w)
  else rows.push({items:[w],y:cy})
 }
 const marks:Mark[]=[]
 for(const {items} of rows){
  const chars:Word[]=[]
  for(const w of items.sort((a,b)=>a.x0-b.x0)){
   const width=(w.x1-w.x0)/w.text.length,prev=chars.at(-1)
   if(prev&&w.x0>prev.x1+Math.max(3,width*.25))chars.push({...w,text:w.x0-prev.x1>(w.y1-w.y0)*2?'|':' '})
   for(let i=0;i<w.text.length;i++)chars.push({text:w.text[i],x0:w.x0+width*i,x1:w.x0+width*(i+1),y0:w.y0,y1:w.y1})
  }
  const line=chars.map(c=>c.text).join('').replace(/[०-९]/g,v=>String(v.charCodeAt(0)-2406))
  for(const match of line.matchAll(/(?<!\d)(\d(?:[\s-]*\d){7})[\s-]*(\d(?:[\s-]*\d){3})(?!\d)/g)){
   const selected=chars.slice(match.index!,match.index!+match[1].length).filter(c=>/[\d०-९]/.test(c.text))
   const r=union(selected),h=r.y1-r.y0
   const next=chars[match.index!+match[0].length-match[2].length]
   const end=Math.max(r.x1+.04*h,Math.min(r.x1+.2*h,(r.x1+next.x0)/2))
   marks.push(mask({x0:r.x0-.24*h,x1:end,y0:r.y0-.21*h,y1:r.y1+.21*h},W,H,'digits'))
  }
 }
 return marks
}
export async function pdfDigits(page:PDFPageProxy){
 const {Util}=await import('pdfjs-dist')
 const vp=page.getViewport({scale:1})
 const content=await page.getTextContent(),words:Word[]=[]
 const g=document.createElement('canvas').getContext('2d')!
 g.font='100px Arial,sans-serif'
 for(const item of content.items){
  if(!('str' in item)||!item.str.trim()||!item.width)continue
  const [a,b,c,d,x,y]=Util.transform(vp.transform,item.transform)
  const h=Math.hypot(c,d)
  if(Math.abs(b)>.08*Math.abs(a)||a<0)continue
  const scaled=item.width/Math.max(1,g.measureText(item.str).width)
  for(const m of item.str.matchAll(/\S+/g)){
   const offset=m.index||0,x0=x+scaled*g.measureText(item.str.slice(0,offset)).width
   words.push({x0,x1:x0+scaled*g.measureText(m[0]).width,y0:y-h,y1:y+h*.27,text:m[0]})
  }
 }
 return digitMasks(words,vp.width,vp.height)
}
export async function scanDigits(worker:Worker,c:HTMLCanvasElement){
 const {data}=await worker.recognize(c,{}, {blocks:true,text:false})
 const words:Word[]=[]
 for(const block of data.blocks||[])for(const par of block.paragraphs)for(const line of par.lines)for(const word of line.words){
  if(word.symbols?.length)for(const ch of word.symbols)words.push({...ch.bbox,text:ch.text})
  else words.push({...word.bbox,text:word.text})
 }
 return digitMasks(words,c.width,c.height)
}
const contains=(marks:Mark[],p:Point)=>marks.some(m=>m.points[0].x<=p.x&&m.points[1].x>=p.x&&m.points[0].y<=p.y&&m.points[1].y>=p.y)
// A secure code may be too dense to decode. Look for the three aligned QR
// finder rings by intersecting horizontal and vertical 1:1:3:1:1 runs.
function findRings(p:Uint8ClampedArray,w:number,h:number){
 const black=(x:number,y:number)=>{const k=(x+y*w)*4;return p[k]+p[k+1]*2+p[k+2]<508}
 const test=(v:number[])=>{
  const m=v.reduce((s,n)=>s+n,0)/7
  return m>=1&&[0,1,3,4].every(i=>Math.abs(m-v[i])<=m*.65)&&Math.abs(v[2]-3*m)<m*1.18?m:0
 }
 const rings:{x:number,y:number,m:number,count:number}[]=[]
 for(let y=0;y<h;y+=2){
  let ink=false,start=0
  const runs:number[]=[]
  for(let x=0;x<w;x++){
   if(ink===black(x,y))continue
   runs.push(x-start);start=x;ink=!ink
   if(runs.length>5)runs.shift()
   if(ink||runs.length!==5)continue
   const m=test(runs)
   if(!m)continue
   const cx=Math.round(x-runs[4]-runs[3]-runs[2]/2)
   const vert=[0,0,0,0,0]
   for(const dy of [-1,1]){
    let j=2
    for(let yy=y+(dy===1?1:0);yy>=0&&yy<h&&Math.abs(yy-y)<8*m;yy+=dy){
     if(black(cx,yy)!==(j%2===0))j+=dy
     if(j<0||j>4)break
     vert[j]++
    }
   }
   const mv=test(vert)
   if(!mv||Math.abs(m-mv)>m*.45||rings.length>650)continue
   const found=rings.find(r=>Math.abs(r.x-cx)<m&&Math.abs(r.y-y)<2.7*m)
   if(found){found.y=(found.y*found.count+y)/(found.count+1);found.count++}
   else rings.push({x:cx,y,m,count:1})
  }
 }
 return rings.filter(r=>r.count>=Math.max(2,r.m*.55)).sort((a,b)=>b.count-a.count).slice(0,55)
}
export async function qrMasks(source:HTMLCanvasElement,t:Local){
 const {default:jsQR}=await import('jsqr')
 const factor=Math.min(1,2000/Math.max(source.width,source.height))
 const w=Math.max(1,Math.round(source.width*factor)),h=Math.max(1,Math.round(source.height*factor))
 const c=box(w,h,t),g=pen(c)
 g.drawImage(source,0,0,w,h)
 const marks:Mark[]=[]
 function register(points:Point[],margin:number){
  const r=union(points.map(p=>({x0:p.x,x1:p.x,y0:p.y,y1:p.y})))
  const m=mask({x0:r.x0-margin,x1:r.x1+margin,y0:r.y0-margin,y1:r.y1+margin},w,h,'qr')
  marks.push(m);g.fillStyle='white';g.fillRect(r.x0-margin,r.y0-margin,r.x1-r.x0+margin*2,r.y1-r.y0+margin*2)
 }
 for(let n=0;n<12;n++){
  const loc=jsQR(g.getImageData(0,0,w,h).data,w,h,{inversionAttempts:'dontInvert'})?.location
  if(!loc)break
  register([loc.topLeftCorner,loc.topRightCorner,loc.bottomLeftCorner,loc.bottomRightCorner],5)
 }
 const rings=findRings(g.getImageData(0,0,w,h).data,w,h)
 for(const a of rings){
  if(contains(marks,{x:a.x/w,y:a.y/h}))continue
  const candidates=rings.filter(r=>r!==a&&Math.abs(r.m-a.m)<a.m*.42)
  for(const b of candidates){
   const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)
   if(len<a.m*12||len>a.m*205)continue
   const d=candidates.find(r=>Math.hypot(r.x-a.x+dy,r.y-a.y-dx)<.095*len)
   if(!d)continue
   register([a,b,d,{x:b.x+d.x-a.x,y:b.y+d.y-a.y}],Math.max(a.m,b.m,d.m)*5)
   break
  }
 }
 c.width=0
 return marks
}
