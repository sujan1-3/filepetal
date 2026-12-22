import {useState,useEffect,useRef} from 'react'
import {ArrowRight,BookOpen,CalendarDays,CheckCircle2,Download,ExternalLink,FileCheck2,GraduationCap,Image,PenLine,Search,ShieldCheck} from 'lucide-react'
import {pathFor,type Language,type Local} from './catalog'
import {directory,searchExams,asDate,examHead,examTitle,examAnswer,type Exam} from './exams'
import {SizeResult,sizeVerdict} from './SizeResult'
import {SizeTargetError,defaults,frame,openImage,saveAs,message} from './engine'
import {Drop,Alert} from './ui'
import './exams.css'

import {kitIds,hasPreferredSize,kitSlots,specFor,tripleSheet,fitJpeg,type KB} from './examFiles'
import {ExamKit,ResultLine,UnitChoice} from './ExamKit'
function Maker({exam,t}:{exam:Exam,t:Local}){
 const [sign,change]=useState(!exam.photo.recipe)
 const rule=sign?exam.sign:exam.photo,p=rule.recipe!
 const [source,choose]=useState<File>(),[input,setInput]=useState(''),[error,warn]=useState('')
 const [x,setX]=useState(50),[y,setY]=useState(50),[z,setZoom]=useState(100)
 const [original,setOriginal]=useState(false)
 const [unit,chooseUnit]=useState<KB>(1000),[pad,padding]=useState(false)
 const [miss,setMiss]=useState<number>()
 const [result,set]=useState<Blob>(),[working,setBusy]=useState(false)
 const canvas=useRef<HTMLCanvasElement>(null)
 const clear=()=>{setMiss(undefined);choose(undefined);setInput('');set(undefined);warn('');setX(50);setY(50);setZoom(100);setOriginal(false);padding(false);setBusy(false)}
 const place=(files:File[])=>{
   clear()
   if(files.length!==1||!files[0]?.size||files[0].size>30000000){warn(t('Choose one image up to 30 MB.','30 MB तक एक इमेज चुनें।'));return}
   choose(files[0])
 }
 const triple=exam.id==='upsc'&&sign
 const editable=!!p.width&&!original
 const [actual,setActual]=useState('')
 useEffect(()=>{
  if(!source)return
  let ignore=false
  set(undefined);setMiss(undefined);setBusy(true);warn('')
  async function render(f:File){
   const bmp=await openImage(f,t)
   try{
    if(ignore)return
    setInput(bmp.width+' × '+bmp.height+' px · '+Number((f.size/unit).toFixed(2))+' KB')
    const c=triple?tripleSheet(bmp,450,t):frame(bmp,{...defaults('photo'),width:editable?p.width!:bmp.width,height:editable?p.height!:bmp.height,mode:sign?'pad':'fill',x,y,zoom:z},'photo',t)
    const out=canvas.current
    if(!out||ignore)return
    out.width=c.width;out.height=c.height;out.getContext('2d')!.drawImage(c,0,0)
    const {blob:file,padded}=await fitJpeg(c,p,unit,pad,t)
    if(!ignore){
     const decoded=await createImageBitmap(file)
     try{
      if(ignore)return
      if(file.type!=='image/jpeg'||decoded.width!==c.width||decoded.height!==c.height)
       throw new Error(t('The saved JPG dimensions could not be verified.','सेव हुई JPG के पिक्सेल की पुष्टि नहीं हो सकी।'))
      setActual(decoded.width+' × '+decoded.height+' px · JPG'+(p.dpi?' · '+p.dpi+' DPI':'')+(padded?t(' · JPEG padding used',' · JPG पैडिंग लगी'):''))
      set(file)
     }finally{decoded.close()}
    }
   }finally{bmp.close()}
  }
  const timer=setTimeout(()=>render(source).catch(e=>{if(!ignore){if(e instanceof SizeTargetError)setMiss(e.bytes);warn(message(e,t))}}).finally(()=>{if(!ignore)setBusy(false)}),80)
  return()=>{ignore=true;clearTimeout(timer)}
 },[source,sign,editable,x,y,z,unit,pad,t('en','hi')])
 const limit={min:p.min,max:p.max,unit}
 const ok=result&&sizeVerdict(result.size,limit,t).passed
 const title=sign?t('Signature','हस्ताक्षर'):t('Photo','फ़ोटो')
 const slider=(name:string,value:number,on:(n:number)=>void,zoom=false)=><label className="ex-slider">{name}<input type="range" min={zoom?100:0} max={zoom?250:100} value={value} onChange={e=>{set(undefined);on(Number(e.target.value))}}/></label>
 return <section className="ex-make panel">
  <h2>{t('Prepare your JPG','अपनी JPG तैयार करें')}</h2>
  <div className="ex-switch">{[false,true].map(s=>(s?exam.sign:exam.photo).recipe&&<button key={String(s)} aria-pressed={s===sign} onClick={()=>{if(s!==sign){clear();change(s)}}}>{s?<PenLine size={16}/>:<Image size={16}/>}{s?t('Signature','हस्ताक्षर'):t('Photo','फ़ोटो')}</button>)}</div>
  <p className="ex-settings">{triple?'450 × 450 px':editable?p.width+' × '+p.height+' px':t('Keep original pixels','मूल पिक्सेल रखें')}{p.dpi?' · '+p.dpi+' DPI':''} · {p.min?p.min+'–':'≤'}{p.max} KB</p>
  <UnitChoice t={t} unit={unit} change={u=>{set(undefined);setMiss(undefined);chooseUnit(u)}}/>
  {hasPreferredSize(exam.id)&&<label className="ex-option"><input type="checkbox" checked={original} onChange={e=>{set(undefined);setOriginal(e.target.checked);setZoom(100)}}/>{t('Keep original dimensions instead of preferred size','सुझाए गए आकार की जगह मूल पिक्सेल रखें')}</label>}
  {!source?<Drop t={t} accepts="image/jpeg,image/png,image/webp" onFiles={place} multiple={false} compact><span className="formats">{title} · JPG, PNG, WebP</span></Drop>:<>
   <div className="ex-meter"><canvas ref={canvas} aria-label={t('JPG framing preview','JPG का पूर्वावलोकन')}/></div>
   <div className="ex-readout"><small>{t('Original','मूल')} · {input}</small><button className="text-btn" onClick={clear}>{t('Clear','हटाएँ')}</button></div>
   {p.min>0&&<label className="ex-option"><input type="checkbox" checked={pad} onChange={e=>{set(undefined);setMiss(undefined);padding(e.target.checked)}}/>{t('Allow blank JPEG comments to reach the minimum. Some portals remove them.','न्यूनतम साइज़ के लिए JPG में खाली कमेंट जोड़ें। कुछ पोर्टल इन्हें हटा देते हैं।')}</label>}
   {editable&&!sign&&<div className="ex-controls">{slider(t('Zoom','ज़ूम'),z,setZoom,true)}{slider(t('Horizontal','दाएँ-बाएँ'),x,setX)}{slider(t('Vertical','ऊपर-नीचे'),y,setY)}</div>}
   <div aria-live="polite">{working?t('Preparing JPG…','JPG बन रही है…'):result&&<>
    <ResultLine pass={!!ok} title={exam.name+' · '+title+' · '+(ok?t('File checks passed','फ़ाइल जाँच सफल'):t('Size check failed','साइज़ जाँच असफल'))}><p>{actual}</p></ResultLine>
    <SizeResult t={t} before={source.size} after={result.size} limit={limit}/>
   </>}</div>
   {!working&&!result&&miss!==undefined&&<>
    <ResultLine pass={false} title={exam.name+' · '+title+' · '+t('Size check failed','साइज़ जाँच असफल')}>{null}</ResultLine>
    <SizeResult t={t} before={source.size} after={miss} limit={limit} attempt/>
   </>}
   {ok&&!working&&<button className="button primary full ex-save" onClick={()=>saveAs(result!,p.filename||exam.id+(sign?'-signature':'-photo')+'.jpg')}><Download size={17}/>{t('Download JPG','JPG डाउनलोड करें')}</button>}
  </>}
  <Alert text={error}/>
  <p className="ex-help">{t('Checks cover JPG format, file size and saved dimensions. Review clarity and framing before you apply.','जाँच में JPG फ़ॉर्मैट, साइज़ और पिक्सेल शामिल हैं। सेव किए गए पिक्सेल देखें। आवेदन से पहले स्पष्टता और फ़्रेम जाँचें।')}</p>
  <span className="fine"><ShieldCheck size={16}/>{t('Processed on your device','फ़ाइल आपके डिवाइस पर ही रहती है')}</span>
 </section>
}
function Checklist({e,t,lang}:{e:Exam,t:Local,lang:Language}){
 const [done,set]=useState<number[]>([])
 const items=[t('Checked the correct country and session','सही देश और सत्र की पुष्टि की'),t('Compared my photo or ID to the instructions','फ़ोटो या पहचान पत्र को नियमों से मिलाया'),t('Checked signature and test-day instructions','हस्ताक्षर और परीक्षा के दिन के नियम पढ़े')]
 return <section className="ex-make panel"><h2>{t('Before you apply','आवेदन से पहले')}</h2>
  <div className="ex-progress"><div style={{width:done.length/3*100+'%'}}/></div>
  {items.map((s,i)=><label key={i} className="ex-option"><input type="checkbox" checked={done.includes(i)} onChange={()=>set(done.includes(i)?done.filter(k=>k!==i):[...done,i])}/>{s}</label>)}
  <output>{done.length} / 3 · {t('Checked on this page','इस पेज पर जाँचे गए')}</output>
  {e.id==='toeic'&&<a className="button soft" href={pathFor(lang,'resize-image')+'#px=354x472'}>{t('Crop for 30 × 40 mm at 300 PPI','300 PPI पर 30 × 40 मिमी का क्रॉप')}</a>}
  <a className="button soft" href={pathFor(lang,'upload-check')}>{t('Check a file against your own limits','अपनी सीमा के अनुसार फ़ाइल जाँचें')}</a>
  <p className="note">{t('No automatic pass is available for live capture or in-person checks.','लाइव फ़ोटो या व्यक्तिगत जाँच का स्वचालित परिणाम नहीं है।')}</p>
  <a className="button primary" href={e.sources[0][1]} target="_blank" rel="noopener noreferrer">{t('Official instructions','आधिकारिक निर्देश')} <ExternalLink size={16}/></a>
 </section>
}
function useToday(){
 const [day,set]=useState(()=>typeof document!=='undefined'?document.documentElement.dataset.releaseDay||new Date().toISOString().slice(0,10):new Date(Date.now()+19800000).toISOString().slice(0,10))
 useEffect(()=>{set(new Date(Date.now()+19800000).toISOString().slice(0,10))},[])
 return day
}
export function Exams({exam,t,lang}:{exam?:Exam,t:Local,lang:Language}){
 const all=directory(t),[q,type]=useState(''),[filter,select]=useState(0)
 const today=useToday(),link=(id:string)=>pathFor(lang,'exams/'+id)
 const india=all[0].region
 const hits=searchExams(q,t).filter(e=>filter===0||filter===1&&e.region===india||filter===2&&e.region!==india||filter===3&&(e.photo.recipe||e.sign.recipe))
 const dates=all.filter(e=>e.opens&&e.opens>=today&&Date.parse(e.opens)-Date.parse(today)<=28*86400000).sort((x,y)=>x.opens!.localeCompare(y.opens!))
 const official=t('Official sources','आधिकारिक स्रोत')
 const tool=(e:Exam)=>e.photo.recipe||e.sign.recipe
 const badge=(e:Exam)=><span className={'ex-badge '+(tool(e)?'with-files':'')}>{tool(e)?<FileCheck2 size={15}/>:<BookOpen size={15}/>}{tool(e)?t('JPG preset','JPG सेटिंग'):t('Guide','गाइड')}</span>
 if(!exam)return <div className="exam-directory">
  <div className="tool-guide ex-cover">
   <div><span className="ex-eyebrow"><GraduationCap size={19}/>{all.length} {t('exam and application guides','परीक्षा और आवेदन गाइड')}</span>
   <h1>{examTitle(t)}</h1><p>{t('Find your exam, check the official limits and prepare a JPG on this device. Choose the right year and test location.','परीक्षा खोजें, आधिकारिक सीमाएँ देखें और इसी डिवाइस पर JPG बनाएँ। सही वर्ष और परीक्षा स्थान चुनें।')}</p></div>
   <img src={'/diagrams/'+lang+'/exams.svg'} width="1200" height="630" alt=""/>
  </div>
  <div className="ex-tools"><label className="search"><Search size={18}/><input type="search" maxLength={80} autoComplete="off" aria-label={t('Search exams','परीक्षाएँ खोजें')} placeholder={t('Search SSC, JEE, SAT, Japan…','SSC, JEE, SAT, जापान खोजें…')} value={q} onChange={a=>type(a.target.value)}/></label>
   <div className="ex-switch">{[t('All','सभी'),india,t('World','विश्व'),t('JPG presets','JPG सेटिंग')].map((s,i)=><button key={i} aria-pressed={filter===i} onClick={()=>select(i)}>{s}</button>)}</div>
  </div>
  {!q&&!filter&&<section className="ex-compare" aria-labelledby="exam-sizes"><h2 id="exam-sizes">{t('Photo and signature size in KB for Indian exams and PAN','भारतीय परीक्षाओं और PAN के लिए फ़ोटो और हस्ताक्षर का साइज़ KB में')}</h2>
   <p>{t('Each limit comes from the official notice linked in its row and applies to the edition shown. These applications ask for a live photo instead of a photo file: ','हर सीमा उसी पंक्ति में दी गई आधिकारिक सूचना से है और सिर्फ़ बताए गए संस्करण पर लागू है। इन आवेदनों में फ़ोटो फ़ाइल की जगह लाइव फ़ोटो ली जाती है: ')+all.filter(e=>e.region===india&&e.photo.spec===t('Live capture','लाइव फ़ोटो')).map(e=>e.name).join(', ')+t('.','।')}</p>
   <div className="ex-scroll" tabIndex={0} role="region" aria-labelledby="exam-sizes"><table className="ex-table" role="table">
    <thead role="rowgroup"><tr role="row">{[t('Exam','परीक्षा'),t('Photo','फ़ोटो'),t('Signature','हस्ताक्षर'),t('Source and date checked','स्रोत और जाँच की तारीख')].map(h=><th scope="col" role="columnheader" key={h}>{h}</th>)}</tr></thead>
    <tbody role="rowgroup">{all.filter(e=>e.region===india).map(e=><tr role="row" key={e.id}><th scope="row" role="rowheader"><a href={link(e.id)}>{e.name}</a><small>{e.edition}</small></th><td role="cell" data-label={t('Photo','फ़ोटो')}>{e.photo.spec}</td><td role="cell" data-label={t('Signature','हस्ताक्षर')}>{e.sign.spec}</td><td role="cell" data-label={t('Source','स्रोत')}><a href={e.sources[0][1]} target="_blank" rel="noopener noreferrer">{e.sources[0][0]}</a><small><time dateTime={e.checked}>{asDate(e.checked,t)}</time></small></td></tr>)}</tbody>
   </table></div></section>}
  {!q&&!filter&&!!dates.length&&<section className="ex-window"><h2><CalendarDays size={19}/>{t('Next four weeks','अगले चार हफ़्ते')}</h2>
  <div>{dates.map(e=><a key={e.id} href={link(e.id)}><span>{asDate(e.opens!,t)}</span><strong>{e.name}</strong><small>{e.id==='upsc'?t('Tentative notice','संभावित सूचना'):t('Applications open','आवेदन शुरू')}</small><ArrowRight size={17}/></a>)}</div></section>}
  <h2 className="ex-count" role="status">{q||filter?t('Matching guides','मिली हुई गाइड'):t('All guides','सभी गाइड')} <span>{hits.length}</span></h2>
  <div className="ex-directory-grid">{hits.map(e=><a className="ex-item" key={e.id} href={link(e.id)}>
    <div><small>{e.region}</small>{badge(e)}</div><h3>{e.name}<ArrowRight size={17}/></h3><p>{e.edition}</p>
    <span><Image size={15}/>{e.photo.spec}</span><span><PenLine size={15}/>{e.sign.spec}</span>
  </a>)}</div>
  {!hits.length&&<div className="empty"><p>{t('No match in this list. Try an acronym or clear your filters.','कोई परिणाम नहीं मिला। छोटा नाम खोजें या फ़िल्टर हटाएँ।')}</p><button className="button soft" onClick={()=>{type('');select(0)}}>{t('Show all guides','सभी गाइड देखें')}</button></div>}
 </div>
 const e=exam
 // Walk on from this entry so every guide receives links, same region first.
 const at=all.findIndex(a=>a.id===e.id),after=[...all.slice(at+1),...all.slice(0,at)]
 const related=[...after.filter(a=>a.region===e.region),...after.filter(a=>a.region!==e.region)].slice(0,4)
 return <article className="exam-detail">
  <div className="tool-guide ex-detail-title"><div><span className="ex-eyebrow"><GraduationCap size={18}/>{e.region} · {e.edition}</span>
    <h1>{examHead(e,t)}</h1><p className="ex-answer">{examAnswer(e,t)}</p><div className="ex-checked"><CheckCircle2 size={16}/>{t('Official sources checked','आधिकारिक स्रोत जाँचे')} <time dateTime={e.checked}>{asDate(e.checked,t)}</time>{badge(e)}</div>
  </div></div>
  {kitIds.includes(e.id)&&<nav className="pack-start">
   {e.id==='upsc'&&<a className="button primary" href={pathFor(lang,'upsc-triple-signature')}>{t('Make triple signature','तीन हस्ताक्षर बनाएँ')}</a>}
   <a className={'button '+(e.id==='upsc'?'soft':'primary')} href="#studio-pack">{t('Studio ZIP kit','स्टूडियो ZIP किट')}</a>
  </nav>}
  <div className="ex-layout"><div>
    {e.dateNote&&<p className="ex-date"><CalendarDays size={19}/>{e.dateNote}</p>}
    <table className="ex-table"><caption>{t('Requirements for this edition','इस संस्करण के नियम')}</caption>
     <thead><tr><th scope="col">{t('Item','वस्तु')}</th><th scope="col">{t('Format and size','फ़ॉर्मैट और साइज़')}</th></tr></thead>
     <tbody>{[e.photo,e.sign].map((a,i)=><tr key={i}><th scope="row">{i?<PenLine size={18}/>:<Image size={18}/>}{i?t('Signature','हस्ताक्षर'):t('Photo','फ़ोटो')}</th><td><strong>{a.spec}</strong><p>{a.note}</p></td></tr>)}
     {kitIds.includes(e.id)&&kitSlots(e,t).slice(2).map(s=><tr key={s.key}><th scope="row">{s.title}</th><td><strong>{specFor(s)}</strong>
     {s.dpi&&<p>{t('Preferred dimensions. Use your own clear scan.','सुझाया माप। अपना साफ़ स्कैन लगाएँ।')}</p>}</td></tr>)}
     </tbody>
    </table>
    <section className="ex-cite"><h2>{official}</h2><p>{t('FilePetal is independent. These rules apply to the listed edition and location. Check the latest notice before submitting.','FilePetal एक स्वतंत्र सेवा है। ये नियम बताए गए संस्करण और स्थान के हैं। जमा करने से पहले ताज़ा सूचना जाँचें।')}</p>
    <div>{e.sources.map(([label,url])=><a href={url} key={url} target="_blank" rel="noopener noreferrer">{label}<ExternalLink size={14}/></a>)}</div></section>
   </div>
   {tool(e)?<Maker exam={e} t={t}/>:<Checklist e={e} t={t} lang={lang}/>}
  </div>
  {kitIds.includes(e.id)&&<ExamKit key={e.id} exam={e} t={t} lang={lang}/>}
  <nav className="guide-links">
   {e.sign.recipe&&<a href={pathFor(lang,'signature-resizer')}><PenLine size={15}/>{t('Custom signature size','हस्ताक्षर का साइज़ खुद चुनें')}</a>}
   {related.map(a=><a key={a.id} href={link(a.id)}>{a.name}<ArrowRight size={15}/></a>)}<a href={pathFor(lang,'exams')}>{t('All exams','सभी परीक्षाएँ')}</a>
  </nav>
 </article>
}
