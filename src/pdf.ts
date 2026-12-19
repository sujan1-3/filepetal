import {PDFDocument,degrees,rgb,StandardFonts} from 'pdf-lib'
import {stem,validType,type Local,type ID,type Output} from './catalog'
import {SizeTargetError,openImage,pen,box,encode,fail,type Config,type Progress} from './engine'
import type {PDFDocumentProxy} from 'pdfjs-dist'
const pp=(n:number,t:Local)=>n+' '+t(n===1?'page':'pages','पन्ने')
async function load(f:File){
 return PDFDocument.load(await f.arrayBuffer(),{updateMetadata:false})
}
export async function view(f:Blob,password?:string){
 const [js,worker]=await Promise.all([import('pdfjs-dist'),import('pdfjs-dist/build/pdf.worker.min.mjs?url')])
 js.GlobalWorkerOptions.workerSrc=worker.default
 const root=window.location.origin+'/reader/'
 return js.getDocument({data:new Uint8Array(await f.arrayBuffer()),password,cMapPacked:true,cMapUrl:root+'cmaps/',standardFontDataUrl:root+'standard_fonts/',wasmUrl:root+'wasm/',iccUrl:root+'iccs/',stopAtErrors:true,enableXfa:false}).promise
}
export async function render(d:PDFDocumentProxy,n:number,scale:number,t:Local,cap:number){
 const page=await d.getPage(n),size=page.getViewport({scale:1})
 const factor=Math.min(scale,cap/Math.max(size.width,size.height))
 const viewport=page.getViewport({scale:factor})
 const c=box(Math.max(1,Math.round(viewport.width)),Math.max(1,Math.round(viewport.height)),t)
 await page.render({canvas:c,viewport,background:'white'}).promise
 page.cleanup()
 return {c,w:size.width,h:size.height}
}
export async function inspectPDF(f:File,t:Local,all=false){
 const d=await view(f)
 try{
  const total=d.numPages
  if(all&&total>120)fail(t('Organize up to 120 pages in one job.','एक बार में अधिकतम 120 पन्ने सँवारें।'))
  const previews:string[]=[]
  for(let j=1;j<=(all?total:1);j++){
   const {c}=await render(d,j,1,t,all?172:360)
   previews.push(c.toDataURL('image/jpeg',.8));c.width=0
  }
  return {total,previews}
 }finally{await d.loadingTask.destroy()}
}
async function output(doc:PDFDocument,name:string,t:Local):Promise<Output>{
 if(!doc.getPageCount())fail(t('Select at least one page.','कम से कम एक पन्ना चुनें।'))
 const bytes=await doc.save({useObjectStreams:true,addDefaultPage:false})
 return {blob:new Blob([new Uint8Array(bytes)],{type:'application/pdf'}),name:name+'.pdf',info:pp(doc.getPageCount(),t)}
}
export function ranges(s:string,total:number,t:Local){
 if(!s.trim())return Array.from({length:total},(_,i)=>i)
 const set=new Set<number>()
 for(const part of s.split(',')){
   const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/)
   const from=Number(m?.[1]),to=Number(m?.[2]||m?.[1])
   if(!m||from<1||to>total||to<from)fail(t('Use page numbers between 1 and ','1 से ')+total+t(', for example 1, 3-5.',' तक के पन्ने चुनें, जैसे 1, 3-5।'))
   for(let j=from;j<=to;j++)set.add(j-1)
 }
 return [...set]
}
export async function reducePdf(f:File,kb:number,quality:number,t:Local,progress:Progress,unit=1000){
 if(!Number.isFinite(kb)||kb<0||kb>120000||(!Number.isInteger(kb)))fail(t('Choose a valid KB limit.','सही KB सीमा चुनें।'))
 const d=await view(f)
 try{
  if(d.numPages>80)fail(t('Use up to 80 pages for compression. Try splitting this file first.','एक बार में 80 पन्ने तक छोटे करें। पहले PDF को बाँटें।'))
  let best:Output={name:stem(f.name)+'-original.pdf',blob:f,info:pp(d.numPages,t),notice:t('The original is already smaller.','मूल फ़ाइल पहले से छोटी है।')}
  if(kb&&f.size<=kb*unit)return best
  const rounds=kb?4:1
  let ratio=1
  for(let pass=0;pass<rounds;pass++){
   const out=await PDFDocument.create()
   for(let n=1;n<=d.numPages;n++){
    progress(n,d.numPages)
    const {c,w,h}=await render(d,n,(quality/70+0.43)*ratio,t,Math.round(2050*ratio))
    const jpg=await encode(c,'jpeg',Math.max(.32,quality/100-.12*pass));c.width=0
    const image=await out.embedJpg(await jpg.arrayBuffer())
    out.addPage([w,h]).drawImage(image,{x:0,y:0,width:w,height:h})
   }
   const r=await output(out,stem(f.name)+'-compressed',t)
   if(r.blob.size<best.blob.size)best=r
   if(!kb||best.blob.size<=kb*unit)return best
   ratio=Math.max(.29,ratio*Math.min(.8,Math.sqrt(kb*unit/r.blob.size)*.94))
  }
  throw new SizeTargetError(t('The PDF cannot fit this limit at a readable resolution. Raise the KB limit or split it.','इतनी छोटी PDF साफ़ नहीं दिखेगी। KB बढ़ाएँ या पन्ने बाँटें।'),best.blob.size,f)
 }finally{await d.loadingTask.destroy()}
}
async function photoPdf(files:File[],o:Config,t:Local,progress:Progress):Promise<Output>{
 if(!Number.isInteger(o.kb)||o.kb<0||o.kb>100000)fail(t('Choose a valid KB limit.','सही KB सीमा चुनें।'))
 const ceiling=o.kb*o.unit
 let scale=1,smallest=Infinity
 // Rebuild from the original photos each time. The PDF wrapper and every page
 // count toward one shared limit. Preserve the physical page size between passes.
 for(const q of ceiling?[.92,.81,.68,.54,.42]:[.93]){
   const doc=await PDFDocument.create()
   for(const [i,f] of files.entries()){
     progress(i+1,files.length)
     const img=await openImage(f,t)
     try{
       const iw=img.width,ih=img.height,longest=Math.max(iw,ih)
       const ratio=ceiling?Math.min(1,Math.max(320,Math.min(3600,longest)*scale)/longest):1
       const c=box(Math.max(1,Math.round(iw*ratio)),Math.max(1,Math.round(ih*ratio)),t),g=pen(c)
       g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high'
       g.drawImage(img,0,0,c.width,c.height)
       const bytes=await encode(c,'jpeg',q)
       c.width=0
       const jpg=await doc.embedJpg(await bytes.arrayBuffer())
       const [w,h]=o.layout==='A4'?[595.28,841.89]:o.layout==='letter'?[612,792]:[iw*.75,ih*.75]
       const m=o.layout==='fit'?0:24,k=Math.min((w-m*2)/iw,(h-m*2)/ih)
       doc.addPage([w,h]).drawImage(jpg,{width:iw*k,height:ih*k,x:(w-iw*k)/2,y:(h-ih*k)/2})
     }finally{img.close()}
   }
   const built=await output(doc,stem(files[0].name)+'-photos',t)
   if(!ceiling||built.blob.size<=ceiling)return built
   smallest=Math.min(smallest,built.blob.size)
   scale*=Math.min(.9,Math.sqrt(ceiling/built.blob.size)*1.05)
 }
 throw new SizeTargetError(t('These photos could not fit in one PDF at this limit. Remove a page or raise the limit.','सभी फ़ोटो को इस सीमा में एक PDF में नहीं रख पाए। कोई पन्ना हटाएँ या सीमा बढ़ाएँ।'),smallest)
}
export async function pdfOutput(id:ID,files:File[],o:Config,t:Local,progress:Progress):Promise<Output[]>{
 const results:Output[]=[],first=files[0],base=stem(first.name)
 if(id==='merge-pdf'||id==='combine-pdfs'){
   if(files.length<2)fail(t('Choose two or more PDFs.','कम से कम दो PDF चुनें।'))
   const doc=await PDFDocument.create()
   for(const [i,f] of files.entries()){
     progress(i+1,files.length)
     if(id==='combine-pdfs'&&validType(f)==='image'){
       const img=await openImage(f,t)
       try{
        const c=box(img.width,img.height,t),g=pen(c)
        g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0)
        const pic=await doc.embedJpg(await (await encode(c,'jpeg',.95)).arrayBuffer())
        const k=Math.min(595/c.width,842/c.height)
        doc.addPage([595,842]).drawImage(pic,{x:(595-c.width*k)/2,y:(842-c.height*k)/2,width:c.width*k,height:c.height*k})
        c.width=0
       }finally{img.close()}
       continue
     }
     const src=await load(f)
     for(const page of await doc.copyPages(src,src.getPageIndices()))doc.addPage(page)
   }
   return [await output(doc,'FilePetal-merged',t)]
 }
 if(id==='images-to-pdf')return [await photoPdf(files,o,t,progress)]
 if(id==='compress-pdf'){
   for(const f of files)results.push(await reducePdf(f,o.kb,o.quality,t,progress,o.unit))
   return results
 }
 if(id==='pdf-to-images'){
   const d=await view(first)
   try{
    const picked=ranges(o.pages,d.numPages,t)
    if(picked.length>100)fail(t('Choose at most 100 pages per batch.','एक बार में 100 पन्ने तक चुनें।'))
    let total=0
    for(const [j,index] of picked.entries()){
     progress(j+1,picked.length)
     const {c}=await render(d,index+1,o.scale,t,3600)
     const blob=await encode(c,o.format,.94);total+=blob.size
     if(total>240000000)fail(t('Export fewer pages or select JPG to save memory.','कम पन्ने चुनें या JPG चुनें।'))
     results.push({blob,name:base+'-'+String(index+1).padStart(3,'0')+'.'+(o.format==='jpeg'?'jpg':'png'),info:c.width+' × '+c.height+' px'})
     c.width=0
    }
   }finally{await d.loadingTask.destroy()}
   return results
 }
 const src=await load(first)
 if(id==='organize-pdf'){
   const doc=await PDFDocument.create(),keep=o.order.filter(a=>!a.removed)
   const pages=await doc.copyPages(src,keep.map(a=>a.n))
   pages.forEach((p,i)=>{p.setRotation(degrees((p.getRotation().angle+keep[i].turn)%360));doc.addPage(p)})
   return [await output(doc,base+'-organized',t)]
 }
 const chosen=ranges(o.pages,src.getPageCount(),t)
 if(o.split==='each'&&chosen.length>150)fail(t('Split up to 150 individual pages per batch.','एक बार में 150 पन्ने तक अलग करें।'))
 const groups=o.split==='each'?chosen.map(i=>[i]):[chosen]
 for(const [j,group] of groups.entries()){
  progress(j+1,groups.length)
  const out=await PDFDocument.create()
  for(const pg of await out.copyPages(src,group))out.addPage(pg)
  results.push(await output(out,base+'-'+(o.split==='each'?String(group[0]+1).padStart(3,'0'):'selection'),t))
 }
 return results
}
export async function readPage(blob:Blob,page:number,t:Local){
 const doc=await view(blob)
 try{
  const {c}=await render(doc,page,2.5,t,2400)
  const result=await encode(c,'png');c.width=0
  return {total:doc.numPages,blob:result}
 }finally{await doc.loadingTask.destroy()}
}
export async function examplePDF(){
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.HelveticaBold)
 for(const [i,label] of ['Daybreak','Afternoon','Nightfall'].entries()){
  const p=doc.addPage([440,555])
  p.drawRectangle({x:0,y:0,width:440,height:555,color:[rgb(.89,.85,1),rgb(1,.9,.77),rgb(.7,.83,1)][i]})
  p.drawText('FILEPETAL   /   SAMPLE   0'+(i+1),{x:38,y:489,font,size:13,color:rgb(.31,.23,.58)})
  p.drawText(label,{x:36,y:414,font,size:48,color:rgb(.11,.08,.24)})
  p.drawCircle({x:295,y:244,size:81,color:rgb(1,.69,.43)})
  p.drawCircle({x:119,y:-172,size:390,color:rgb(.45,.34,.95)})
  p.drawCircle({x:405,y:-240,size:400,color:rgb(.25,.13,.57)})
 }
 return [new File([new Uint8Array(await doc.save())],'FilePetal-example.pdf',{type:'application/pdf'})]
}
