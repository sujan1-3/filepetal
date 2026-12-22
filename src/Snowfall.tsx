import {startTransition,useEffect,useRef,useState} from 'react'
import {Snowflake} from 'lucide-react'
import type {Local} from './catalog'

const key='filepetal-snow'
function savedChoice(){
 try{return localStorage.getItem(key)}catch{return null}
}

export function useSnowfall(t:Local,home:boolean){
 const [active,activate]=useState(false)
 const canvas=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
  const highContrast=window.matchMedia('(forced-colors: active)')
  const restore=()=>startTransition(()=>activate(!highContrast.matches&&!reduced.matches&&savedChoice()!=='off'))
  const sync=(event:StorageEvent)=>{if(event.key===key||event.key===null)restore()}
  reduced.addEventListener('change',restore)
  highContrast.addEventListener('change',restore)
  window.addEventListener('storage',sync)
  restore()
  return ()=>{
   reduced.removeEventListener('change',restore)
   highContrast.removeEventListener('change',restore)
   window.removeEventListener('storage',sync)
  }
 },[])
 useEffect(()=>{
  if(!active)return
  // Decoration waits until the page has settled or the visitor starts using it.
  let stop:(()=>void)|undefined,ended=false
  const events=['pointerdown','scroll','keydown'] as const
  const begin=()=>{
   clearTimeout(timer);events.forEach(name=>removeEventListener(name,begin))
   import('./snowMotion').then(m=>{if(!ended&&canvas.current)stop=m.animateSnow(canvas.current,home)}).catch(()=>{})
  }
  const timer=setTimeout(begin,4000)
  events.forEach(name=>addEventListener(name,begin,{passive:true}))
  return ()=>{ended=true;clearTimeout(timer);events.forEach(name=>removeEventListener(name,begin));stop?.()}
 },[active,home])
 function toggle(){
  activate(!active)
  try{
   if(active)localStorage.setItem(key,'off')
   else localStorage.removeItem(key)
  }catch{/* Keep the choice in memory if browser storage is unavailable. */}
 }
 const title=active?t('Turn off snowfall','बर्फ़बारी बंद करें'):t('Turn on snowfall','बर्फ़बारी चालू करें')
 return {
  button:<button type="button" className="round snow-toggle" aria-label={t('Snowfall','बर्फ़बारी')} role="switch"
    aria-checked={active} title={title} onClick={toggle}><Snowflake aria-hidden="true"/></button>,
  layer:active?<canvas ref={canvas} className="snow-air" aria-hidden="true"/>:null
 }
}
