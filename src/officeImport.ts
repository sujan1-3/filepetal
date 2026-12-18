import {PDFDocument} from 'pdf-lib'
import {unzipSync} from 'fflate'
import {stem,type Local,type Output} from './catalog'
import {fail,box,pen} from './engine'
import {pdf,addCanvas} from './labCore'
import {ranges} from './pdf'
import {type Job,step} from './officeTypes'
import type {WorkBook,WorkSheet} from '@e965/xlsx'
const msg=(t:Local)=>t('Use an unlocked, valid Office file.','मान्य और बिना पासवर्ड की Office फ़ाइल चुनें।')
const large=(t:Local)=>t('This document is too large. Choose a smaller file or fewer sheets.','दस्तावेज़ बड़ा है। छोटी फ़ाइल या कम शीट चुनें।')
async function input(file:File,t:Local){
 const ab=await file.arrayBuffer(),data=new Uint8Array(ab)
 if(/\.xls$/i.test(file.name)&&data[0]===208&&data[1]===207)return ab
 if(data[0]!==80||data[1]!==75)fail(msg(t))
 let size=0,total=0
 const index=unzipSync(data,{filter:entry=>{
  if((size+=entry.originalSize)>160000000||++total>9000||entry.originalSize>65000000)fail(large(t))
  return entry.name==='[Content_Types].xml'
 }})
 if(!index['[Content_Types].xml'])fail(msg(t))
 return ab
}
async function workbook(f:File,t:Local){
 const xl=await import('@e965/xlsx'),ab=await input(f,t)
 const book=xl.read(ab,{type:'array',cellStyles:true,cellHTML:false,cellFormula:true,sheetRows:10001})
 const visible=book.SheetNames.filter((_,i)=>!book.Workbook?.Sheets?.[i]?.Hidden)
 if(!visible.length)fail(msg(t))
 return {xl,book,visible}
}
type XL=typeof import('@e965/xlsx')
function rowsFor(book:WorkBook,name:string,xl:XL,t:Local){
 const ws:WorkSheet=book.Sheets[name],data:string[][]=[]
 if(!ws?.['!ref'])return data
 const range=xl.utils.decode_range(ws['!ref'])
 if(ws['!fullref']||range.e.r-range.s.r>9999||range.e.c-range.s.c>255||(range.e.c-range.s.c+1)*(range.e.r-range.s.r+1)>350000)fail(large(t))
 for(let r=range.s.r;r<=range.e.r;r++){
  if(ws['!rows']?.[r]?.hidden)continue
  const line=[]
  for(let c=range.s.c;c<=range.e.c;c++){
   if(ws['!cols']?.[c]?.hidden)continue
   const value=ws[xl.utils.encode_cell({c,r})]
   if(value?.f&&value.v==null)fail(t('A formula has no saved result. Recalculate and save the original workbook.','फ़ॉर्मूले का नतीजा नहीं मिला। मूल वर्कबुक में गणना कर फिर सेव करें।'))
   line.push(value?xl.utils.format_cell(value):'')
  }
  if(line.some(Boolean))data.push(line)
 }
 return data
}
export async function sheets(f:File,t:Local){return (await workbook(f,t)).visible}
export async function sheetGrid(f:File,title:string,t:Local){
 const {xl,book,visible}=await workbook(f,t)
 return rowsFor(book,title||visible[0],xl,t).slice(0,7)
}
function wrap(ctx:CanvasRenderingContext2D,text:string,width:number){
 const rows:string[]=[]
 for(const raw of text.split(/\r?\n/)){
  let line=''
  for(const word of raw.split(/\s+/)){
   const next=line?line+' '+word:word
   if(ctx.measureText(next).width<=width){line=next;continue}
   if(line)rows.push(line)
   line=''
   for(const ch of word){if(line&&ctx.measureText(line+ch).width>width){rows.push(line);line=''}line+=ch}
  }
  rows.push(line)
 }
 return rows
}
async function spreadsheet(j:Job){
 const {file,o,t}=j,{xl,book,visible}=await workbook(file,t),names=o.sheet?[o.sheet]:visible
 const doc=await PDFDocument.create()
 const [pw,ph]=o.paper==='A4'?[595,842]:[612,792],W=o.landscape?ph:pw,H=o.landscape?pw:ph
 const font='20px "Noto Sans Devanagari Variable", Arial, sans-serif'
 for(const [k,name] of names.entries()){
  step(j,k+1,names.length)
  const data=rowsFor(book,name,xl,t)
  if(!data.length)continue
  const probe=pen(box(1,1,t));probe.font=font
  const available=W*2-80
  const natural=data[0].map((_,col)=>data.reduce((n,r)=>Math.min(365,Math.max(n,probe.measureText(r[col]||'').width+25)),88))
  // Break wide sheets across bands so type remains readable. Keep a short table together.
  let lo=0
  while(lo<natural.length){
   let hi=lo,sum=0
   while(hi<natural.length&&sum+natural[hi]<=available*1.28)sum+=natural[hi++]
   if(hi===lo){hi++;sum=natural[lo]}
   const widths=natural.slice(lo,hi).map(n=>n/Math.max(sum,available*.8)*available)
   let c:HTMLCanvasElement,g:CanvasRenderingContext2D,y=0
   const begin=()=>{
    if(doc.getPageCount()>=120)fail(large(t))
    c=box(W*2,H*2,t);g=pen(c);g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
    g.fillStyle='#2c2346';g.font='bold 26px sans-serif';g.fillText(name,40,55,available-240)
    g.font='18px sans-serif';g.fillText(xl.utils.encode_col(lo)+' – '+xl.utils.encode_col(hi-1)+'   /   '+(doc.getPageCount()+1),c.width-224,54,176)
    y=84
   }
   const draw=(i:number)=>{
    const head=o.header&&i===0
    g.font=(head?'bold ':'')+font
    const lines=widths.map((w,col)=>wrap(g,data[i][lo+col]||'',w-16))
    const height=15+Math.max(...lines.map(a=>a.length))*26
    if(y+height>H*2-40)return false
    let x=40
    widths.forEach((width,k)=>{
     g.fillStyle=head?'#483e77':i%2?'#f6f5fc':'#ffffff';g.fillRect(x,y,width,height)
     g.strokeStyle='#d3d0e0';g.strokeRect(x,y,width,height);g.fillStyle=head?'white':'#27223e'
     lines[k].forEach((s,n)=>g.fillText(s,x+8,y+26+n*26,width-16));x+=width
    })
    y+=height;return true
   }
   begin()
   for(let i=0;i<data.length;i++){
    if(!draw(i)){
     if(i===0)fail(large(t))
     await addCanvas(doc,c!,W,H);begin()
     if(o.header)draw(0)
     if(!draw(i))fail(large(t))
    }
   }
   await addCanvas(doc,c!,W,H);lo=hi
  }
 }
 return pdf(doc,stem(file.name),t)
}
async function presentation(j:Job):Promise<Output>{
 const {o,t,file}=j,ab=await input(file,t)
 const {PptxRenderer}=await import('pptx-browser')
 const renderer=new PptxRenderer(),doc=await PDFDocument.create()
 try{
  await renderer.load(ab)
  if(!renderer.slideCount)fail(msg(t))
  const selected=ranges(o.range,renderer.slideCount,t),w=renderer.slideSize.cx/12700,h=renderer.slideSize.cy/12700
  if(selected.length>90||!Number.isFinite(w+h)||w<20||h<20||w>5500||h>5500)fail(large(t))
  const width=Math.max(1,Math.round(o.quality*Math.min(1,w/h)))
  for(const [i,n] of selected.entries()){
   step(j,i+1,selected.length)
   const c=box(1,1,t)
   await renderer.renderSlide(n,c,width)
   await addCanvas(doc,c,w,h)
  }
  return await pdf(doc,stem(file.name),t)
 }finally{renderer.destroy()}
}
function documentXML(ab:ArrayBuffer,t:Local){
 const zip=unzipSync(new Uint8Array(ab),{filter:f=>f.name==='word/document.xml'})
 if(!zip['word/document.xml'])return fail(msg(t))
 const doc=new DOMParser().parseFromString(new TextDecoder().decode(zip['word/document.xml']),'application/xml')
 if(doc.querySelector('parsererror'))return fail(msg(t))
 return doc
}
async function simpleDoc(j:Job,xml:Document){
 const {t,file}=j,d=await PDFDocument.create()
 const paragraphs=Array.from(xml.getElementsByTagNameNS('*','p')).map(p=>Array.from(p.getElementsByTagNameNS('*','t')).map(a=>a.textContent).join(''))
 if(!paragraphs.some(x=>x.trim()))fail(t('Use original layout for a document without text.','बिना टेक्स्ट के लिए मूल लेआउट चुनें।'))
 const fresh=()=>{
  if(d.getPageCount()>=130)fail(large(t))
  const c=box(1190,1684,t),g=pen(c)
  g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='#242239';g.font='25px "Noto Sans Devanagari Variable", sans-serif'
  return c
 }
 let c=fresh(),y=116
 for(const text of paragraphs){
  for(const line of wrap(pen(c),text,988)){
   if(y>1575){await addCanvas(d,c);c=fresh();y=116}
   pen(c).fillText(line,101,y,988);y+=38
  }
  y+=10
 }
 await addCanvas(d,c)
 return pdf(d,stem(file.name),t)
}
async function word(j:Job){
 const {file,t}=j,ab=await input(file,t),xml=documentXML(ab,t)
 if(j.o.mode==='simple')return simpleDoc(j,xml)
 if(/[\u0900-\u097f\u4e00-\u9fff\u0600-\u06ff]/.test(xml.documentElement.textContent||''))fail(t('This document uses a script unsupported by original layout. Select simplified text to keep these characters.','इस लिपि के लिए सरल टेक्स्ट लेआउट चुनें।'))
 try{
  const [api,{default:url}]=await Promise.all([import('docx-to-pdf-wasm'),import('docx-to-pdf-wasm/wasm?url')])
  const module=await WebAssembly.compile(await (await fetch(url)).arrayBuffer())
  const converted=new Uint8Array(await api.convertToPdf(module,new Uint8Array(ab)))
  const doc=await PDFDocument.load(converted)
  return {name:stem(file.name)+'.pdf',blob:new Blob([converted],{type:'application/pdf'}),info:doc.getPageCount()+t(' pages',' पन्ने')}
 }catch{return fail(t('This DOCX layout could not be converted. Try simplified text or save a new DOCX.','यह DOCX लेआउट नहीं बदला। सरल टेक्स्ट या नई DOCX आज़माएँ।'))}
}
export async function importOffice(j:Job){
 return await (j.id==='word-to-pdf'?word:j.id==='pptx-to-pdf'?presentation:spreadsheet)(j)
}
