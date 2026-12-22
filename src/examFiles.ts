import {type Local,type Output,stem} from './catalog'
import {box,pen,openImage,encode,fail,frame,defaults,SizeTargetError} from './engine'
import {jpgWithDensity,extendJpeg} from './jpgSize'
import type {Exam,Recipe} from './exams'

export type KB=1000|1024
export type Slot=Recipe&{key:string,title:string,kind:'photo'|'ink'|'pdf'|'triple'|'scan',optional?:boolean,note?:string}
const bankIds=['ibps','ibps-clerk','sbi-clerk']
export const kitIds=['upsc','jee','neet',...bankIds]
export const hasPreferredSize=(id:string)=>bankIds.includes(id)
export function kitSlots(e:Exam,t:Local,custom=false):Slot[]{
 const photo=t('Passport photo','पासपोर्ट फ़ोटो'),sign=t('Signature','हस्ताक्षर')
 const cert=(key:string,title:string,optional=false):Slot=>({key,title,kind:'pdf',min:50,max:300,optional})
 const list:Slot[]=[]
 if(e.photo.recipe)list.push({...e.photo.recipe,key:'photo',title:photo,kind:'photo'})
 if(e.sign.recipe)list.push({...e.sign.recipe,key:'signature',title:sign,kind:'ink'})
 if(e.id==='upsc')list[1]={...list[1],title:t('Triple signature','तीन हस्ताक्षर'),kind:'triple',width:450,height:450,filename:'signature.jpg'}
 if(e.id==='jee')list.push(cert('class-10',t('Class 10 certificate or marksheet','कक्षा 10 प्रमाणपत्र या अंकपत्र')))
 if(bankIds.includes(e.id))list.push(
  {key:'thumb',title:t('Left thumb impression','बाएँ अंगूठे की छाप'),kind:'scan',min:20,max:50,width:240,height:240,dpi:200},
  {key:'declaration',title:t('Handwritten declaration','हस्तलिखित घोषणा'),kind:'scan',min:50,max:100,width:800,height:400,dpi:200})
 if(e.id==='ibps-clerk')list.push({key:'class-10',title:t('Class 10 certificate, A4','कक्षा 10 प्रमाणपत्र, A4'),kind:'pdf',min:0,max:500})
 if(e.id==='neet'){
  list.push({key:'impressions',title:t('Finger and thumb impressions · both hands','दोनों हाथों की उँगलियों और अंगूठों की छाप'),kind:'scan',min:10,max:200},
    cert('class-10',t('Class 10 certificate','कक्षा 10 प्रमाणपत्र')),
    cert('certificate',t('Other applicable certificates','अन्य लागू प्रमाणपत्र'),true))
  if(custom)list.push(
   {key:'postcard',title:t('4 × 6 in photo · custom','4 × 6 इंच फ़ोटो · कस्टम'),kind:'photo',min:10,max:200,width:1200,height:1800,dpi:300,optional:true},
   {key:'custom-sign',title:t('Signature · custom','हस्ताक्षर · कस्टम'),kind:'ink',min:4,max:30,optional:true})
 }
 return list
}
export function specFor(s:Slot){
 return [s.kind==='pdf'?'PDF':'JPG',(s.min?s.min+'–':'≤')+s.max+' KB',s.width?s.width+' × '+s.height+' px':'',s.dpi?s.dpi+' DPI':''].filter(Boolean).join(' · ')
}

export async function fitJpeg(c:HTMLCanvasElement,p:Recipe,unit:KB,pad:boolean,t:Local){
 const min=p.min*unit,max=p.max*unit
 if(!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||min<0||min>max||max<unit)fail(t('Check the minimum and maximum sizes.','न्यूनतम और अधिकतम साइज़ जाँचें।'))
 let low=.20,high=1,best:Blob|undefined,smallest=Infinity
 for(let i=0;i<10;i++){
  const q=i===0?1:i===1?low:(low+high)/2
  let blob=await encode(c,'jpeg',q)
  if(p.dpi)blob=await jpgWithDensity(blob,p.dpi)
  smallest=Math.min(smallest,blob.size)
  if(blob.size<=max){
   best=blob
   if(q===1)break
   low=q
  }else high=q
 }
 if(!best)throw new SizeTargetError(t('Too large at this resolution. Reduce dimensions or use a different original.','इस माप पर फ़ाइल बड़ी है। माप घटाएँ या दूसरी फ़ाइल चुनें।'),smallest)
 if(best.size<min){
  if(!pad)throw new SizeTargetError(t('Below the minimum. Use a more detailed scan or allow JPEG padding if permitted.','न्यूनतम से कम। बेहतर स्कैन लें या अनुमति हो तो JPG पैडिंग चुनें।'),best.size)
  if(min>10000000)fail(t('Padding is available up to 10 MB.','पैडिंग 10 MB तक उपलब्ध है।'))
  return {blob:await extendJpeg(best,Math.min(max,min+Math.min(1024,max-min))),padded:true}
 }
 return {blob:best,padded:false}
}

// The input is one real sheet. Split its line bands, trim the paper and centre each band.
// A projection is a layout check, never an identity or handwriting check.
export function tripleSheet(img:ImageBitmap,side:number,t:Local){
 if(side<350||side>500||!Number.isInteger(side))fail(t('Use 350–500 pixels.','350–500 पिक्सेल चुनें।'))
 const scale=Math.min(1,2400/Math.max(img.width,img.height))
 const w=Math.max(1,Math.round(img.width*scale)),h=Math.max(1,Math.round(img.height*scale))
 const c=box(w,h,t),g=pen(c)
 g.fillStyle='white';g.fillRect(0,0,w,h);g.drawImage(img,0,0,w,h)
 const data=g.getImageData(0,0,w,h),a=data.data
 const rows=new Uint32Array(h),cols=new Uint32Array(w),hist=new Uint32Array(256)
 for(let i=0;i<a.length;i+=4)hist[(a[i]*3+a[i+1]*6+a[i+2])/10|0]++
 let white=255,count=0
 while(white>0&&(count+=hist[white])<w*h*.25)white--
 if(white<155)fail(t('Use a well-lit scan on white paper.','सफ़ेद कागज़ पर साफ़ रोशनी में स्कैन करें।'))
 const threshold=Math.min(170,white*.72)
 let ink=0,colour=0
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,r=a[i],v=a[i+1],b=a[i+2],lum=.3*r+.6*v+.1*b
  if(lum<threshold){
   rows[y]++;cols[x]++;ink++
   if(Math.max(r,v,b)-Math.min(r,v,b)>42)colour++
  }
  const line=Math.min(255,Math.max(0,(lum-threshold*.52)*255/(threshold*.55)))
  a[i]=a[i+1]=a[i+2]=line
 }
 if(ink<50||ink>w*h*.4)fail(t('Use a close, clear scan of the signature sheet.','हस्ताक्षर वाले हिस्से को साफ़ स्कैन करें।'))
 if(colour>ink*.16)fail(t('Coloured ink detected. Sign again in black on plain white paper.','रंगीन स्याही मिली। सफ़ेद कागज़ पर काली स्याही से दोबारा लिखें।'))
 const bands=(axis:Uint32Array,min:number,gap:number)=>{
  const spans:{a:number,b:number,mass:number}[]=[]
  for(const [n,v] of axis.entries())if(v>=min){
   const last=spans.at(-1)
   if(!last||n-last.b>gap)spans.push({a:n,b:n,mass:v})
   else {last.b=n;last.mass+=v}
  }
  return spans.filter(b=>b.mass>ink*.035&&b.b>b.a)
 }
 const lines=bands(rows,Math.max(2,Math.round(w*.002)),Math.max(2,Math.round(h*.024)))
 if(lines.length!==3){
  if(lines.length<3&&bands(cols,Math.max(2,Math.round(h*.002)),Math.max(2,Math.round(w*.035))).length===3)
   fail(t('These signatures appear side by side. Sign one below the other and rescan.','हस्ताक्षर साथ-साथ दिखते हैं। एक के नीचे एक लिखकर स्कैन करें।'))
  fail(t('Found '+lines.length+' ink rows. Use three distinct signatures on one page with clear gaps.','स्याही की '+lines.length+' पंक्तियाँ मिलीं। तीन अलग हस्ताक्षरों के बीच साफ़ जगह छोड़ें।'))
 }
 g.putImageData(data,0,0)
 const out=box(side,side,t),dest=pen(out)
 dest.fillStyle='white';dest.fillRect(0,0,side,side)
 dest.imageSmoothingQuality='high'
 for(const [i,band] of lines.entries()){
  let l=w,r=0
  for(let y=band.a;y<=band.b;y++)for(let x=0;x<w;x++)if(a[(y*w+x)*4]<125){l=Math.min(l,x);r=Math.max(r,x)}
  const x=Math.max(0,l-3),y=Math.max(0,band.a-3)
  const sw=Math.min(w-x,r-l+7),sh=Math.min(h-y,band.b-band.a+7)
  if(sw<=0||sw<sh*.7)fail(t('Check the orientation and remove stray marks.','दिशा जाँचें और अतिरिक्त निशान हटाएँ।'))
  const k=Math.min(side*.91/sw,side*.266/sh)
  dest.drawImage(c,x,y,sw,sh,(side-sw*k)/2,side*(i+.5)/3-sh*k/2,sw*k,sh*k)
 }
 c.width=0
 return out
}

export async function strip(c:HTMLCanvasElement,name:string,date:string){
 await document.fonts.ready
 const g=pen(c),h=Math.max(1,Math.round(c.height*.135))
 const values=[name.trim(),date?date.split('-').reverse().join('/'):null].filter(Boolean) as string[]
 if(!values.length)return
 g.fillStyle='white';g.fillRect(0,c.height-h,c.width,h)
 g.fillStyle='#151515';g.textBaseline='middle';g.textAlign='center'
 let sz=Math.max(7,Math.floor(h/(values.length*1.46)))
 for(const [i,str] of values.entries()){
  do{g.font='600 '+sz+'px "DM Sans Variable","Noto Sans Devanagari Variable",sans-serif'
   if(g.measureText(str).width<=c.width*.92)break
   sz--
  }while(sz>6)
  g.fillText(str,c.width/2,c.height-h+h*(i+.53)/values.length,c.width*.94)
 }
}

export type Prep={unit:KB,pad:boolean,name:string,date:string,printName:boolean,side:number,flatten:boolean}
export async function prepareSlot(s:Slot,f:File,options:Prep,t:Local):Promise<Output>{
 const {unit,pad,side}=options
 const name=s.filename||s.key+(s.kind==='pdf'?'-'+stem(f.name)+'.pdf':'.jpg')
 if(s.kind==='pdf'){
  const {view,reducePdf}=await import('./pdf')
  const doc=await view(f)
  const n=doc.numPages
  await doc.loadingTask.destroy()
  let blob:Blob=f
  if(f.size>s.max*unit){
   if(!options.flatten)fail(t('Enable PDF compression or choose a smaller original.','PDF कंप्रेशन चालू करें या छोटी मूल फ़ाइल चुनें।'))
   blob=(await reducePdf(f,Math.floor(s.max*unit/1000),76,t,()=>{})).blob
  }
  if(blob.size<s.min*unit)throw new SizeTargetError(t('Below the PDF minimum. Rescan at higher quality or include the required pages.','PDF न्यूनतम से छोटी है। बेहतर गुणवत्ता में फिर स्कैन करें या ज़रूरी पन्ने जोड़ें।'),blob.size)
  return {name,blob,info:'PDF · '+n+t(' pages',' पन्ने')}
 }
 const img=await openImage(f,t)
 try{
  const triple=s.kind==='triple',fit=s.kind==='photo'?'fill':'pad'
  const k=s.width?1:Math.min(1,2200/Math.max(img.width,img.height))
  const c=triple?tripleSheet(img,side,t):frame(img,{...defaults('resize-image'),width:s.width||Math.max(1,Math.round(img.width*k)),height:s.height||Math.max(1,Math.round(img.height*k)),mode:fit},'resize-image',t)
  if(s.kind==='photo'&&options.printName)await strip(c,options.name,options.date)
  let final=c
  for(let i=0;;i++){
   try{
    const {blob,padded}=await fitJpeg(final,s,unit,pad,t)
    const verify=await createImageBitmap(blob)
    const w=verify.width,h=verify.height
    verify.close()
    if(w!==final.width||h!==final.height||blob.type!=='image/jpeg')fail(t('The saved JPG does not match its preview.','सेव की गई JPG झलक से अलग है।'))
    const info=[w+' × '+h+' px','JPG',s.dpi?s.dpi+' DPI':'',triple?t('3 vertical rows','3 पंक्तियाँ'):''].filter(Boolean).join(' · ')
    return {name,blob,info,notice:padded?t('JPEG padding used','JPG पैडिंग लगी'):undefined}
   }catch(e){
    if(!(e instanceof SizeTargetError)||e.bytes<s.min*unit||s.width||i>=5)throw e
    const ratio=Math.max(.35,Math.min(.84,.9*Math.sqrt(s.max*unit/e.bytes)))
    const next=box(Math.max(1,Math.floor(final.width*ratio)),Math.max(1,Math.floor(final.height*ratio)),t)
    pen(next).drawImage(c,0,0,next.width,next.height)
    if(final!==c)final.width=0
    final=next
   }
  }
 }finally{img.close()}
}
