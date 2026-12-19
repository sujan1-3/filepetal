import {useState,useRef,useEffect} from 'react'
import {ChevronLeft,ChevronRight,LoaderCircle,Undo2,Trash2,ScanText} from 'lucide-react'
import {accept,size,type Output} from './catalog'
import {message,safeNames} from './engine'
import {Drop,FileSymbol,Alert,Exports} from './ui'
import type {ProductProps} from './ProductPage'
import {Select} from './Workspace'
import {SheetBoard} from './SheetBoard'
import {prepareSheets,exportSheets,type Mark,type Sheet} from './sheetTools'
import './sheetDesk.css'

type Mode=Mark['kind']|'move'|'remove'|'pan'
export function SheetDesk({id,t,initial,onReset}:ProductProps){
 const mask=id==='mask-aadhaar'
 const [files,pick]=useState(initial),[sheets,set]=useState<Sheet[]>([]),[out,done]=useState<Output[]>([])
 const [n,go]=useState(0),[error,warn]=useState(''),[busy,work]=useState('')
 const [mode,select]=useState<Mode>(mask?'box':'text'),[text,type]=useState(''),[date,choose]=useState(''),[purpose,stamp]=useState('')
 const [color,tint]=useState('#182039'),[font,scale]=useState(14),[zoom,magnify]=useState(100)
 const [undo,save]=useState<Mark[][]>([])
 const control=useRef<AbortController|null>(null)
 useEffect(()=>()=>control.current?.abort(),[])
 const current=sheets[n]
 const edit=()=>{done([]);warn('')}
 const turn=(v:number)=>{go(v);warn('');save([])}
 const replace=(a:File[])=>{pick(a);set([]);turn(0);edit()}
 const clear=()=>{replace([]);onReset();stamp('');type('');choose('');magnify(100);select(mask?'box':'text')}
 const update=(marks:Mark[],history=true)=>{
  if(history)save([...undo.slice(-39),current.marks])
  set(sheets.map((s,i)=>i===n?{...s,marks,approved:false}:s));edit()
 }
 const changePurpose=(v:string)=>{stamp(v);set(sheets.map(s=>({...s,approved:false})));edit()}
 const task=async(action:'prepare'|'manual'|'export')=>{
  if(!files.length)return warn(t('Choose at least one file.','एक फ़ाइल तो चुनें।'))
  const job=new AbortController(),signal=job.signal
  control.current=job
  const ctx={t,signal,status:(s:string)=>{if(!signal.aborted)work(s)}}
  edit();work(t('Preparing pages…','पन्ने तैयार हो रहे हैं…'))
  try{
   if(action==='export'){
    const results=await exportSheets(files,sheets,mask,purpose,ctx)
    if(!signal.aborted)done(safeNames(results))
   }else{
    const pages=await prepareSheets(files,mask,ctx,action==='manual')
    if(!signal.aborted){set(pages);turn(0)}
   }
  }catch(e){if(!signal.aborted)warn(message(e,t))}
  finally{if(control.current===job)work('')}
 }
 const tools:[Mode,string][]=[
  ...(mask?[['box',t('Cover area','हिस्सा छिपाएँ')]]:[['text',t('Text','टेक्स्ट')],['tick',t('Tick','टिक')],['date',t('Date','तारीख़')],['ink',t('Sign','हस्ताक्षर')]]) as [Mode,string][],
  ['move',t('Move','खिसकाएँ')],['remove',t('Erase mark','निशान हटाएँ')],['pan',t('Scroll','स्क्रॉल')]
 ]
 const tool:Mark|'move'|'remove'|'pan'=mode==='move'||mode==='remove'||mode==='pan'?mode:
  {kind:mode,points:[],value:mode==='date'?date.split('-').reverse().join('/'):text,size:font,color}
 const checked=sheets.filter(p=>p.approved).length
 const digit=current?.marks.filter(m=>m.kind==='digits').length,qr=current?.marks.filter(m=>m.kind==='qr').length
 const guide={
  box:t('Drag a rectangle over each missed area.','हर छूटे हिस्से पर आयत खींचें।'),
  move:t('Drag a mark into place.','निशान पकड़कर खिसकाएँ।'),
  remove:t('Tap a mark to remove it.','निशान हटाने के लिए टैप करें।'),
  pan:t('Scroll the page freely, then select a tool.','पन्ना खिसकाएँ और फिर टूल चुनें।'),
  ink:t('Draw your signature with your finger or mouse.','उँगली या माउस से हस्ताक्षर करें।'),
  other:t('Tap where the entry should go. Drag before lifting to adjust.','स्थान पर टैप करें। उँगली उठाने से पहले खिसका सकते हैं।')
 }
 const progress=busy&&<div className="job-progress"><LoaderCircle className="spin"/><output aria-live="polite">{busy}</output><button type="button" className="text-btn" onClick={()=>{control.current?.abort();work('')}}>{t('Cancel','रद्द करें')}</button></div>
 return <>
 {!current?<div className="job-desk"><section className="panel job-files">
  {!!files.length&&<div className="title-row"><h2>{t('Files','फ़ाइलें')} · {files.length}</h2><button className="text-btn" disabled={!!busy} onClick={clear}>{t('Clear all','सभी हटाएँ')}</button></div>}
  {!!files.length&&<ol>{files.map((f,i)=><li key={i}><FileSymbol file={f}/><div className="grow"><b>{f.name}</b><small>{size(f.size)}</small></div>
  <button className="round" aria-label={t('Remove ','हटाएँ ')+f.name} disabled={!!busy} onClick={()=>replace(files.filter((_,j)=>i!==j))}><Trash2/></button></li>)}</ol>}
  <Drop t={t} accepts={accept()} onFiles={a=>replace([...files,...a])} compact={!!files.length} disabled={!!busy}><span className="formats">PDF, JPG, PNG, WebP</span></Drop>
 </section><div className="panel job-options">
  <h2><ScanText/>{mask?t('Check each copy','हर कॉपी जाँचें'):t('Fill on the page','पन्ने पर भरें')}</h2>
  {mask?<><p>{t('Find 12-digit numbers and QR codes. Review the first eight digits and every QR code on each page before saving.','12 अंकों की संख्या और QR कोड खोजें। सेव करने से पहले हर पन्ने पर पहले आठ अंक और सभी QR कोड जाँचें।')}</p>
  <label className="field">{t('Purpose stamp · optional','उद्देश्य की मुहर · वैकल्पिक')}<input maxLength={70} value={purpose} disabled={!!busy} placeholder={t('e.g. rental verification','जैसे किराया सत्यापन')} onChange={e=>changePurpose(e.target.value)}/></label></>:
  <p>{t('Open a flat, scanned or standard PDF and place text, ticks, dates or a handwritten signature anywhere. One PDF per original.','स्कैन या सामान्य PDF पर कहीं भी टेक्स्ट, टिक, तारीख़ या अपने हस्ताक्षर लगाएँ। हर मूल फ़ाइल की एक PDF बनेगी।')}</p>}
  <p className="note">{t('Your files stay on this device. Use an unlocked copy.','फ़ाइलें इस डिवाइस पर रहेंगी। अनलॉक कॉपी चुनें।')}</p>
  <button type="button" className="button primary full sheet-open" disabled={!!busy} onClick={()=>task('prepare')}>{mask?t('Find numbers and QR codes','अंक और QR कोड खोजें'):t('Open forms','फ़ॉर्म खोलें')}</button>
  {mask&&<button type="button" className="text-btn" disabled={!!busy} onClick={()=>task('manual')}>{t('Draw masks manually','खुद बॉक्स बनाकर छिपाएँ')}</button>}
  {progress}<Alert text={error}/>
 </div></div>:<div className="sheet-work panel">
  <div className="sheet-row"><strong>{files[current.source].name} · {t('Page ','पन्ना ')}{current.no}</strong>
   <button type="button" className="text-btn" disabled={!!busy} onClick={clear}>{t('Start over','फिर शुरू करें')}</button></div>
  <fieldset disabled={!!busy}>
   {!!(sheets.length>1)&&<div className="sheet-nav">
    <button className="round" aria-label={t('Previous page','पिछला पन्ना')} disabled={n===0} onClick={()=>turn(n-1)}><ChevronLeft/></button>
    <select aria-label={t('Choose page','पन्ना चुनें')} value={n} onChange={e=>turn(+e.target.value)}>{sheets.map((s,i)=><option key={i} value={i}>{s.approved?'✓ ':''}{i+1} / {sheets.length} · {files[s.source].name} · {s.no}</option>)}</select>
    <button className="round" aria-label={t('Next page','अगला पन्ना')} disabled={n===sheets.length-1} onClick={()=>turn(n+1)}><ChevronRight/></button>
   </div>}
   <div className="sheet-columns"><div className="sheet-palette">
    <div className="chips">{tools.map(([k,label])=><button type="button" key={k} aria-pressed={k===mode} className={mode===k?'selected':''} onClick={()=>{warn('');select(k)}}>{label}</button>)}</div>
    {mode==='text'&&<label className="field">{t('Text to place','यह टेक्स्ट रखें')}<textarea rows={2} value={text} onChange={e=>type(e.target.value)} placeholder={t('Name or address','नाम या पता')}/></label>}
    {mode==='date'&&<label className="field">{t('Date · DD/MM/YYYY','तारीख़ · दिन/माह/वर्ष')}<input type="date" value={date} onChange={e=>choose(e.target.value)}/></label>}
    {!mask&&!['remove','move','pan'].includes(mode)&&<div className="proof-pairs"><label className="field">{t('Size','आकार')} · {font}<input type="range" min="6" max="48" value={font} onChange={e=>scale(+e.target.value)}/></label>
    <Select label={t('Ink','स्याही')} value={color} change={tint} opts={[['#182039',t('Dark','गहरा')],['#000000',t('Black','काला')],['#123d9b',t('Blue','नीला')]]}/></div>}
    {mask&&<><label className="field">{t('Purpose stamp','उद्देश्य की मुहर')}<input maxLength={70} value={purpose} onChange={e=>changePurpose(e.target.value)}/></label>
    <p className="note sheet-count">{digit} {digit===1?t('number mask','अंक बॉक्स'):t('number masks','अंक बॉक्स')} · {qr} QR · {current.marks.filter(m=>m.kind==='box').length} {t('manual','खुद लगाए')}</p>
    {(!digit||!qr||current.autoError)&&<p className="warning">{t('Some items may be missing. Zoom in and cover any exposed digits or codes.','हो सकता है कुछ छूट गया हो। ज़ूम करके खुले अंक और कोड छिपाएँ।')}</p>}</>}
    <div className="sheet-row">
     <button className="text-btn" disabled={!undo.length} onClick={()=>{update(undo.at(-1)!,false);save(undo.slice(0,-1))}}><Undo2 size={16}/> {t('Undo','पूर्ववत')}</button>
     <Select label={t('Zoom','ज़ूम')} value={String(zoom)} opts={['100','150','200','300'].map(i=>[i,i+'%'])} change={v=>magnify(+v)}/>
    </div>
    <p className="note">{guide[mode as keyof typeof guide]||guide.other}</p>
   </div>
   <SheetBoard key={n} current={current} scale={zoom} purpose={purpose} tool={tool} change={update} warn={warn} t={t} disabled={!!busy}/>
   </div>
   {mask&&<div className="sheet-row sheet-review">
    <label className="pack-check"><input type="checkbox" checked={current.approved} onChange={e=>{set(sheets.map((s,i)=>i===n?{...s,approved:e.target.checked}:s));edit()}}/>{t('I checked this page for exposed private details.','मैंने इस पन्ने पर खुली निजी जानकारी जाँच ली है।')} ({checked}/{sheets.length})</label>
    {current.approved&&checked<sheets.length&&<button className="button soft" onClick={()=>turn(sheets.findIndex(s=>!s.approved))}>{t('Next unchecked page','अगला बिना जाँचा पन्ना')}</button>}
   </div>}
   <p className="note">{mask?t('This creates a personal redacted copy. It has no original signature, verification or hidden text. Obtain official Masked Aadhaar from UIDAI.','यह आपकी निजी छिपाई कॉपी है। मूल डिजिटल हस्ताक्षर, सत्यापन और छिपा टेक्स्ट हटेंगे। आधिकारिक मास्क्ड आधार UIDAI से लें।'):
   t('Save as a flattened PDF. Check spelling, edges and checkboxes before saving. Links, selectable text and digital signatures are lost.','स्थायी PDF बनाएँ। पहले शब्द, किनारे और टिक जाँचें। लिंक, चयन योग्य टेक्स्ट और डिजिटल हस्ताक्षर हट जाएँगे।')}</p>
   <button type="button" className="button primary sheet-save" disabled={mask&&checked<sheets.length} onClick={()=>task('export')}>{mask?t('Save redacted PDF','छिपाई PDF सेव करें'):t('Flatten and save PDF','स्थायी PDF सेव करें')}</button>
  </fieldset>
  {progress}<Alert text={error}/>
 </div>}
 {!!out.length&&<Exports t={t} results={out} sources={files} onClear={clear}/>}
 </>
}
