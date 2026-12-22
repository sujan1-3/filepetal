import {useEffect,useState} from 'react'
import {ArrowRight,ArrowDownRight,Image as Photo} from 'lucide-react'
import {size,type Local} from './catalog'
import {sample,samplePhoto,defaults,imageOutput} from './engine'

// Use the same sample and encoder as the full tool. Never read the user's files here.
const phone='(max-width:840px)'
export function Proof({t,open}:{t:Local,open:(file:File,kb:number)=>void}){
 const [kb,limit]=useState(20)
 const [source,set]=useState<File>()
 const [preview,show]=useState<{url:string,bytes:number,kb:number}>()
 const [failed,fail]=useState(false)
 const lang=t('en','hi')
 useEffect(()=>{
   // Phones show only the button, so prepare the sample when it is pressed.
   if(matchMedia(phone).matches)return
   let active=true
   sample(false).then(([file])=>{if(active)set(file)}).catch(()=>fail(true))
   return ()=>{active=false}
 },[])
 useEffect(()=>{
   if(!source)return
   let active=true,url=''
   fail(false)
   imageOutput('compress-image',source,{...defaults('compress-image'),kb},t).then(({blob})=>{
    if(active){url=URL.createObjectURL(blob);show({url,bytes:blob.size,kb})}
   }).catch(()=>{if(active)fail(true)})
   return ()=>{active=false;if(url)URL.revokeObjectURL(url)}
 },[source,kb,lang])
 const ready=source&&preview?.kb===kb&&!failed
 const saved=ready?Math.round(100*(1-preview.bytes/source.size)):0
 return <aside className="proof" aria-label={t('Live compression example','कंप्रेशन का उदाहरण')}>
  <button type="button" className="phone-sample" onClick={()=>source?open(source,kb):sample(false).then(([file])=>open(file,kb)).catch(()=>fail(true))}>
   <Photo aria-hidden="true"/>
   {ready?<>{t('Try a sample','नमूना आज़माएँ')} <span>{size(source.size)}</span><ArrowRight aria-hidden="true"/><b>{size(preview.bytes)}</b></>:t('Try a sample','नमूना आज़माएँ')}
  </button>
  <div className="print">
   <picture><source media={phone} srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA="/><img width="1500" height="1000" alt={t('Moonrise over a tree at sunset','सूर्यास्त में पेड़ और चाँद')} src={preview?.url||samplePhoto}/></picture>
   <span><Photo aria-hidden="true"/>sunset.jpg</span>
  </div>
  <div className="proof-data">
   <div className="proof-title">
    <strong>{t('Compress image','इमेज छोटी करें')}</strong>
    {saved>0&&<span><ArrowDownRight aria-hidden="true"/>{saved}%</span>}
   </div>
   <output aria-live="polite" aria-atomic="true">{failed?t('Preview unavailable','झलक उपलब्ध नहीं'):ready?<>{size(source.size)} <ArrowRight aria-hidden="true"/> <b>{size(preview.bytes)}</b></>:t('Preparing sample…','नमूना बन रहा है…')}</output>
   <div className="proof-options" role="group" aria-label={t('Maximum size','अधिकतम साइज़')}>{[10,20,50].map(n=><button type="button" key={n} aria-pressed={kb===n} onClick={()=>limit(n)}>{n} KB</button>)}</div>
   <button type="button" className="proof-open" disabled={!source} onClick={()=>source&&open(source,kb)}>{t('Try this sample','नमूना आज़माएँ')} <ArrowRight aria-hidden="true"/></button>
  </div>
 </aside>
}
