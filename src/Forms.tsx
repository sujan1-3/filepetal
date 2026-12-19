import {useState} from 'react'
import {Download,ExternalLink,FilePenLine,ShieldCheck} from 'lucide-react'
import type {Local,Tool,Output} from './catalog'
import {Guide} from './Guide'
import {Alert,Exports,Glyph} from './ui'
import {message} from './engine'
import type {Sheet} from './formEngine'
const records:Record<string,{source:string,link:string,pdf:string,when:string,start:number,pages:number[],edit:number[],issuer:string}>={
 'forms/w-9':{source:'https://www.irs.gov/forms-pubs/about-form-w-9',link:'https://www.irs.gov/pub/irs-pdf/fw9.pdf',pdf:'w9',when:'03/2024',start:1,pages:[1,2,3,4,5,6],edit:[1],issuer:'IRS'},
 'forms/ds-11':{source:'https://travel.state.gov/en/passports/apply/help/forms.html',link:'https://eforms.state.gov/Forms/ds11_pdf.PDF',pdf:'ds11',when:'04/2025',start:5,pages:[5,6],edit:[5,6],issuer:'U.S. Department of State'},
 'forms/1099-misc':{source:'https://www.irs.gov/forms-pubs/about-form-1099-misc',link:'https://www.irs.gov/pub/irs-pdf/f1099msc.pdf',pdf:'misc',when:'12/2026',start:4,pages:[4,5],edit:[4],issuer:'IRS'}
}
export function Forms({tool,t}:{tool:Tool,t:Local}){
 const r=records[tool.id],misc=r.pdf==='misc',pass=r.pdf==='ds11',url='/blanks/'+r.pdf+'.pdf'
 const [blank,source]=useState<Blob>(),[sheets,pages]=useState<Sheet[]>([]),[index,page]=useState(0),[zoom,magnify]=useState(100)
 const [data,store]=useState<Record<string,string>>({}),[out,result]=useState<Output[]>([]),[err,error]=useState(''),[busy,wait]=useState(false)
 const sheet=sheets[index]
 const count=Object.values(data).filter(v=>v.trim()).length
 function clear(){source(undefined);store({});pages([]);page(0);result([]);error('');magnify(100)}
 async function start(){
  wait(true);error('')
  try{
   const b=await (await fetch(url)).blob()
   pages(await (await import('./formEngine')).formPages(b,r.edit,t));source(b)
  }catch(e){error(message(e,t))}finally{wait(false)}
 }
 async function save(){
  if(!blank||!count)return
  wait(true);error('')
  try{
   const copy=await (await import('./formEngine')).filled(blank,sheets,data,r.pages,t)
   result([{blob:copy,name:tool.title+(misc?'-Copy-B':'')+'-print.pdf',info:t('Print copy · unsigned','प्रिंट कॉपी · बिना हस्ताक्षर')}])
  }catch(e){error(message(e,t))}finally{wait(false)}
 }
 return <><div className="page-head"><Glyph tool={tool}/><div><h1>{tool.title}</h1><p>{tool.description}</p></div></div>
 <div className="panel stack agency">
 <div className="title-row"><b>{r.issuer} · {t('Revision','संस्करण')} {r.when}</b><a className="text-btn" href={r.source} target="_blank" rel="noopener noreferrer">{t('Official instructions','आधिकारिक निर्देश')} <ExternalLink size={15}/></a></div>
 <p className="notice">{pass?t('Print single-sided on US Letter paper, portrait, at actual size. Leave the signature blank until an authorized agent asks you to sign. For the official Form Filler use the State Department link.','US Letter पर पोर्ट्रेट में मूल आकार में एक तरफ़ छापें। अधिकारी के कहने तक हस्ताक्षर न करें। सरकारी Form Filler के लिए विभाग का लिंक खोलें।'):misc?t('This editor makes recipient Copy B and its instructions only. Never print and file the red Copy A from the online PDF. Confirm the tax year and filing method with the IRS.','यहाँ केवल प्राप्तकर्ता की Copy B व निर्देश बनेंगे। ऑनलाइन PDF की लाल Copy A छापकर जमा न करें। IRS से वर्ष और तरीका जाँचें।'):t('Review the certification and any signature requirements. Return the form securely to the requester. Check the IRS page for the current edition.','प्रमाणन और हस्ताक्षर के नियम पढ़ें। जिसने फ़ॉर्म माँगा है उसे सुरक्षित तरीके से भेजें। IRS पर वर्तमान संस्करण जाँचें।')}</p>
 <div className="agency-buttons">{!blank&&<button className="button primary fill-open" onClick={start} disabled={busy}><FilePenLine size={18}/>{busy?t('Preparing…','तैयार हो रहा है…'):misc?t('Fill Copy B','Copy B भरें'):t('Fill form','फ़ॉर्म भरें')}</button>}
 <a className="button soft" download={tool.title+'-blank.pdf'} href={url}><Download size={16}/>{t('Download blank PDF','खाली PDF डाउनलोड करें')}</a>
 <a className="text-btn" href={r.link} target="_blank" rel="noopener noreferrer">{t('Agency PDF','सरकारी PDF')} <ExternalLink size={15}/></a></div>
 <span className="fine"><ShieldCheck size={17}/>{t('Local print copy only. No submission, autosave or electronic signature.','सिर्फ़ स्थानीय प्रिंट कॉपी। फ़ॉर्म जमा, ऑटोसेव या ई-हस्ताक्षर नहीं होता।')}</span></div>
 {!!sheet&&<div className="panel stack form-paper">
 <div className="title-row form-nav"><b>{misc?'Copy B':tool.title} · {index+1} / {sheets.length}</b>
 {sheets.length>1&&<button className="button soft" onClick={()=>page(index?0:1)}>{index?t('Previous page','पिछला पन्ना'):t('Next page','अगला पन्ना')}</button>}
 <button className="text-btn" onClick={()=>magnify(zoom===100?140:100)}>{zoom===100?t('Zoom in','बड़ा करें'):t('Reset zoom','ज़ूम रीसेट')}</button>
 <button className="text-btn" disabled={busy} onClick={clear}>{t('Clear and close','साफ़ कर बंद करें')}</button></div>
 <p className="note">{t('Type in the blue fields. Scroll across the form on a phone. Use Latin letters and check the downloaded copy for fit. Shading does not print.','नीले खानों में भरें। फ़ोन पर दाएँ-बाएँ स्क्रॉल करें। अंग्रेज़ी अक्षर लें और डाउनलोड की कॉपी जाँचें। नीलापन प्रिंट नहीं होगा।')}</p>
 <div className="form-scroll"><div className="field-page" style={{width:Math.round(875*zoom/100),height:Math.round(875*zoom/100*sheet.h/sheet.w)}}>
 <img alt={tool.title} src={sheet.src} width="100%" height="100%"/>
 {sheet.fields.map(f=>{
 const value=data[f.id]||'',scale=875*zoom/100/sheet.w
 const set=(v:string)=>{
  const updated={...data}
  if(f.group&&v)for(const other of sheet.fields)if(other.group===f.group)updated[other.id]=''
  updated[f.id]=v;store(updated);error('');result([])
 }
 const props={disabled:busy,'aria-label':f.label,title:f.label,style:{left:f.x*scale,top:f.y*scale,width:f.w*scale,height:f.h*scale,fontSize:Math.min(10,f.h*.72)*scale}}
 return f.check?<input key={f.id} {...props} type="checkbox" checked={!!value} onChange={e=>set(e.target.checked?'X':'')}/>:f.multi?<textarea key={f.id} {...props} autoComplete="off" spellCheck={false} maxLength={f.len||400} value={value} onChange={e=>set(e.target.value)}/>:<input key={f.id} {...props} type="text" autoComplete="off" spellCheck={false} maxLength={f.len||260} value={value} onChange={e=>set(e.target.value)}/>
 })}</div></div>
 <div className="title-row form-nav"><b>{count+t(' fields filled',' खाने भरे')}</b><button className="button primary form-save" disabled={!count||busy} onClick={save}>{t('Prepare print copy','प्रिंट कॉपी बनाएँ')}</button></div>
 </div>}
 <Alert text={err}/>{!!out.length&&<Exports sources={blank?[blank]:[]} t={t} results={out} onClear={clear}/>}
 <Guide id={tool.id} t={t}/></>
}
