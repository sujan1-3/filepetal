import {useState,useEffect,lazy,Suspense} from 'react'
import {FlaskConical,ShieldCheck,FileCheck2,SlidersHorizontal,Info,LoaderCircle} from 'lucide-react'
import {type Local,type Tool,type Output,accept,kindCheck} from './catalog'
import {sample,message} from './engine'
import {Alert,Glyph,Drop,Exports} from './ui'
import {Field,Select} from './Workspace'
import {Guide} from './Guide'
import type {StampConfig} from './stamps'

const Editor=lazy(()=>import('./Editor'))
type Props={tool:Tool,t:Local,initial:File[],onReset:()=>void}
export function PdfPro({tool,t,initial,onReset}:Props){
 const [file,select]=useState<File|undefined>(initial[0]),[err,error]=useState(''),[busy,wait]=useState(false)
 function receive(a:File[]){
   const problem=kindCheck(a,t,'pdf')
   if(problem||a.length!==1)return error(problem||t('Choose a single PDF.','एक PDF चुनें।'))
   select(a[0]);error('')
 }
 function clear(){select(undefined);onReset();error('')}
 const demo=async()=>{wait(true);try{receive(await sample(true))}catch(e){error(message(e,t))}finally{wait(false)}}
 const loading=<div className="loading"><LoaderCircle className="spin"/>{t('Opening PDF','PDF खुल रही है')}</div>
 return <>
 <div className="page-head"><Glyph tool={tool}/><div><h1>{tool.title}</h1><p>{tool.description}</p></div></div>
 {!file?<><div className="panel intro-drop"><Drop accepts={accept('pdf')} multiple={false} t={t} onFiles={receive} disabled={busy}><span className="formats">PDF · {t('up to 120 MB','120 MB तक')}</span></Drop><Alert text={err}/>
 <div className="title-row below"><span className="fine"><ShieldCheck size={17}/>{t('Processed locally. No uploads.','आपके डिवाइस पर ही। कोई अपलोड नहीं।')}</span><button className="text-btn" disabled={busy} onClick={demo}><FlaskConical size={17}/>{t('Try a sample','नमूना आज़माएँ')}</button></div></div><Guide id={tool.id} t={t}/></>:<>
 <div className="title-row pro-file"><b className="filename">{file.name}</b><button className="text-btn" onClick={clear}>{t('Clear file','फ़ाइल हटाएँ')}</button></div>
 {['edit-pdf','sign-pdf','add-image-to-pdf'].includes(tool.id)?<Suspense fallback={loading}><Editor initialMode={tool.id==='sign-pdf'?'ink':tool.id==='add-image-to-pdf'?'image':'edit'} file={file} t={t} clear={clear}/></Suspense>:<Stamp tool={tool} file={file} t={t} clear={clear}/>}</>}
 </>
}

function Stamp({file,tool,t,clear}:{file:File,tool:Tool,t:Local,clear:()=>void}){
 const num=tool.id==='page-numbers'
 const [o,set]=useState<StampConfig>({mode:num?'numbers':'watermark',text:t('DRAFT','मसौदा'),pages:'',start:1,format:'total',opacity:num?100:20,position:num?'bottom-center':'center',angle:num?0:32,size:num?13:64,color:num?'#23213d':'#433187'})
 const [preview,load]=useState(''),[total,count]=useState(0),[err,error]=useState(''),[busy,wait]=useState(false),[out,done]=useState<Output[]>([])
 useEffect(()=>{
   let live=true
   import('./pdf').then(m=>m.inspectPDF(file,t)).then(v=>{if(live){load(v.previews[0]);count(v.total)}}).catch(e=>{if(live)error(message(e,t))})
   return()=>{live=false}
 },[file])
 const update=(partial:Partial<StampConfig>)=>{set({...o,...partial});error('');done([])}
 const run=async()=>{wait(true);error('');done([])
   try{const m=await import('./stamps');done([await m.stampPDF(file,o,t)])}catch(e){error(message(e,t))}finally{wait(false)}
 }
 const positions=[['top-left',t('Top left','ऊपर बाएँ')],['top-center',t('Top centre','ऊपर बीच में')],['top-right',t('Top right','ऊपर दाएँ')],['center',t('Centre','बीच में')],['bottom-left',t('Bottom left','नीचे बाएँ')],['bottom-center',t('Bottom centre','नीचे बीच में')],['bottom-right',t('Bottom right','नीचे दाएँ')]]
 return <>
 <div className="work-grid"><div className="panel stack"><h2>{t('Original','मूल फ़ाइल')} · {total} {t('pages','पन्ने')}</h2>
 {preview&&<div className="preview"><img src={preview} alt={t('First page','पहला पन्ना')}/></div>}
 <p className="note">{t('Choose your settings, then use the eye beside the finished PDF to check each page.','सेटिंग चुनें और तैयार PDF के पास आँख वाले बटन से हर पन्ना देखें।')}</p>
 <p className="notice"><Info size={17}/>{t('Changes may invalidate existing digital signatures.','बदलाव से डिजिटल हस्ताक्षर अमान्य हो सकते हैं।')}</p></div>
 <fieldset disabled={busy} className="panel stack controls"><h2><SlidersHorizontal size={18}/>{t('Settings','सेटिंग')}</h2>
 {num?<><Select label={t('Number style','नंबर शैली')} value={o.format} opts={[['number','1'],['page',t('Page 1','पृष्ठ 1')],['total',t('Page 1 of 3','पृष्ठ 1 / 3')]]} change={format=>update({format:format as StampConfig['format']})}/>
 <label className="field">{t('Start at','शुरुआत')}<input type="number" min={0} value={o.start} onChange={e=>update({start:Number(e.target.value)})}/></label></>:<>
 {!o.logo&&<label className="field">{t('Watermark text','वॉटरमार्क टेक्स्ट')}<input value={o.text} maxLength={200} onChange={e=>update({text:e.target.value})}/></label>}
 {o.logo?<button className="text-btn" onClick={()=>update({logo:null,size:64})}>{t('Remove logo','लोगो हटाएँ')} · {o.logo.name}</button>:<label className="field">{t('Or add a logo','या लोगो जोड़ें')}<input type="file" accept={accept('image')} onChange={e=>{const logo=e.target.files?.[0];if(logo){const bad=kindCheck([logo],t,'image');if(bad)error(bad);else update({logo,size:140})}}}/></label>}
 <label className="field">{t('Angle','कोण')} · {o.angle}°<input type="range" min="-90" max="90" value={o.angle} onChange={e=>update({angle:+e.target.value})}/></label>
 </>}
 <label className="field">{t('Page range','पन्ने चुनें')} (1–{total})<input value={o.pages} placeholder={t('All pages','सभी पन्ने')} onChange={e=>update({pages:e.target.value})}/><small>{t('Example','उदाहरण')} · 1, 3-5</small></label>
 <Select label={t('Position','जगह')} opts={positions} value={o.position} change={v=>update({position:v as StampConfig['position']})}/>
 <div className="fields"><Field label={o.logo?t('Logo width (pt)','लोगो चौड़ाई (pt)'):t('Size (pt)','आकार (pt)')} value={o.size} change={size=>update({size})}/>
 {!o.logo&&<label className="field">{t('Colour','रंग')}<input type="color" value={o.color} onChange={e=>update({color:e.target.value})}/></label>}</div>
 <label className="field">{t('Opacity','अपारदर्शिता')} · {o.opacity}%<input type="range" min="1" value={o.opacity} onChange={e=>update({opacity:+e.target.value})}/></label>
 <Alert text={err}/><button className="button primary full" disabled={!total||busy} onClick={run}><FileCheck2 size={17}/>{busy?t('Processing…','तैयार हो रहा है…'):tool.title}</button>
 </fieldset></div>
 {!!out.length&&<Exports sources={file?[file]:[]} results={out} t={t} onClear={clear}/>}
 </>
}
