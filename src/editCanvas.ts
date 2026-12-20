import { PDFDocument,degrees,StandardFonts,rgb } from 'pdf-lib'
import {type Local} from './catalog'
import {box,encode,pen} from './engine'
import {view} from './pdf'
import {inspectText,replaceText,type TextRun} from './textEdit'
import {clip,matchLines} from './editLayout'
import {paintScan,type ScanPlan} from './scanText'
export type Rect={x:number;y:number;w:number;h:number}
export type Line=Rect&{
 text:string;run?:TextRun;family:string;size:number;baseline:number
 scan?:boolean;limits?:Rect;row?:Line;words?:Line[]
}
export type Point={x:number;y:number;newStroke?:boolean}
export type Place={w:number;h:number;lines:Line[];total:number;canvas:HTMLCanvasElement;origin:number[];angle:number;unit:number}
export type Mode='edit'|'type'|'highlight'|'ink'|'rect'|'image'
export type Draft={mode:Mode;line?:Line;path:Point[];text:string;color:string;bg:string;size:number;family:string;bold:boolean;italic:boolean;shift:number;usePrint?:boolean;rematch?:boolean;picture?:ImageBitmap}
export async function readForEdit(bytes:Uint8Array,pageNum:number,t:Local):Promise<Place>{
 const d=await view(new Blob([new Uint8Array(bytes)],{type:'application/pdf'}))
 try{
  const page=await d.getPage(pageNum),v=page.getViewport({scale:1}),w=v.width,h=v.height
  const viewport=page.getViewport({scale:Math.min(2.3,2200/Math.max(w,h))})
  const c=box(Math.max(1,Math.round(viewport.width)),Math.max(1,Math.round(viewport.height)),t)
  await page.render({canvas:c,viewport,background:'white'}).promise
  const [content,runs]=await Promise.all([page.getTextContent(),inspectText(bytes,pageNum).catch(()=>[] as TextRun[])])
  let hasImage=false
  if(!v.rotation&&runs.some(run=>run.hidden)){
   const {OPS}=await import('pdfjs-dist')
   const images=new Set<number>([OPS.paintImageXObject,OPS.paintInlineImageXObject,OPS.paintImageXObjectRepeat])
   hasImage=(await page.getOperatorList()).fnArray.some(op=>images.has(op))
  }
  const items:Line[]=[]
  for(const m of content.items){
   if(!('str' in m)||!m.str.trim()||!m.width)continue
   const a=m.transform,[x,y]=v.convertToViewportPoint(a[4],a[5])
   const angle=Math.atan2(a[1],a[0])-v.rotation*Math.PI/180
   if(Math.abs(Math.sin(angle))>.01||Math.cos(angle)<.99)continue
   const size=Math.hypot(a[2],a[3])*page.userUnit
   if(size<1||size>1000||x>w||y<0)continue
   const style=content.styles[m.fontName]
   const top=y-(style?.ascent||.84)*size
   items.push({text:m.str,x,y:top,w:m.width*page.userUnit,h:size*1.08,size,baseline:y,family:style?.fontFamily||'sans-serif'})
  }
  const lines=matchLines(items,runs,(x,y)=>v.convertToViewportPoint(x,y),page.userUnit,w,h,hasImage)
  return {w,h,lines,total:d.numPages,canvas:c,angle:v.rotation,origin:v.convertToPdfPoint(0,h),unit:page.userUnit}
 }finally{await d.loadingTask.destroy()}
}
// Use blank space on the same baseline before compressing a replacement.
// Stop at the first printed mark, neighbouring text box or the page margin.
export function rightRoom(view:Place,line:Line){
  if(view.angle||!line.run?.position||line.w<1||line.text.trimEnd()!==line.text)return 1
  const {canvas,w,h}=view,sx=canvas.width/w,sy=canvas.height/h
  const end=line.x+line.w,gap=Math.max(2,line.size*.3)
  let limit=w-gap
  for(const other of view.lines){
    if(other===line||other.x+other.w<=end||other.y+other.h<=line.y||other.y>=line.y+line.h)continue
    limit=Math.min(limit,other.x-gap)
  }
  if(limit<=end+gap)return 1
  // An italic glyph can extend a little past its advance width.
  const overhang=Math.min(gap*.75,/italic|oblique/i.test(line.run.font)?line.size*.19:1)
  const x0=Math.ceil((end+overhang)*sx),x1=Math.floor(limit*sx)
  const y0=Math.max(0,Math.floor(line.y*sy)),y1=Math.min(canvas.height,Math.ceil((line.y+line.h)*sy))
  if(x0<0||x0>=x1||y1<=y0)return 1
  const {data}=canvas.getContext('2d')!.getImageData(x0,y0,x1-x0,y1-y0)
  for(let x=0;x<x1-x0;x++)for(let y=0;y<y1-y0;y++){
    const i=(y*(x1-x0)+x)*4
    if(Math.min(data[i],data[i+1],data[i+2])<245){
      return Math.max(1,((x0+x)/sx-gap-line.x)/line.w)
    }
  }
  return (limit-line.x)/line.w
}
export function nativeChange(bytes:Uint8Array,page:number,run:TextRun,text:string,room:number){
 return replaceText(bytes,[{page,before:run.text,after:text,occurrence:run.occurrence,room}])
}
// Keep the selected print legible even when the page is above a phone keyboard.
export function scanDetail(out:HTMLCanvasElement,v:Place,layer:HTMLCanvasElement,line:Line,plan?:ScanPlan){
  const sx=v.canvas.width/v.w,sy=v.canvas.height/v.h
  const area=plan?.area??{x:line.x*sx,y:line.y*sy,w:line.w*sx,h:line.h*sy}
  const r=clip({x:area.x-4,y:area.y-4,w:area.w+8,h:area.h+8},layer.width,layer.height)
  out.width=r.w;out.height=r.h
  const ctx=pen(out)
  ctx.drawImage(v.canvas,-r.x,-r.y)
  ctx.drawImage(layer,-r.x,-r.y)
}
// Render the same PDF bytes we would save. Browser CSS font aliases do not
// describe the face, kerning, colours or transforms in a PDF content stream.
export async function nativePreview(bytes:Uint8Array,n:number,v:Place,t:Local){
 const d=await view(new Blob([new Uint8Array(bytes)],{type:'application/pdf'}))
 try{
  const page=await d.getPage(n),viewport=page.getViewport({scale:Math.min(2.3,2200/Math.max(v.w,v.h))})
  const c=box(v.canvas.width,v.canvas.height,t)
  await page.render({canvas:c,viewport,background:'white'}).promise
  return c
 }finally{await d.loadingTask.destroy()}
}
export function paint(c:HTMLCanvasElement,v:Place,d:Draft,scan?:ScanPlan){
 const g=pen(c)
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height)
 const p=d.path[0];if(!p)return
 const q=d.path.at(-1)!
 g.save();g.scale(c.width/v.w,c.height/v.h)
 g.strokeStyle=d.color;g.fillStyle=d.color;g.lineWidth=d.size;g.lineJoin='round';g.lineCap='round'
 if(d.mode==='ink'){
   g.beginPath();g.moveTo(p.x,p.y)
   for(const a of d.path){if(a.newStroke)g.moveTo(a.x,a.y);else g.lineTo(a.x,a.y)}
   g.stroke()
 }else if(d.mode==='highlight'||d.mode==='rect'){
   if(d.mode==='highlight'){g.globalAlpha=.38;g.fillRect(p.x,p.y,q.x-p.x,q.y-p.y)}
   else g.strokeRect(p.x,p.y,q.x-p.x,q.y-p.y)
 }else if(d.mode==='image'){
   if(d.picture)g.drawImage(d.picture,p.x,p.y,d.size,d.size*d.picture.height/d.picture.width)
 }else if(scan){
   paintScan(g,d,scan)
 }else {
   if(d.line){g.fillStyle=d.bg;g.fillRect(d.line.x,d.line.y,d.line.w,d.line.h);g.fillStyle=d.color}
   g.font=(d.italic?'italic ':'')+(d.bold?'bold ':'')+d.size+'px '+d.family+', "Noto Sans Devanagari Variable", sans-serif'
   g.textBaseline='alphabetic'
   g.fillText(d.text,p.x,(d.line?.baseline??(p.y+d.size*.84))+d.shift,Math.max(1,d.line?.w||v.w-p.x))
 }
 g.restore()
}
export async function overlay(bytes:Uint8Array,n:number,c:HTMLCanvasElement,v:Place,d:Draft,scan?:ScanPlan){
 const input=scan&&!scan.issue?await replaceText(bytes,scan.changes.map(change=>({...change,page:n}))):bytes
 const doc=await PDFDocument.load(input,{updateMetadata:false})
 const page=doc.getPage(n-1),rotate=degrees(v.angle)
 const {origin:[x,y],unit}=v
 const family=d.family==='serif'?(d.bold?StandardFonts.TimesRomanBold:StandardFonts.TimesRoman):d.family==='monospace'?(d.bold?StandardFonts.CourierBold:StandardFonts.Courier):(d.bold?StandardFonts.HelveticaBold:StandardFonts.Helvetica)
 let drawn=false
 if(d.mode==='type'&&/^[\x20-\x7e]+$/.test(d.text)){
   const font=await doc.embedFont(family),p=d.path[0],size=d.size/unit,a=v.angle*Math.PI/180,u=p.x/unit,b=(v.h-p.y-d.size*.84)/unit
   if(font.widthOfTextAtSize(d.text,size)<=(v.w-p.x)/unit){
     const colors=[1,3,5].map(i=>parseInt(d.color.slice(i,i+2),16)/255)
     page.drawText(d.text,{font,size,x:x+u*Math.cos(a)-b*Math.sin(a),y:y+u*Math.sin(a)+b*Math.cos(a),color:rgb(colors[0],colors[1],colors[2]),rotate})
     drawn=true
   }
 }
 if(scan&&!v.angle){
  // Add only the local patch. The original scan and every neighbouring mark
  // stay at source resolution, even after repeated edits.
  const sx=c.width/v.w,sy=c.height/v.h,{area}=scan
  const patch=document.createElement('canvas')
  patch.width=area.w;patch.height=area.h
  // Integer-aligned opaque edges avoid dark fringes from PDF soft masks.
  patch.getContext('2d',{alpha:false})!.drawImage(c,-area.x,-area.y)
  const image=await doc.embedPng(await (await encode(patch,'png')).arrayBuffer())
  page.drawImage(image,{x:x+area.x/sx/unit,y:y+(c.height-area.y-area.h)/sy/unit,width:area.w/sx/unit,height:area.h/sy/unit})
  patch.width=0
 }else if(!drawn){
  const image=await doc.embedPng(await (await encode(c,'png')).arrayBuffer())
  page.drawImage(image,{x,y,width:v.w/unit,height:v.h/unit,rotate})
 }
 return doc.save({updateFieldAppearances:false,addDefaultPage:false})
}
