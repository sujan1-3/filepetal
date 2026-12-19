import type {PDFDocumentProxy} from 'pdfjs-dist'
import {PDFDocument} from 'pdf-lib'
import {validType,type Local,type Output,type ID} from './catalog'
import {box,pen,encode,openImage,fail} from './engine'
import {render,view} from './pdf'
export type Point={x:number,y:number}
export type Mask=Point&{w:number,h:number,page:number}
export type Candidate={thumb:string,ink:number,duplicate?:number}
export type Doc=PDFDocumentProxy
export const corners=():Point[]=>[{x:.05,y:.05},{x:.95,y:.05},{x:.95,y:.95},{x:.05,y:.95}]
export const defaults=(id:ID,t:Local)=>({
 range:'',recognition:'both',language:t('eng','eng+hin'),kb:2000,minKB:0,unit:1000 as 1000|1024,maxPages:0,width:0,height:0,format:'any',
 divider:50,vertical:true,reverse:id==='duplex-pdf',rotate:false,covers:false,
 paper:'a4',rtl:false,gutter:4,skipA:0,skipB:0,tolerance:32,onlyDiff:false,
 boxes:[] as Mask[],repeat:false,omit:[] as number[],points:corners(),tone:'clean',threshold:160,
 cols:3,rows:4,title:'',labels:'index',out:'jpeg',quality:92,anon:true,
})
export type Options=ReturnType<typeof defaults>
export type Job={id:ID,files:File[],docs:Doc[],t:Local,o:Options,progress:(s:string)=>void,signal:AbortSignal}
export const stop=(signal:AbortSignal)=>signal.throwIfAborted()
export const step=(j:Job,i:number,total:number)=>{stop(j.signal);j.progress(i+' / '+total)}
export const txt=(name:string,text:string,info?:string):Output=>({name,blob:new Blob([text],{type:'text/plain'}),info})
export async function pdf(d:PDFDocument,name:string,t:Local,info=''):Promise<Output>{
 const n=d.getPageCount()
 if(!n)fail(t('Keep at least one page.','कम से कम एक पन्ना रखें।'))
 const blob=new Blob([new Uint8Array(await d.save({addDefaultPage:false}))],{type:'application/pdf'})
 return {name:name+'.pdf',blob,info:info||n+t(' pages',' पन्ने')}
}
export async function addCanvas(d:PDFDocument,c:HTMLCanvasElement,w=c.width*.5,h=c.height*.5,lossless=false){
 const b=await (await encode(c,lossless?'png':'jpeg',.94)).arrayBuffer()
 const picture=await (lossless?d.embedPng(b):d.embedJpg(b))
 d.addPage([w,h]).drawImage(picture,{x:0,y:0,width:w,height:h})
 c.width=0
}
export async function photo(f:File,t:Local,cap=10000,scaleDown=false){
 const i=await openImage(f,t)
 try{
  const k=scaleDown?Math.min(1,cap/Math.max(i.width,i.height)):1
  const c=box(Math.max(1,Math.round(i.width*k)),Math.max(1,Math.round(i.height*k)),t),g=pen(c)
  g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height)
  return c
 }finally{i.close()}
}
export async function surface(f:File,doc:Doc|undefined,n:number,t:Local,cap=1600){
 if(doc)return render(doc,n,cap,t,cap)
 const c=await photo(f,t,cap,true)
 return {c,w:c.width/2,h:c.height/2}
}
export async function initDocs(j:Job){
 if(j.id==='upload-check')return
 for(const f of j.files){
  if(validType(f)!=='pdf')continue
  const d=await view(f)
  if(j.signal.aborted){await d.loadingTask.destroy();stop(j.signal)}
  j.docs.push(d)
  const limit=j.id==='scan-cleanup'?240:['redact-pdf','booklet-pdf','compare-pdf'].includes(j.id)?120:1000
  if(j.id!=='ocr-pdf'&&d.numPages>limit)fail(j.t('Please split the file into sections of up to ','फ़ाइल को पहले अधिकतम ')+limit+j.t(' pages first.',' पन्नों के भागों में बाँटें।'))
 }
}
export function darkRatio(c:HTMLCanvasElement){
 const pixels=pen(c).getImageData(0,0,c.width,c.height).data
 let count=0
 for(let x=0;x<pixels.length;x+=4)if(Math.min(pixels[x],pixels[x+1],pixels[x+2])<224)count++
 return {pixels,ink:count*400/pixels.length}
}
export async function candidates(j:Job){
 const rows:Candidate[]=[],seen=new Map<string,number>(),d=j.docs[0]
 for(let n=1;n<=d.numPages;n++){
  step(j,n,d.numPages)
  const {c}=await render(d,n,2,j.t,920),{pixels,ink}=darkRatio(c)
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(pixels)))
  const key=c.width+'x'+c.height+'-'+digest.join('.')
  const tile=box(184,Math.max(1,Math.round(184*c.height/c.width)),j.t)
  pen(tile).drawImage(c,0,0,tile.width,tile.height)
  rows.push({thumb:tile.toDataURL('image/jpeg',.85),ink,duplicate:seen.get(key)})
  if(!seen.has(key))seen.set(key,n)
  c.width=tile.width=0
 }
 return rows
}
export const sides=(n:number,rtl=false)=>{
 const count=Math.ceil(n/4)*4,pairs:number[][]=[]
 for(let i=0;i<count/4;i++){
  for(const pair of [[count-2*i,1+2*i],[2+2*i,count-1-2*i]]){
   pairs.push((rtl?pair.reverse():pair).map(k=>k>n?0:k))
  }
 }
 return pairs
}
export function duplex(a:number,b:number,reverse:boolean){
 return Array.from({length:a},(_,i)=>[{file:0,page:i+1},...i<b?[{file:1,page:reverse?b-i:i+1}]:[]]).flat()
}
export const paper=(o:Options)=>o.paper==='a4'?[595.28,841.89]:[612,792]
export const pagePairs=(a:number,b:number,o:Options)=>Array.from({length:Math.max(a-o.skipA,b-o.skipB)},(_,i)=>[i+o.skipA+1,i+o.skipB+1].map((n,k)=>n>(k?b:a)?0:n))
