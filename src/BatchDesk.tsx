import {convertNewImage} from './ImageDesk'
import {krutiFile} from './KrutiDesk'
import {useState} from 'react'
import {catalog,accept,validType,type ID,type Output,heicAccept,stem} from './catalog'
import {JobDesk,type RunContext} from './JobDesk'
import type {ProductProps} from './ProductPage'
import {Select,Field} from './Workspace'
import {defaults,fail,runTool,message} from './engine'
import {officeInputs,officeFile,isOffice,shortcut} from './collections'
import {languages} from './ocr'
const actions:ID[]=['compress-image','compress-pdf','resize-image','signature-resizer','convert-image','images-to-pdf','pdf-to-jpg','pdf-to-png','split-pdf','repair-pdf','ocr-pdf','pdf-to-text','pdf-to-word','pdf-to-pptx','pdf-to-excel','word-to-pdf','excel-to-pdf','pptx-to-pdf','remove-metadata','krutidev-to-unicode']
type Options={width:number,height:number,min:number,max:number,unit:1000|1024,pad:boolean,language:string,quality:number}
async function one(f:File,id:ID,o:Options,ctx:RunContext):Promise<Output[]>{
 const {t,signal,status}=ctx
 const kind=validType(f),ext=officeInputs[id]
 if(isOffice(id)){
  if(ext?officeFile(f.name)!==id:kind!=='pdf')return fail(t('Wrong file format for this conversion.','इस टूल के लिए फ़ाइल फ़ॉर्मैट गलत है।'))
  const {defaults:base}=await import('./officeTypes')
  const j={id,t,file:f,o:{...base,mode:id==='pdf-to-pptx'?'image':ext==='docx'?'original':'editable'},progress:status,signal}
  return [ext?await (await import('./officeImport')).importOffice(j):await (await import('./officeExport')).exportOffice(j)]
 }
 if(id==='krutidev-to-unicode')return krutiFile(f,ctx)
 if(id==='repair-pdf')return [await (await import('./pdfOps')).runPdf(f,'repair','',t,signal)]
 if(id==='convert-image'&&!/\.hei[cf]$/i.test(f.name)){
  if(!kind&&!/\.(avif|jxl)$/i.test(f.name)||kind==='pdf')return fail(t('Choose a supported image.','समर्थित इमेज चुनें।'))
  return [await convertNewImage(f,o.quality,t)]
 }
 if(id==='pdf-to-text'||id==='ocr-pdf'||id==='remove-metadata'||id==='convert-image'){
  const {defaults:base,initDocs}=await import('./labCore')
  const labId=id==='convert-image'?'heic-to-jpg':id
  if(id==='pdf-to-text'&&kind!=='pdf'||id==='ocr-pdf'&&!kind)return fail(t('Choose a supported source.','सही फ़ाइल चुनें।'))
  const j:import('./labCore').Job={id:labId,t,signal,files:[f],docs:[],progress:status,o:{...base(labId,t),language:o.language,anon:false,quality:o.quality}}
  try{
   if(id==='remove-metadata'||id==='convert-image')return (await import('./photoTools')).photos(j)
   await initDocs(j)
   return await (await import('./readTools')).read(j)
  }finally{for(const d of j.docs)await d.loadingTask.destroy()}
 }
 const tool=shortcut(id)
 const settings=defaults(tool)
 settings.format=id==='pdf-to-png'?'png':'jpeg'
 settings.quality=o.quality
 if(['compress-image','compress-pdf','signature-resizer'].includes(id)){
  settings.kb=o.max;settings.minKB=o.min;settings.unit=o.unit;settings.allowPadding=o.pad
 }
 if(id==='resize-image'||id==='signature-resizer'){
  settings.width=o.width;settings.height=o.height;settings.mode='pad'
 }
 const results=await runTool(tool,[f],settings,t,(n,m)=>status(f.name+' · '+n+' / '+m))
 if(id==='images-to-pdf')results[0].name=stem(f.name)+'.pdf'
 return results
}
export function BatchDesk(props:ProductProps){
 const {t,initial}=props
 const first=initial[0],initialAction:ID=first?(officeFile(first.name)||(/\.(heic|heif|avif|jxl)$/i.test(first.name)||initial.some(f=>/\.(heic|heif|avif|jxl)$/i.test(f.name))?'convert-image':validType(first)==='pdf'?'compress-pdf':'compress-image')):'compress-image'
 const [id,action]=useState<ID>(initialAction)
 const [width,w]=useState(1200),[height,h]=useState(800),[max,cap]=useState(200),[min,low]=useState(0),[pad,padding]=useState(false),[unit,bytes]=useState<1000|1024>(1000)
 const [language,lang]=useState('eng'),[quality,q]=useState(90)
 const tools=catalog(t),range=['compress-pdf','compress-image','signature-resizer'].includes(id),ext=officeInputs[id]
 const formats=id==='convert-image'?accept('image')+','+heicAccept+',.avif,.jxl':id==='krutidev-to-unicode'?'.txt,.pdf':ext?ext==='xlsx'?'.xlsx,.xls':'.'+ext:accept(id==='ocr-pdf'?undefined:tools.find(a=>a.id===id)?.kind)
 const opts=actions.map(a=>[a,a==='convert-image'?t('HEIC, AVIF, JXL, WebP and more → JPG','HEIC, AVIF, JXL, WebP आदि → JPG'):tools.find(v=>v.id===a)!.title])
 return <JobDesk {...props} accepts={formats} formats={id==='convert-image'?'HEIC, HEIF, AVIF, JXL, JPG, PNG, WebP':formats.split(',').filter(v=>v.startsWith('.')).map(v=>v.slice(1).toUpperCase()).join(' · ')}
 action={t('Run batch','बैच शुरू करें')} settings={<>
  <Select label={t('One action per file','हर फ़ाइल पर एक काम')} value={id} opts={opts} change={v=>{
   action(v as ID);low(0);cap(v==='signature-resizer'?20:200);w(v==='signature-resizer'?140:1200);h(v==='signature-resizer'?60:800);padding(false)
  }}/>
  {range&&<><div className="proof-pairs"><Field label={t('Minimum KB','न्यूनतम KB')} value={min} min={0} change={low}/><Field label={t('Maximum KB','अधिकतम KB')} value={max} max={100000} change={cap}/></div>
  <Select label={t('Bytes per KB','प्रति KB बाइट')} value={String(unit)} opts={[['1000','1,000'],['1024','1,024']]} change={v=>bytes(v==='1024'?1024:1000)}/>
  {id!=='compress-pdf'&&min>0&&<label className="pack-check"><input type="checkbox" checked={pad} onChange={e=>padding(e.target.checked)}/>{t('Allow JPG padding to reach the minimum','न्यूनतम के लिए JPG पैडिंग जोड़ें')}</label>}</>}
  {['resize-image','signature-resizer'].includes(id)&&<><div className="proof-pairs"><Field label={t('Width · px','चौड़ाई · px')} value={width} change={w}/><Field label={t('Height · px','ऊँचाई · px')} value={height} change={h}/></div>
   <p className="note">{t('Keep proportions and add white margins as needed.','अनुपात रखें और ज़रूरत पर सफ़ेद किनारे लगाएँ।')}</p></>}
  {id==='ocr-pdf'&&<Select label={t('OCR language','OCR भाषा')} value={language} change={lang} opts={languages}/>}
  {['convert-image','resize-image','remove-metadata'].includes(id)&&<label className="field">{t('JPG quality','JPG गुणवत्ता')} · {quality}%<input type="range" min={40} max={100} value={quality} onChange={e=>q(+e.target.value)}/></label>}
  {id==='compress-pdf'&&<p className="warning">{t('Pages can become images. Text selection, links, form fields and digital signatures can be lost.','पन्ने इमेज बन सकते हैं। टेक्स्ट चयन, लिंक, फ़ॉर्म और डिजिटल हस्ताक्षर हट सकते हैं।')}</p>}
  <p className="note">{t('For signatures, visual edits or custom settings, open that tool and use Batch mode to review one job at a time.','हस्ताक्षर, संपादन या अलग सेटिंग के लिए संबंधित टूल खोलें और बैच मोड में हर फ़ाइल जाँचें।')}</p>
 </>}
 run={async(files,ctx)=>{
  const outputs:Output[]=[],errors:string[]=[]
  for(const [i,f] of files.entries()){
   ctx.signal.throwIfAborted()
   ctx.status((i+1)+' / '+files.length+' · '+f.name)
   try{outputs.push(...await one(f,id,{width,height,min,max,unit,pad,language,quality},ctx))}
   catch(e){errors.push(f.name+' · '+message(e,t))}
  }
  if(!outputs.length)return fail(errors.slice(0,3).join(' · ')||t('No matching files.','मिलती फ़ाइलें नहीं मिलीं।'))
  if(errors.length)outputs.push({name:'skipped.txt',blob:new Blob([errors.join('\n')],{type:'text/plain'}),notice:errors.length+t(' files skipped. Read this list before submitting.',' फ़ाइलें छूटीं। जमा करने से पहले सूची पढ़ें।')})
  return outputs
 }}/>
}
