import {useState,useRef,useEffect,type KeyboardEvent} from 'react'
import {Search,ArrowRight,Sparkles,BookOpen,Files,GraduationCap} from 'lucide-react'
import {pathFor,type Tool,type Local} from './catalog'
import {countries} from './countries'
import {findTools,type Match} from './discover'
import {lessons} from './lessons'
import {Glyph} from './ui'
import {searchExams} from './exams'
import {infoPages,publicSize} from './pages'

export function resultPath(hit:Match,t:Local){
 const page=publicSize(hit.slug,hit.limit)
 return pathFor(t('en','hi')==='hi'?'hi':'en',page||hit.slug)+(hit.limit&&!page?'#kb='+hit.limit:'')
}
export function resultName(hit:Match,t:Local){
 const c=hit.slug.startsWith('passport-photo/')&&countries(t).find(c=>hit.slug.endsWith('/'+c.id))
 return (c?c.name+' · ':'')+hit.tool.title+(hit.limit?' · '+hit.limit+' KB':'')
}
export function otherResults(q:string,t:Local){
 const lang=t('en','hi')==='hi'?'hi':'en',s=q.trim().toLowerCase()
 if(!s)return []
 const help:Record<string,string>={
   privacy:'privacy','privacy policy':'privacy','गोपनीयता':'privacy',terms:'terms','शर्तें':'terms',about:'about','परिचय':'about',
   contact:'contact',support:'contact','संपर्क':'contact',blog:'blog','ब्लॉग':'blog',faq:'faq',help:'faq','सवाल':'faq','मदद':'faq'
 }
 const pages=infoPages(t).filter(p=>p.slug===help[s]||p.title.toLowerCase()===s)
 if(pages.length)return pages.map(p=>({href:pathFor(lang,p.slug),title:p.title,Icon:BookOpen}))
 const exams=/^(exams?|exam presets?|exam photos?|परीक्षा|परीक्षाएँ)$/.test(s)
 const matches=exams?[]:searchExams(s,t)
 const found=matches.map(e=>({href:pathFor(lang,'exams/'+e.id),title:e.name+' · '+e.region,Icon:GraduationCap}))
 const studio=/studio|file pack|zip|स्टूडियो|पैक/.test(s)
 const guides=/^(guides?|गाइड|how to|कैसे)$/.test(s)
 const hubs=/^(pdf converter|convert pdf|pdf to|convert from pdf|from pdf|pdf से|to pdf|convert to pdf|pdf में|forms?|all forms|फ़ॉर्म|फॉर्म)$/.test(s)
 const from={href:pathFor(lang,'convert-from-pdf'),title:t('Convert from PDF','PDF से बदलें'),Icon:Files}
 const to={href:pathFor(lang,'convert-to-pdf'),title:t('Convert to PDF','PDF में बदलें'),Icon:Files}
 const featured=/form|फ[़]?ॉर्म/.test(s)?[{href:pathFor(lang,'forms'),title:t('All forms','सभी फ़ॉर्म'),Icon:Files}]:/to pdf|pdf में/.test(s)?[to]:s==='pdf converter'?[from,to]:[from]
 return [...(exams?[{href:pathFor(lang,'exams'),title:t('Exam photo & signature','परीक्षा फ़ोटो और हस्ताक्षर'),Icon:GraduationCap}]:found),...(hubs?featured:[]),...(studio?[{href:pathFor(lang,'studio'),title:t('Studio','स्टूडियो'),Icon:Sparkles}]:[]),
 ...(guides?lessons(t).map(a=>({href:pathFor(lang,a.slug),title:a.short,Icon:BookOpen})):[])]
}
export function Finder({tools,t,go,compatible=false}:{tools:Tool[],t:Local,go:(href:string)=>void,compatible?:boolean}){
 const [q,search]=useState(''),box=useRef<HTMLInputElement>(null)
 const hits=findTools(tools,q),more=compatible?[]:otherResults(q,t)
 const url=more[0]?.href||(hits[0]?resultPath(hits[0],t):undefined)
 useEffect(()=>{requestAnimationFrame(()=>box.current?.focus())},[])
 const keys=(e:KeyboardEvent<HTMLDivElement>)=>{
  if(e.nativeEvent.isComposing)return
  if(e.key==='Enter'&&e.target===box.current&&url){e.preventDefault();go(url)}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault()
    const nodes=Array.from(e.currentTarget.querySelectorAll<HTMLElement>('input,.pickitem'))
    const offset=nodes.indexOf(document.activeElement as HTMLElement)+(e.key==='ArrowDown'?1:-1)
    nodes[(offset+nodes.length)%nodes.length]?.focus()
  }
 }
 return <div onKeyDown={keys}>
   <label className="search finder-field"><Search size={19}/><input type="search" ref={box} value={q} maxLength={120} autoComplete="off" spellCheck={false} placeholder={compatible?t('Search compatible tools','उपयुक्त टूल खोजें'):t('Try “PDF to Word” or “50 KB photo”','“PDF से Word” या “50 KB फ़ोटो” खोजें')} aria-label={t('Search tools','टूल खोजें')} onChange={e=>search(e.target.value)}/></label>
   <p className="finder-note" role="status">{!url?t('No match. Try a shorter search.','कोई टूल नहीं मिला। छोटे शब्द खोजें।'):q?hits.length+more.length+t(' results',' परिणाम'):compatible?t('Available for your selection','चुनी हुई फ़ाइल के लिए उपलब्ध'):t('All tools · Enter opens the first result','सभी टूल · Enter से पहला परिणाम खोलें')}</p>
   <div className="finder-scroll" key={q}>
    {more.map(({href,Icon,title})=><button key={href} className="pickitem" onClick={()=>go(href)}><Icon size={18}/>{title}</button>)}
    {hits.map(a=><button key={a.slug} className="pickitem" onClick={()=>go(resultPath(a,t))}><Glyph tool={a.tool}/><span>{resultName(a,t)}</span><ArrowRight size={16}/></button>)}
   </div>
 </div>
}
