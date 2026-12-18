import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {Check,Copy,Download,QrCode,Share2} from 'lucide-react'
import type {Local} from './catalog'
import {Layer} from './ui'
import {saveAs} from './engine'

type ShareProps={t:Local,path:string,name:string,detail?:string}
export function ShareLink({t,path,name,detail=''}:ShareProps){
 const [open,setOpen]=useState(false)
 const label=detail?t('Show QR code for these settings','इन सेटिंग का QR कोड देखें'):t('Share page','पेज साझा करें')
 return <>
  <button type="button" className={detail?'text-btn share-qr':'navlink share-page'} aria-label={label} title={label} onClick={()=>setOpen(true)}>
   {detail?<><QrCode size={17}/>QR</>:<><Share2 size={16}/>{label}</>}
  </button>
  {open&&createPortal(<Layer t={t} title={t('Share a link','लिंक साझा करें')} close={()=>setOpen(false)}>
    <SharePanel t={t} path={path} name={name} detail={detail}/>
  </Layer>,document.body)}
 </>
}
function SharePanel({t,path,name,detail=''}:ShareProps){
 const url=location.origin+path
 const ref=useRef<HTMLCanvasElement>(null),link=useRef<HTMLInputElement>(null)
 const [state,update]=useState('loading'),[copied,mark]=useState(false)
 const lang=t('en','hi')
 useEffect(()=>{
   let live=true
   const canvas=ref.current!
   import('./shareCard').then(mod=>mod.drawCard(canvas,url,name,detail,t))
     .then(()=>{if(live)update('ready')}).catch(()=>{if(live)update('unavailable')})
   return ()=>{live=false}
 },[url,name,detail,lang])
 const select=()=>{link.current?.focus();link.current?.select()}
 async function copy(){
   try{await navigator.clipboard.writeText(url);mark(true)}catch{select()}
 }
 async function share(){
   try{await navigator.share({title:name+' | FilePetal',url})}
   catch(e){if(!(e instanceof DOMException&&e.name==='AbortError'))select()}
 }
 function download(){
   ref.current?.toBlob(blob=>{if(blob)saveAs(blob,'FilePetal-'+lang+'-QR.png')},'image/png')
 }
 return <div className="share-panel">
  <p>{detail?t('This link shares the size settings. Your files stay on this device.','यह लिंक साइज़ की सेटिंग साझा करता है। आपकी फ़ाइलें इस डिवाइस पर रहती हैं।'):t('Open this page on another device. The link contains no files or form entries.','दूसरे डिवाइस पर यह पेज खोलें। लिंक में फ़ाइलें या फ़ॉर्म की जानकारी नहीं जाती।')}</p>
  <canvas ref={ref} hidden={state!=='ready'} aria-label={t('QR code for ','QR कोड · ')+name}/>
  {state==='loading'&&<span role="status">{t('Preparing QR code…','QR कोड बन रहा है…')}</span>}
  {state==='unavailable'&&<span role="status">{t('QR code unavailable. Copy the link below.','QR कोड उपलब्ध नहीं है। नीचे का लिंक कॉपी करें।')}</span>}
  <label className="field"><input ref={link} aria-label={t('Public link','सार्वजनिक लिंक')} readOnly value={url} onFocus={e=>e.currentTarget.select()}/></label>
  <div>
   <button type="button" className="button soft" onClick={copy}>{copied?<Check size={16}/>:<Copy size={16}/>}{copied?t('Copied','कॉपी हुआ'):t('Copy link','लिंक कॉपी करें')}</button>
   {state==='ready'&&<button type="button" className="button soft" onClick={download}><Download size={16}/>{t('Save QR card','QR कार्ड सेव करें')}</button>}
   {typeof navigator.share==='function'&&<button className="button primary" type="button" onClick={share}><Share2 size={16}/>{t('Share','साझा करें')}</button>}
  </div>
 </div>
}
