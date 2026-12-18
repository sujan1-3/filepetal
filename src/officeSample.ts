import {PDFDocument,rgb} from 'pdf-lib'
import {fileOf} from './officeTypes'
export async function officeSample(ext?:string){
 const rows=[['Product','Quantity','Total'],['Notebooks',12,180],['Pens',36,72],['Folders',9,27]]
 if(ext==='docx'){
  const {Document,Packer,Paragraph,HeadingLevel,Table,TableRow,TableCell}=await import('docx')
  const children=[new Paragraph({text:'Studio inventory',heading:HeadingLevel.HEADING_1}),new Paragraph('The spring order is ready for pickup.'),
    new Table({rows:rows.map(r=>new TableRow({children:r.map(cell=>new TableCell({children:[new Paragraph(String(cell))]}))}))})]
  return fileOf(await Packer.toBlob(new Document({sections:[{children}]})),'Inventory',ext)
 }
 if(ext==='pptx'){
  const PPT=(await import('pptxgenjs')).default,doc=new PPT()
  doc.layout='LAYOUT_WIDE'
  for(const [i,title] of ['Studio inventory','Spring orders'].entries()){
   const s=doc.addSlide();s.background={color:i?'E3F6F4':'F0E9FF'}
   s.addText(title,{x:.9,y:1.8,w:11,h:1.2,fontFace:'Arial',fontSize:45,bold:true,color:'30234C'})
   s.addText(i?'Notebooks     12      /      Pens     36':'March   /   2026',{x:1,y:3.4,w:10,h:1,fontSize:25,color:'6741CA'})
  }
  return fileOf(await doc.write({outputType:'blob'}) as Blob,'Inventory',ext)
 }
 if(ext==='xlsx'){
  const x=await import('@e965/xlsx'),wb=x.utils.book_new()
  for(const [name,table] of [['March',rows],['April',[rows[0],['Cards',25,250]]]] as const)x.utils.book_append_sheet(wb,x.utils.aoa_to_sheet(table.map(row=>[...row])),name)
  return fileOf(x.write(wb,{type:'array',bookType:'xlsx'}),'Inventory',ext)
 }
 const doc=await PDFDocument.create()
 for(const month of ['March','April']){
  const p=doc.addPage([600,460])
  p.drawRectangle({x:35,y:348,width:530,height:75,color:rgb(.94,.92,1)})
  p.drawText(month+' inventory',{x:58,y:374,size:26,color:rgb(.35,.23,.75)})
  for(const [i,row] of rows.entries())for(const [k,v] of row.entries())p.drawText(String(v),{x:[58,280,457][k],y:286-i*48,size:17,color:rgb(.17,.11,.27)})
 }
 return new File([new Uint8Array(await doc.save())],'Inventory.pdf',{type:'application/pdf'})
}
