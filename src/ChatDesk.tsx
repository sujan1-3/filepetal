import {useState} from 'react'
import type {ProductProps} from './ProductPage'
import {JobDesk,each} from './JobDesk'

export function ChatDesk(props:ProductProps){
 const {t}=props
 const [include,set]=useState(false)
 return <JobDesk {...props} accepts=".txt,.zip,text/plain,application/zip" formats={t('Exported chat · TXT or ZIP','चैट निर्यात · TXT या ZIP')}
  settings={<><p>{t('Each chat gets a numbered PDF and a SHA-256 report. The pack also includes one blank Section 63 certificate draft.','हर चैट की क्रमांकित PDF और SHA-256 रिपोर्ट बनेगी। पैक में धारा 63 प्रमाणपत्र का खाली मसौदा भी होगा।')}</p>
   <label className="pack-check"><input type="checkbox" checked={include} onChange={e=>set(e.target.checked)}/>{t('Include original exports in the result ZIP, including any private attachments','नतीजे की ZIP में निजी अटैचमेंट सहित मूल निर्यात भी रखें')}</label>
   <p className="warning">{t('Not legal advice. A hash can help compare files. It cannot verify who wrote a message. Keep the original export and device.','यह कानूनी सलाह नहीं है। हैश से फ़ाइलें मिलाई जा सकती हैं। इससे संदेश का लेखक साबित नहीं होता। मूल निर्यात और डिवाइस सुरक्षित रखें।')}</p>
   <a className="text-btn" href="https://www.ncrb.mha.gov.in/uploads/SankalanPortal/ScheduleBSA.html" target="_blank" rel="noreferrer">{t('Open the official certificate form','आधिकारिक प्रमाणपत्र खोलें')} ↗</a></>}
  onClear={()=>set(false)}
  run={async(files,ctx)=>{
   const {certificate,chat}=await import('./chatExport')
   return [...await each(files,ctx,f=>chat(f,ctx,include)),await certificate(t)]
  }} action={t('Create chat pack','चैट पैक बनाएँ')}/>
}
