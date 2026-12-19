import {useState,useEffect,useRef} from 'react'
import type {ProductProps} from './ProductPage'
import {JobDesk,each,Secret} from './JobDesk'
import {PdfOffline} from './PdfOffline'
import {Field} from './Workspace'
import {accept,type Local} from './catalog'
import {fail} from './engine'

function CropPreview({file,margins,t}:{file?:File,margins:number[],t:Local}){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  if(!file)return
  let keep=true
  void import('./pdf').then(async({view,render})=>{
   const doc=await view(file)
   try{
    const {c}=await render(doc,1,1.4,t,780)
    if(keep&&ref.current){
     const node=ref.current
     node.width=c.width;node.height=c.height
     node.getContext('2d')!.drawImage(c,0,0)
    }
   }finally{await doc.loadingTask.destroy()}
  }).catch(()=>{})
  return()=>{keep=false}
 },[file])
 return file?<figure style={{position:'relative',margin:'auto',maxWidth:'100%'}}>
  <canvas ref={ref} style={{display:'block',maxWidth:'100%',maxHeight:440}}/>
  <div style={{position:'absolute',inset:margins[1]+'% '+margins[2]+'% '+margins[3]+'% '+margins[0]+'%',border:'2px dashed var(--brand)',pointerEvents:'none'}}/>
 </figure>:null
}
export function PdfDesk(props:ProductProps){
 const {id,t}=props
 const [password,set]=useState(''),[again,confirm]=useState('')
 const [margins,crop]=useState([5,5,5,5])
 const protect=id==='protect-pdf',unlock=id==='unlock-pdf'||id==='remove-aadhaar-pdf-password',cut=id==='crop-pdf'
 return <JobDesk {...props} accepts={accept('pdf')} formats="PDF" disableNext={protect} extra={(protect||unlock)&&<PdfOffline t={t}/>}
 onClear={()=>{set('');confirm('')}} settings={protect||unlock?<><Secret value={password} set={set} t={t} create={protect}/>
  {protect&&<label className="field">{t('Confirm password','पासवर्ड दोबारा लिखें')}<input required autoComplete="new-password" type="password" value={again} onChange={e=>confirm(e.target.value)}/></label>}
  <p className="note">{protect?t('A separate AES-256 PDF is created for each file using this password. Keep the password somewhere safe. FilePetal cannot restore it.','हर फ़ाइल पर इसी पासवर्ड से AES-256 लगेगा। पासवर्ड सुरक्षित रखें। FilePetal इसे वापस नहीं ला सकता।'):
   t('Use only documents you can open and have permission to change. Select PDFs that share the same password. The saved copy will open without it.','केवल अपनी अधिकृत PDF चुनें जिन्हें आप सही पासवर्ड से खोल सकते हैं। एक बैच में एक ही पासवर्ड रखें। सेव की हुई कॉपी बिना पासवर्ड खुलेगी।')}</p>
  <p className="warning">{t('A new copy can invalidate digital signatures. Keep the signed original.','नई कॉपी में डिजिटल हस्ताक्षर अमान्य हो सकते हैं। मूल फ़ाइल रखें।')}</p></>:cut?<><div className="fields">
   {[t('Left %','बायाँ %'),t('Top %','ऊपर %'),t('Right %','दायाँ %'),t('Bottom %','नीचे %')].map((label,i)=><Field key={label} label={label} value={margins[i]} min={0} max={98} change={n=>crop(margins.map((v,j)=>i===j?n:v))}/>)}
  </div><p className="note">{t('The dashed outline previews the first page. The same margins apply to every selected page.','डैश वाला बॉक्स पहले पन्ने की झलक है। सभी पन्नों पर एक ही माप लागू होगा।')}</p>
  <p className="warning">{t('Cropping only changes the visible area. Use Redact PDF to remove private content.','क्रॉप सिर्फ़ दिखने वाला हिस्सा बदलता है। निजी जानकारी मिटाने के लिए रेडैक्ट करें।')}</p></>:
  <p className="note">{t('Rebuild the PDF structure, then try reading every page. Review the restored copy against the original. Missing bytes and lost signatures cannot be recreated.','PDF की संरचना फिर बनाकर हर पन्ना पढ़ने की कोशिश करें। कॉपी मूल से मिलाएँ। गायब बाइट या हस्ताक्षर वापस नहीं मिलते।')}</p>}
 preview={cut?f=><CropPreview file={f[0]} margins={margins} t={t}/>:undefined}
 run={async(files,ctx)=>{
  if(protect&&password!==again)fail(t('Passwords do not match.','पासवर्ड अलग हैं।'))
  if(protect&&password.length<8)fail(t('Choose at least 8 characters. A long unique passphrase is best.','कम से कम 8 अक्षर चुनें। लंबा अलग पासवर्ड बेहतर है।'))
  const {runPdf,cropPdf}=await import('./pdfOps')
  const items=await each(files,ctx,f=>cut?cropPdf(f,margins,t):runPdf(f,protect?'protect':unlock?'unlock':'repair',password,t,ctx.signal))
  set('');confirm('')
  return items
 }}/>
}
