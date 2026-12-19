import {useState,useEffect,useRef,type ReactNode} from 'react'
import {ArrowDown,ArrowUp,Trash2,LoaderCircle,FileCheck2,FilePlus2,ShieldCheck} from 'lucide-react'
import {type Local,type Output,size} from './catalog'
import {Drop,Exports,Alert,FileSymbol} from './ui'
import {message,safeNames} from './engine'
import {type ProductProps} from './ProductPage'
import './jobDesk.css'

export type RunContext={signal:AbortSignal,t:Local,status:(s:string)=>void}
export type Process=(files:File[],ctx:RunContext)=>Promise<Output[]>
export async function each(files:File[],ctx:RunContext,process:(file:File,i:number)=>Promise<Output|Output[]>){
 const outputs:Output[]=[]
 for(const [index,file] of files.entries()){
  ctx.signal.throwIfAborted()
  ctx.status((index+1)+' / '+files.length+' · '+file.name)
  try{outputs.push(...[await process(file,index)].flat())}
  catch(e){
   const {InputError}=await import('./engine')
   throw new InputError(file.name+' · '+message(e,ctx.t))
  }
 }
 return outputs
}
type Props=Omit<ProductProps,'id'>&{id:string,
 accepts:string,formats:string,run:Process,settings?:ReactNode,action?:string,
 preview?:(files:File[],replace:(a:File[])=>void)=>ReactNode,allowEmpty?:boolean,
 onClear?:()=>void,onFiles?:(a:File[])=>void,before?:ReactNode,extra?:ReactNode,disableNext?:boolean
}
export function JobDesk({initial,onReset,t,tool,accepts,formats,settings,run,action,preview,allowEmpty,onClear,onFiles,before,extra,disableNext}:Props){
 const [files,set]=useState(initial),[out,done]=useState<Output[]>([]),[busy,work]=useState(''),[error,warn]=useState('')
 const job=useRef<AbortController|undefined>(undefined)
 useEffect(()=>()=>job.current?.abort(),[])
 const reset=()=>{done([]);warn('')}
 const replace=(a:File[])=>{reset();set(a);onFiles?.(a)}
 const add=(a:File[])=>{
  if(!a.length)return
  if(a.some(f=>!f.size))return warn(t('Remove empty files and try again.','खाली फ़ाइल हटाएँ और फिर कोशिश करें।'))
  replace([...files,...a])
 }
 const move=(i:number,n:number)=>{const a=[...files];a.splice(i+n,0,...a.splice(i,1));replace(a)}
 const clear=()=>{replace([]);onReset();onClear?.()}
 const cancel=()=>{job.current?.abort();work('');reset()}
 const start=async()=>{
  if(busy)return
  if(!files.length&&!allowEmpty)return warn(t('Choose a file first.','पहले फ़ाइल चुनें।'))
  reset()
  const control=new AbortController(),signal=control.signal
  job.current=control
  const status=(s:string)=>{if(!signal.aborted)work(s||t('Working…','प्रोसेसिंग…'))}
  status('')
  try{
   const output=await run(files,{t,signal,status})
   if(!signal.aborted){
    if(output.length)done(safeNames(output))
    else warn(t('No output was made. Review the settings.','फ़ाइल नहीं बनी। सेटिंग जाँचें।'))
   }
  }catch(e){if(!signal.aborted)warn(message(e,t))}
  finally{if(job.current===control)work('')}
 }
 return <>
 {before}
 <div className="job-desk" onChangeCapture={reset} onClickCapture={e=>{if((e.target as Element).closest('.chips button, .job-files button, .job-options button[type=button]'))reset()}}>
  <section className="panel job-files">
  {!!files.length&&<div className="title-row"><h2>{t('Files','फ़ाइलें')} · {files.length}</h2><button type="button" disabled={!!busy} className="text-btn" onClick={clear}>{t('Clear all','सभी हटाएँ')}</button></div>}
  {!!files.length&&<ol>{files.map((f,i)=><li key={i}><FileSymbol file={f}/><div className="grow"><b>{f.name}</b><small>{i+1} · {size(f.size)}</small></div>
  {files.length>1&&<><button type="button" className="round" aria-label={t('Move up ','ऊपर करें ')+f.name} disabled={!!busy||i===0} onClick={()=>move(i,-1)}><ArrowUp/></button>
   <button type="button" className="round" aria-label={t('Move down ','नीचे करें ')+f.name} disabled={!!busy||i===files.length-1} onClick={()=>move(i,1)}><ArrowDown/></button></>}
  <button className="round" type="button" aria-label={t('Remove ','हटाएँ ')+f.name} disabled={!!busy} onClick={()=>replace(files.filter((_,j)=>i!==j))}><Trash2/></button></li>)}</ol>}
  <Drop compact={!!files.length} t={t} accepts={accepts} disabled={!!busy} onFiles={add}><span className="formats">{formats}</span></Drop>
  <fieldset disabled={!!busy}>{preview?.(files,replace)}</fieldset>
  <p className="fine"><ShieldCheck/>{t('Your files stay on this device.','फ़ाइलें इसी डिवाइस पर रहती हैं।')}</p>
  </section>
  <form className="panel job-options" onSubmit={e=>{e.preventDefault();void start()}}>
   <fieldset disabled={!!busy}><h2><FilePlus2/>{t('Settings','सेटिंग')}</h2>{settings}
   <button type="submit" className="button primary full" disabled={!!busy}>{busy?<LoaderCircle className="spin"/>:<FileCheck2/>}{action||tool.title}</button>
   <p className="note">{t('Multiple outputs can be downloaded together as a ZIP.','एक से ज़्यादा नतीजे साथ में ZIP में डाउनलोड करें।')}</p></fieldset>
   {!!busy&&<div className="job-progress"><output aria-live="polite">{busy}</output><button className="text-btn" type="button" onClick={cancel}>{t('Cancel','रद्द करें')}</button></div>}
   <Alert text={error}/>
  </form>
 </div>
 {extra}
 {!!out.length&&<Exports t={t} sources={files} results={out} onClear={clear} disableNext={disableNext}/>}
 </>
}
export function Secret({value,set,t,create=false}:{value:string,set:(v:string)=>void,t:Local,create?:boolean}){
 const [show,toggle]=useState(false)
 return <><label className="field">{create?t('New opening password','नया पासवर्ड'):t('Current opening password','मौजूदा पासवर्ड')}
 <input required type={show?'text':'password'} spellCheck="false" autoComplete={create?'new-password':'off'} value={value} onChange={e=>set(e.target.value)}/></label>
 <label className="pack-check"><input type="checkbox" checked={show} onChange={e=>toggle(e.target.checked)}/>{t('Show password','पासवर्ड दिखाएँ')}</label></>
}
