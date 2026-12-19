import {useEffect,useState,useRef} from 'react'
import {Camera} from 'lucide-react'
import {accept,type Local,validType} from './catalog'
import {languages} from './ocr'
import {Field,Select} from './Workspace'
import {type ProductProps} from './ProductPage'
import {JobDesk,Secret} from './JobDesk'
import type {FlowSettings} from './workflow'
import {message} from './engine'
import {Alert} from './ui'

function Preview({files,replace,o,t}:{files:File[],replace:(a:File[])=>void,o:FlowSettings,t:Local}){
 const [i,set]=useState(0),[err,warn]=useState(''),ref=useRef<HTMLCanvasElement>(null)
 const page=Math.max(0,Math.min(i,files.length-1)),file=files[page]
 useEffect(()=>{
  let active=true
  warn('')
  if(!file||validType(file)==='pdf')return
  Promise.all([import('./workflow'),import('./labCore')]).then(async ([{scanned},{photo}])=>{
   const c=scanned(await photo(file,t,1000,true),o,t)
   if(active&&ref.current){
    const target=ref.current
    target.width=c.width;target.height=c.height
    target.getContext('2d')!.drawImage(c,0,0)
   }
   c.width=0
  }).catch(e=>{if(active)warn(message(e,t))})
  return()=>{active=false}
 },[file,o.crop,o.tone])
 return <>
  <label className="camera-button button soft" style={{position:'relative',cursor:'pointer'}}><Camera/>{t('Add camera page','कैमरे से पन्ना जोड़ें')}
   <input type="file" accept="image/*" capture="environment" style={{position:'absolute',inset:0,width:'100%',opacity:0,cursor:'pointer'}} onChange={e=>{const f=e.target.files?.[0];if(f){set(files.length);replace([...files,f])}e.target.value=''}}/></label>
  {files.length>1&&<Select label={t('Preview page','पन्ने की झलक')} value={String(page)} change={n=>set(+n)} opts={files.map((f,i)=>[String(i),(i+1)+' · '+f.name])}/>}
  {file&&validType(file)==='image'&&<canvas className="pack-preview" ref={ref}/>}
  <Alert text={err}/>
 </>
}
export function FlowDesk(props:Omit<ProductProps,'id'>&{id:ProductProps['id']|'scan-to-pdf'}){
 const {t,id}=props
 const flow=id==='workflows',notes=id==='notes-to-pdf-for-whatsapp'
 const [tone,tint]=useState(flow?'color':'clean'),[crop,auto]=useState(!flow)
 const [output,kind]=useState('pdf'),[limit,max]=useState(flow?200:notes?2000:0)
 const [ocr,read]=useState(flow),[language,lang]=useState('eng'),[protect,secure]=useState(false),[password,secret]=useState('')
 const asPdf=output==='pdf',o={tone,crop,output,limit,ocr:asPdf&&ocr,language,protect:asPdf&&protect,password,asPdf}
 return <JobDesk {...props} accepts={accept(flow||notes?undefined:'image')} formats={(flow||notes?'PDF · ':'')+'JPG, PNG, WebP'}
 action={flow?t('Run workflow','सभी चरण चलाएँ'):notes?t('Create notes PDF','नोट्स की PDF बनाएँ'):t('Export scan','स्कैन सेव करें')}
 disableNext={o.protect} onClear={()=>secret('')}
 preview={(files,replace)=><Preview files={files} replace={replace} t={t} o={o}/>}
 settings={<>
  {!flow&&!notes&&<Select label={t('Export','आउटपुट')} value={output} opts={[['pdf','PDF'],['docx','Word · DOCX'],['jpg',t('JPG per page','हर पन्ने की JPG')]]} change={kind}/>}
  <label className="pack-check"><input type="checkbox" checked={crop} onChange={e=>auto(e.target.checked)}/>{t('Auto-crop light paper on a dark surface','गहरे रंग की सतह पर हल्का पन्ना ऑटो क्रॉप करें')}</label>
  <Select label={t('Page appearance','पन्ने का रूप')} value={tone} opts={[['color',t('Original colour','मूल रंग')],['clean',t('Reduce shadows','छाया घटाएँ')],['gray',t('Grayscale','ग्रे')],['bw',t('Black and white','काला और सफ़ेद')]]} change={tint}/>
  {asPdf&&<><label className="pack-check"><input type="checkbox" checked={ocr} onChange={e=>read(e.target.checked)}/>{t('Make text searchable with OCR','OCR से टेक्स्ट खोजने योग्य बनाएँ')}</label>
  <Field label={t('Maximum KB · 0 for automatic','अधिकतम KB · स्वतः के लिए 0')} value={limit} min={0} max={100000} change={max}/>
  <div className="chips">{[200,500,1000,2000].map(n=><button key={n} type="button" className={limit===n?'selected':''} onClick={()=>max(n)}>{n} KB</button>)}</div></>}
  {(o.ocr||output==='docx')&&<Select label={t('Text language','टेक्स्ट की भाषा')} value={language} opts={languages} change={lang}/>}
  {asPdf&&<><label className="pack-check"><input type="checkbox" checked={protect} onChange={e=>secure(e.target.checked)}/>{t('Protect PDF with AES-256','AES-256 से PDF सुरक्षित करें')}</label>
  {protect&&<Secret create value={password} set={secret} t={t}/>}</>}
  {flow||notes?<p className="warning">{t('PDF pages become images. This removes original text selection, links, form fields and digital signatures. OCR adds a new text layer.','PDF के पन्ने इमेज बनेंगे। पुराने टेक्स्ट का चयन, लिंक, फ़ॉर्म व डिजिटल हस्ताक्षर हटेंगे। OCR नई टेक्स्ट परत जोड़ता है।')}</p>:<p className="note">{t('Check all four edges before exporting. Disable auto-crop if part of the page is missing.','सेव करने से पहले चारों किनारे जाँचें। कुछ कट जाए तो ऑटो क्रॉप बंद करें।')}</p>}
 </>}
 run={async(files,ctx)=>{const result=await (await import('./workflow')).flow(files,o,ctx);secret('');return result}}/>
}
