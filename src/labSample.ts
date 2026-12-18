import {PDFDocument,rgb} from 'pdf-lib'
import {type Tool,type Local} from './catalog'
import {box,pen,encode,sample} from './engine'
export async function example(tool:Tool,t:Local){
 const id=tool.id
 async function doc(pages:number[],name:string,update=false){
  const d=await PDFDocument.create()
  for(const n of pages){
   const spread=id==='split-spreads'&&n>1&&n<4
   const p=d.addPage([spread?840:420,540])
   if(!n)continue
   for(const x of spread?[0,420]:[0]){
    p.drawRectangle({x:x+32,y:368,width:356,height:128,color:rgb(.92,.89,1)})
    p.drawText('Field notes   /   '+String(n+(x?1:0)).padStart(2,'0'),{x:x+58,y:425,size:28,color:rgb(.28,.15,.65)})
    p.drawText('FilePetal Studio',{x:x+35,y:313,size:24})
    p.drawText('Project number  '+(update&&n===1?'9150':'8302'),{x:x+35,y:277,size:17})
    for(let j=0;j<6;j++)p.drawRectangle({x:x+35,y:220-j*24,width:335-j%3*22,height:7,color:rgb(.85,.84,.91)})
   }
  }
  return new File([new Uint8Array(await d.save())],name+'.pdf',{type:'application/pdf'})
 }
 if(id==='scan-cleanup')return [await doc([1,0,2,2,3],'scans')]
 if(id==='duplex-pdf')return [await doc([1,3,5],'front'),await doc([6,4,2],'back')]
 if(id==='compare-pdf')return [await doc([1,2],'before'),await doc([1,2],'after',true)]
 if(id==='scan-to-pdf'||id==='ocr-pdf'){
  const c=box(1050,1280,t),g=pen(c)
  g.fillStyle='#b1a7d0';g.fillRect(0,0,1050,1280)
  g.fillStyle='white';g.fillRect(53,64,945,1152)
  g.fillStyle='#23183d';g.font='bold 64px Arial';g.fillText('Field notes',130,230)
  g.font='44px Arial';g.fillText('The festival starts in March.',130,395);g.fillText('Print 120 tickets by Friday.',130,490)
  g.fillText('Project number 8302',130,790)
  if(t('en','hi')==='hi')g.fillText('शुक्रवार तक टिकट छापें।',130,925)
  return [new File([await encode(c)],'notes.jpg',{type:'image/jpeg'})]
 }
 if(id==='upload-check')return [await doc([1,2],'form'),...await sample(false)]
 if(tool.kind==='image'){
  const a=await sample(false)
  if(id==='contact-sheet')return [...a,...await sample(false,true)]
  return a
 }
 return [await doc([1,2,3,4],'notes')]
}
