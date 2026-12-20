import {BatchCollect} from './BatchArea'
import {categoryFor} from './directoryGroups'
import {SizeResult,type SizeLimit} from './SizeResult'
import './results.css'
import {Fragment,createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react'
import {LockKeyhole,UnlockKeyhole,Wrench,CalendarDays,IdCard,Eraser,Languages,Film,MessagesSquare,Workflow,FileType2,Presentation,Table2,ImagePlus,FileMinus2,ClipboardList,ReceiptText,FileText,Images,Image,ImageDown,Layers3,Blend,Shrink,Expand,Scissors,Crop,PenLine,Repeat,LayoutGrid,ScanFace,ShieldCheck,Upload,Download,FileArchive,X,LoaderCircle,CheckCircle2,TriangleAlert,FileImage,Files,ZoomIn,ZoomOut,ChevronLeft,ChevronRight,Eye,BookUser,FilePenLine,Stamp,ListOrdered,ScanText,EyeOff,CopyCheck,PackageOpen,ScanSearch,BookOpen,Shuffle,BookCopy,TextSelect,ListChecks,MapPinOff,Grid2X2,ScanLine,ImagePlay} from 'lucide-react'
import {type Local,type Tool,type Output,accept,size} from './catalog'
import {archive,saveAs,message} from './engine'
import {officeFile} from './collections'

export function Mark(){return <span className="brand"><img src="/petal.svg" width={36} height={36} alt=""/>FilePetal</span>}
export const Chain=createContext<((a:File[])=>void)|null>(null)
const symbols={ZoomIn,LockKeyhole,UnlockKeyhole,Wrench,CalendarDays,IdCard,Eraser,Languages,Film,MessagesSquare,Workflow,FileType2,Presentation,Table2,ImagePlus,Files,FileMinus2,ClipboardList,BookUser,ReceiptText,ScanText,EyeOff,CopyCheck,PackageOpen,ScanSearch,BookOpen,Shuffle,BookCopy,TextSelect,ListChecks,MapPinOff,Grid2X2,ScanLine,ImagePlay,passport:BookUser,editor:FilePenLine,watermark:Stamp,numbers:ListOrdered,compress:Shrink,picture:Image,merge:Layers3,resize:Expand,split:Scissors,imagepdf:ImageDown,pages:Images,crop:Crop,organize:LayoutGrid,convert:Repeat,sign:PenLine,portrait:ScanFace}
export function Glyph({tool}:{tool:Tool}){
 const Icon=symbols[tool.glyph]||Blend
 return <span className="glyph" data-category={categoryFor(tool.id)} aria-hidden="true"><Icon size={18} strokeWidth={1.5}/></span>
}
export function Drop({t,accepts=accept(),onFiles,multiple=true,home=false,children,compact=false,disabled=false}:{t:Local,accepts?:string,onFiles:(files:File[])=>void,multiple?:boolean,home?:boolean,children?:ReactNode,compact?:boolean,disabled?:boolean}){
 const ref=useRef<HTMLInputElement>(null)
 const [over,set]=useState(false)
 return <div className={'drop '+(over?'over ':'')+(compact?'compact ':'')+(home?'home-drop':'tool-drop')}
 onDragOver={e=>{e.preventDefault();if(!disabled)set(true)}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))set(false)}} onDrop={e=>{e.preventDefault();set(false);if(!disabled&&e.dataTransfer.files.length)onFiles(Array.from(e.dataTransfer.files))}} onClick={e=>{if(!disabled&&!(e.target as HTMLElement).closest('button,input,a'))ref.current?.click()}}>
 <input hidden type="file" ref={ref} accept={accepts} multiple={multiple} onChange={e=>{const f=Array.from(e.target.files||[]);e.target.value='';if(f.length)onFiles(f)}}/>
 {!compact&&!home&&<span className="drop-icon" aria-hidden="true">
  <svg viewBox="0 0 104 82" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
   <g transform="rotate(-13 40 41)">
    <rect x="13" y="14" width="49" height="59" rx="7" fill="#e3defe" stroke="#b3a2f3"/>
    <path d="M22 29h24M22 36h17M22 43h20" stroke="#a597de"/>
   </g>
   <g transform="rotate(7 57 38)">
    <path d="M33 11a7 7 0 0 1 7-7h26l17 17v43a7 7 0 0 1-7 7H40a7 7 0 0 1-7-7Z" fill="white" stroke="#9175ef"/>
    <path d="M66 5v10a6 6 0 0 0 6 6h10" stroke="#9175ef" fill="#eee9ff"/>
    <rect x="43" y="29" width="29" height="23" rx="4" fill="#f3f0ff" stroke="#8667e0"/>
    <path d="m44 46 7-6 6 5 7-7 7 6" stroke="#8667e0"/>
    <circle cx="53" cy="35" r="2.5" fill="#8667e0"/>
   </g>
   <circle cx="80" cy="63" r="15" fill="currentColor" stroke="white" strokeWidth="3"/>
   <path d="M80 69V57m-5 5 5-5 5 5" stroke="white" strokeWidth="2.4"/>
  </svg>
 </span>}
 <div className="drop-row"><button className={compact?'button soft':'button primary choose'} disabled={disabled} onClick={()=>ref.current?.click()}><Upload size={compact?17:20} strokeWidth={2.15}/>{compact?t('Add files','फ़ाइलें जोड़ें'):multiple?t('Choose files','फ़ाइलें चुनें'):t('Choose a file','फ़ाइल चुनें')}</button>
 <span className="drag">{multiple?t('or drop them here','या यहाँ छोड़ें'):t('or drop it here','या यहाँ छोड़ें')}</span></div>
 {children}
 </div>
}
export function Layer({title,close,t,children}:{title:string,close:()=>void,t:Local,children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=ref.current!;el.showModal();document.body.classList.add('locked');return()=>{el.close();document.body.classList.remove('locked')}},[])
 return <dialog ref={ref} aria-labelledby="modalTitle" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
  <div className="inside"><div className="title-row"><h2 id="modalTitle">{title}</h2><button onClick={close} className="round" aria-label={t('Close','बंद करें')}><X size={20}/></button></div>{children}</div>
 </dialog>
}
export function Info({privacy,t}:{privacy:boolean,t:Local}){
 const sections=privacy?[
 [t('Files stay on your device','फ़ाइलें आपके डिवाइस पर रहती हैं'),t('Your browser reads and processes the files you select. No file content or filenames are sent to FilePetal. The host serves the app, fonts, OCR data and processing libraries and receives ordinary page requests.','चुनी हुई फ़ाइलों को आपका ब्राउज़र ही पढ़ता और बदलता है। FilePetal को फ़ाइलें या उनके नाम नहीं भेजे जाते। ऐप, फ़ॉन्ट, OCR डेटा और लाइब्रेरी लोड करने के लिए सामान्य वेब अनुरोध होते हैं।')],
 [t('You control what stays','आप तय करें कि क्या सहेजना है'),t('This browser can remember favorites, Studio templates, snowfall and your analytics choice. You can change your choice in Analytics settings at the bottom of the page. On a shared device, remove your downloads separately.','यह ब्राउज़र पसंदीदा टूल, स्टूडियो टेम्पलेट, बर्फ़बारी और एनालिटिक्स की पसंद याद रख सकता है। पेज के नीचे एनालिटिक्स सेटिंग में अपनी पसंद बदलें। साझा डिवाइस पर डाउनलोड की गई फ़ाइलें अलग से हटाएँ।')],
 [t('Check the final copy','अंतिम कॉपी जाँचें'),t('Changing a PDF can invalidate signatures. Some tools keep the original metadata. Check readability, dimensions and the receiving site’s rules before submitting.','PDF में बदलाव से डिजिटल हस्ताक्षर अमान्य हो सकते हैं। कुछ टूल मूल मेटाडेटा रख सकते हैं। जमा करने से पहले स्पष्टता, आकार और वेबसाइट के नियम जाँचें।')]
 ]:[
 [t('Choose a file or a tool','फ़ाइल या टूल चुनें'),t('Drop a PDF, HEIC, JPG, PNG or WebP on the home page to see compatible tools. You can also pick a tool first and try the sample.','मुखपृष्ठ पर PDF, HEIC, JPG, PNG या WebP डालें। उसके अनुसार टूल दिखेंगे। आप पहले टूल चुनकर नमूना भी आज़मा सकते हैं।')],
 [t('Set your requirements','अपनी ज़रूरत चुनें'),t('Set a size limit, select pages or adjust the crop. To prepare several different documents together, open Studio.','साइज़ सीमा दें, पन्ने चुनें या फ़ोटो काटें। कई अलग दस्तावेज़ एक साथ तैयार करने के लिए Studio खोलें।')],
 [t('Check and download','जाँचें और डाउनलोड करें'),t('Review the results, then save a copy or download a ZIP. The original files are unchanged. All tools and forms are free. FilePetal adds no branding.','नतीजे जाँचें और कॉपी या ZIP डाउनलोड करें। मूल फ़ाइल नहीं बदलती। सभी टूल और फ़ॉर्म मुफ़्त हैं। FilePetal अपना नाम नहीं लगाता।')]
 ]
 return <div className="explainer">{sections.map(([h,b])=><div key={h}>{privacy?<ShieldCheck/>:<CheckCircle2/>}<div><h3>{h}</h3><p>{b}</p></div></div>)}</div>
}
export function Alert({text}:{text:string}){return text?<div className="alert" role="alert"><TriangleAlert size={18}/>{text}</div>:null}
export function Thumb({file,alt=''}:{file:Blob,alt?:string}){
 const [url,set]=useState('')
 useEffect(()=>{const u=URL.createObjectURL(file);set(u);return()=>URL.revokeObjectURL(u)},[file])
 return url?<img src={url} alt={alt}/>:null
}
export function FileSymbol({file}:{file:Blob}){
 return file.type.startsWith('image/')?<div className="thumbnail"><Thumb file={file}/></div>:file.type==='application/pdf'?<FileText className="pdficon"/>:<FileImage/>
}
function Review({file,t,close}:{file:Output,t:Local,close:()=>void}){
 const [page,flip]=useState(1),[total,pages]=useState(1),[zoom,setZoom]=useState(100)
 const [data,src]=useState(''),[err,setErr]=useState('')
 const pdf=file.blob.type==='application/pdf'
 const scroller=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  let current=true,url=''
  src('');setErr('');scroller.current?.scrollTo(0,0)
  async function load(){
    let blob=file.blob
    if(pdf){
      const mod=await import('./pdf')
      const info=await mod.readPage(blob,page,t)
      if(!current)return
      pages(info.total);blob=info.blob
    }
    if(current){url=URL.createObjectURL(blob);src(url)}
  }
  load().catch(e=>{if(current)setErr(message(e,t))})
  return()=>{current=false;if(url)URL.revokeObjectURL(url)}
 },[file,page])
 return <Layer close={close} t={t} title={t('Check your file','फ़ाइल जाँचें')}>
  <div className="review">
  <p className="reviewname">{file.name} · {size(file.blob.size)} {file.info&&' · '+file.info}</p>
  <div className="review-controls">
   {pdf&&<div><button className="round" disabled={page<=1} aria-label={t('Previous page','पिछला पन्ना')} onClick={()=>flip(page-1)}><ChevronLeft size={18}/></button> {page} / {total} <button className="round" disabled={page>=total} aria-label={t('Next page','अगला पन्ना')} onClick={()=>flip(page+1)}><ChevronRight size={18}/></button></div>}
   <div><button className="round" disabled={zoom<=100} aria-label={t('Zoom out','छोटा करें')} onClick={()=>setZoom(zoom-50)}><ZoomOut size={18}/></button> {zoom}% <button className="round" disabled={zoom>=300} aria-label={t('Zoom in','बड़ा करें')} onClick={()=>setZoom(zoom+50)}><ZoomIn size={18}/></button></div>
  </div>
  <div ref={scroller} className="review-box">{err?<Alert text={err}/>:data?<img alt={t('Output preview','अंतिम फ़ाइल')} src={data} style={{width:zoom+'%'}}/>:<LoaderCircle className="spin"/>}</div>
  <button className="button primary full" onClick={()=>saveAs(file.blob,file.name)}><Download size={18}/>{t('Download','डाउनलोड')}</button>
  </div>
 </Layer>
}
export function Exports({t,results,sources,limits,disableNext=false,report,zipName,onClear}:{t:Local,results:Output[],sources:Blob[],limits?:SizeLimit[],disableNext?:boolean,report?:string,zipName?:string,onClear:()=>void}){
 const [busy,set]=useState(false),[err,error]=useState('')
 const [review,view]=useState<Output|null>(null)
 const next=useContext(Chain)
 const inputBytes=sources.reduce((sum,source)=>sum+source.size,0)
 const each=!!limits?.length
 const usable=results.filter(r=>r.blob.type==='application/pdf'||r.blob.type.startsWith('image/')||!!officeFile(r.name))
 const [selected,select]=useState('0')
 const filesToUse=selected==='all'?usable:usable.slice(+selected,+selected+1)
 const ref=useRef<HTMLDivElement>(null)
 useEffect(()=>{ref.current?.focus({preventScroll:true});ref.current?.scrollIntoView({block:'nearest'})},[results])
 return <div className="exports panel" ref={ref} tabIndex={-1}>
 <div className="title-row"><h2 className="ready"><CheckCircle2 size={24}/>{t('Ready to download','डाउनलोड के लिए तैयार')}</h2><button type="button" className="text-btn" onClick={onClear}>{t('Start over','फिर शुरू करें')}</button></div>
 {!each&&inputBytes>0&&<SizeResult t={t} before={inputBytes} after={results.reduce((sum,r)=>sum+r.blob.size,0)} total={sources.length>1||results.length>1}/>}
 <div className="results">{results.map((r,i)=><Fragment key={r.name}>
 {each&&<SizeResult t={t} before={results.length===sources.length?sources[i].size:inputBytes} after={r.blob.size} limit={limits[i]||limits[0]}/>}
 <div className="file-row"><FileSymbol file={r.blob}/><div className="grow"><b>{r.name}</b><small>{size(r.blob.size)}{r.info?' · '+r.info:''}</small>{r.notice&&<small>{r.notice}</small>}</div>
 {!disableNext&&(r.blob.type.startsWith('image/')||r.blob.type==='application/pdf')&&<button className="round preview-file" onClick={()=>view(r)} title={t('Preview','देखें')} aria-label={t('Preview ','देखें ')+r.name}><Eye size={20}/></button>}
 <button className={'button '+(results.length>1?'soft':'primary')} onClick={()=>saveAs(r.blob,r.name)} aria-label={t('Download ','डाउनलोड ')+r.name}><Download size={17}/><span>{t('Download','डाउनलोड')}</span></button></div></Fragment>)}</div>
 {(results.length>1||report)&&<button className="button primary full" disabled={busy} onClick={async()=>{set(true);error('');try{await archive(results,zipName,report)}catch(e){error(message(e,t))}finally{set(false)}}}>{busy?<LoaderCircle className="spin"/>:<FileArchive size={19}/>}{report?t('Download ZIP with report','रिपोर्ट सहित ZIP डाउनलोड करें'):t('Download all as ZIP','सभी की ZIP डाउनलोड करें')}</button>}
 <BatchCollect t={t} results={results} report={report}/>
 <Alert text={err}/>
 {!disableNext&&next&&usable.length>0&&<div className="chain"><div><strong>{t('Keep working','आगे काम करें')}</strong><p className="note">{t('Pass the result directly to another tool on this device.','नतीजे को इसी डिवाइस पर दूसरे टूल में खोलें।')}</p></div>
 {usable.length>1&&<label className="field"><select aria-label={t('Choose a result','नतीजा चुनें')} value={selected} onChange={e=>select(e.target.value)}>{usable.map((f,i)=><option value={i} key={i}>{f.name}</option>)}{usable.length<=30&&<option value="all">{t('All results','सभी नतीजे')}</option>}</select></label>}
 <button className="button soft" disabled={!filesToUse.length} onClick={()=>next(filesToUse.map(r=>new File([r.blob],r.name,{type:r.blob.type})))}><Layers3 size={17}/>{filesToUse.length===1&&officeFile(filesToUse[0].name)?t('Convert back to PDF','फिर से PDF बनाएँ'):t('Choose next tool','अगला टूल चुनें')}</button></div>}
 {review&&<Review t={t} file={review} close={()=>view(null)}/>}
 </div>
}
