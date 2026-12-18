import {PDFDocument} from 'pdf-lib'
import {stem,type Output} from './catalog'
import {encode,fail,pen} from './engine'
import {ranges,render} from './pdf'
import {addCanvas,pdf,photo,step,surface,txt,type Job} from './labCore'
export async function read(j:Job){
 const {id,docs,files,o,t,signal}=j,d=docs[0],file=files[0],name=stem(file.name),ocr=id==='ocr-pdf'
 const pages=ranges(o.range,d?.numPages||1,t),output=await PDFDocument.create(),text:string[]=[],empty:number[]=[]
 if(ocr&&pages.length>20)fail(t('Select up to 20 pages per OCR run.','एक बार में OCR के लिए 20 पन्ने तक चुनें।'))
 let worker:import('tesseract.js').Worker|undefined
 try{
  if(ocr){
   const {createWorker}=await import('tesseract.js')
   const root=location.origin+'/ocr'
   j.progress(t('Loading language files…','भाषा फ़ाइलें लोड हो रही हैं…'))
   worker=await createWorker(o.language,1,{workerPath:root+'/worker.min.js',workerBlobURL:false,corePath:root,langPath:root,cacheMethod:'none',gzip:false,errorHandler:()=>{},
    logger:({status,progress})=>{if(status==='recognizing text')j.progress((text.length+1)+' / '+pages.length+' · '+Math.round(100*progress)+'%')}})
  }
  for(const [i,p] of pages.entries()){
   step(j,i+1,pages.length)
   let value=''
   if(worker){
    const {c,w,h}=await surface(file,d,p+1,t,2550)
    const {data}=await worker.recognize(c,{pdfTitle:'FilePetal',pdfTextOnly:false},{text:true,pdf:true})
    c.width=0
    if(!data.pdf?.length)return fail(t('Could not build the searchable copy.','खोजने योग्य कॉपी नहीं बना पाए।'))
    const single=await PDFDocument.load(new Uint8Array(data.pdf))
    const [page]=await output.copyPages(single,[0])
    const sx=w/page.getWidth(),sy=h/page.getHeight()
    page.scale(sx,sy);output.addPage(page)
    value=data.text.trim()
   }else{
    const page=await d.getPage(p+1)
    let prev:number|undefined
    for(const item of (await page.getTextContent()).items){
     if(!('str' in item))continue
     const y=item.transform[5]
     if(prev!==undefined&&Math.abs(y-prev)>Math.max(2,item.height*.6)&&!value.endsWith('\n'))value+='\n'
     value+=item.str+(item.hasEOL?'\n':'');prev=y
    }
    page.cleanup();value=value.trim()
   }
   if(!value)empty.push(p+1)
   text.push((pages.length>1?'— '+t('Page ','पन्ना ')+(p+1)+' —\n':'')+value)
  }
  signal.throwIfAborted()
  const fileText=txt(name+'.txt',text.join('\n\n'))
  if(empty.length)fileText.notice=t('No text on pages ','इन पन्नों पर टेक्स्ट नहीं मिला ')+empty.join(', ')+(ocr?'':t('. Try OCR on scans.','। स्कैन पर OCR आज़माएँ।'))
  const result:Output[]=[fileText]
  if(worker)result.unshift(await pdf(output,name+'-searchable',t))
  return result
 }finally{await worker?.terminate()}
}
export async function redact(j:Job){
 const {files,docs,t,o}=j,d=docs[0],total=d?.numPages||1,output=await PDFDocument.create()
 if(!o.boxes.length)fail(t('Draw a box over the details first.','पहले जानकारी पर एक बॉक्स बनाएँ।'))
 for(let n=1;n<=total;n++){
  step(j,n,total)
  const {c,w,h}=d?await render(d,n,3,t,3000):{c:await photo(files[0],t),w:0,h:0}
  const ctx=pen(c)
  // Paint opaque, outward-rounded pixel bounds into a fresh raster. No source PDF objects are copied.
  ctx.fillStyle='#000'
  for(const m of o.boxes)if(o.repeat||m.page===n){
   const x=Math.floor(m.x*c.width),y=Math.floor(m.y*c.height)
   ctx.fillRect(x,y,Math.ceil((m.x+m.w)*c.width)-x,Math.ceil((m.y+m.h)*c.height)-y)
  }
  if(!d)return [{blob:await encode(c,'png'),name:'redacted.png'}]
  await addCanvas(output,c,w,h,true)
 }
 return [await pdf(output,'redacted',t)]
}
