import {lazy,Suspense,useState} from 'react'
import {FlaskConical,ShieldCheck,LoaderCircle} from 'lucide-react'
import {accept,flexible,limit,heicAccept,isHeic,kindCheck,type Local,type Tool} from './catalog'
import {Drop,Glyph,Alert} from './ui'
import {Guide} from './Guide'
import {message} from './engine'
import './lab.css'
const Scanner=lazy(()=>import('./FlowDesk').then(m=>({default:m.FlowDesk})))
const Workbench=lazy(()=>import('./Workbench'))
export function Lab({tool,initial,t,onReset}:{tool:Tool,initial:File[],t:Local,onReset:()=>void}){
 const [manual,mode]=useState(false)
 const {kind,id}=tool,heic=id==='heic-to-jpg',max=limit(id)
 const [files,set]=useState<File[]>(initial),[error,warn]=useState(''),[busy,wait]=useState(false)
 const formats=heic?heicAccept:accept(flexible(id)?undefined:kind)
 function problem(a:File[]){
  if(a.length>max)return max===2?t('Choose two PDF files.','दो PDF चुनें।'):max===1?t('Choose one file.','एक फ़ाइल चुनें।'):t('Choose up to 30 files.','अधिकतम 30 फ़ाइलें चुनें।')
  if(heic)return a.every(f=>isHeic(f)&&f.size)&&a.reduce((s,f)=>s+f.size,0)<=120000000?'':t('Choose HEIC or HEIF photos up to 120 MB total.','कुल 120 MB तक HEIC या HEIF फ़ोटो चुनें।')
  return kindCheck(a,t,flexible(id)?undefined:kind)
 }
 const invalid=files.length?problem(files):''
 const reset=()=>{set([]);warn('');onReset()}
 const add=(items:File[])=>{
  const next=invalid?items:files.concat(items),issue=problem(next)
  warn(issue)
  if(!issue)set(next)
 }
 const demo=async()=>{wait(true);try{add(await (await import('./labSample')).example(tool,t))}catch(e){warn(message(e,t))}finally{wait(false)}}
 const loading=<div className="loading"><LoaderCircle className="spin"/>{t('Preparing…','तैयारी हो रही है…')}</div>
 const drop=<Drop t={t} accepts={formats} multiple={max>1} disabled={busy} onFiles={add} compact={!!files.length&&!invalid}><span className="formats">{heic?'HEIC, HEIF':flexible(id)?'PDF, JPG, PNG, WebP':kind==='pdf'?'PDF':'JPG, PNG, WebP'} · {max===2?t('2 files','2 फ़ाइलें')+' · ':''}120 MB</span></Drop>
 return <>
 <div className="page-head"><Glyph tool={tool}/><div><h1>{tool.title}</h1><p>{tool.description}</p></div></div>
 {id==='scan-to-pdf'&&<div className="chips pack-start"><button type="button" className={!manual?'selected':''} onClick={()=>mode(false)}>{t('Multi-page scanner','कई पन्ने स्कैन करें')}</button><button type="button" className={manual?'selected':''} onClick={()=>mode(true)}>{t('Manual corners · one page','खुद किनारे चुनें · एक पन्ना')}</button></div>}
 {id==='scan-to-pdf'&&!manual?<><Suspense fallback={loading}><Scanner t={t} id={id} tool={tool} initial={initial} onReset={onReset} lang={t('en','hi')==='en'?'en':'hi'}/></Suspense><Guide id={id} t={t}/></>:<>
 <Alert text={error||invalid}/>
 {!files.length||invalid?<><div className="panel intro-drop">{drop}
 <div className="title-row below"><span className="fine"><ShieldCheck size={17}/>{t('Processed locally. No uploads.','आपके डिवाइस पर ही। कोई अपलोड नहीं।')}</span>{!heic&&<button className="text-btn" disabled={busy} onClick={demo}><FlaskConical size={17}/>{t('Try a sample','नमूना आज़माएँ')}</button>}</div>
 </div><Guide id={id} t={t}/></>:<Suspense fallback={loading}><Workbench key={files.map(f=>f.name+f.lastModified+f.size).join('|')} {...{tool,t,files,reset}} replace={a=>{warn('');a.length?set(a):reset()}} drop={files.length<max?drop:null}/></Suspense>}
 </>}
 </>
}
