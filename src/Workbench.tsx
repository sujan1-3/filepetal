import {useEffect,useRef,useState,type ReactNode} from 'react'
import {ArrowDown,ArrowUp,ArrowRight,Copy,LoaderCircle,X,SlidersHorizontal} from 'lucide-react'
import {type Output,type Local,type Tool,size,limit,pathFor} from './catalog'
import {SizeResult} from './SizeResult'
import {SizeTargetError,message,safeNames} from './engine'
import {FileSymbol,Alert,Exports} from './ui'
import {type Job,type Options,type Doc,type Candidate,candidates,defaults,initDocs} from './labCore'
import {CanvasView} from './CanvasView'
import {LabSettings} from './LabSettings'
import {read,redact} from './readTools'
import {pages,report} from './paperTools'
import {photos,contacts,scan} from './photoTools'
import {check} from './check'
const verbs:Record<string,[string,string]>={
 'upload-check':['Check files','फ़ाइलें जाँचें'],'remove-metadata':['Remove metadata','मेटाडेटा हटाएँ'],'heic-to-jpg':['Convert photos','फ़ोटो बदलें'],'scan-to-pdf':['Create scan','स्कैन बनाएँ'],'contact-sheet':['Create contact sheet','संपर्क शीट बनाएँ'],
 'ocr-pdf':['Recognize text','टेक्स्ट पहचानें'],'pdf-to-text':['Extract text','टेक्स्ट निकालें'],'compare-pdf':['Create report','रिपोर्ट बनाएँ'],'duplex-pdf':['Interleave pages','पन्ने जोड़ें'],'redact-pdf':['Apply redactions','चुने हिस्से ढकें'],'scan-cleanup':['Remove marked pages','चुने पन्ने हटाएँ'],'booklet-pdf':['Make booklet','बुकलेट बनाएँ']
}
async function run(j:Job):Promise<Output[]>{
 switch(j.id){
  case 'upload-check':return check(j)
  case 'remove-metadata':case 'heic-to-jpg':return photos(j)
  case 'scan-to-pdf':return scan(j)
  case 'contact-sheet':return contacts(j)
  case 'compare-pdf':return report(j)
  case 'ocr-pdf':case 'pdf-to-text':return read(j)
  case 'redact-pdf':return redact(j)
  default:return pages(j)
 }
}
function Reader({text,t}:{text:string,t:Local}){
 const [q,find]=useState(''),[msg,say]=useState(''),[idx,pick]=useState(0)
 const ref=useRef<HTMLTextAreaElement>(null)
 const matches:number[]=[]
 if(q){
  const lower=text.toLowerCase()
  for(let i=0;(i=lower.indexOf(q.toLowerCase(),i))>=0;i+=q.length)matches.push(i)
 }
 function select(){
  if(!matches.length||!ref.current)return
  const a=ref.current,n=matches[idx%matches.length]
  a.focus();a.setSelectionRange(n,n+q.length)
  a.scrollTop=(text.slice(0,n).split('\n').length-1)*24
  pick((idx+1)%matches.length)
 }
 async function copy(){
  try{await navigator.clipboard.writeText(text);say(t('Copied','कॉपी हुआ'))}catch{ref.current?.select();say(t('Use your copy shortcut','कॉपी शॉर्टकट दबाएँ'))}
 }
 return <section className="panel stack readout"><div className="title-row"><h2>{t('Text preview','टेक्स्ट देखें')}</h2><button className="text-btn" onClick={copy}><Copy size={16}/>{msg||t('Copy text','कॉपी करें')}</button></div>
 <div className="title-row"><label className="field grow"><input type="search" placeholder={t('Find in text','टेक्स्ट में खोजें')} aria-label={t('Find in text','टेक्स्ट में खोजें')} value={q} onChange={e=>{find(e.target.value);pick(0)}} onKeyDown={e=>{if(e.key==='Enter')select()}}/></label>{q&&<button className="button soft" disabled={!matches.length} onClick={select}>{t('Next','अगला')} · {matches.length}</button>}</div>
 <textarea wrap="off" ref={ref} readOnly value={text} aria-label={t('Text output','टेक्स्ट')}/></section>
}
export default function Workbench({tool,t,files,reset,replace,drop}:{tool:Tool,t:Local,files:File[],reset:()=>void,replace:(a:File[])=>void,drop:ReactNode}){
 const id=tool.id,pair=limit(id)===2,missing=pair&&files.length<2
 const [o,config]=useState(()=>defaults(id,t)),[docs,open]=useState<Doc[]>([]),[rows,list]=useState<Candidate[]>([])
 const [ready,enable]=useState(false),[err,warn]=useState(''),[page,flip]=useState(1),[loading,stage]=useState(''),[busy,lock]=useState(false)
 const [miss,setMiss]=useState<number>()
 const [results,publish]=useState<Output[]>([]),[value,write]=useState('')
 const signal=useRef(new AbortController())
 const job:Job={id,t,files,o,docs,signal:signal.current.signal,progress:stage}
 const invalidate=()=>{setMiss(undefined);publish([]);write('');warn('')}
 const patch=(x:Partial<Options>)=>{if(!busy){invalidate();config(v=>({...v,...x}))}}
 const proof=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const control=new AbortController(),j:Job={...job,signal:control.signal,docs:[]}
  signal.current=control
  enable(false);stage('');invalidate();flip(1);list([]);config(defaults(id,t))
  async function initialize(){
   if(!missing)await initDocs(j)
   if(id==='scan-cleanup'){const rows=await candidates(j);if(!j.signal.aborted)list(rows)}
   if(!j.signal.aborted){open(j.docs);enable(true);stage('')}
  }
  initialize().catch(e=>{if(!j.signal.aborted){warn(message(e,t));stage('')}})
  return ()=>{control.abort();for(const d of j.docs)void d.loadingTask.destroy().catch(()=>{})}
 },[files])
 const action=async()=>{
  if(busy||missing||!ready)return
  lock(true);invalidate();stage('')
  try{
   const output=safeNames(await run(job)),txt=output.find(x=>x.blob.type==='text/plain')
   if(txt)write(await txt.blob.text())
   if(!job.signal.aborted)publish(output)
  }catch(e){
   if(!job.signal.aborted){
    if(e instanceof SizeTargetError)setMiss(e.bytes)
    warn(message(e,t))
   }
  }finally{lock(false);stage('')}
 }
 const shift=(i:number,by:number)=>{const a=files.slice();a.splice(i+by,0,...a.splice(i,1));replace(a)}
 const canView=!['upload-check','heic-to-jpg','remove-metadata','contact-sheet'].includes(id)
 const [en,hi]=verbs[id]||['Split PDF','PDF बाँटें']
 const mark=(n:number)=>patch({omit:o.omit.includes(n)?o.omit.filter(k=>k!==n):o.omit.concat(n)})
 return <div className="lab">
 <div className="work-grid">
 <div className="panel stack">
 <div className="title-row"><h2>{t('Your files','आपकी फ़ाइलें')}</h2><button className="text-btn" onClick={reset}>{busy?t('Cancel','रद्द करें'):t('Start over','फिर शुरू करें')}</button></div>
 <div className="lab-list">{files.map((f,i)=><div key={i} className="file-row">
 {pair?<strong className="lab-index">{i?'B':'A'}</strong>:id!=='heic-to-jpg'&&id!=='upload-check'?<FileSymbol file={f}/>:<strong className="lab-index">{i+1}</strong>}
 <div className="grow"><b>{f.name}</b><small>{size(f.size)}{docs[i]?' · '+docs[i].numPages+t(' pages',' पन्ने'):''}</small></div>
 {files.length>1&&<>{i>0&&<button disabled={busy} className="round" onClick={()=>shift(i,-1)} aria-label={t('Move up','ऊपर करें')}><ArrowUp size={17}/></button>}{i<files.length-1&&<button disabled={busy} className="round" onClick={()=>shift(i,1)} aria-label={t('Move down','नीचे करें')}><ArrowDown size={17}/></button>}
 <button disabled={busy} className="round" onClick={()=>replace(files.filter((_,k)=>i!==k))} aria-label={t('Remove file','फ़ाइल हटाएँ')}><X size={17}/></button></>}
 </div>)}</div>
 {missing&&<b>{id==='duplex-pdf'?t('Choose the PDF of back pages','पीछे वाले पन्नों की PDF चुनें'):t('Choose the revised PDF','बदली हुई PDF चुनें')}</b>}
 {!busy&&drop}
 {ready&&!missing&&canView&&<><div ref={proof} className="proof-anchor"/><CanvasView {...{job,page,flip,patch}} locked={busy}/></>}
 {rows.length>0&&<><div className="title-row"><h2>{t('Review pages','पन्ने जाँचें')}</h2><b>{rows.filter(r=>r.duplicate||r.ink<.16).length+t(' suggestions',' सुझाव')}</b></div>
 <div className="review-grid">{rows.map((r,i)=><div className={o.omit.includes(i+1)?'omit':''} key={i}>
 <button className="review-page" onClick={()=>{flip(i+1);proof.current?.scrollIntoView({block:'start'})}}><img src={r.thumb} alt={t('View page ','पन्ना देखें ')+(i+1)}/><strong>{i+1}</strong></button>
 <small>{r.duplicate?t('Like page ','समान पन्ना ')+r.duplicate:r.ink<.16?t('Possibly blank','संभवतः खाली'):r.ink.toFixed(1)+t('% ink','% स्याही')}</small>
 <label className="checkline"><input type="checkbox" disabled={busy} checked={o.omit.includes(i+1)} onChange={()=>mark(i+1)}/>{t('Remove','हटाएँ')}</label></div>)}</div></>}
 </div>
 <form className="panel controls lab-options" onSubmit={e=>{e.preventDefault();void action()}}>
 <fieldset disabled={busy||!ready||missing}>
 <h2><SlidersHorizontal size={19}/>{t('Settings','सेटिंग्स')}</h2>
 {!ready&&!err&&<div className="loading"><LoaderCircle className="spin"/>{t('Reading files…','फ़ाइलें पढ़ रहे हैं…')} {loading}</div>}
 {ready&&!missing&&<LabSettings {...{job,patch,flip}}/>}
 {id==='split-by-size'&&miss!==undefined&&<SizeResult t={t} before={files[0].size} after={miss} limit={{max:o.kb,min:o.minKB,unit:o.unit}} attempt/>}
 <Alert text={err}/>
 <button className="button primary full lab-run" type="submit" disabled={id==='redact-pdf'&&!o.boxes.length||id==='scan-cleanup'&&!o.omit.length}>{busy?<><LoaderCircle className="spin" size={18}/>{loading||t('Working…','काम जारी है…')}</>:<>{t(en,hi)} <ArrowRight size={18}/></>}</button>
 </fieldset></form></div>
 {results.length>0&&<>
 {id==='upload-check'&&files.map((file,i)=><div key={i} className="size-inspection"><strong>{file.name}</strong>
  <SizeResult t={t} before={file.size} after={file.size} limit={o.kb?{max:o.kb,min:o.minKB,unit:o.unit}:undefined} inspection/>
 </div>)}
 <Exports sources={id==='upload-check'?[]:files} limits={id==='split-by-size'?[{max:o.kb,min:o.minKB,unit:o.unit}]:undefined} t={t} results={results} onClear={reset}/>{value&&<Reader text={value} t={t}/>}
 {id==='pdf-to-text'&&results[0].notice&&<a className="button soft" href={pathFor(t('en','hi')==='en'?'en':'hi','ocr-pdf')}>{t('Open OCR for scanned pages','स्कैन के लिए OCR खोलें')}</a>}</>}
 </div>
}
