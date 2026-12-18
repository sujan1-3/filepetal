import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib'
import {view,render} from './pdf'
import {fail} from './engine'
import type {Local} from './catalog'
type Field={id:string,label:string,x:number,y:number,w:number,h:number,check:boolean,group:string,len:number,multi:boolean,comb:boolean}
export type Sheet={n:number,w:number,h:number,src:string,fields:Field[]}
const w9=['Name','Business name','Individual','C corporation','S corporation','Partnership','Trust or estate','LLC','LLC classification','Other','Other details','Foreign partners or owners','Exempt payee code','FATCA code','Street address','City, state and ZIP','Requester','Account numbers','SSN first part','SSN second part','SSN third part','EIN first part','EIN second part']
export async function formPages(b:Blob,numbers:number[],t:Local){
 const d=await view(b),out:Sheet[]=[]
 try{
  for(const n of numbers){
   const page=await d.getPage(n),v=page.getViewport({scale:1})
   const widgets=(await page.getAnnotations()).filter(a=>a.subtype==='Widget'&&!a.readOnly&&['Tx','Btn'].includes(a.fieldType))
   const fields:Field[]=widgets.map((a,i)=>{
    const [x,y2]=v.convertToViewportPoint(a.rect[0],a.rect[1]),[x2,y]=v.convertToViewportPoint(a.rect[2],a.rect[3]),name=String(a.fieldName),check=a.fieldType==='Btn'
    const label=n===1?w9[i]||name:n===4?'Copy B · '+(i===0?'Year':i===2?'Payer name and address':name.split('.').at(-1)):name+(check?' '+a.exportValue:'')
    const group=n===1&&name.includes('c1_1[')?'tax-class':check&&n>4&&widgets.filter(b=>b.fieldName===name).length>1?name:''
    return {id:a.id,label,x,y,w:x2-x,h:y2-y,check,group,len:a.maxLen||0,multi:!!a.multiLine,comb:!!a.comb}
   })
   const {c,w,h}=await render(d,n,2.4,t,2140)
   out.push({n,w,h,src:c.toDataURL('image/png'),fields})
   c.width=0
  }
  return out
 }finally{await d.loadingTask.destroy()}
}
export async function filled(b:Blob,sheets:Sheet[],values:Record<string,string>,pages:number[],t:Local){
 const doc=await PDFDocument.create(),source=await PDFDocument.load(await b.arrayBuffer()),font=await doc.embedFont(StandardFonts.Helvetica)
 const allowed=new Set(font.getCharacterSet())
 // Start with the unchanged printed page content. Never copy interactive fields or embedded actions into the print copy.
 for(const n of pages){
  const p=source.getPage(n-1)
  p.node.delete(PDFName.of('Annots'));p.node.delete(PDFName.of('AA'))
 }
 const copy=await doc.copyPages(source,pages.map(n=>n-1))
 for(const [i,p] of copy.entries()){
  doc.addPage(p)
  const sheet=sheets.find(s=>s.n===pages[i])
  if(!sheet)continue
  for(const f of sheet.fields){
   const value=(values[f.id]||'').trim().replace(/\s+/g,' ')
   if(!value)continue
   if([...value].some(x=>!allowed.has(x.codePointAt(0)!)))fail(t('Use Latin characters in ','अंग्रेज़ी अक्षर लें · ')+f.label)
   const base=sheet.h-f.y-f.h
   if(f.check){const inset=Math.min(f.w,f.h)*.17
    for(const k of [0,1])p.drawLine({start:{x:f.x+inset,y:base+(k?f.h-inset:inset)},end:{x:f.x+f.w-inset,y:base+(k?inset:f.h-inset)},thickness:1.2})
    continue
   }
   const size=Math.min(10.5,f.h*.72)
   if(f.comb&&f.len){
    const cell=f.w/f.len
    for(let k=0;k<value.length;k++)p.drawText(value[k],{font,size,x:f.x+(k+.5)*cell-font.widthOfTextAtSize(value[k],size)/2,y:base+(f.h-size)/2+1})
    continue
   }
   let pt=size,lines:string[]=[]
   for(;pt>=5;pt-=.25){
    lines=['']
    for(const word of value.split(' ')){
     const line=lines.at(-1),next=line?line+' '+word:word
     if(f.multi&&line&&font.widthOfTextAtSize(next,pt)>f.w-3)lines.push(word)
     else lines[lines.length-1]=next
    }
    if(lines.length*pt*1.13<=f.h&&lines.every(v=>font.widthOfTextAtSize(v,pt)<=f.w-3))break
   }
   if(pt<5)fail(t('Shorten the entry in ','जानकारी छोटी करें · ')+f.label)
   for(const [k,line] of lines.entries())p.drawText(line,{x:f.x+1.5,y:base+(f.h-pt*lines.length*1.13)/2+(lines.length-1-k)*pt*1.13+pt*.16,size:pt,font})
  }
 }
 return new Blob([new Uint8Array(await doc.save())],{type:'application/pdf'})
}
