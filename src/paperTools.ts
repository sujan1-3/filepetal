import {PDFDocument,degrees} from 'pdf-lib'
import {stem,type Output} from './catalog'
import {SizeTargetError,box,pen,fail,encode} from './engine'
import {ranges,render} from './pdf'
import {addCanvas,duplex,pagePairs,sides,paper,pdf,step,txt,type Job} from './labCore'
const load=async(f:File)=>PDFDocument.load(await f.arrayBuffer(),{updateMetadata:false})
const sequence=(from:number,n:number)=>Array.from({length:n},(_,i)=>from+i)
async function split(j:Job,source:PDFDocument){
 const {o,t,files}=j,limit=o.kb*o.unit,parts:Output[]=[],total=source.getPageCount()
 if(!Number.isInteger(o.kb)||o.kb<1||o.kb>120000)fail(t('Set the limit in KB.','KB में सीमा चुनें।'))
 // Exponential search stays inexpensive even when the cap fits only a page or two.
 for(let start=0;start<total;){
  step(j,start+1,total)
  let lo=0,hi=total-start+1,k=1,firstBytes=0,best:Output|undefined
  while(hi-lo>1){
   j.signal.throwIfAborted()
   const part=await PDFDocument.create()
   for(const page of await part.copyPages(source,sequence(start,k)))part.addPage(page)
   const result=await pdf(part,stem(files[0].name)+'-p'+(start+1)+'-'+(start+k),t)
   if(k===1)firstBytes=result.blob.size
   if(result.blob.size<=limit){lo=k;best=result}else hi=k
   k=hi===total-start+1?Math.min(lo*2,total-start):Math.floor((hi+lo)/2)
  }
  if(!best)throw new SizeTargetError(t('Page ','पन्ना ')+(start+1)+t(' alone exceeds the limit. Compress it first or increase the limit.',' अकेला सीमा से बड़ा है। पहले छोटा करें या सीमा बढ़ाएँ।'),firstBytes,files[0])
  parts.push(best);start+=lo
 }
 return parts
}
export async function pages(j:Job){
 const {files,t,o,id,docs}=j,n=docs[0].numPages,base=stem(files[0].name)
 const d=await PDFDocument.create()
 if(id==='booklet-pdf'){
  const [h,w]=paper(o),space=o.gutter*72/25.4,pairs=sides(n,o.rtl)
  for(const [i,pair] of pairs.entries()){
   step(j,i+1,pairs.length)
   const page=d.addPage([w,h])
   for(const [side,num] of pair.entries()){
    if(!num)continue
    const {c}=await render(docs[0],num,4,t,2200)
    const scale=Math.min((w/2-14-space)/c.width,(h-28)/c.height)
    const width=c.width*scale,height=c.height*scale
    const image=await d.embedJpg(await (await encode(c,'jpeg',.94)).arrayBuffer())
    page.drawImage(image,{x:side*w/2+(w/2-width)/2+(side?1:-1)*(space-14)/2,y:(h-height)/2,width,height})
    c.width=0
   }
  }
  return [await pdf(d,base+'-booklet',t)]
 }
 const src=await load(files[0])
 if(id==='split-by-size')return split(j,src)
 if(id==='duplex-pdf'){
  const b=await load(files[1]),m=b.getPageCount()
  if(n!==m&&n!==m+1)fail(t('Use equal counts or one extra front.','दोनों तरफ़ बराबर पन्ने या एक अतिरिक्त सामने का पन्ना रखें।'))
  const copies=[await d.copyPages(src,src.getPageIndices()),await d.copyPages(b,b.getPageIndices())]
  for(const {file,page} of duplex(n,m,o.reverse)){
   const p=copies[file][page-1]
   if(file&&o.rotate)p.setRotation(degrees((p.getRotation().angle+180)%360))
   d.addPage(p)
  }
  return [await pdf(d,base+'-interleaved',t)]
 }
 if(id==='scan-cleanup'){
  const include=src.getPageIndices().filter(i=>!o.omit.includes(i+1))
  if(!o.omit.length)fail(t('Mark the pages you want to remove.','हटाने वाले पन्ने चुनें।'))
  for(const page of await d.copyPages(src,include))d.addPage(page)
  return [await pdf(d,base+'-clean',t)]
 }
 const cut=new Set(ranges(o.range,n,t).filter(i=>!o.covers||i>0&&i<n-1))
 if(!cut.size)fail(t('Include at least one spread.','कम से कम एक जोड़ी चुनें।'))
 const first=await d.copyPages(src,src.getPageIndices())
 const second=await d.copyPages(src,[...cut].sort((a,b)=>a-b))
 for(const [i,p] of first.entries()){
  step(j,i+1,n)
  if(!cut.has(i)){d.addPage(p);continue}
  const v=(await docs[0].getPage(i+1)).getViewport({scale:1})
  const x=o.vertical?v.width*o.divider/100:v.width,y=o.vertical?v.height:v.height*o.divider/100
  const halves=[p,second.shift()!]
  // Transform from the displayed, rotated crop to PDF user space.
  for(const [k,bounds] of [[0,0,x,y],[o.vertical?x:0,o.vertical?0:y,v.width,v.height]].entries()){
   const [x0,y0]=v.convertToPdfPoint(bounds[0],bounds[1]),[x1,y1]=v.convertToPdfPoint(bounds[2],bounds[3])
   halves[k].setCropBox(Math.min(x0,x1),Math.min(y0,y1),Math.abs(x1-x0),Math.abs(y1-y0))
  }
  for(const part of o.reverse?halves.reverse():halves)d.addPage(part)
 }
 return [await pdf(d,base+'-split',t)]
}
export async function compare(j:Job,index:number,cap:number){
 const {o,docs,t}=j
 const [a,b]=pagePairs(docs[0].numPages,docs[1].numPages,o)[index]||[]
 if(!a&&!b)return fail(t('Choose starting pages within each PDF.','दोनों PDF में सही शुरुआती पन्ना चुनें।'))
 const va=a?(await docs[0].getPage(a)).getViewport({scale:1}):null
 const vb=b?(await docs[1].getPage(b)).getViewport({scale:1}):null
 const scale=cap/Math.max(va?.width||0,va?.height||0,vb?.width||0,vb?.height||0)
 const w=Math.round(scale*Math.max(va?.width||0,vb?.width||0)),h=Math.round(scale*Math.max(va?.height||0,vb?.height||0))
 const plane=async(n:number,i:number)=>{
  const c=box(w,h,t),g=pen(c)
  g.fillStyle='#fff';g.fillRect(0,0,w,h)
  if(n){const src=(await render(docs[i],n,scale,t,cap)).c;g.drawImage(src,0,0);src.width=0}
  return c
 }
 const before=await plane(a,0),after=await plane(b,1),out=box(w,h,t),g=pen(out)
 const aa=pen(before).getImageData(0,0,w,h).data,bb=pen(after).getImageData(0,0,w,h).data,img=g.createImageData(w,h)
 let changed=0
 for(let i=0;i<aa.length;i+=4){
  const r=aa[i]-bb[i],s=aa[i+1]-bb[i+1],l=aa[i+2]-bb[i+2]
  const value=175+(bb[i]+bb[i+1]+bb[i+2])*.104
  if(Math.max(Math.abs(r),Math.abs(s),Math.abs(l))>o.tolerance){
   changed++;const added=r+s+l>=0
   img.data[i]=added?0:218;img.data[i+1]=added?142:36;img.data[i+2]=added?128:94
  }else img.data[i]=img.data[i+1]=img.data[i+2]=value
  img.data[i+3]=255
 }
 g.putImageData(img,0,0)
 const dim=va&&vb&&(Math.abs(va.width-vb.width)>.01||Math.abs(va.height-vb.height)>.01)
 const pct=changed*100/(w*h),label=(a||'—')+' → '+(b||'—')+'  ·  '+(pct>0&&pct<.01?'<0.01':pct.toFixed(2))+'% '+t('changed','अंतर')+(!a?t(' · New page',' · नया पन्ना'):!b?t(' · Missing page',' · पन्ना कम'):dim?t(' · Page size changed',' · आकार बदला'):'')
 return {before,after,out,label,diff:!!(changed||dim||!a||!b)}
}
export async function report(j:Job){
 const {docs,t,o}=j,items=pagePairs(docs[0].numPages,docs[1].numPages,o),d=await PDFDocument.create()
 const stats=[t('From → To · changed pixels','पहले → बाद में · बदले पिक्सेल'),t('Tolerance ','सीमा ')+o.tolerance]
 let total=0
 for(let i=0;i<items.length;i++){
  step(j,i+1,items.length)
  const {before,after,out,label,diff}=await compare(j,i,1500)
  before.width=after.width=0
  stats.push(label);if(diff)total++
  if(!o.onlyDiff||diff){
   const c=box(1640,out.height+190,t),g=pen(c)
   g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
   g.fillStyle='#271742';g.font='bold 34px sans-serif';g.fillText(label,70,64,1470)
   g.font='28px sans-serif';g.fillStyle='#da245e';g.fillText(t('Lighter / removed','हल्का / हटा'),70,121)
   g.fillStyle='#008e80';g.fillText(t('Darker / added','गहरा / जुड़ा'),530,121)
   g.drawImage(out,(1640-out.width)/2,150)
   await addCanvas(d,c)
  }
  out.width=0
 }
 const results:Output[]=[txt('comparison.txt',stats.join('\n'),total+' / '+items.length+t(' changed',' बदले'))]
 if(d.getPageCount())results.unshift(await pdf(d,'comparison',t))
 return results
}
