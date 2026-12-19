import {type Local,type Output,stem} from './catalog'
import {fail,InputError} from './engine'
import {view} from './pdf'
export type PDFTask='protect'|'unlock'|'repair'|'optimize'
const signature=async(f:Blob)=>new TextDecoder('latin1').decode(await f.slice(0,1024).arrayBuffer()).includes('%PDF-')

export async function runPdf(f:File,op:PDFTask,password:string,t:Local,signal?:AbortSignal):Promise<Output>{
 if(!await signature(f)&&op!=='repair')fail(t('Choose a PDF file.','PDF फ़ाइल चुनें।'))
 if(op==='protect'||op==='unlock'){
  if(!password||password.includes('\0'))fail(t('Enter the document password first.','पहले दस्तावेज़ का पासवर्ड भरें।'))
  if(op==='protect'&&(new TextEncoder().encode(password).length>127||password.startsWith('@')||password.startsWith('--')))
    fail(t('Use up to 127 bytes and avoid @ or -- as the first characters.','127 बाइट तक रखें और @ या -- से शुरू न करें।'))
 }
 if(op==='unlock'){
  // Only files that require an opening password are eligible. Permissions-only files stay unchanged.
  let locked=false
  try{const d=await view(f);await d.loadingTask.destroy()}
  catch(e){if((e as Error)?.name==='PasswordException')locked=true;else throw e}
  if(!locked)fail(t('This PDF opens without a password. There is no opening password to remove.','यह PDF बिना पासवर्ड के खुलती है। खोलने का पासवर्ड हटाने की ज़रूरत नहीं है।'))
  try{
   const verified=await view(f,password)
   await verified.loadingTask.destroy()
  }catch{fail(t('This password did not open the PDF. Check the password and original.','पासवर्ड से PDF नहीं खुली। पासवर्ड और मूल फ़ाइल जाँचें।'))}
 }
 const data=await f.arrayBuffer()
 signal?.throwIfAborted()
 const result=await new Promise<{output:ArrayBuffer,warning:boolean}>((ok,no)=>{
  const worker=new Worker(new URL('./qpdf.worker.ts',import.meta.url),{type:'module'})
  const dispose=()=>{worker.terminate();signal?.removeEventListener('abort',cancel)}
  const cancel=()=>{dispose();no(new DOMException('Stopped','AbortError'))}
  const failure=()=>{dispose();no(new InputError(op==='unlock'?t('Could not open the PDF. Check the password and the original file.','PDF नहीं खुली। पासवर्ड और मूल फ़ाइल जाँचें।'):
    op==='repair'?t('This file could not be reconstructed. Try the original copy.','फ़ाइल फिर नहीं बन सकी। मूल कॉपी आज़माएँ।'):
    t('Could not process the PDF. Use an unlocked, readable original.','PDF नहीं बन सकी। पढ़ने योग्य अनलॉक फ़ाइल चुनें।')))}
  signal?.addEventListener('abort',cancel,{once:true})
  worker.onerror=failure
  worker.onmessage=({data})=>{if(data.error)return failure();dispose();ok(data)}
  worker.postMessage({data,password,op},[data])
 }).catch(async e=>{
  if(op!=='repair'||signal?.aborted)throw e
  // PDF-lib can rebuild object indexes by reading objects directly when a damaged
  // cross-reference stream prevents qpdf from opening an otherwise intact file.
  try{
   const {PDFDocument}=await import('pdf-lib')
   const original=await PDFDocument.load(await f.arrayBuffer(),{updateMetadata:false})
   if(original.isEncrypted||original.getPageCount()===0)throw e
   const bytes=await original.save({addDefaultPage:false,useObjectStreams:false})
   return {output:new Uint8Array(bytes).buffer,warning:true}
  }catch{throw e}
 })
 const blob=new Blob([result.output],{type:'application/pdf'})
 const doc=await view(blob,op==='protect'?password:undefined)
 let pages=0
 try{
  pages=doc.numPages
  if(!pages)fail(t('The output has no pages.','आउटपुट में पन्ने नहीं हैं।'))
  for(let i=1;i<=pages;i++){
   signal?.throwIfAborted()
   const page=await doc.getPage(i)
   if(op==='repair')await page.getOperatorList()
   page.cleanup()
  }
 }finally{await doc.loadingTask.destroy()}
 const suffix={unlock:'unlocked',protect:'protected',repair:'rebuilt',optimize:'optimized'}[op]
 return {blob,name:stem(f.name)+'-'+suffix+'.pdf',info:pages+t(' pages',' पन्ने')+(op==='protect'?' · AES-256':''),
  notice:result.warning||op==='repair'?t('Compare every page with the original. Missing content may not be recoverable.','हर पन्ना मूल फ़ाइल से मिलाएँ। गायब सामग्री वापस मिलना संभव नहीं भी हो सकता है।'):undefined}
}

export async function cropPdf(f:File,margins:number[],t:Local){
 const {PDFDocument}=await import('pdf-lib')
 const doc=await PDFDocument.load(await f.arrayBuffer(),{updateMetadata:false})
 const [left,top,right,bottom]=margins.map(n=>n/100)
 if(margins.some(n=>!Number.isFinite(n)||n<0)||left+right>=.99||top+bottom>=.99)
  fail(t('Leave at least 1% of each page visible.','हर पन्ने का कम से कम 1% दिखना चाहिए।'))
 for(const page of doc.getPages()){
  const {x,y,width:w,height:h}=page.getCropBox()
  const rotation=((page.getRotation().angle%360)+360)%360
  const parts=[left,top,right,bottom]
  const [l,u,r,b]=parts.map((_,i)=>parts[(i+rotation/90)%4])
  page.setCropBox(x+w*l,y+h*b,w*(1-l-r),h*(1-u-b))
 }
 const {pdf}=await import('./labCore')
 return pdf(doc,stem(f.name)+'-cropped',t)
}
