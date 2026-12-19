import {useState,useEffect} from 'react'
import {Copy,Sparkles,Save,Trash2,Plus,CheckCircle2,FlaskConical,LoaderCircle,ShieldCheck,FileCheck2,ClipboardList,Info} from 'lucide-react'
import {type Local,pathFor,type Output,validType,kindCheck,size,accept,stem} from './catalog'
import {Field,Select} from './Workspace'
import {Drop,Exports,FileSymbol,Alert} from './ui'
import {SizeResult} from './SizeResult'
import {SizeTargetError,imageOutput,defaults,fail,message,sample,safeNames} from './engine'

type Rule={kind:'photo'|'jpg'|'pdf',label:string,w:number,h:number,kb:number,min:number}
type Row=Rule&{file?:File}
type Template={name:string,rules:Rule[],unit?:1000|1024}
const key='filepetal-recipes-v1'
const blank=(kind:Row['kind'],n=1):Rule=>({kind,label:kind==='photo'?'photo':kind==='pdf'?'document-'+n:'image-'+n,w:kind==='photo'?350:0,h:kind==='photo'?450:0,kb:kind==='photo'?50:kind==='pdf'?200:100,min:0})
const basic=():Row[]=>[blank('photo'),{...blank('jpg'),label:'signature',kb:50},{...blank('pdf'),label:'document'}]
const fromFiles=(a:File[])=>a.map((file,i)=>({...blank(validType(file)==='pdf'?'pdf':'jpg',i+1),file}))
function rules(input:string,t:Local):Row[]{
 const lines=input.split(/\n+/).filter(s=>s.trim())
 if(!lines.length||lines.length>30)fail(t('Enter 1–30 lines, one requirement per line.','हर फ़ाइल की शर्त अलग लाइन पर लिखें। कुल 1–30 लाइनें दें।'))
 return lines.map((raw,i)=>{
  const line=raw.toLowerCase().replace(/[०-९]/g,c=>String(c.charCodeAt(0)-2406))
  const dims=line.match(/(\d+)\s*(?:px)?\s*[×x*]\s*(\d+)/)
  const lim=line.match(/(?:(\d+)\s*(?:kb|केबी)?\s*(?:-|–|to|से)\s*)?(\d+)\s*(?:kb|केबी)/)
  if(!lim||!/\b(?:jpe?g|pdf)\b|पीडीएफ|जेपीजी/.test(line)||/png|webp|mb|एमबी|\d[.,]\d/.test(line))return fail(t('Use JPG or PDF and a limit in KB on line ','JPG या PDF और KB में सीमा दें, लाइन ')+(i+1))
  const kind=/pdf|पीडीएफ/.test(line)?'pdf':dims?'photo':'jpg'
  if(kind==='pdf'&&dims)fail(t('Pixel dimensions apply only to JPG.','पिक्सेल केवल JPG के लिए हैं।'))
  const label=raw.includes(':')?raw.split(':')[0].trim().slice(0,48):'file-'+(i+1)
  return {...blank(kind,i+1),label,w:Number(dims?.[1]||0),h:Number(dims?.[2]||0),min:Number(lim[1]||0),kb:Number(lim[2])}
 })
}
export function Studio({initial,t,onReset}:{initial:File[],t:Local,onReset:()=>void}){
 const [unit,bytes]=useState<1000|1024>(1000),[pad,padding]=useState(false)
 const [miss,setMiss]=useState<{row:Row,bytes:number}>()
 const [rows,setRows]=useState<Row[]>(()=>initial.length?fromFiles(initial):basic())
 const [name,setName]=useState(''),[templates,save]=useState<Template[]>([])
 const [outputs,setOut]=useState<Output[]>([]),[err,error]=useState(''),[info,say]=useState('')
 const [copy,text]=useState(''),[busy,progress]=useState(''),[report,setReport]=useState('')
 useEffect(()=>{try{const a=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(a)&&a.every(m=>typeof m.name==='string'&&Array.isArray(m.rules)))save(a)}catch{}},[])
 function change(v:Row[]){setRows(v);setOut([]);setMiss(undefined);error('');say('')}
 function duplicate(i:number){
   const next=[...rows]
   next.splice(i+1,0,{...rows[i],label:rows[i].label.slice(0,42)+'-'+(rows.length+1)})
   change(next)
 }
 function edit(i:number,partial:Partial<Row>){change(rows.map((r,j)=>j===i?{...r,...partial}:r))}
 function store(v:Template[]){
   try{localStorage.setItem(key,JSON.stringify(v));save(v);return true}catch{error(t('Browser storage is unavailable. You can still prepare the pack.','ब्राउज़र में सेव नहीं हुआ। आप अभी भी पैक बना सकते हैं।'));return false}
 }
 function remember(){
   if(!name.trim()){error(t('Name this template first.','पहले टेम्पलेट का नाम दें।'));return}
   if(templates.some(m=>m.name===name.trim())){error(t('Choose a different template name.','दूसरा नाम चुनें।'));return}
   if(!validRows())return
   const clean=rows.map(({kind,label,kb,min,w,h})=>({kind,label,kb,min,w,h}))
   if(store([...templates,{name:name.trim(),rules:clean,unit}])){say(t('Template saved on this device.','इसी डिवाइस पर टेम्पलेट सेव हुआ।'));setName('');error('')}
 }
 function validRows(){
  const positive=(n:number)=>Number.isInteger(n)&&n>0&&n<=100000
  if(!rows.length||rows.length>30||rows.some(r=>!positive(r.kb)||r.min>r.kb||r.min<0||!Number.isInteger(r.min)||!r.label.trim()||r.kind==='photo'&&(!positive(r.w)||!positive(r.h)||r.w>10000||r.h>10000||r.w*r.h>24000000))){
   error(t('Check the names, pixel dimensions and KB ranges. Add up to 30 files.','नाम, पिक्सेल और KB सीमाएँ जाँचें। अधिकतम 30 फ़ाइलें जोड़ें।'));return false
  }
  return true
 }
 function attach(i:number,files:File[]){
  const problem=kindCheck(files,t,rows[i].kind==='pdf'?'pdf':'image')
  if(problem||files.length!==1){error(problem||t('Add one file to each row.','हर पंक्ति में एक फ़ाइल दें।'));return}
  edit(i,{file:files[0]})
 }
 function clear(){bytes(1000);padding(false);onReset();change(basic());setName('');text('')}
 const demo=async()=>{
  progress(t('Loading samples','नमूने लोड हो रहे हैं'))
  try{
   const files=[...(await sample(false)),...(await sample(false,true)),...(await sample(true))]
   change(basic().map((r,i)=>({...r,file:files[i]})))
  }catch(e){error(message(e,t))}finally{progress('')}
 }
 const run=async()=>{
  if(!validRows())return
  if(rows.some(r=>!r.file)){error(t('Choose a file for each item or remove unused items.','हर पंक्ति में फ़ाइल चुनें या खाली पंक्तियाँ हटाएँ।'));return}
  const problem=kindCheck(rows.map(r=>r.file!),t)
  if(problem){error(problem);return}
  setOut([]);setMiss(undefined);error('');say('')
  let item:Row|undefined
  try{
   const all:Output[]=[]
   for(const [i,r] of rows.entries()){
    item=r
    progress((i+1)+' / '+rows.length)
    const f=r.file!,id=r.kind==='photo'?'photo':'compress-image'
    const output=r.kind==='pdf'?await (await import('./pdf')).reducePdf(f,r.kb,68,t,()=>{},unit):await imageOutput(id,f,{...defaults(id),width:r.w,height:r.h,kb:r.kb,minKB:r.min,allowPadding:pad,unit},t)
    if(output.blob.size>r.kb*unit||output.blob.size<r.min*unit)throw new SizeTargetError(t('Outside the requested size range. Choose a different original or revise the range.','फ़ाइल तय सीमा से बाहर है। दूसरी फ़ाइल या सही सीमा चुनें।'),output.blob.size,f)
    all.push({...output,name:stem(r.label)+(r.kind==='pdf'?'.pdf':'.jpg')})
   }
   const items=safeNames(all)
   const entries=items.map((r,i)=>[r.name,r.blob.size+' B',rows[i].min+'–'+rows[i].kb+' KB',r.info,t('Size passed','साइज़ सही है')].join('  |  '))
   setReport(['FilePetal Studio',new Date().toISOString(),'1 KB = '+unit+' B · '+t('Check appearance and portal rules manually.','फ़ाइल और पोर्टल की शर्तें स्वयं जाँचें।'),'',...entries].join('\n'))
   setOut(items)
  }catch(e){
   if(e instanceof SizeTargetError&&item?.file)setMiss({row:item,bytes:e.bytes})
   error((item?item.label+' · ':'')+message(e,t))
  }finally{progress('')}
 }
 const example=t('Photo: JPG 350 x 450, 20-50 KB\nSignature: JPG 50 KB\nCertificate: PDF 200 KB','फ़ोटो: JPG 350 x 450, 20-50 KB\nहस्ताक्षर: JPG 50 KB\nप्रमाणपत्र: PDF 200 KB')
 return <>
 <div className="page-head"><span className="studio-icon"><Sparkles size={27}/></span><div><h1>{t('Studio','स्टूडियो')} <span className="beta">{t('Free preview','मुफ़्त पूर्वावलोकन')}</span></h1><p>{t('Prepare a complete file pack and check every size limit at once.','सारा फ़ाइल पैक तैयार करें और हर फ़ाइल की सीमा एक साथ जाँचें।')}</p></div></div>
 <nav className="pack-start" aria-label={t('Exam kits','परीक्षा किट')}>{['upsc','jee','neet','ibps'].map(key=><a key={key} className="button soft" href={pathFor(t('en','hi')==='hi'?'hi':'en','exams/'+key)+'#studio-pack'}>{key.toUpperCase()} · ZIP</a>)}</nav>
 <fieldset className="studio-work"  disabled={!!busy}>
 <div className="panel studio-list">
 <div className="title-row"><h2>{t('File checklist','फ़ाइल सूची')} <em>{rows.length}</em></h2><button className="text-btn" onClick={clear}>{t('Reset pack','पैक रीसेट करें')}</button></div>
 <details className="rules"><summary><ClipboardList size={18}/>{t('Paste size requirements','साइज़ की शर्तें पेस्ट करें')}</summary>
 <p className="note">{t('One rule per line. Use JPG or PDF, optional JPG pixels and a KB limit. Check the detected settings. Applying rules replaces the list.','हर पंक्ति में JPG या PDF और KB सीमा लिखें। JPG के लिए पिक्सेल भी दे सकते हैं। सेटिंग जाँचें। नई सूची पुरानी की जगह लेगी।')}</p>
 <textarea aria-label={t('Size requirements','साइज़ की शर्तें')} rows={4} value={copy} placeholder={example} onChange={e=>text(e.target.value)}/>
 <div className="title-row"><button className="text-btn" onClick={()=>text(example)}>{t('Fill example','उदाहरण भरें')}</button><button className="button soft" onClick={()=>{try{change(rules(copy,t));say(t('Review each setting before adding files.','फ़ाइल जोड़ने से पहले सेटिंग जाँचें।'))}catch(e){error(message(e,t))}}}>{t('Apply rules','शर्तें लागू करें')}</button></div></details>
 {rows.map((r,i)=><div className="rule" key={i}>
 <div className="rule-grid">
 <label className="field">{t('Output name','फ़ाइल का नाम')}<input value={r.label} maxLength={48} onChange={e=>edit(i,{label:e.target.value})}/></label>
 <Select label={t('Output','फ़ॉर्मैट')} value={r.kind} change={v=>edit(i,{...blank(v as Rule['kind'],i+1),label:r.label,kb:r.kb,min:r.min,file:(r.kind==='pdf')===(v==='pdf')?r.file:undefined})} opts={[['photo',t('JPG · exact pixels','JPG · तय पिक्सेल')],['jpg',t('JPG · fit size','JPG · साइज़ सीमा')],['pdf','PDF']]}/>
 {r.kind==='photo'&&<><Field label={t('Width (px)','चौड़ाई (px)')} value={r.w} change={w=>edit(i,{w})}/><Field label={t('Height (px)','ऊँचाई (px)')} value={r.h} change={h=>edit(i,{h})}/></>}
 <Field label={t('Min KB','न्यूनतम KB')} value={r.min} min={0} max={100000} hint="0" change={min=>edit(i,{min})}/>
 <Field label={t('Max KB','अधिकतम KB')} value={r.kb} max={100000} change={kb=>edit(i,{kb})}/>
 </div>
 <div className="attach">{r.file?<div className="file-row"><FileSymbol file={r.file}/><div className="grow"><b>{r.file.name}</b><small>{size(r.file.size)}</small></div><button className="text-btn" onClick={()=>edit(i,{file:undefined})}>{t('Replace','बदलें')}</button></div>:<Drop compact multiple={false} disabled={!!busy} t={t} accepts={accept(r.kind==='pdf'?'pdf':'image')} onFiles={a=>attach(i,a)}/>}
 <button className="round duplicate" title={t('Make another version','एक और रूप बनाएँ')} aria-label={t('Duplicate item ','कॉपी बनाएँ ')+(i+1)} disabled={rows.length>=30} onClick={()=>duplicate(i)}><Copy size={17}/></button>
 <button aria-label={t('Remove item ','पंक्ति हटाएँ ')+(i+1)} className="round remove" onClick={()=>change(rows.filter((_,j)=>i!==j))}><Trash2 size={17}/></button></div></div>)}
 <button type="button" disabled={rows.length>=30} className="text-btn" onClick={()=>change([...rows,blank('jpg',rows.length+1)])}><Plus size={18}/>{t('Add another item','एक और फ़ाइल जोड़ें')}</button>
 </div>
 <aside className="studio-side"><div className="panel stack">
 <img className="studio-diagram" width="1200" height="630" src={'/diagrams/'+t('en','hi')+'/studio.svg'} alt={t('Image and PDF checklist to ZIP','इमेज और PDF से ZIP')}/><h2>{t('Prepare your pack','पैक तैयार करें')}</h2>
 <p className="note">{t('Exact pixels use a center crop. Large PDFs are flattened into images and may lose selectable text, links and signatures.','तय पिक्सेल वाली फ़ोटो बीच से कटेगी। बड़ी PDF इमेज बनेंगी। टेक्स्ट चयन, लिंक और हस्ताक्षर हट सकते हैं।')}</p>
 <Select label={t('Bytes per KB','प्रति KB बाइट')} value={String(unit)} opts={[['1000','1,000'],['1024','1,024']]} change={v=>{bytes(v==='1024'?1024:1000);change(rows)}}/>
 {rows.some(r=>r.kind!=='pdf'&&r.min>0)&&<label className="pack-check"><input type="checkbox" checked={pad} onChange={e=>{padding(e.target.checked);change(rows)}}/>{t('Allow JPG padding if the form accepts it','फ़ॉर्म में अनुमति हो तो JPG पैडिंग जोड़ें')}</label>}
 <span className="fine"><CheckCircle2 size={17}/>{rows.filter(r=>!!r.file).length} / {rows.length} {t('files selected','फ़ाइलें चुनी गईं')}</span>
 {miss?.row.file&&<SizeResult t={t} before={miss.row.file.size} after={miss.bytes} limit={{min:miss.row.min,max:miss.row.kb,unit}} attempt/>}
 <Alert text={err}/>
 <button className="button primary full" disabled={!rows.length||!!busy} onClick={run}>{busy?<><LoaderCircle size={19} className="spin"/>{busy}</>:<><FileCheck2 size={18}/>{t('Prepare & check','बनाएँ और जाँचें')}</>}</button>
 <button className="text-btn" onClick={demo}><FlaskConical size={17}/>{t('Load sample pack','नमूना पैक खोलें')}</button>
 <span className="fine"><ShieldCheck size={16}/>{t('Files stay on your device','फ़ाइलें आपके डिवाइस पर रहेंगी')}</span></div>
 <div className="panel stack"><h2>{t('Reusable templates','अपने टेम्पलेट')}</h2>
 <p className="note">{t('Only settings and labels are saved here. Use generic names on shared devices.','सिर्फ़ सेटिंग और नाम इसी ब्राउज़र में सेव होते हैं। साझा डिवाइस पर निजी नाम न डालें।')}</p>
 {templates.map(m=><div className="saved" key={m.name}><button className="text-btn" onClick={()=>{bytes(m.unit===1024?1024:1000);padding(false);change(m.rules)}}>{m.name}</button><button className="remove round" onClick={()=>store(templates.filter(v=>v!==m))} aria-label={t('Delete template ','टेम्पलेट हटाएँ ')+m.name}><Trash2 size={16}/></button></div>)}
 <label className="field">{t('Template name','टेम्पलेट का नाम')}<input maxLength={48} value={name} onChange={e=>setName(e.target.value)} placeholder={t('College application','कॉलेज आवेदन')}/></label>
 <button className="button soft" onClick={remember}><Save size={17}/>{t('Save template','टेम्पलेट सेव करें')}</button>
 {info&&<p className="note" role="status">{info}</p>}</div></aside>
 </fieldset>
 {!!outputs.length&&<Exports sources={rows.map(r=>r.file!)} limits={rows.map(r=>({min:r.min,max:r.kb,unit}))} results={outputs} t={t} onClear={clear} report={report} zipName="FilePetal-pack.zip"/>}
 </>
}
