import {stem,validType,type Local,type Output,type ID} from './catalog'
import {extendJpeg} from './jpgSize'
export type Slot={n:number,turn:number,removed:boolean}
export type Config={
  width:number,height:number,kb:number,format:'jpeg'|'png'|'webp', quality:number,
  mode:string,x:number,y:number,zoom:number,threshold:number,transparent:boolean,
  pages:string, order:Slot[],split:string, layout:string,scale:number,
  cmWidth:number,cmHeight:number,dpi:number,
  unit:1000|1024,minKB:number,trimInk:boolean,allowPadding:boolean
}
export const defaults=(id:ID):Config=>({
 width:id==='signature-resizer'?140:id==='photo'?350:1200,height:id==='signature-resizer'?60:id==='photo'?450:800,
 kb:id==='signature-resizer'?20:id==='photo'||id==='increase-image-size-in-kb'?50:id==='compress-image'?200:0,
 cmWidth:3.5,cmHeight:4.5,dpi:300,
 unit:1000,minKB:0,trimInk:true,allowPadding:false,
 format:id==='convert-image'?'webp':id==='pdf-to-images'?'png':'jpeg',quality:85,mode:id==='photo'?'fill':'fit',
 x:50,y:50,zoom:100,threshold:185,transparent:true,pages:'',order:[],split:'each',layout:'A4',scale:1.5
})
export class InputError extends Error{}
// Keep a failed size check separate from invalid files and unrelated processing errors.
// Only the measured byte count is retained. A failed candidate is never offered for download.
export class SizeTargetError extends InputError{
 source?:File
 constructor(message:string,readonly bytes:number,source?:File){
  super(message)
  this.source=source
 }
}
export const fail=(text:string):never=>{throw new InputError(text)}
export function message(e:unknown,t:Local){
 if(e instanceof InputError)return e.message
 const m=String(e)
 if(/password|encrypt/i.test(m))return t('This PDF is locked. Please choose an unlocked copy.','इस PDF पर पासवर्ड है। बिना पासवर्ड वाली कॉपी चुनें।')
 if(/fetch|dynamically imported|module script/i.test(m))return t('The tool could not load. Reconnect to load the app and try again.','टूल लोड नहीं हुआ। इंटरनेट से जुड़कर फिर कोशिश करें।')
 return t('Could not read that file. Try an undamaged, unlocked PDF or a supported image.','फ़ाइल नहीं पढ़ पाए। सही, अनलॉक की हुई PDF या मान्य इमेज चुनें।')
}
export function box(w:number,h:number,t:Local){
 if(!Number.isInteger(w)||!Number.isInteger(h)||Math.min(w,h)<1||Math.max(w,h)>10000||w*h>24000000)fail(t('Use whole dimensions from 1 to 10,000 px and up to 24 megapixels.','1 से 10,000 पिक्सेल तक पूर्ण अंक और अधिकतम 24 मेगापिक्सेल चुनें।'))
 const c=document.createElement('canvas'); c.width=w;c.height=h;return c
}
export const pen=(c:HTMLCanvasElement)=>c.getContext('2d')!
export function encode(c:HTMLCanvasElement,fmt='jpeg',quality=0.9){
 return new Promise<Blob>((ok,no)=>c.toBlob(b=>b&&b.type==='image/'+fmt?ok(b):no(new InputError('Unable to export '+fmt.toUpperCase()+' / इस फ़ॉर्मैट में सेव नहीं कर पाए।')),'image/'+fmt,quality))
}
export async function openImage(f:File,t:Local){
 if(validType(f)!=='image')fail(t('Choose an image.','इमेज चुनें।'))
 const img=await createImageBitmap(f)
 if(img.width*img.height>48000000){img.close();fail(t('Use a source image under 48 megapixels.','48 मेगापिक्सेल से छोटी इमेज चुनें।'))}
 return img
}
export function frame(i:ImageBitmap, opt:Config,id:ID,t:Local){
 const {width:W,height:H,x,y,zoom,mode}=opt
 if(id==='signature-resizer'){
   const c=box(W,H,t),g=pen(c)
   const source=opt.trimInk?frame(i,{...opt,transparent:false},'signature',t):i
   const scale=Math.min(W/source.width,H/source.height)
   g.fillStyle='#fff';g.fillRect(0,0,W,H)
   g.imageSmoothingQuality='high'
   const dw=source.width*scale,dh=source.height*scale
   g.drawImage(source,(W-dw)/2,(H-dh)/2,dw,dh)
   if(source instanceof HTMLCanvasElement)source.width=0
   return c
 }
 let w=i.width,h=i.height
 if(id==='resize-image'||id==='photo'){
   w=W;h=H
   if(mode==='fit'&&W>0&&H>0){
     const ratio=Math.min(W/i.width,H/i.height)
     w=Math.max(1,Math.round(i.width*ratio));h=Math.max(1,Math.round(i.height*ratio))
   }
 }
 if(id==='crop-image'){w=W;h=H}
 const c=box(w,h,t),g=pen(c);g.imageSmoothingQuality='high'
 const white=opt.format==='jpeg'||id==='photo'||id==='signature'||id==='compress-image'||id==='images-to-pdf'
 if(white){g.fillStyle='white';g.fillRect(0,0,w,h)}
 if(id==='crop-image'||id==='photo'||id==='resize-image'&&mode!=='fit'){
   const factor=(mode==='pad'?Math.min(w/i.width,h/i.height):Math.max(w/i.width,h/i.height))*(id==='resize-image'?1:zoom/100)
   const dw=i.width*factor,dh=i.height*factor
   g.drawImage(i,(w-dw)*x/100,(h-dh)*y/100,dw,dh)
 }else g.drawImage(i,0,0,w,h)
 if(id!=='signature')return c
 const im=g.getImageData(0,0,w,h),p=im.data; let x1=w,y1=h,x2=-1,y2=-1
 for(let k=0;k<p.length;k+=4){
   const lum=(p[k]*.299+p[k+1]*.587+p[k+2]*.114)
   const a=Math.max(0,Math.min(1,(opt.threshold-lum)/32))
   if(a>0.15){const x=k/4%w,y=Math.floor(k/4/w);x1=Math.min(x,x1);x2=Math.max(x,x2);y1=Math.min(y,y1);y2=Math.max(y,y2)}
   for(let j=0;j<3;j++)p[k+j]=opt.transparent?p[k+j]:Math.round(255*(1-a)+p[k+j]*a)
   p[k+3]=opt.transparent?Math.round(a*255):255
 }
 if(x2<0)fail(t('No ink found. Increase the ink sensitivity.','स्याही नहीं मिली। संवेदनशीलता बढ़ाएँ।'))
 g.putImageData(im,0,0)
 const margin=Math.min(14,Math.ceil(Math.min(w,h)*.05));x1=Math.max(0,x1-margin);y1=Math.max(0,y1-margin)
 const out=box(Math.min(w,x2+1+margin)-x1,Math.min(h,y2+1+margin)-y1,t)
 pen(out).drawImage(c,-x1,-y1);c.width=0;return out
}
export async function targetJPEG(c:HTMLCanvasElement,kb:number,shrink:boolean,t:Local,unit=1000){
 if(!Number.isFinite(kb)||kb<1||kb>100000)fail(t('Enter a size between 1 and 100,000 KB.','1 से 100,000 KB तक सीमा दें।'))
 let temp=c,smallest=Infinity
 for(let i=0;i<9;i++){
   let hi=.96,lo=.23
   const b=await encode(temp,'jpeg',hi)
   if(b.size<=kb*unit)return {blob:b,w:temp.width,h:temp.height}
   let best=await encode(temp,'jpeg',lo)
   if(best.size<=kb*unit){
     for(let j=0;j<7;j++){
       const q=(hi+lo)/2,mid=await encode(temp,'jpeg',q)
       if(mid.size<=kb*unit){best=mid;lo=q}else hi=q
     }
     return {blob:best,w:temp.width,h:temp.height}
   }
   smallest=Math.min(smallest,best.size)
   if(!shrink||temp.width<24||temp.height<24)break
   const ratio=Math.max(.2,Math.min(.85,Math.sqrt(kb*unit/best.size)*.84))
   const next=box(Math.max(1,Math.floor(temp.width*ratio)),Math.max(1,Math.floor(temp.height*ratio)),t)
   pen(next).drawImage(c,0,0,next.width,next.height)
   if(temp!==c)temp.width=0
   temp=next
 }
 throw new SizeTargetError(t('That limit would make this unreadable. Raise the KB limit or use smaller dimensions.','इतनी छोटी फ़ाइल साफ़ नहीं दिखेगी। KB सीमा बढ़ाएँ या पिक्सेल घटाएँ।'),smallest)
}
async function formJpeg(id:ID,f:File,c:HTMLCanvasElement,o:Config,t:Local):Promise<Output>{
 const exact=id==='increase-image-size-in-kb'
 const min=exact?o.kb:o.minKB
 if(!Number.isInteger(min)||min<0||!Number.isInteger(o.kb)||o.kb<1||o.kb>10000||min>o.kb)
   fail(t('Use whole KB from 1 to 10,000. Keep the minimum at or below the maximum.','1 से 10,000 KB तक पूर्ण अंक चुनें। न्यूनतम सीमा अधिकतम से ज़्यादा न हो।'))
 const ceiling=o.kb*o.unit
 if(exact&&f.size>=ceiling)fail(t('Your file is already this size or larger. Choose a higher target or use Compress image.','फ़ाइल पहले से इतनी या इससे बड़ी है। ज़्यादा साइज़ चुनें या इमेज छोटी करें।'))
 let blob=await encode(c,'jpeg',1)
 if(blob.size>ceiling)blob=(await targetJPEG(c,o.kb,false,t,o.unit)).blob
 const gap=min*o.unit-blob.size
 if(gap>0){
   if(!exact&&!o.allowPadding)throw new SizeTargetError(t('At these dimensions the JPG is only ','इस आकार में JPG सिर्फ़ ')+blob.size+t(' bytes. Try a larger original, turn off trimming or allow JPEG padding if the form permits it.',' बाइट की है। बड़ी मूल फ़ाइल लें, किनारे काटना बंद करें या अनुमति होने पर JPEG पैडिंग चुनें।'),blob.size)
   blob=await extendJpeg(blob,min*o.unit)
 }
 if(blob.size<min*o.unit||blob.size>ceiling)throw new SizeTargetError(t('The JPG did not meet the size limits.','JPG का साइज़ सीमा में नहीं है।'),blob.size)
 const info=c.width+' × '+c.height+' px · '+blob.size.toLocaleString('en-US')+t(' bytes',' बाइट')
 const notice=gap>0?gap.toLocaleString('en-US')+t(' bytes of JPEG padding added. The extra bytes do not add detail.',' बाइट JPEG पैडिंग जोड़ी गई। इससे नई बारीकियाँ नहीं जुड़तीं।'):t('No extra padding needed.','अतिरिक्त पैडिंग की ज़रूरत नहीं पड़ी।')
 return {blob,name:stem(f.name)+(exact?'-'+o.kb+'KB':'-signature')+'.jpg',info,notice}
}
export async function imageOutput(id:ID,f:File,o:Config,t:Local):Promise<Output>{
 const img=await openImage(f,t)
 try{
   const c=frame(img,o,id,t)
   if(id==='signature-resizer'||id==='increase-image-size-in-kb'){
     try{return await formJpeg(id,f,c,o,t)}finally{c.width=0}
   }
   let w=c.width,h=c.height,blob:Blob
   const fmt=id==='signature'?(o.transparent?'png':'jpeg'):id==='photo'||id==='compress-image'?'jpeg':o.format
   if(id==='compress-image'||id==='photo'){
     if(id==='compress-image'&&f.type==='image/jpeg'&&f.size>=o.minKB*o.unit&&f.size<=o.kb*o.unit&&o.kb<=100000&&o.kb>=1&&new DataView(await f.slice(0,2).arrayBuffer()).getUint16(0)===0xffd8){
       c.width=0
       return {blob:f,name:stem(f.name)+'.jpg',info:w+' × '+h+' px',notice:t('Already within the limit. Original kept.','पहले से सीमा के अंदर है। मूल फ़ाइल रखी गई है।')}
     }
     const r=await targetJPEG(c,o.kb,id==='compress-image',t,o.unit)
     blob=r.blob;w=r.w;h=r.h
     if(o.minKB&&blob.size<o.minKB*o.unit){
      if(!o.allowPadding||o.minKB*o.unit>10240000)throw new SizeTargetError(t('Below the minimum. Try a larger original or allow padding up to 10,000 KB when accepted.','साइज़ कम है। बड़ी मूल फ़ाइल लें या अनुमति हो तो 10,000 KB तक पैडिंग चुनें।'),blob.size,f)
      blob=await extendJpeg(blob,o.minKB*o.unit)
      return {blob,name:stem(f.name)+'-sized.jpg',info:w+' × '+h+' px',notice:t('Blank JPEG comments added to reach the minimum.','न्यूनतम के लिए JPG में खाली टिप्पणियाँ जोड़ी गईं।')}
     }
   }else blob=await encode(c,fmt,o.quality/100)
   c.width=0
   return {blob,name:stem(f.name)+'-'+id+'.'+(fmt==='jpeg'?'jpg':fmt),info:w+' × '+h+' px'}
 }catch(e){
   if(e instanceof SizeTargetError)e.source=f
   throw e
 }finally{img.close()}
}
export type Progress=(current:number,total:number)=>void
export function safeNames(a:Output[]){
 const seen=new Set<string>()
 return a.map(x=>{
  let name=x.name,i=1
  while(seen.has(name.toLowerCase()))name=stem(x.name)+'-'+(++i)+'.'+x.name.split('.').pop()
  seen.add(name.toLowerCase());return {...x,name}
 })
}
export async function runTool(id:ID,files:File[],o:Config,t:Local,progress:Progress){
 if(o.minKB&&(!o.kb||o.minKB>o.kb||o.minKB<0||!Number.isInteger(o.minKB)))fail(t('Set a maximum at least as large as the minimum.','अधिकतम सीमा न्यूनतम से कम नहीं हो सकती।'))
 if(id.endsWith('pdf')||id==='combine-pdfs'||id==='pdf-to-images'){
   const {pdfOutput}=await import('./pdf')
   const outputs=await pdfOutput(id,files,o,t,progress)
   for(const [i,item] of outputs.entries())if(o.minKB&&item.blob.size<o.minKB*o.unit){
    if(id==='compress-pdf'&&files[i].size>=o.minKB*o.unit&&files[i].size<=o.kb*o.unit){item.blob=files[i];continue}
    throw new SizeTargetError(t('PDF below the minimum. Use a clearer scan or include the required pages.','PDF न्यूनतम से छोटी है। बेहतर स्कैन या ज़रूरी पन्ने लें।'),item.blob.size,id==='compress-pdf'?files[i]:undefined)
   }
   return safeNames(outputs)
 }
 const result:Output[]=[]
 for(const f of files){
   progress(result.length+1,files.length)
   result.push(await imageOutput(id,f,o,t))
 }
 return safeNames(result)
}
export function saveAs(blob:Blob,name:string){
 const a=document.createElement('a'),url=URL.createObjectURL(blob)
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove()
 window.setTimeout(()=>URL.revokeObjectURL(url),30000)
}
export async function archive(results:Output[],name='FilePetal.zip',report?:string){
 const {zip,strToU8}=await import('fflate')
 const data:Record<string,Uint8Array>={}
 for(const r of safeNames(results))data[r.name]=new Uint8Array(await r.blob.arrayBuffer())
 if(report)data['FilePetal-report.txt']=strToU8(report)
 const bytes=await new Promise<Uint8Array>((ok,no)=>zip(data,{level:0},(err,d)=>err?no(err):ok(d)))
 saveAs(new Blob([new Uint8Array(bytes)],{type:'application/zip'}),name)
}
export async function sample(pdf:boolean,sign=false){
 if(pdf)return (await import('./pdf')).examplePDF()
 const c=document.createElement('canvas');c.width=960;c.height=1080;const g=pen(c)
 if(sign){
  g.fillStyle='#faf7f1';g.fillRect(0,0,960,1080);g.strokeStyle='#212657';g.lineWidth=7;g.lineCap='round'
  g.stroke(new Path2D('M130 650C430 580 490 200 330 420S230 710 398 536Q490 420 444 523T550 510C640 405 590 620 680 522S823 520 801 552M190 704Q550 590 855 633'))
 }else{
  const a=g.createLinearGradient(0,0,0,1080);a.addColorStop(0,'#727aff');a.addColorStop(.62,'#ffbba2');a.addColorStop(1,'#ffeaba');g.fillStyle=a;g.fillRect(0,0,960,1080)
  g.fillStyle='#ffefb6';g.beginPath();g.arc(660,378,143,0,Math.PI*2);g.fill()
  for(let j=0;j<4;j++){g.beginPath();g.moveTo(0,1080);for(let x=0;x<=960;x++)g.lineTo(x,560+j*128+Math.sin(.007*x+j*10)*65+Math.cos(.021*x+j*7)*12);g.lineTo(960,1080);g.fillStyle=['#c583bc','#9254b6','#55288a','#28154f'][j];g.fill()}
 }
 return [new File([await encode(c,'jpeg',.97)],sign?'signature.jpg':'sunset.jpg',{type:'image/jpeg'})]
}
