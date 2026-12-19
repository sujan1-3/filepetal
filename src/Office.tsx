import {useEffect,useRef,useState} from 'react'
import {FileCheck2,FlaskConical,LoaderCircle,ShieldCheck} from 'lucide-react'
import {type Tool,type Local,type Output,accept,kindCheck,size,pathFor} from './catalog'
import {officeInputs,officeFile} from './collections'
import {Guide} from './Guide'
import {Select} from './Workspace'
import {Drop,Alert,Exports,Glyph} from './ui'
import {message,InputError} from './engine'
import {defaults,type Settings} from './officeTypes'
import type {Part} from './officeExport'
function Grid({data}:{data:(number|string)[][]}){
 return <div className="office-grid"><table><tbody>{data.map((line,i)=><tr key={i}>{line.slice(0,20).map((x,k)=><td key={k}>{x}</td>)}</tr>)}</tbody></table></div>
}
export function Office({tool,t,initial,onReset}:{tool:Tool,t:Local,initial:File[],onReset:()=>void}){
 const {id}=tool,ext=officeInputs[id],book=id==='excel-to-pdf',grid=id==='pdf-to-excel',present=id==='pdf-to-pptx'
 const settings=()=>({...defaults,mode:present?'image':ext==='docx'?'original':'editable'})
 const [o,configure]=useState<Settings>(settings),[file,choose]=useState<File|undefined>(initial[0])
 const [source,show]=useState<{pic:string,total:number,rows:Part[][]}>(),[items,set]=useState<(number|string)[][]>([]),[sheets,list]=useState<string[]>([])
 const [out,done]=useState<Output[]>([]),[loading,wait]=useState(false),[busy,lock]=useState(false),[progress,stage]=useState(''),[err,warn]=useState('')
 const controller=useRef<AbortController|null>(null)
 useEffect(()=>()=>controller.current?.abort(),[])
 const patch=(v:Partial<Settings>)=>{configure(s=>({...s,...v}));done([]);warn('')}
 const accepts=ext?ext==='xlsx'?'.xlsx,.xls':'.'+ext:accept('pdf')
 const label=ext==='xlsx'?'XLSX, XLS':ext?.toUpperCase()||'PDF'
 const clear=()=>{controller.current?.abort();choose(undefined);configure(settings());lock(false);wait(false);stage('');done([]);warn('');show(undefined);set([]);list([]);onReset()}
 function problem(f:File){
  if(!ext)return kindCheck([f],t,'pdf')
  if(officeFile(f.name)!==id||!f.size||f.size>40000000)return t('Choose a file up to 40 MB in this format · ','40 MB तक की फ़ाइल चुनें · ')+label
  return ''
 }
 const add=(a:File[])=>{
  if(a.length!==1)return warn(t('Choose one file.','एक फ़ाइल चुनें।'))
  const error=problem(a[0]);warn(error);if(!error)choose(a[0])
 }
 const sample=async()=>{wait(true);try{add([await (await import('./officeSample')).officeSample(ext)])}catch(e){warn(message(e,t))}finally{wait(false)}}
 useEffect(()=>{
  if(!file)return
  let mounted=true
  const error=problem(file)
  if(error){warn(error);return}
  async function prepare(f:File){
   if(!ext){
    const result=await (await import('./officeExport')).inspectSource(f,1,t)
    if(mounted)show(result)
   }
   if(book){
    const engine=await import('./officeImport'),names=await engine.sheets(f,t)
    if(mounted)list(names)
   }
  }
  wait(true)
  prepare(file).catch(e=>{if(mounted)warn(message(e,t))}).finally(()=>{if(mounted)wait(false)})
  return ()=>{mounted=false}
 },[file])
 useEffect(()=>{
  let current=true
  if(file&&book&&sheets.length)import('./officeImport').then(m=>m.sheetGrid(file,o.sheet,t)).then(r=>{if(current)set(r)}).catch(e=>{if(current)warn(message(e,t))})
  if(source&&grid)import('./officeExport').then(m=>{if(current)set(m.table(source.rows.slice(0,8),o.gap,o.recognize))})
  return ()=>{current=false}
 },[file,source,o.sheet,o.gap,o.recognize,sheets])
 async function convert(){
  if(!file||busy||loading||problem(file))return
  const c=new AbortController();controller.current=c
  lock(true);stage('');warn('');done([])
  try{
   const j={file,t,id,o,signal:c.signal,progress:(s:string)=>{if(!c.signal.aborted)stage(s)}}
   const r=ext?await (await import('./officeImport')).importOffice(j):await (await import('./officeExport')).exportOffice(j)
   if(!c.signal.aborted)done([r])
  }catch(e){if(!c.signal.aborted)warn(ext&&!(e instanceof InputError)?t('Cannot convert this file. Check that it is unlocked and saved in the required Office format.','फ़ाइल नहीं बदली। सही Office फ़ॉर्मैट और पासवर्ड जाँचें।'):message(e,t))}
  finally{if(!c.signal.aborted)lock(false)}
 }
 const ready=!!file&&!problem(file)&&(!book||!!sheets.length)&&(!!ext||!!source)
 return <><div className="page-head"><Glyph tool={tool}/><div><h1>{tool.title}</h1><p>{tool.description}</p></div></div>
 {!file?<><div className="panel intro-drop"><Drop t={t} accepts={accepts} multiple={false} onFiles={add} disabled={loading}><span className="formats">{label} · {ext?'40':'120'} MB</span></Drop>
 <Alert text={err}/><div className="title-row below"><span className="fine"><ShieldCheck size={17}/>{t('Processed locally. No uploads.','इसी डिवाइस पर। कोई अपलोड नहीं।')}</span>
 <button className="text-btn" onClick={sample} disabled={loading}><FlaskConical size={17}/>{t('Try a sample','नमूना आज़माएँ')}</button></div></div><Guide id={id} t={t}/></>:<>
 <div className="work-grid office">
 <div className="panel stack">
 <div className="file-row"><Glyph tool={tool}/><div className="grow"><b>{file.name}</b><small>{size(file.size)}{source?' · '+source.total+t(' pages',' पन्ने'):''}</small></div><button className="text-btn" onClick={clear}>{busy?t('Cancel','रद्द करें'):t('Clear file','फ़ाइल हटाएँ')}</button></div>
 {loading&&<div className="loading"><LoaderCircle className="spin"/>{t('Reading…','पढ़ रहे हैं…')}</div>}
 {source&&<div className="preview"><img src={source.pic} alt={t('First page','पहला पन्ना')}/></div>}
 {(grid||book)&&items.length>0&&<><b>{grid?t('First page · detected columns','पहला पन्ना · मिले कॉलम'):o.sheet||sheets[0]}</b><Grid data={items}/></>}
 {!ext&&source&&!source.rows.length&&<p className="notice">{t('This first page has no selectable text.','पहले पन्ने पर चुनने योग्य टेक्स्ट नहीं है।')} <a className="text-btn" href={pathFor(t('en','hi')==='en'?'en':'hi','ocr-pdf')}>{t('Open OCR','OCR खोलें')}</a></p>}
 {ext&&!book&&<div className="office-ready"><img src={'/diagrams/'+t('en','hi')+'/'+id+'.svg'} alt=""/><p className="note">{t('After conversion use Preview to inspect the PDF before downloading.','बदलने के बाद डाउनलोड से पहले PDF का पूर्वावलोकन देखें।')}</p></div>}
 </div><form className="panel controls" onSubmit={e=>{e.preventDefault();void convert()}}><fieldset disabled={busy||loading}>
 <h2>{t('Export settings','सेटिंग्स')}</h2>
 {(!ext||ext==='pptx')&&<label className="field">{ext?t('Slides','स्लाइड'):t('Pages','पन्ने')}<input placeholder={t('All or 1, 3-5','सभी या 1, 3-5')} value={o.range} onChange={e=>patch({range:e.target.value})}/></label>}
 {!ext&&!grid&&<><Select label={t('Content','सामग्री')} value={o.mode} change={mode=>patch({mode})} opts={[['editable',t('Editable text','संपादन योग्य टेक्स्ट')],['image',t('Page images','पन्ने की इमेज')]]}/>
 <p className="note">{o.mode==='image'?t('Keeps the visual layout. Text becomes part of each picture.','मूल रूप रहेगा। टेक्स्ट इमेज का हिस्सा बन जाएगा।'):t('Rebuilds selectable text. Pictures, tables and exact fonts may be lost. Use OCR first for scans.','टेक्स्ट फिर से बनेगा। फ़ोटो, तालिकाएँ और मूल फ़ॉन्ट छूट सकते हैं। स्कैन के लिए पहले OCR चलाएँ।')}</p></>}
 {(o.mode==='image'||ext==='pptx')&&<Select label={t('Resolution','रिज़ॉल्यूशन')} value={String(o.quality)} change={v=>patch({quality:+v})} opts={[['1200','1200 px'],['1800','1800 px'],['2400','2400 px']]}/>}
 {ext==='pptx'&&<p className="note">{t('Each slide becomes a static page image. Check charts, fonts and diagrams.','हर स्लाइड स्थिर इमेज होगी। चार्ट, फ़ॉन्ट और चित्र जाँचें।')}</p>}
 {ext==='docx'&&<><Select label={t('Layout','लेआउट')} value={o.mode} change={mode=>patch({mode})} opts={[['original',t('Original layout','मूल लेआउट')],['simple',t('Simplified text · Hindi supported','सरल टेक्स्ट · हिन्दी समर्थित')]]}/>
 <p className="note">{o.mode==='simple'?t('Only the paragraphs are printed as page images. Pictures and rich formatting are omitted.','पैराग्राफ इमेज के रूप में छपेंगे। चित्र व विशेष फ़ॉर्मैट शामिल नहीं होंगे।'):t('Fonts and symbols may change. Check punctuation, page breaks and complex elements. Use simplified text for Hindi.','फ़ॉन्ट व चिह्न बदल सकते हैं। पन्ने, विराम चिह्न और जटिल सामग्री जाँचें। हिन्दी के लिए सरल टेक्स्ट चुनें।')}</p></>}
 {grid&&<><label className="field">{t('Minimum column gap','कॉलम का अंतर')} · {o.gap} pt<input type="range" min="3" max="55" value={o.gap} onChange={e=>patch({gap:+e.target.value})}/></label>
 <label className="checkline"><input type="checkbox" checked={o.recognize} onChange={e=>patch({recognize:e.target.checked})}/>{t('Recognize plain numbers','अंक पहचानें')}</label>
 <label className="checkline"><input type="checkbox" checked={o.separate} onChange={e=>patch({separate:e.target.checked})}/>{t('One worksheet per page','हर पन्ने की अलग शीट')}</label>
 <p className="note">{t('Review columns and totals. Extraction uses text position and skips pages with no readable text.','कॉलम और कुल अंक जाँचें। टेक्स्ट की जगह से कॉलम बनेंगे। बिना टेक्स्ट वाले पन्ने छूटेंगे।')}</p></>}
 {book&&<><Select label={t('Worksheet','शीट')} value={o.sheet} change={sheet=>patch({sheet})} opts={[[ '',t('All visible sheets','सभी दिखती शीट')],...sheets.map(s=>[s,s])]}/>
 <Select label={t('Paper','कागज़')} value={o.paper} change={paper=>patch({paper})} opts={['A4','Letter'].map(s=>[s,s])}/>
 <label className="checkline"><input type="checkbox" checked={o.landscape} onChange={e=>patch({landscape:e.target.checked})}/>{t('Landscape','लैंडस्केप')}</label>
 <label className="checkline"><input type="checkbox" checked={o.header} onChange={e=>patch({header:e.target.checked})}/>{t('Repeat the first row','पहली पंक्ति दोहराएँ')}</label>
 <p className="note">{t('Prints visible values as a paginated grid. Recalculate and save formulas first. Charts and custom formatting are omitted.','दिखते मान ग्रिड में छपेंगे। पहले फ़ॉर्मूले की गणना कर सेव करें। चार्ट और विशेष फ़ॉर्मैट शामिल नहीं होंगे।')}</p></>}
 <Alert text={err}/><button disabled={!ready} className="button primary full office-run">{busy?<><LoaderCircle className="spin"/>{progress||t('Converting…','बदल रहे हैं…')}</>:<><FileCheck2 size={17}/>{t('Convert','बदलें')}</>}</button>
 </fieldset></form></div>
 {out.length>0&&<Exports sources={file?[file]:[]} t={t} results={out} onClear={clear}/>}</>}</>
}
