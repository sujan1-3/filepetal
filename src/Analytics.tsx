import {useEffect,useRef,useState} from 'react'
import type {Local} from './catalog'
import './analytics.css'

const key='filepetal-analytics-v1'
type Choice='allow'|'decline'|'ask'
function saved():Choice {
  try{
    const choice=localStorage.getItem(key)
    if(choice==='allow'||choice==='decline')return choice
  }catch{/* Use the in-memory choice if browser storage is disabled. */}
  return 'ask'
}

function clearCookies(){
  try{
    for(const item of document.cookie.split(';')){
      const name=item.trim().split('=')[0]
      if(/^fpview_ga(?:_[A-Z0-9]+)?$/.test(name)){
        document.cookie=name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax'
      }
    }
  }catch{/* A blocked cookie jar also prevents access to saved cookies. */}
}

function referringSite(){
  try{
    const url=new URL(document.referrer)
    if(url.protocol==='https:'&&url.origin!==location.origin)return url.origin
  }catch{/* Direct visits have no referrer. */}
  return ''
}

// Call after refreshHead so a client-side navigation has its new canonical URL.
export function useAnalytics(t:Local,path:string,privacy:string){
  const [choice,setChoice]=useState<Choice>()
  const [managing,manage]=useState(false)
  const previous=useRef('')
  const settings=useRef<HTMLButtonElement>(null)
  const decline=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    if(location.origin!=='https://filepetal.online')return
    const restore=()=>setChoice(saved())
    const sync=(e:StorageEvent)=>{if(e.key===key||e.key===null)restore()}
    const resume=(e:PageTransitionEvent)=>{if(e.persisted)restore()}
    restore()
    window.addEventListener('storage',sync)
    window.addEventListener('pageshow',resume)
    return ()=>{
      window.removeEventListener('storage',sync)
      window.removeEventListener('pageshow',resume)
    }
  },[])
  useEffect(()=>{
    if(choice!=='allow'){
      previous.current=''
      if(choice)clearCookies()
      return
    }
    if(!navigator.onLine)return
    const href=document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href
    if(!href)return
    const url=new URL(href)
    if(url.origin!==location.origin||!/^\/[a-z0-9/-]*$/.test(url.pathname))return
    const frame=document.createElement('iframe')
    frame.id='filepetal-page-view'
    frame.hidden=true
    frame.tabIndex=-1
    frame.title='FilePetal analytics'
    frame.referrerPolicy='no-referrer'
    frame.dataset.path=url.pathname
    frame.dataset.title=document.title
    frame.dataset.source=previous.current||referringSite()
    frame.src='/page-view.html'
    document.body.append(frame)
    previous.current=url.origin+url.pathname
    return ()=>frame.remove()
  },[choice,path])
  useEffect(()=>{if(managing)decline.current?.focus()},[managing])
  function change(value:'allow'|'decline'){
    try{localStorage.setItem(key,value)}catch{/* This visit only. */}
    setChoice(value)
    manage(false)
    if(managing)settings.current?.focus()
  }
  const label=t('Analytics settings','एनालिटिक्स सेटिंग')
  const open=choice==='ask'||managing
  const panel=open?<aside className="visit-choice" aria-label={label}>
    <div className="shell">
      <p>{t('Allow Google Analytics cookies to count page visits?','क्या पेज विज़िट गिनने के लिए Google Analytics कुकी की अनुमति है?')}{' '}
      <a href={privacy} target="_blank" rel="noopener noreferrer">{t('Privacy','गोपनीयता')}</a></p>
      <div>
        <button ref={decline} type="button" onClick={()=>change('decline')}>{t('Decline','मना करें')}</button>
        <button type="button" onClick={()=>change('allow')}>{t('Allow','अनुमति दें')}</button>
      </div>
    </div>
  </aside>:null
  return {
    banner:managing?null:panel,
    controls:managing?panel:null,
    button:choice?<button type="button" className="visit-settings" ref={settings} aria-expanded={managing}
      onClick={()=>manage(!managing)}>{label}{choice!=='ask'&&(choice==='allow'?t(' · On',' · चालू'):t(' · Off',' · बंद'))}</button>:null
  }
}
