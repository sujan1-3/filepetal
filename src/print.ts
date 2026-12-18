import {PDFDocument,rgb} from 'pdf-lib'
import type {Output} from './catalog'
export const papers={'4 × 6 in':[101.6,152.4],'5 × 7 in':[127,177.8],'A4':[210,297],'US Letter':[215.9,279.4]} as const
export type Paper=keyof typeof papers
export function grid(paper:Paper,w:number,h:number){
 const [pw,ph]=papers[paper]
 const nx=Math.floor((pw-6)/(w+2)),ny=Math.floor((ph-6)/(h+2))
 return {nx,ny,pw,ph}
}
export async function printSheet(jpg:Blob,w:number,h:number,paper:Paper,copies:number,name:string,guides:boolean):Promise<Output>{
 const doc=await PDFDocument.create(),img=await doc.embedJpg(await jpg.arrayBuffer())
 const {nx,ny,pw,ph}=grid(paper,w,h)
 const k=72/25.4,pg=doc.addPage([pw*k,ph*k])
 const total=Math.min(copies||nx*ny,nx*ny)
 for(let i=0;i<total;i++){
   const x=k*((pw-nx*(w+2))/2+1+(i%nx)*(w+2)),y=k*((ph-ny*(h+2))/2+1+(ny-1-Math.floor(i/nx))*(h+2))
   pg.drawImage(img,{x,y,width:w*k,height:h*k})
   if(guides)for(const sx of [-1,1])for(const sy of [-1,1]){
     const a=x+(sx===1?w*k:0),b=y+(sy===1?h*k:0)
     for(const [dx,dy] of [[sx,0],[0,sy]])pg.drawLine({start:{x:a+dx*.3,y:b+dy*.3},end:{x:a+dx*2.6,y:b+dy*2.6},color:rgb(.36,.36,.4),thickness:.35})
   }
 }
 return {blob:new Blob([new Uint8Array(await doc.save())],{type:'application/pdf'}),info:paper+' · '+total+' × ('+w+' × '+h+' mm)',name:name+'-sheet.pdf'}
}
