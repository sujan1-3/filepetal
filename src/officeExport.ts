import {view,render,ranges} from './pdf'
import {type Local,type Output,stem} from './catalog'
import {fail,encode} from './engine'
import {type Job,step,fileOf} from './officeTypes'
import type {PDFDocumentProxy} from 'pdfjs-dist'
export type Part={text:string,x:number,y:number,end:number,pt:number}
type Row=Part[]
// Project PDF text into displayed coordinates, group baselines, then keep large gaps as column boundaries.
async function lines(doc:PDFDocumentProxy,n:number){
 const p=await doc.getPage(n),v=p.getViewport({scale:1}),tokens:Part[]=[]
 for(const item of (await p.getTextContent()).items){
  if(!('str' in item)||!item.str.trim())continue
  const [x,y]=v.convertToViewportPoint(item.transform[4],item.transform[5])
  tokens.push({text:item.str.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').trim(),x,y,end:x+item.width,pt:Math.max(4,Math.min(180,item.height||11))})
 }
 const rows:Row[]=[]
 for(const token of tokens.sort((a,b)=>a.y-b.y||a.x-b.x)){
  const last=rows.at(-1)
  if(last&&Math.abs(last[0].y-token.y)<=Math.max(2,Math.min(last[0].pt,token.pt)*.35))last.push(token)
  else rows.push([token])
 }
 for(const row of rows)row.sort((a,b)=>a.x-b.x)
 p.cleanup()
 return {rows,w:v.width,h:v.height}
}
function cells(row:Row,gap:number):Part[]{
 const result:Row=[]
 for(const a of row){
  const prev=result.at(-1)
  if(!prev||a.x-prev.end>=gap)result.push({...a})
  else{
   prev.text+=(a.x-prev.end>Math.min(a.pt,prev.pt)*.13?' ':'')+a.text
   prev.end=Math.max(prev.end,a.end)
  }
 }
 return result
}
export function table(rows:Row[],gap:number,recognize:boolean){
 const grouped=rows.map(r=>cells(r,gap))
 const anchors:number[]=[]
 for(const part of grouped.flat().sort((a,b)=>a.x-b.x)){
  if(!anchors.length||part.x-anchors.at(-1)!>Math.max(9,gap*.85))anchors.push(part.x)
 }
 return grouped.map(row=>{
  const out:(string|number)[]=[]
  for(const p of row){
   let cell=anchors.findIndex(x=>Math.abs(x-p.x)<=Math.max(9,gap*.85))
   cell=Math.max(out.length,cell)
   while(out.length<cell)out.push('')
   const v=p.text
   const numeric=/^-?(?:0|[1-9]\d{0,13})(?:\.\d+)?$/.test(v)&&v.replace(/\D/g,'').length<16
   out.push(recognize&&numeric?Number(v):v)
  }
  return out
 })
}
export async function inspectSource(f:File,n:number,t:Local){
 const d=await view(f)
 try{
  const a=await lines(d,Math.min(n,d.numPages)),{c}=await render(d,Math.min(n,d.numPages),2,t,820)
  const pic=c.toDataURL('image/jpeg',.88);c.width=0
  return {total:d.numPages,pic,rows:a.rows}
 }finally{await d.loadingTask.destroy()}
}
function empty(t:Local):never{
 return fail(t('No selectable text found. Use OCR first or choose page images.','चुनने योग्य टेक्स्ट नहीं मिला। पहले OCR चलाएँ या पन्ने की इमेज चुनें।'))
}
const lineText=(r:Row)=>cells(r,15).map(x=>x.text).join('    ')
const summary=(j:Job,n:number)=>n+j.t(' pages',' पन्ने')
const warning=(j:Job,miss:number[])=>miss.length?j.t('No text on pages ','इन पन्नों पर टेक्स्ट नहीं ')+miss.join(', ')+j.t('. Try OCR.','। OCR आज़माएँ।'):undefined
async function word(j:Job,d:PDFDocumentProxy,indices:number[]):Promise<Output>{
 const {Document,Packer,Paragraph,TextRun,ImageRun}=await import('docx')
 const sections=[],miss:number[]=[],images=j.o.mode==='image'
 let pixelCount=0
 for(const [i,k] of indices.entries()){
  step(j,i+1,indices.length)
  const {rows,w,h}=await lines(d,k+1)
  const body=[],margin=images?0:660
  const width=Math.round(w*20),height=Math.round(h*20)
  if(images){
   const {c}=await render(d,k+1,4,j.t,j.o.quality)
   pixelCount+=c.width*c.height
   if(pixelCount>95000000)fail(j.t('Choose fewer pages or a smaller resolution.','कम पन्ने या छोटा रिज़ॉल्यूशन चुनें।'))
   const data=new Uint8Array(await (await encode(c,'jpeg',.94)).arrayBuffer());c.width=0
   body.push(new Paragraph({spacing:{before:0,after:0},children:[new ImageRun({type:'jpg',data,transformation:{width:Math.round(w*4/3),height:Math.round(h*4/3)},floating:{horizontalPosition:{relative:'page',offset:0},verticalPosition:{relative:'page',offset:0},behindDocument:true}})]}))
  }else{
   if(!rows.length)miss.push(k+1)
   for(const row of rows){
    const font=Math.max(...row.map(x=>x.pt))
    body.push(new Paragraph({spacing:{before:0,after:60},children:[new TextRun({text:lineText(row),size:Math.round(Math.min(35,Math.max(8,font))*2),bold:font>=17})]}))
   }
   if(!rows.length)body.push(new Paragraph(''))
  }
  sections.push({properties:{page:{size:{width:Math.min(width,height),height:Math.max(width,height),orientation:w>h?'landscape' as const:'portrait' as const},margin:{top:margin,right:margin,bottom:margin,left:margin,header:0,footer:0}}},children:body})
 }
 if(miss.length===indices.length)empty(j.t)
 const blob=await Packer.toBlob(new Document({creator:'FilePetal',sections}))
 return {blob:fileOf(blob,stem(j.file.name),'docx'),name:stem(j.file.name)+'.docx',info:summary(j,indices.length),notice:warning(j,miss)}
}
async function deck(j:Job,d:PDFDocumentProxy,indices:number[]):Promise<Output>{
 const PPT=(await import('pptxgenjs')).default,doc=new PPT(),miss:number[]=[]
 doc.author='FilePetal';doc.title='Presentation'
 const first=(await d.getPage(indices[0]+1)).getViewport({scale:1})
 const w=10,h=Math.min(32,Math.max(2,w*first.height/first.width))
 doc.defineLayout({name:'CUSTOM',width:w,height:h});doc.layout='CUSTOM'
 for(const [i,k] of indices.entries()){
  step(j,i+1,indices.length)
  const a=await lines(d,k+1),slide=doc.addSlide()
  const scale=Math.min(w/a.w,h/a.h),offX=(w-scale*a.w)/2,offY=(h-scale*a.h)/2
  if(j.o.mode==='image'){
   const {c}=await render(d,k+1,4,j.t,j.o.quality)
   slide.addImage({data:c.toDataURL('image/jpeg',.94),x:offX,y:offY,w:a.w*scale,h:a.h*scale})
   c.width=0
  }else{
   if(!a.rows.length)miss.push(k+1)
   for(const r of a.rows)for(const p of cells(r,18)){
    const fs=Math.max(3,p.pt*scale*72)
    slide.addText(p.text,{x:Math.max(0,offX+p.x*scale),y:Math.max(0,offY+(p.y-p.pt)*scale),w:Math.max(.15,Math.min(a.w-p.x,(p.end-p.x)*1.12+6)*scale),h:p.pt*1.35*scale,fontSize:fs,margin:0,fit:'shrink',wrap:false,valign:'middle',color:'242339',fontFace:'Arial'})
   }
  }
 }
 if(miss.length===indices.length)empty(j.t)
 const blob=await doc.write({outputType:'blob',compression:true}) as Blob
 return {blob:fileOf(blob,stem(j.file.name),'pptx'),name:stem(j.file.name)+'.pptx',info:indices.length+j.t(' slides',' स्लाइड'),notice:warning(j,miss)}
}
async function excel(j:Job,d:PDFDocumentProxy,indices:number[]):Promise<Output>{
 const x=await import('@e965/xlsx'),wb=x.utils.book_new()
 const miss:number[]=[],combined:(number|string)[][]=[]
 function add(data:(string|number)[][],title:string){
  const ws=x.utils.aoa_to_sheet(data)
  const widths:number[]=[]
  for(const line of data)line.forEach((val,i)=>widths[i]=Math.max(widths[i]||10,Math.min(60,(''+val).length+2)))
  ws['!cols']=widths.map(wch=>({wch}))
  x.utils.book_append_sheet(wb,ws,title)
 }
 for(const [i,k] of indices.entries()){
  step(j,i+1,indices.length)
  const a=await lines(d,k+1),grid=table(a.rows,j.o.gap,j.o.recognize)
  if(!grid.length){miss.push(k+1);continue}
  if(j.o.separate)add(grid,'Page '+(k+1))
  else for(const row of grid)combined.push(row)
 }
 if(combined.length)add(combined,'Data')
 if(!wb.SheetNames.length)empty(j.t)
 const blob=fileOf(x.write(wb,{type:'array',bookType:'xlsx',compression:true}),stem(j.file.name),'xlsx')
 return {blob,name:blob.name,info:wb.SheetNames.length+j.t(' sheets',' शीट'),notice:warning(j,miss)}
}
export async function exportOffice(j:Job){
 const d=await view(j.file)
 try{
  const pages=ranges(j.o.range,d.numPages,j.t)
  if(pages.length>(j.o.mode==='image'?45:160))fail(j.t('Choose up to 45 image pages or 160 text pages at a time.','45 इमेज पन्ने या 160 टेक्स्ट पन्ने तक चुनें।'))
  return await (j.id==='pdf-to-word'?word:j.id==='pdf-to-pptx'?deck:excel)(j,d,pages)
 }finally{await d.loadingTask.destroy()}
}
