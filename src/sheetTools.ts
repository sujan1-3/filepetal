import {type Output,type Local,stem,validType} from './catalog'
import {box,pen,encode,fail} from './engine'
import {pdf,photo,addCanvas} from './labCore'
import type {RunContext} from './JobDesk'
import type {reader} from './ocr'

export type Point={x:number,y:number}
export type Mark={kind:'text'|'date'|'ink'|'tick'|'digits'|'qr'|'box',points:Point[],value?:string,size?:number,color?:string}
export type Sheet={source:number,no:number,bitmap:Blob,width:number,height:number,marks:Mark[],approved:boolean,autoError:boolean}
export const special=(k:string)=>k==='digits'||k==='qr'||k==='box'
const font='"DM Sans Variable","Noto Sans Devanagari Variable",Arial,sans-serif'
export function fitMark(g:CanvasRenderingContext2D,w:number,h:number,m:Mark){
 const p=m.points[0],q=m.points.at(-1)!,x=p.x*w,y=p.y*h
 g.save()
 const size=(m.size||15)*w/600
 const color=m.color||'#171824'
 g.fillStyle=g.strokeStyle=color
 if(special(m.kind)){
  const x0=Math.floor(Math.min(p.x,q.x)*w),y0=Math.floor(Math.min(p.y,q.y)*h)
  g.fillStyle='#000'
  g.fillRect(x0,y0,Math.max(1,Math.ceil(Math.max(p.x,q.x)*w)-x0),Math.max(1,Math.ceil(Math.max(p.y,q.y)*h)-y0))
 }else if(m.kind==='ink'||m.kind==='tick'){
  g.lineCap=g.lineJoin='round'
  g.lineWidth=(m.kind==='ink'?Math.max(1,size*.105):Math.max(1,size*.14))
  g.beginPath()
  if(m.kind==='tick'){
   g.moveTo(x-size*.4,y);g.lineTo(x-size*.1,y+size*.33);g.lineTo(x+size*.48,y-size*.38)
  }else{
   g.moveTo(x,y)
   for(const pt of m.points.slice(1))g.lineTo(pt.x*w,pt.y*h)
  }
  g.stroke()
 }else{
  g.font='500 '+size+'px '+font;g.textBaseline='middle'
  for(const [i,line] of (m.value||'').split('\n').entries())g.fillText(line,x,y+i*size*1.36)
 }
 g.restore()
}
export function paintSheet(c:HTMLCanvasElement,img:ImageBitmap,marks:Mark[],purpose:string,t:Local){
 const g=pen(c),w=c.width,h=c.height
 g.drawImage(img,0,0,w,h)
 for(const m of marks)if(!special(m.kind))fitMark(g,w,h,m)
 if(purpose.trim()){
  g.save();g.translate(w/2,h/2);g.rotate(-.38)
  const label=t('For '+purpose.trim()+' purpose only','केवल '+purpose.trim()+' के लिए')
  let size=Math.min(w*.056,h*.1)
  g.font='700 '+size+'px '+font
  size*=Math.min(1,w*.91/g.measureText(label).width)
  g.font='700 '+size+'px '+font;g.fillStyle='rgba(127,30,51,.58)'
  g.textAlign='center';g.textBaseline='middle';g.fillText(label,0,0);g.restore()
 }
 // Last pass overwrites the source pixels. Never place a removable PDF overlay.
 for(const m of marks)if(special(m.kind))fitMark(g,w,h,m)
}
export function fonts(){
 return Promise.all([document.fonts.load('500 24px '+font,'A उपस्थिति'),document.fonts.load('700 24px '+font,'A के लिए')])
}
export async function prepareSheets(files:File[],mask:boolean,ctx:RunContext,manual=false){
 const {t,signal,status}=ctx
 const pages:Sheet[]=[]
 let ocr:Awaited<ReturnType<typeof reader>>|undefined
 const scan=mask&&!manual
 const detectors=scan?await import('./detectMasks'):undefined
 const {view,render}=await import('./pdf')
 await fonts()
 try{
  for(const [source,f] of files.entries()){
   signal.throwIfAborted()
   const kind=validType(f)
   if(!kind)return fail(t('Choose a PDF or a JPG, PNG or WebP image.','PDF या JPG, PNG, WebP इमेज चुनें।'))
   const d=kind==='pdf'?await view(f):undefined
   try{
    for(let no=1;no<=(d?.numPages||1);no++){
     signal.throwIfAborted()
     const prefix=(source+1)+' / '+files.length+' · '+t('Page ','पन्ना ')+no+' / '+(d?.numPages||1)
     status(prefix)
     const rendered=d?await render(d,no,3.2,t,2800):undefined
     const canvas=rendered?.c||await photo(f,t,3600,true)
     const marks:Mark[]=[]
     let autoError=false
     if(detectors){
      if(d)try{marks.push(...await detectors.pdfDigits(await d.getPage(no)))}catch{autoError=true}
      if(!marks.length)try{
       if(!ocr){
        const {reader}=await import('./ocr')
        ocr=await reader('eng',t,msg=>status('OCR · '+msg))
        await ocr.setParameters({tessedit_pageseg_mode:'11' as import('tesseract.js').PSM})
       }
       status(prefix+' · OCR')
       marks.push(...await detectors.scanDigits(ocr,canvas))
      }catch{autoError=true}
      signal.throwIfAborted()
      status(prefix+' · QR')
      try{marks.push(...await detectors.qrMasks(canvas,t))}catch{autoError=true}
     }
     const bitmap=await encode(canvas,'png')
     pages.push({source,no,bitmap,width:rendered?.w||canvas.width*72/150,height:rendered?.h||canvas.height*72/150,marks,approved:false,autoError})
     canvas.width=0
    }
   }finally{if(d)await d.loadingTask.destroy()}
  }
 }finally{await ocr?.terminate()}
 if(!pages.length)return fail(t('No pages found.','पन्ने नहीं मिले।'))
 return pages
}
export async function exportSheets(files:File[],pages:Sheet[],mask:boolean,purpose:string,ctx:RunContext):Promise<Output[]>{
 const {t,signal,status}=ctx
 const {PDFDocument}=await import('pdf-lib')
 const output:Output[]=[]
 await fonts()
 for(const [i,f] of files.entries()){
  signal.throwIfAborted()
  const sheets=pages.filter(p=>p.source===i)
  if(!sheets.length||!sheets.some(p=>p.marks.length))return fail(f.name+' · '+(mask?t('No redaction. Draw over the private areas before exporting.','कोई हिस्सा नहीं छिपा। पहले निजी हिस्से पर बॉक्स बनाएँ।'):t('Add at least one field to the form.','फ़ॉर्म में एक फ़ील्ड भरें।')))
  if(mask&&sheets.some(p=>!p.approved))return fail(t('Review all pages first.','पहले सभी पन्ने जाँचें।'))
  const doc=await PDFDocument.create()
  for(const s of sheets){
   signal.throwIfAborted()
   status(f.name+' · '+s.no+' / '+sheets.length)
   const img=await createImageBitmap(s.bitmap)
   try{
    const c=box(img.width,img.height,t)
    paintSheet(c,img,s.marks,purpose,t)
    await addCanvas(doc,c,s.width,s.height,mask)
   }finally{img.close()}
  }
  // Never reuse the original PDF objects, metadata, text or attachments.
  output.push(await pdf(doc,mask?'masked-copy-'+(i+1):stem(f.name)+'-filled',t,sheets.length+t(' pages · flattened',' पन्ने · स्थायी')))
 }
 return output
}
