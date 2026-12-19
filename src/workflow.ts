import type {RunContext} from './JobDesk'
import {type Output,type Local,stem,validType} from './catalog'
import {fail,box,pen,encode,defaults as config,runTool} from './engine'
import {photo,defaults,pdf,type Point} from './labCore'
import {flatten} from './photoTools'
import {reader,wordFile} from './ocr'
import {PDFDocument} from 'pdf-lib'
import {view,render} from './pdf'

export type FlowSettings={crop:boolean,tone:string,limit:number,ocr:boolean,language:string,protect:boolean,password:string,output:string,asPdf:boolean}
const whole=():Point[]=>[{x:0,y:0},{x:1,y:0},{x:1,y:1},{x:0,y:1}]
// Detect a bright page against a darker surround at preview resolution. If evidence
// is weak, keep the full image rather than cutting off writing at the edges.
export function autoCorners(input:HTMLCanvasElement,t:Local){
 const scale=Math.min(1,512/Math.max(input.width,input.height))
 const w=Math.max(1,Math.round(input.width*scale)),h=Math.max(1,Math.round(input.height*scale))
 if(Math.min(w,h)<48)return whole()
 const small=box(w,h,t),ctx=pen(small)
 ctx.drawImage(input,0,0,w,h)
 const d=ctx.getImageData(0,0,w,h).data
 const edge:number[]=[],bright:number[]=[]
 const gray=(x:number,y:number)=>{const i=(x+y*w)*4;return (d[i]+d[i+1]*2+d[i+2])/4}
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  const v=gray(x,y)
  if(x<=3||y<=3||x>w-5||y>h-5)edge.push(v)
  bright.push(v)
 }
 const percentile=(a:number[],fraction:number)=>a.sort((a,b)=>a-b)[Math.floor(fraction*a.length)]
 const dark=percentile(edge,.55),light=percentile(bright,.83)
 if(light-dark<36)return whole()
 const cut=dark+(light-dark)*.58,scores=[-Infinity,-Infinity,-Infinity,-Infinity]
 const points=whole()
 let count=0
 for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
  if(gray(x,y)<cut||gray(x-2,y)<cut||gray(x+2,y)<cut||gray(x,y+2)<cut||gray(x,y-2)<cut)continue
  count++
  const u=x/w,v=y/h
  const values=[-u-v,u-v,u+v,-u+v]
  for(let k=0;k<4;k++)if(values[k]>scores[k]){
   scores[k]=values[k];points[k]={x:Math.max(0,Math.min(1,u+([1,2].includes(k)?.012:-.012))),y:Math.max(0,Math.min(1,v+(k>1?.012:-.012)))}
  }
 }
 const [a,b,c,e]=points
 if(count<w*h*.23||Math.min(b.x-a.x,c.x-e.x,c.y-b.y,e.y-a.y)<.31)return whole()
 return points
}
export function scanned(input:HTMLCanvasElement,o:FlowSettings,t:Local){
 const result=flatten(input,{...defaults('scan-to-pdf',t),tone:o.tone,points:o.crop?autoCorners(input,t):whole()},t)
 input.width=0
 return result
}
export async function flow(files:File[],o:FlowSettings,ctx:RunContext):Promise<Output[]>{
 const {t,status,signal}=ctx
 if(o.protect&&o.password.length<8)fail(t('Choose a password with at least 8 characters.','कम से कम 8 अक्षर का पासवर्ड चुनें।'))
 if(!files.length)fail(t('Add at least one page.','कम से कम एक पन्ना जोड़ें।'))
 const shots:File[]=[],text:string[]=[],overlays:Uint8Array[]=[]
 const recognize=o.ocr||o.output==='docx'
 const name=files.length>1?'FilePetal-notes':stem(files[0].name)
 let worker:Awaited<ReturnType<typeof reader>>|undefined
 try{
  if(recognize)worker=await reader(o.language,t,msg=>status('OCR · '+(text.length+1)+' · '+msg))
  for(const [i,f] of files.entries()){
   signal.throwIfAborted()
   status(t('Reading file ','फ़ाइल पढ़ रहे हैं ')+(i+1)+' / '+files.length)
   const doc=validType(f)==='pdf'?await view(f):undefined
   try{
    for(let n=1;n<=(doc?.numPages||1);n++){
     signal.throwIfAborted()
     const c=doc?(await render(doc,n,2.7,t,2450)).c:await photo(f,t,2900,true)
     const scan=doc&&o.tone==='color'&&!o.crop?c:scanned(c,o,t)
     if(worker){
      const {data}=await worker.recognize(scan,{pdfTitle:'FilePetal',pdfTextOnly:true},{text:true,pdf:o.asPdf})
      text.push(data.text.trim())
      if(o.asPdf){
       if(!data.pdf)fail(t('Could not create the OCR layer.','OCR परत नहीं बन सकी।'))
       overlays.push(new Uint8Array(data.pdf!))
      }
     }
     if(o.output!=='docx'){
      const blob=await encode(scan,'jpeg',.94)
      shots.push(new File([blob],'page-'+String(shots.length+1).padStart(3,'0')+'.jpg',{type:'image/jpeg'}))
     }
     scan.width=0
    }
   }finally{if(doc)await doc.loadingTask.destroy()}
  }
 }finally{await worker?.terminate()}
 signal.throwIfAborted()
 if(o.output==='docx')return [await wordFile(name,text,t)]
 if(o.output==='jpg')return shots.map(blob=>({name:blob.name,blob}))
 const settings={...config('images-to-pdf'),layout:'fit'}
 let budget=o.limit,result:Output|undefined
 const {runPdf}=await import('./pdfOps')
 for(let pass=0;pass<4;pass++){
  signal.throwIfAborted()
  const [output]=await runTool('images-to-pdf',shots,{...settings,kb:budget},t,(i,n)=>status(t('Build PDF ','PDF बनाएँ ')+i+' / '+n))
  if(overlays.length){
   const doc=await PDFDocument.load(await output.blob.arrayBuffer())
   for(const [i,layer] of overlays.entries()){
    const page=doc.getPage(i)
    const source=await PDFDocument.load(layer)
    const textPage=source.getPage(0)
    if(textPage.node.Contents()){
     const stamp=await doc.embedPage(textPage)
     page.drawPage(stamp,{width:page.getWidth(),height:page.getHeight(),x:0,y:0})
    }
   }
   output.blob=(await pdf(doc,name,t)).blob
  }
  if(o.protect){
   status(t('Protecting PDF…','PDF सुरक्षित हो रही है…'))
   const protectedFile=await runPdf(new File([output.blob],'flow.pdf',{type:'application/pdf'}),'protect',o.password,t,signal)
   output.blob=protectedFile.blob
  }
  if(!o.limit||output.blob.size<=o.limit*1000){
   result={...output,name:name+(o.protect?'-protected':'')+'.pdf',info:[shots.length+t(' pages',' पन्ने'),o.ocr?'OCR':'',o.protect?'AES-256':'',o.limit?'≤ '+o.limit+' KB':''].filter(Boolean).join(' · ')}
   break
  }
  const over=Math.ceil((output.blob.size-o.limit*1000)/1000)
  budget-=over+2
  if(budget<1)break
 }
 if(!result)return fail(t('The complete file exceeds the limit. Increase the KB limit or split the job.','पूरी फ़ाइल सीमा से बड़ी है। KB बढ़ाएँ या कम पन्ने लें।'))
 return [result]
}
