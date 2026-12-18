import { PDFDocument,degrees,StandardFonts,rgb } from 'pdf-lib'
import {type Local} from './catalog'
import {box,encode,pen} from './engine'
import {view} from './pdf'
import {inspectText,type TextRun} from './textEdit'
export type Rect={x:number;y:number;w:number;h:number}
export type Line=Rect&{text:string;run?:TextRun;family:string;size:number}
export type Point={x:number;y:number;newStroke?:boolean}
export type Place={w:number;h:number;lines:Line[];total:number;canvas:HTMLCanvasElement;origin:number[];angle:number;unit:number}
export type Mode='edit'|'type'|'highlight'|'ink'|'rect'|'image'
export type Draft={mode:Mode;line?:Line;path:Point[];text:string;color:string;bg:string;size:number;family:string;bold:boolean;picture?:ImageBitmap}
export async function readForEdit(bytes:Uint8Array,pageNum:number,t:Local):Promise<Place>{
 const d=await view(new Blob([new Uint8Array(bytes)],{type:'application/pdf'}))
 try{
  const page=await d.getPage(pageNum),v=page.getViewport({scale:1}),w=v.width,h=v.height
  const viewport=page.getViewport({scale:Math.min(2.3,2200/Math.max(w,h))})
  const c=box(Math.max(1,Math.round(viewport.width)),Math.max(1,Math.round(viewport.height)),t)
  await page.render({canvas:c,viewport,background:'white'}).promise
  const [content,runs]=await Promise.all([page.getTextContent(),inspectText(bytes,pageNum).catch(()=>[] as TextRun[])])
  const lines:Line[]=[],key=(a:string)=>a.trim().replace(/\s+/g,' ')
  const map=new Map<string,TextRun[]>()
  for(const r of runs){const k=key(r.text);if(!map.has(k))map.set(k,[]);map.get(k)!.push(r)}
  const counted=new Map<string,number>()
  for(const m of content.items)if('str' in m&&m.str.trim()){const k=key(m.str);counted.set(k,(counted.get(k)||0)+1)}
  for(const m of content.items){
   if(!('str' in m)||!m.str.trim()||!m.width)continue
   const a=m.transform,[x,y]=v.convertToViewportPoint(a[4],a[5])
   const angle=Math.atan2(a[1],a[0])-v.rotation*Math.PI/180
   if(Math.abs(Math.sin(angle))>.01||Math.cos(angle)<.99)continue
   const size=Math.hypot(a[2],a[3])*page.userUnit
   if(size<1||size>1000||x>w||y<0)continue
   const style=content.styles[m.fontName],k=key(m.str),group=map.get(k)||[]
   const run=group.length===1&&counted.get(k)===1?group[0]:undefined
   const top=y-(style?.ascent||.84)*size
   lines.push({text:m.str,x,y:top,w:m.width*page.userUnit,h:size*1.08,size,run,family:style?.fontFamily||'sans-serif'})
  }
  return {w,h,lines,total:d.numPages,canvas:c,angle:v.rotation,origin:v.convertToPdfPoint(0,h),unit:page.userUnit}
 }finally{await d.loadingTask.destroy()}
}
export function paint(c:HTMLCanvasElement,v:Place,d:Draft){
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
 }else {
   if(d.line){g.fillStyle=d.bg;g.fillRect(d.line.x,d.line.y,d.line.w,d.line.h);g.fillStyle=d.color}
   g.font=(d.bold?'bold ':'')+d.size+'px '+d.family+', "Noto Sans Devanagari Variable", sans-serif'
   g.textBaseline='alphabetic'
   g.fillText(d.text,p.x,p.y+d.size*.84,Math.max(1,d.line?.w||v.w-p.x))
 }
 g.restore()
}
export async function overlay(bytes:Uint8Array,n:number,c:HTMLCanvasElement,v:Place,d:Draft){
 const doc=await PDFDocument.load(bytes,{updateMetadata:false})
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
 if(!drawn){
  const image=await doc.embedPng(await (await encode(c,'png')).arrayBuffer())
  page.drawImage(image,{x,y,width:v.w/unit,height:v.h/unit,rotate})
 }
 return doc.save({updateFieldAppearances:false,addDefaultPage:false})
}
