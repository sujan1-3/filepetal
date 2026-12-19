import {stem,type Output,type Local} from './catalog'
export const languages=[['eng','English'],['hin','हिन्दी'],['eng+hin','हिन्दी + English'],['mar','मराठी · Marathi'],['ben','বাংলা · Bengali'],['tam','தமிழ் · Tamil'],['tel','తెలుగు · Telugu'],['guj','ગુજરાતી · Gujarati']]
export async function reader(language:string,t:Local,progress:(s:string)=>void){
 const {createWorker}=await import('tesseract.js')
 const root=location.origin+'/ocr'
 progress(t('Loading OCR on this device…','इस डिवाइस पर OCR लोड हो रहा है…'))
 return createWorker(language,1,{workerPath:root+'/worker.min.js',workerBlobURL:false,corePath:root,langPath:root,cacheMethod:'none',gzip:false,logger:({status,progress:p})=>{if(status==='recognizing text')progress(Math.round(100*p)+'%')}})
}
export async function wordFile(name:string,paragraphs:string[],t:Local):Promise<Output>{
 const {Document,Paragraph,TextRun,Packer}=await import('docx')
 const children=paragraphs.flatMap((page,i)=>page.split(/\r?\n/g).map((line,n)=>new Paragraph({
  pageBreakBefore:i>0&&n===0,children:[new TextRun({text:line.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,''),size:23})]
 })))
 const blob=await Packer.toBlob(new Document({creator:'FilePetal',sections:[{children}]}))
 return {name:stem(name)+'-ocr.docx',blob,info:paragraphs.length+t(' pages · editable text',' पन्ने · संपादन योग्य टेक्स्ट')}
}
