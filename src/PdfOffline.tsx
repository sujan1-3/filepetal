import {useEffect,useState} from 'react'
import {CloudDownload,Check} from 'lucide-react'
import type {Local} from './catalog'
const worker='/pdf-offline.js'
const ours=(r?:ServiceWorkerRegistration)=>r?.active?.scriptURL===location.origin+worker
const owns=(k:string)=>k.startsWith('filepetal-pdf-v')
export function PdfOffline({t}:{t:Local}){
 const [state,set]=useState<'hidden'|'offer'|'loading'|'ready'|'error'>('hidden')
 useEffect(()=>{
  let active=true
  if('serviceWorker' in navigator&&'caches' in window){
   Promise.all([navigator.serviceWorker.getRegistration('/'),caches.keys()]).then(([reg,keys])=>{
    if(active)set(ours(reg)&&keys.some(owns)?'ready':'offer')
   }).catch(()=>{})
  }
  return()=>{active=false}
 },[])
 const toggle=async()=>{
  try{
   set('loading')
   if(state==='ready'){
    const reg=await navigator.serviceWorker.getRegistration('/')
    if(ours(reg))await reg!.unregister()
    await Promise.all((await caches.keys()).filter(owns).map(k=>caches.delete(k)))
    set('offer')
    return
   }
   const r=await navigator.serviceWorker.register(worker,{scope:'/',updateViaCache:'none'})
   const sw=r.installing||r.waiting||r.active
   if(!sw)throw new Error()
   if(sw.state!=='activated')await new Promise<void>((ok,no)=>{
    const update=()=>{
     if(sw.state==='activated'){sw.removeEventListener('statechange',update);ok()}
     if(sw.state==='redundant'){sw.removeEventListener('statechange',update);no()}
    }
    sw.addEventListener('statechange',update);update()
   })
   if(!(await caches.keys()).some(owns))throw new Error()
   set('ready')
  }catch{set('error')}
 }
 if(state==='hidden')return null
 return <div className="offline-pack">
  <button type="button" className="text-btn" onClick={toggle} disabled={state==='loading'}>
   {state==='ready'?<Check size={17}/>:<CloudDownload size={17}/>}
   {state==='loading'?t('Updating offline files…','ऑफ़लाइन फ़ाइलें अपडेट हो रही हैं…'):state==='ready'?t('Ready offline · Remove download','ऑफ़लाइन तैयार · डाउनलोड हटाएँ'):t('Save PDF password tools for offline use','PDF पासवर्ड टूल ऑफ़लाइन सेव करें')}
  </button>
  <p className="note" role="status">{state==='error'?t('Could not save this pack. Check your connection and available browser storage.','टूल सेव नहीं हुए। इंटरनेट और खाली ब्राउज़र स्टोरेज जाँचें।'):t('Only the tool code and pages are saved in this browser. Documents and passwords stay out of the offline pack.','इस ब्राउज़र में केवल टूल कोड और पन्ने सेव होंगे। दस्तावेज़ और पासवर्ड पैक में नहीं रहेंगे।')}</p>
 </div>
}
