import {BatchCollect} from './BatchArea'
import {useEffect,useRef,useState} from 'react'
import {CheckCircle2,Download,FileArchive,FileCheck2,ImagePlus,LoaderCircle,XCircle,Trash2} from 'lucide-react'
import {type Local,type Output,type Language,pathFor,size,imageTypes} from './catalog'
import {archive,message,saveAs,SizeTargetError,safeNames} from './engine'
import {type Exam} from './exams'
import {kitSlots,prepareSlot,specFor,type Slot,type KB} from './examFiles'
import {Alert} from './ui'
import './packs.css'

type Item={slot:Slot,file:File,output?:Output,error?:string,attempt?:number}
export function Picture({blob,label}:{blob:Blob,label:string}){
 const [url,show]=useState('')
 useEffect(()=>{const u=URL.createObjectURL(blob);show(u);return()=>URL.revokeObjectURL(u)},[blob])
 return url?<img className="pack-preview" loading="lazy" alt={label} src={url}/>:null
}
export function UnitChoice({unit,change,t}:{unit:KB,change:(unit:KB)=>void,t:Local}){
 return <label className="field pack-unit">{t('Bytes per KB','प्रति KB बाइट')}<select value={unit} onChange={e=>change(+e.target.value as KB)}><option value="1000">1,000</option><option value="1024">1,024</option></select></label>
}
export function ResultLine({pass,title,children}:{pass:boolean,title:string,children:React.ReactNode}){
 return <div className={'result-line '+(pass?'correct':'incorrect')} role="status">
 {pass?<CheckCircle2 aria-hidden="true"/>:<XCircle aria-hidden="true"/>}
 <div><strong>{title}</strong>{children}</div></div>
}
export function ExamKit({exam,t,lang,triple=false,initial=[]}:{exam:Exam,t:Local,lang:Language,triple?:boolean,initial?:File[]}){
 const form=useRef<HTMLDivElement>(null)
 const [files,set]=useState<Record<string,File[]>>(triple?{signature:initial}:{})
 const [items,results]=useState<Item[]>([]),[unit,units]=useState<KB>(1000),[custom,extras]=useState(false)
 const [side,dimension]=useState(450),[pad,padding]=useState(false),[flatten,raster]=useState(false)
 const [name,rename]=useState(''),[date,when]=useState(''),[printName,print]=useState(false)
 const [busy,work]=useState(''),[error,warn]=useState('')
 const isNEET=exam.id==='neet',isUPSC=exam.id==='upsc'
 const entries=kitSlots(exam,t,custom).filter(s=>!triple||s.key==='signature')
 const inputs=entries.flatMap(slot=>(files[slot.key]||[]).map(file=>({slot,file})))
 const ready=items.filter(row=>row.output).map(row=>row.output!)
 const missing=entries.filter(s=>!s.optional&&!files[s.key]?.length)
 const reset=()=>{results([]);warn('')}
 const change=(key:string,next:File[])=>{reset();set({...files,[key]:next})}
 async function build(){
  reset()
  if(!inputs.length){warn(t('Choose at least one file.','कम से कम एक फ़ाइल चुनें।'));return}
  if(isNEET&&printName&&(!name.trim()||!date)){warn(t('Enter the name and date for the strip.','पट्टी के लिए नाम और तारीख़ भरें।'));return}
  const next:Item[]=[]
  for(const [i,{slot,file}] of inputs.entries()){
   work((i+1)+' / '+inputs.length+' · '+slot.title)
   try{
    const output=await prepareSlot(slot,file,{unit,pad,name,date,printName,side,flatten},t)
    next.push({slot,file,output})
   }catch(e){next.push({slot,file,error:message(e,t),attempt:e instanceof SizeTargetError?e.bytes:undefined})}
  }
  work('');results(next)
  requestAnimationFrame(()=>form.current?.scrollIntoView({block:'start'}))
 }
 const zip=async()=>{
  work(t('Packing…','पैक बन रहा है…'))
  try{
   await archive(safeNames(ready),exam.id+'-studio.zip',
    [exam.name+' · '+exam.edition,'1 KB = '+unit+' B',...ready.map(r=>r.name+' · '+r.blob.size+' B · '+r.info+(r.notice?' · '+r.notice:'')),
     t('Technical checks only. Inspect each file and follow the live portal.','केवल तकनीकी जाँच। हर फ़ाइल देखें और पोर्टल के निर्देश मानें।')].join('\n'))
  }catch(e){warn(message(e,t))}finally{work('')}
 }
 return <section className="panel pack" id="studio-pack" aria-labelledby="pack-name">
  <div className="pack-header"><div><h2 id="pack-name">{triple?t('Prepare signature.jpg','signature.jpg बनाएँ'):exam.name+t(' · Studio ZIP kit',' · स्टूडियो ZIP किट')}</h2>
   <p>{triple?t('Upload one scan of three separate signatures in black ink, one below another on white paper. Leave clean gaps.','सफ़ेद कागज़ पर काली स्याही से एक के नीचे एक तीन हस्ताक्षर करें। बीच में जगह छोड़ें और एक ही स्कैन दें।'):
    t('Choose the files you need. Review each result, download it separately or save the set as a ZIP.','ज़रूरी फ़ाइलें चुनें। नतीजे जाँचकर अलग-अलग या ZIP में सेव करें।')}</p>
   </div><button className="text-btn" disabled={!!busy} onClick={()=>{set({});reset();rename('');when('');print(false);padding(false);raster(false);extras(false)}}><Trash2/>{t('Clear all','सभी हटाएँ')}</button></div>
  <fieldset disabled={!!busy}>
   {isUPSC&&<p className="pack-tip">{t('Use one sheet for each JPG. The guide specifies 350–500 pixels without naming a side. Both sides use the selected value. Review the row count, direction, spacing and ink.','हर JPG के लिए एक शीट लें। गाइड में 350–500 पिक्सेल हैं, दिशा स्पष्ट नहीं है। दोनों किनारों पर चुना माप लगेगा। पंक्तियाँ, दिशा, दूरी और स्याही जाँचें।')}</p>}
   {isNEET&&<><p className="pack-tip">{t('The 2026 bulletin is the reference. The 2027 dates and instructions are unconfirmed. Only use the custom extras if your own form requests them.','यह 2026 की सूचना पर आधारित है। 2027 की तारीखें और निर्देश अभी पुष्ट नहीं हैं। कस्टम विकल्प अपने फ़ॉर्म के अनुसार ही लें।')}</p>
   <label className="pack-check"><input type="checkbox" checked={custom} onChange={e=>{extras(e.target.checked);reset()}}/>{t('Add optional postcard and 4–30 KB signature','वैकल्पिक पोस्टकार्ड और 4–30 KB हस्ताक्षर जोड़ें')}</label></>}
   <div className={'pack-grid'+(triple?' single':'')}>{entries.map(slot=>{
    const group=files[slot.key]||[],pdf=slot.kind==='pdf'
    return <div key={slot.key} className="pack-field"><label>
     <strong>{pdf?<FileCheck2/>:<ImagePlus/>}{slot.title}</strong>
     <small>{specFor(slot.kind==='triple'?{...slot,width:side,height:side}:slot)}{slot.optional?' · '+t('Optional','वैकल्पिक'):''}</small>
     <input type="file" multiple={triple||slot.key==='certificate'} accept={pdf?'application/pdf,.pdf':imageTypes}
      onChange={e=>{const f=Array.from(e.currentTarget.files||[]);if(f.length)change(slot.key,f);e.currentTarget.value=''}}/>
     <span className="button soft">{group.length?t('Replace','बदलें'):t('Choose file','फ़ाइल चुनें')}</span></label>
     {group.map((file,i)=><div className="pack-file" key={i}><span>{file.name} · {size(file.size)}</span>
      <button className="text-btn" onClick={()=>change(slot.key,group.filter((_,j)=>i!==j))} aria-label={t('Remove ','हटाएँ ')+file.name}><Trash2/></button></div>)}
    </div>
   })}</div>
   <div className="pack-controls">
    <UnitChoice t={t} unit={unit} change={v=>{units(v);reset()}}/>
    {isUPSC&&<label className="field">{t('Square side (px)','वर्ग का किनारा (px)')}<input type="number" min={350} max={500} value={side||''} onChange={e=>{dimension(+e.target.value);reset()}}/></label>}
    <label className="pack-check"><input type="checkbox" checked={pad} onChange={e=>{padding(e.target.checked);reset()}}/>{t('Allow blank JPEG comments to reach the minimum. Some portals remove them.','न्यूनतम के लिए खाली JPG टिप्पणियाँ जोड़ें। कुछ पोर्टल इन्हें हटा देते हैं।')}</label>
   </div>
   {isNEET&&<><label className="pack-check"><input type="checkbox" checked={printName} onChange={e=>{print(e.target.checked);reset()}}/>{t('Print name and date on photos · custom','फ़ोटो पर नाम और तारीख़ छापें · कस्टम')}</label>
    {printName&&<div className="fields"><label className="field">{t('Name','नाम')}<input autoComplete="off" maxLength={65} value={name} onChange={e=>{rename(e.target.value);reset()}}/></label><label className="field">{t('Date of photo','फ़ोटो की तारीख़')}<input type="date" value={date} onChange={e=>{when(e.target.value);reset()}}/></label></div>}</>}
   {entries.some(r=>r.kind==='pdf')&&<label className="pack-check"><input type="checkbox" checked={flatten} onChange={e=>{raster(e.target.checked);reset()}}/>{t('Compress oversized PDFs. This makes text unselectable and removes digital signatures and active forms.','बड़ी PDF छोटी करें। इससे टेक्स्ट चुना नहीं जा सकेगा और डिजिटल हस्ताक्षर व सक्रिय फ़ॉर्म हट जाएँगे।')}</label>}
   <button className="button primary" onClick={build}>{busy?<><LoaderCircle className="spin"/>{busy}</>:<><FileCheck2/>{triple?t('Stack and check signatures','हस्ताक्षर लगाएँ और जाँचें'):t('Prepare Studio ZIP','स्टूडियो ZIP तैयार करें')}</>}</button>
   <p className="note">{t('Checks cover file size, format and selected dimensions. Review the content yourself. The portal makes the final decision.','जाँच में साइज़, फ़ॉर्मैट और चुने हुए माप शामिल हैं। सामग्री स्वयं जाँचें। अंतिम निर्णय पोर्टल का है।')}</p>
  </fieldset>
  <Alert text={error}/>
  <div ref={form} className="pack-summary">{items.map(({slot,file,output,error,attempt},i)=><div className="pack-row" key={i}>
   {output?.blob.type==='image/jpeg'&&<Picture blob={output.blob} label={slot.title}/>}
   <ResultLine pass={!!output} title={slot.title+' · '+(output?t('File checks passed','फ़ाइल जाँच सफल'):t('Check failed','जाँच असफल'))}>
   <p>{file.name} · {size(file.size)} → {output?output.blob.size.toLocaleString('en-US')+' B · '+Number((output.blob.size/unit).toFixed(2))+' KB · '+output.info:attempt?attempt.toLocaleString('en-US')+' B':t('No output','फ़ाइल नहीं बनी')}</p>
   {output?.notice&&<p>{output.notice}</p>}{error&&<p>{error}</p>}</ResultLine>
   {output&&<button className="button soft" onClick={()=>saveAs(output.blob,output.name)}><Download/>{output.name}</button>}
  </div>)}</div>
  {!!ready.length&&<>{missing.length>0&&<p className="note">{t('Partial kit. Missing ','अधूरी किट। बाकी ')+missing.map(s=>s.title).join(', ')}</p>}
   {!triple||items.length>1?<button className="button primary" onClick={zip} disabled={!!busy||ready.length!==items.length}><FileArchive/>{t('Download Studio ZIP','स्टूडियो ZIP डाउनलोड करें')} ({ready.length})</button>:null}
   {ready.length===items.length&&<BatchCollect t={t} results={ready}/>}
   {ready.length!==items.length&&<p className="note">{t('Fix or remove failed files before downloading a ZIP.','ZIP बनाने से पहले असफल फ़ाइलें बदलें या हटाएँ।')}</p>}</>}
  {triple&&<a className="text-btn" href={pathFor(lang,'exams/upsc')}>{t('Civil Services photo size and exam dates','सिविल सेवा की फ़ोटो का साइज़ और परीक्षा की तारीखें')}</a>}
 </section>
}
