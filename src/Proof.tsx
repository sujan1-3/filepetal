import {useEffect,useState} from 'react'
import {ArrowRight} from 'lucide-react'
import {size,type Local} from './catalog'
import {sample,defaults,imageOutput} from './engine'

// Use the same sample and encoder as the full tool. Never read the user's files here.
export function Proof({t,open}:{t:Local,open:(file:File,kb:number)=>void}){
 const [kb,limit]=useState(20)
 const [source,set]=useState<File>()
 const [preview,show]=useState<{url:string,bytes:number,kb:number}>()
 const [failed,fail]=useState(false)
 const lang=t('en','hi')
 useEffect(()=>{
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
 return <aside className="proof" aria-label={t('Live compression example','कंप्रेशन का उदाहरण')}>
  <button type="button" className="phone-sample" disabled={!source} onClick={()=>source&&open(source,kb)}>
   {source&&preview?.kb===kb?<>{t('Try it: ','आज़माएँ: ')}{size(source.size)}<ArrowRight aria-hidden="true"/><b>{size(preview.bytes)}</b></>:t('Try a sample','नमूना आज़माएँ')}
  </button>
  <div className="print">{preview&&<img width="2250" height="1500" alt={t('Moonrise over a bare tree','पेड़ के पास आसमान में चाँद')} src={preview.url}/>}</div>
  <div className="proof-data">
   <span>{t('Sample image','नमूना फ़ोटो')}</span>
   <strong>sunset.jpg</strong>
   <div className="proof-options" role="group" aria-label={t('Maximum size','अधिकतम साइज़')}>{[10,20,50].map(n=><button key={n} aria-pressed={kb===n} onClick={()=>limit(n)}>{n} KB</button>)}</div>
   <output aria-live="polite">{failed?t('Preview unavailable','झलक उपलब्ध नहीं'):source&&preview?.kb===kb?<>{size(source.size)} <ArrowRight aria-hidden="true"/> <b>{size(preview.bytes)}</b></>:t('Preparing sample…','नमूना बन रहा है…')}</output>
   <button className="proof-open" disabled={!source} onClick={()=>source&&open(source,kb)}>{t('Try this sample','नमूना आज़माएँ')} <ArrowRight/></button>
  </div>
 </aside>
}
