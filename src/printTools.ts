import {PDFDocument} from 'pdf-lib'
import {box,pen,fail,encode,openImage,frame,defaults} from './engine'
import {type Output,type Local,stem} from './catalog'
import {strip,fitJpeg,type KB} from './examFiles'
import {jpgWithDensity} from './jpgSize'
import {pdf} from './labCore'
import {each,type RunContext} from './JobDesk'

export type PrintOpts={a4:boolean,marks:boolean,fit:boolean,offset:number,name:string,date:string,width:number,height:number,signHeight:number,min:number,max:number,unit:KB,pad:boolean}
const mm=(n:number)=>Math.round(n*300/25.4)
function paper(a4:boolean,t:Local){
 const c=box(a4?mm(210):1200,a4?mm(297):1800,t)
 const g=pen(c)
 g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high'
 return c
}
function place(g:CanvasRenderingContext2D,img:ImageBitmap|HTMLCanvasElement,x:number,y:number,w:number,h:number,fit:boolean,marks:boolean,offset=50){
 const scale=(fit?Math.min:Math.max)(w/img.width,h/img.height),dw=img.width*scale,dh=img.height*scale
 g.save()
 g.beginPath();g.rect(x,y,w,h);g.clip()
 g.drawImage(img,x+(w-dw)/2,y+(h-dh)*offset/100,dw,dh)
 g.restore()
 if(marks){
  g.strokeStyle='#858585';g.lineWidth=1
  for(const [a,b] of [[0,0],[0,1],[1,0],[1,1]]){
   const xx=x+w*a,yy=y+h*b
   g.beginPath();g.moveTo(xx+(a?8:-8),yy);g.lineTo(xx,yy);g.lineTo(xx,yy+(b?8:-8));g.stroke()
  }
 }
}
async function sheet(d:PDFDocument,c:HTMLCanvasElement,a4:boolean,name:string,info:string):Promise<Output>{
 const jpg=await jpgWithDensity(await encode(c,'jpeg',.98),300)
 c.width=0
 const img=await d.embedJpg(await jpg.arrayBuffer())
 const width=a4?210*72/25.4:288,height=a4?297*72/25.4:432
 d.addPage([width,height]).drawImage(img,{x:0,y:0,width,height})
 return {name:name+'.jpg',blob:jpg,info:info+' · 300 DPI'}
}
async function printCards(files:File[],o:PrintOpts,ctx:RunContext){
 const {t,signal,status}=ctx
 if(files.length%2)fail(t('Each card needs two images. Add the missing back or remove the extra front.','हर कार्ड के दो चित्र चाहिए। पीछे का चित्र जोड़ें या अतिरिक्त चित्र हटाएँ।'))
 const d=await PDFDocument.create(),outputs:Output[]=[]
 const w=mm(85.6),h=mm(53.98)
 for(let i=0;i<files.length;i+=10){
  const c=paper(true,t),g=pen(c)
  const batch=files.slice(i,i+10)
  for(const [j,f] of batch.entries()){
   signal.throwIfAborted();status((i+j+1)+' / '+files.length)
   const img=await openImage(f,t)
   try{
    const x=Math.round((c.width-2*w-mm(6))/2+j%2*(w+mm(6)))
    const y=mm(8)+Math.floor(j/2)*(h+mm(2))
    place(g,img,x,y,w,h,true,o.marks)
    if(o.marks){g.strokeStyle='#b7b7b7';g.strokeRect(x-.5,y-.5,w+1,h+1)}
   }finally{img.close()}
  }
  outputs.push(await sheet(d,c,true,'cards-'+(i/10+1),'A4 · 85.60 × 53.98 mm · '+batch.length/2+t(' cards',' कार्ड')))
 }
 return [await pdf(d,'ID-cards-A4',t),...outputs]
}
async function portraits(f:File,o:PrintOpts,t:Local){
 const d=await PDFDocument.create(),c=paper(o.a4,t),g=pen(c)
 const img=await openImage(f,t)
 try{
  const [cols,rows]=o.a4?[5,6]:[2,4],gap=mm(2)
  const w=mm(35),h=mm(45),dx=o.a4?w:h,dy=o.a4?h:w
  const ox=Math.round((c.width-cols*dx-(cols-1)*gap)/2),oy=Math.round((c.height-rows*dy-(rows-1)*gap)/2)
  for(let i=0;i<cols*rows;i++){
   g.save();g.translate(ox+i%cols*(dx+gap),oy+Math.floor(i/cols)*(dy+gap))
   if(!o.a4){g.translate(h,0);g.rotate(Math.PI/2)}
   place(g,img,0,0,w,h,o.fit,o.marks,o.fit?50:o.offset)
   g.restore()
  }
  const base=stem(f.name)+(o.a4?'-A4':'-4x6'),info=(o.a4?'A4 · 30':'4 × 6 in · 8')+' × 35 × 45 mm'
  const jpg=await sheet(d,c,o.a4,base,info)
  return [jpg,await pdf(d,base,t,info)]
 }finally{img.close()}
}
async function joined(f:File,sign:File|undefined,o:PrintOpts,t:Local){
 if(!sign&&!(o.name.trim()||o.date))fail(t('Enter the name or the photograph date.','नाम या फ़ोटो की तारीख़ लिखें।'))
 const c=box(o.width,o.height+(sign?o.signHeight:0),t),g=pen(c)
 g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high'
 const img=await openImage(f,t)
 try{place(g,img,0,0,o.width,o.height,o.fit,false,o.fit?50:o.offset)}finally{img.close()}
 if(sign){
  const ink=await openImage(sign,t)
  try{
   const sig=frame(ink,{...defaults('signature'),transparent:false},'signature',t)
   place(g,sig,o.width*.04,o.height+o.signHeight*.08,o.width*.92,o.signHeight*.84,true,false)
   sig.width=0
  }finally{ink.close()}
 }else{
  await document.fonts.load('600 28px "Noto Sans Devanagari Variable"',o.name)
  await strip(c,o.name,o.date)
 }
 const {blob,padded}=await fitJpeg(c,{min:o.min,max:o.max,dpi:300},o.unit,o.pad,t)
 const info='✓ '+c.width+' × '+c.height+' px · '+Number((blob.size/o.unit).toFixed(2))+' KB · 300 DPI'+(padded?t(' · padded',' · पैडिंग'):'')
 c.width=0
 return {blob,info,name:stem(f.name)+(sign?'-signed':'-dated')+'.jpg'}
}
export async function printJob(id:string,files:File[],o:PrintOpts,ctx:RunContext){
 if(id==='id-card-print')return printCards(files,o,ctx)
 if(id==='passport-photo-print-sheet')return each(files,ctx,f=>portraits(f,o,ctx.t))
 if(id==='photo-signature-joiner'){
  if(files.length%2)fail(ctx.t('Add photos and signatures in pairs, photo first.','हर फ़ोटो के बाद उसके हस्ताक्षर की फ़ाइल जोड़ें।'))
  return each(files.filter((_,i)=>i%2===0),ctx,(f,i)=>joined(f,files[i*2+1],o,ctx.t))
 }
 return each(files,ctx,f=>joined(f,undefined,o,ctx.t))
}
