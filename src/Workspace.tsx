import {useEffect,useState,useRef} from 'react'
import {Trash2,RotateCw,Undo2,Plus,ChevronLeft,ChevronRight,ShieldCheck,LoaderCircle,FileCheck2,SlidersHorizontal,FlaskConical,Info} from 'lucide-react'
import {accept,catalog,kindCheck,size,type Tool,type Local,type Output,type ID} from './catalog'
import {SizeResult} from './SizeResult'
import {SizeTargetError,defaults,runTool,openImage,frame,message,sample,encode,type Config} from './engine'
import {Drop,Glyph,Alert,Exports,FileSymbol} from './ui'
import {oneOnly} from './App'
import {Guide} from './Guide'
import {matching,shortcut} from './collections'
import {jpgWithDensity} from './jpgSize'
import {SizeControls,sizePreset,sizeControl} from './SizeControls'

export function Field({label,value,change,min=1,max=10000,hint}:{label:string,value:number,change:(v:number)=>void,min?:number,max?:number,hint?:string}){
 return <label className="field">{label}<input type="number" required value={value||(min===0?0:'')} min={min} max={max} inputMode="numeric" step="1" placeholder={hint} onChange={e=>change(Number(e.target.value))}/></label>
}
export function Select({label,value,opts,change}:{label:string,value:string,opts:string[][],change:(v:string)=>void}){
 return <label className="field">{label}<select value={value} onChange={e=>change(e.target.value)}>{opts.map(([id,s])=><option value={id} key={id}>{s}</option>)}</select></label>
}
function Slider({label,value,change,min=0,max=100,unit='%'}:{label:string,value:number,change:(v:number)=>void,min?:number,max?:number,unit?:string}){
 return <label className="field"><span className="title-row">{label}<output>{value}{unit}</output></span><input type="range" min={min} max={max} step={1} value={value} onChange={e=>change(Number(e.target.value))}/></label>
}
const printPixels=({cmWidth,cmHeight,dpi}:Config)=>({
 width:Math.round(cmWidth*dpi/2.54),height:Math.round(cmHeight*dpi/2.54)
})
function PrintSize({o,t,update}:{o:Config,t:Local,update:(c:Partial<Config>)=>void}){
 const change=(patch:Partial<Config>)=>update({...patch,...printPixels({...o,...patch})})
 return <>
  <div className="fields">
   <label className="field">{t('Width (cm)','चौड़ाई (सेमी)')}<input type="number" inputMode="decimal" required min=".01" max="500" step=".01" value={o.cmWidth||''} onChange={e=>change({cmWidth:Number(e.target.value)})}/></label>
   <label className="field">{t('Height (cm)','ऊँचाई (सेमी)')}<input type="number" inputMode="decimal" required min=".01" max="500" step=".01" value={o.cmHeight||''} onChange={e=>change({cmHeight:Number(e.target.value)})}/></label>
  </div>
  <Field label={t('Resolution (DPI)','रिज़ॉल्यूशन (DPI)')} value={o.dpi} min={1} max={1200} change={dpi=>change({dpi})}/>
  <output className="print-output" aria-live="polite">{o.width} × {o.height} px · JPG · {o.dpi} DPI</output>
  <Select label={t('Fit','आकार')} value={o.mode} opts={[['pad',t('Keep whole image with padding','पूरी इमेज रखें, खाली किनारे जोड़ें')],['fill',t('Crop to exact size','सही आकार में काटें')]]} change={mode=>update({mode})}/>
  <p className="note">{t('Print at actual size. Some apps ignore the DPI stored in the JPG.','वास्तविक आकार में प्रिंट करें। कुछ ऐप JPG का DPI नहीं पढ़ते।')}</p>
 </>
}
function ConfigPanel({id,toolId,t,o,update,count}:{id:ID,toolId:ID,t:Local,o:Config,update:(c:Partial<Config>)=>void,count:number}){
 const cm=toolId==='resize-image-in-cm'
 const isPhoto=id==='photo',isCrop=id==='crop-image',isResize=id==='resize-image',isPDF=id==='compress-pdf'
 return <>
 {(isResize||isPhoto||isCrop)&&<>
   {isPhoto&&<div className="chips">{[[350,450],[600,600],[200,230]].map(([w,h])=><button type="button" key={w} className={o.width===w&&o.height===h?'selected':''} onClick={()=>update({width:w,height:h})}>{w} × {h}</button>)}</div>}
   {cm?<PrintSize o={o} update={update} t={t}/>:<div className="fields"><Field label={t('Width (px)','चौड़ाई (px)')} value={o.width} change={width=>update({width})}/><Field label={t('Height (px)','ऊँचाई (px)')} value={o.height} change={height=>update({height})}/></div>}
   {isResize&&!cm&&<Select label={t('Fit','आकार')} value={o.mode} opts={[['fit',t('Fit inside the box','सीमा में फ़िट करें')],['pad',t('Exact size with padding','खाली किनारों सहित सही आकार')],['fill',t('Crop to exact size','सही आकार में काटें')]]} change={mode=>update({mode})}/>}
   {(isPhoto||isCrop||o.mode==='fill')&&<>
     {!isResize&&<Slider label={t('Zoom','ज़ूम')} min={100} max={350} value={o.zoom} change={zoom=>update({zoom})}/>}
     <Slider label={t('Horizontal position','दाएँ या बाएँ')} value={o.x} change={x=>update({x})}/>
     <Slider label={t('Vertical position','ऊपर या नीचे')} value={o.y} change={y=>update({y})}/>
   </>}
 </>}
 {isPhoto&&<>
   <p className="note">{t('Exact dimensions, JPG output. Check framing and legibility against your form.','तय पिक्सेल में JPG बनेगी। फ़ॉर्म के अनुसार फ़ोटो जाँचें।')}</p>
 </>}
 {sizeControl(id)&&<SizeControls toolId={toolId} o={o} t={t} update={update} pages={count}/>}
 {id==='compress-image'&&<p className="note">{t('Exports a JPG on white. Dimensions may shrink to meet the limit.','सफ़ेद पृष्ठभूमि वाली JPG बनेगी। सीमा के लिए पिक्सेल घट सकते हैं।')}</p>}
 {id==='signature-resizer'&&<>
  <label className="size-option"><input type="checkbox" checked={o.trimInk} onChange={e=>update({trimInk:e.target.checked})}/>{t('Remove paper shadows and trim blank edges','कागज़ की परछाई और खाली किनारे हटाएँ')}</label>
  {o.trimInk&&<Slider label={t('Ink sensitivity','स्याही की संवेदनशीलता')} value={o.threshold} min={40} max={250} unit="" change={threshold=>update({threshold})}/>}
  <p className="note">{t('Check fine strokes in the preview. Turn off trimming to keep the whole original.','झलक में बारीक रेखाएँ जाँचें। पूरी मूल इमेज रखने के लिए किनारे काटना बंद करें।')}</p>
  {o.minKB>0&&<label className="size-option"><input type="checkbox" checked={o.allowPadding} onChange={e=>update({allowPadding:e.target.checked})}/>{t('Allow blank JPEG comments if needed to reach the minimum. Some forms strip or reject them.','न्यूनतम साइज़ के लिए ज़रूरत पड़ने पर खाली JPEG टिप्पणियाँ जोड़ें। कुछ फ़ॉर्म इन्हें हटा या अस्वीकार कर सकते हैं।')}</label>}
 </>}
 {id==='signature'&&<>
 <Slider label={t('Ink sensitivity','स्याही की संवेदनशीलता')} min={40} max={250} value={o.threshold} unit="" change={threshold=>update({threshold})}/>
 <Select label={t('Background','पृष्ठभूमि')} opts={[['clear',t('Transparent PNG','पारदर्शी PNG')],['white',t('White JPG','सफ़ेद JPG')]]} value={o.transparent?'clear':'white'} change={v=>update({transparent:v==='clear'})}/>
 <p className="note">{t('Use dark ink on plain paper. Check that no strokes are missing before use.','सादे कागज़ पर गहरी स्याही इस्तेमाल करें। कोई रेखा छूटी न हो, जाँच लें।')}</p>
 </>}
 {(id==='convert-image'||isResize||isCrop||id==='pdf-to-images')&&<>
 {!cm&&<Select label={t('Output format','आउटपुट फ़ॉर्मैट')} opts={id==='pdf-to-images'?[['jpeg','JPG'],['png','PNG']]:[['jpeg','JPG'],['png','PNG'],['webp','WebP']]} value={o.format} change={v=>update({format:v as Config['format']})}/>}
 {id!=='pdf-to-images'&&o.format!=='png'&&<Slider label={t('Quality','गुणवत्ता')} min={20} value={o.quality} change={quality=>update({quality})}/>}
 </>}
 {id==='images-to-pdf'&&<Select label={t('Page size','पन्ने का आकार')} opts={[['A4','A4'],['letter','US Letter'],['fit',t('Match each photo','हर फ़ोटो के अनुसार')]]} value={o.layout} change={layout=>update({layout})}/>}
 {isPDF&&<>
 <Select label={t('Compression','कंप्रेशन')} opts={[['82',t('Light · sharper detail','हल्का · ज़्यादा स्पष्ट')],['62',t('Balanced','संतुलित')],['40',t('Strong · smaller files','अधिक · छोटी फ़ाइल')]]} value={String(o.quality)} change={v=>update({quality:Number(v)})}/>
 <p className="notice"><Info size={17}/>{t('Best for scans. Compression turns pages into images. Selectable text, links, forms and digital signatures may be lost.','स्कैन के लिए उपयोगी। पन्ने इमेज बनेंगे। टेक्स्ट चयन, लिंक, फ़ॉर्म और डिजिटल हस्ताक्षर हट सकते हैं।')}</p>
 </>}
 {(id==='split-pdf'||id==='pdf-to-images')&&<>
 <label className="field">{t('Page range','पन्ने चुनें')}{count>0?' (1–'+count+')':''}<input value={o.pages} placeholder={t('All pages','सभी पन्ने')} onChange={e=>update({pages:e.target.value})}/><small>{t('Use commas and ranges, e.g. 1, 3-5.','कॉमा और रेंज दें, जैसे 1, 3-5।')}</small></label>
 {id==='split-pdf'?<Select label={t('Save as','ऐसे सेव करें')} opts={[['each',t('One PDF per page','हर पन्ने की अलग PDF')],['together',t('One PDF with selected pages','चुने हुए पन्नों की एक PDF')]]} value={o.split} change={split=>update({split})}/>:<Select label={t('Resolution','रिज़ॉल्यूशन')} opts={[['1','72 DPI'],['1.5','108 DPI'],['2','144 DPI'],['3','216 DPI']]} value={String(o.scale)} change={v=>update({scale:Number(v)})}/>}
 </>}
 {(id==='merge-pdf'||id==='images-to-pdf')&&<p className="note">{t('Files are combined in the order shown. Use the controls beside each file to move it.','फ़ाइलें इसी क्रम में जुड़ेंगी। क्रम बदलने के लिए हर फ़ाइल के पास दिए बटन इस्तेमाल करें।')}</p>}
 {id==='organize-pdf'&&<p className="note">{t('Use the controls under each page to move, rotate or remove it. Changes only apply to the copy.','हर पन्ने के नीचे दिए बटन से उसे आगे या पीछे करें, घुमाएँ या हटाएँ। सिर्फ़ कॉपी बदलेगी।')}</p>}
 </>
}

function Preview({file,id,t,o}:{file:File,id:ID,t:Local,o:Config}){
 const [bmp,set]=useState<ImageBitmap>(),[problem,error]=useState(''),[info,dimensions]=useState('')
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
   let used:ImageBitmap|undefined,active=true
   openImage(file,t).then(b=>{if(active){used=b;set(b)}else b.close()}).catch(e=>{if(active)error(message(e,t))})
   return()=>{active=false;used?.close()}
 },[file])
 useEffect(()=>{
   if(!bmp||!ref.current)return
   let timer=window.setTimeout(()=>{
    if(!ref.current)return
    const c=ref.current
    try{
     const source=frame(bmp,o,id,t),k=Math.min(1,750/Math.max(source.width,source.height))
     c.width=Math.max(1,Math.round(source.width*k));c.height=Math.max(1,Math.round(source.height*k))
     c.getContext('2d')!.drawImage(source,0,0,c.width,c.height)
     dimensions(source.width+' × '+source.height+' px')
     source.width=0;error('')
    }catch(e){c.width=0;error(message(e,t))}
   },95)
   return()=>clearTimeout(timer)
 },[bmp,o,id])
 return <div className="preview"><canvas ref={ref} aria-label={t('Image preview','इमेज का पूर्वावलोकन')}/>{problem?<Alert text={problem}/>:<span>{info}</span>}</div>
}
function move<T>(items:T[],index:number,shift:number){const a=[...items];a.splice(index+shift,0,...a.splice(index,1));return a}
function Sorter({i,count,t,sort,del,removed,rotate}:{i:number,count:number,t:Local,sort:(shift:number)=>void,del:()=>void,removed?:boolean,rotate?:()=>void}){
 return <div className="sorter"><button type="button" disabled={!i||removed} className="round" aria-label={t('Move earlier','पहले रखें')} onClick={()=>sort(-1)}><ChevronLeft size={17}/></button><button type="button" disabled={i===count-1||removed} className="round" aria-label={t('Move later','बाद में रखें')} onClick={()=>sort(1)}><ChevronRight size={17}/></button>
 {rotate&&<button type="button" disabled={removed} className="round" aria-label={t('Rotate','घुमाएँ')} onClick={rotate}><RotateCw size={16}/></button>}
 <button type="button" className="round remove" aria-label={removed?t('Restore','वापस लाएँ'):t('Remove','हटाएँ')} onClick={del}>{removed?<Undo2 size={16}/>:<Trash2 size={16}/>}</button></div>
}
const start=(id:ID)=>({...defaults(id),...(id==='compress-pdf'?{quality:62}:{})})
export function Workspace({initial,tool,t,onReset,preset='',dedicated=false}:{preset?:string,initial:File[],tool:Tool,t:Local,onReset:()=>void,dedicated?:boolean}){
 const {kind}=tool,id=shortcut(tool.id),mixed=id==='combine-pdfs',deleting=tool.id==='delete-pdf-pages'
 const limits=sizeControl(id)?sizePreset(id,preset):{}
 const dims=id==='resize-image'&&/^#px=([1-9]\d{0,4})x([1-9]\d{0,4})$/.exec(preset)
 const px=dims&&Number(dims[1])<=10000&&Number(dims[2])<=10000&&Number(dims[1])*Number(dims[2])<=24000000?{width:Number(dims[1]),height:Number(dims[2]),mode:'fill' as const}:null
 const cm=tool.id==='resize-image-in-cm'
 const init=():Config=>({...start(id),...tool.id==='pdf-to-jpg'?{format:'jpeg' as const}:{},...limits,...px,...cm?{...printPixels(start(id)),mode:'fill'}:{}})
 const action=dedicated?catalog(t).find(entry=>entry.id===id)!.title:tool.title
 const [discard,mark]=useState('')
 const formats=tool.id==='jpg-to-pdf'?'image/jpeg,.jpg,.jpeg':tool.id==='png-to-pdf'?'image/png,.png':accept(mixed?undefined:kind)
 async function markPages(){
  if(!preview||!discard.trim())return
  try{
   const indices=(await import('./pdf')).ranges(discard,preview.total,t)
   if(indices.length>=preview.total)throw new Error()
   update({order:o.order.map(slot=>({...slot,removed:indices.includes(slot.n)}))})
  }catch{error(t('Choose valid page numbers and keep at least one page.','सही पन्ने चुनें और एक पन्ना ज़रूर रखें।'))}
 }
 const [files,set]=useState(initial),[o,config]=useState<Config>(init),[results,done]=useState<Output[]>([])
 const [err,error]=useState(''),[busy,wait]=useState(false),[progress,step]=useState(''),[preview,inspect]=useState<{total:number,previews:string[]}>()
 const [checking,check]=useState(false)
 const single=oneOnly(id)
 const [miss,setMiss]=useState<SizeTargetError>()
 const target=o.kb>0&&sizeControl(id)?{max:o.kb,unit:o.unit,min:id==='increase-image-size-in-kb'?o.kb:o.minKB}:undefined
 const update=(c:Partial<Config>)=>{config(prev=>({...prev,...c}));setMiss(undefined);done([]);error('')}
 const replace=(a:File[])=>{set(a);setMiss(undefined);done([]);error('');if(!a.length){mark('');config(init());onReset()}}
 function add(a:File[]){
  if(single&&a.length>1){error(t('Choose one PDF at a time here.','यहाँ एक बार में एक PDF चुनें।'));return}
  const next=single?a:files.concat(a)
  if(!next.every(f=>matching(tool.id,f)))return error(t('Choose the image format named in this tool.','इस टूल के लिए सही इमेज फ़ॉर्मैट चुनें।'))
  const problem=kindCheck(next,t,mixed?undefined:kind)
  if(problem){error(problem);return}replace(next)
 }
 const demo=async()=>{
  wait(true)
  try{
   const a=await sample(kind==='pdf',id==='signature'||id==='signature-resizer')
   if(id==='increase-image-size-in-kb'){
    const img=await openImage(a[0],t)
    try{
     const c=frame(img,{...defaults('resize-image'),width:240,height:270},'resize-image',t)
     a[0]=new File([await encode(c,'jpeg',.72)],'small-sunset.jpg',{type:'image/jpeg'})
     c.width=0
    }finally{img.close()}
   }
   if(mixed)a.push(...await sample(false))
   if(tool.id==='png-to-pdf'){
    const i=await openImage(a[0],t),c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d')!.drawImage(i,0,0);i.close()
    a[0]=new File([await encode(c,'png')],'sunset.png',{type:'image/png'})
   }
   if(id==='merge-pdf')a.push(new File([a[0]],'Second-example.pdf',{type:'application/pdf'}))
   add(a)
  }catch(e){error(message(e,t))}finally{wait(false)}
 }
 useEffect(()=>{
   let keep=true;inspect(undefined);check(false)
   if(!files[0]||kind!=='pdf'||mixed||id==='merge-pdf')return
   check(true)
   import('./pdf').then(p=>p.inspectPDF(files[0],t,id==='organize-pdf')).then(v=>{
    if(!keep)return
    inspect(v)
    if(id==='organize-pdf')update({order:v.previews.map((_,n)=>({n,turn:0,removed:false}))})
   }).catch(e=>{if(keep)error(message(e,t))}).finally(()=>{if(keep)check(false)})
   return()=>{keep=false}
 },[files[0],id])
 async function run(){
  if(busy)return
  wait(true);setMiss(undefined);done([]);error('');step('')
  try{
   const output=await runTool(id,files,o,t,(i,n)=>step(i+' / '+n))
   if(cm)for(const item of output){
     item.blob=await jpgWithDensity(item.blob,o.dpi)
     item.info=[item.info,o.cmWidth+' × '+o.cmHeight+' cm',o.dpi+' DPI'].join(' · ')
     item.name=item.name.replace(/-resize-image(?=-|\.)/,'-print-'+o.dpi+'dpi')
   }
   done(output)
  }catch(e){
   if(e instanceof SizeTargetError)setMiss(e)
   error(message(e,t))
  }
  finally{wait(false);step('')}
 }
 return <>
 <div className="page-head"><Glyph tool={tool}/><div><h1>{tool.title}</h1><p>{tool.description}</p>{!files.length&&(limits.kb&&limits.kb===o.kb||px)?<p className="preset-pill">{t('Preset','सेटिंग')} · {px?px.width+' × '+px.height+' px':o.kb+' KB'}</p>:null}</div></div>
 {!files.length?<><div className="panel intro-drop">
 {sizeControl(id)&&<SizeControls toolId={tool.id} o={o} t={t} update={update}/>}
 <Drop t={t} accepts={formats} onFiles={add} multiple={!single} disabled={busy}><span className="formats">{mixed?'PDF, JPG, PNG, WebP':tool.id==='jpg-to-pdf'?'JPG, JPEG':tool.id==='png-to-pdf'?'PNG':kind==='pdf'?'PDF':'JPG, PNG, WebP'} · {t('120 MB per batch','प्रति बैच 120 MB')}</span></Drop>
 <Alert text={err}/>
 <div className="title-row below"><span className="fine"><ShieldCheck size={17}/>{t('Processed locally. No uploads.','आपके डिवाइस पर ही। कोई अपलोड नहीं।')}</span><button className="text-btn" disabled={busy} onClick={demo}><FlaskConical size={17}/>{t('Try a sample','नमूना आज़माएँ')}</button></div>
 </div>{!dedicated&&<Guide id={tool.id} t={t}/>}</>:<>
 <div className="work-grid">
 <fieldset disabled={busy} className="panel files">
 <div className="title-row"><h2>{t('Your files','आपकी फ़ाइलें')} <em>{files.length}</em></h2><button className="text-btn" onClick={()=>replace([])}>{t('Clear all','सभी हटाएँ')}</button></div>
 <div className="filelist">{files.map((f,i)=><div className="file-row" key={i+'-'+f.name}>
 <FileSymbol file={f}/><div className="grow"><b>{f.name}</b><small>{size(f.size)}{i===0&&preview?' · '+preview.total+t(' pages',' पन्ने'):''}</small></div>
 {files.length>1?<Sorter t={t} i={i} count={files.length} sort={n=>replace(move(files,i,n))} del={()=>replace(files.filter((_,n)=>n!==i))}/>:<button className="round remove" aria-label={t('Remove','हटाएँ')} onClick={()=>replace([])}><Trash2 size={17}/></button>}
 </div>)}</div>
 {checking&&<div className="loading"><LoaderCircle size={19} className="spin"/>{t('Preparing preview','पूर्वावलोकन तैयार हो रहा है')}</div>}
 {kind==='image'&&<Preview key={files[0].name+'-'+files[0].size+'-'+files[0].lastModified} t={t} file={files[0]} id={id} o={o}/>}
 {files.length>1&&kind==='image'&&<p className="note">{t('Preview shows the first image. Settings apply to all.','पहली इमेज दिखाई गई है। सेटिंग सभी पर लागू होगी।')}</p>}
 {preview&&id!=='organize-pdf'&&<div className="preview"><img src={preview.previews[0]} alt={t('First page','पहला पन्ना')}/></div>}
 {preview&&id==='organize-pdf'&&<div className="pages">{o.order.map((p,i)=><div className={'page-tile '+(p.removed?'removed':'')} key={p.n}>
 <div className="sheet"><img style={{transform:'rotate('+p.turn+'deg)'}} src={preview.previews[p.n]} alt={t('Page ','पन्ना ')+(p.n+1)}/></div><b>{t('Page ','पन्ना ')}{p.n+1}</b>
 <Sorter t={t} i={i} count={o.order.length} sort={n=>update({order:move(o.order,i,n)})} removed={p.removed} del={()=>update({order:o.order.map(m=>m===p?{...p,removed:!p.removed}:m)})} rotate={()=>update({order:o.order.map(m=>m===p?{...p,turn:(p.turn+90)%360}:m)})}/></div>)}</div>}
 {!single&&<Drop compact t={t} accepts={formats} onFiles={add} disabled={busy}/>}
 </fieldset>
 <form className="panel controls" onSubmit={e=>{e.preventDefault();run()}}><fieldset disabled={busy}><h2><SlidersHorizontal size={19}/>{t('Settings','सेटिंग')}</h2>
 {deleting&&<><label className="field">{t('Pages to delete','हटाने वाले पन्ने')}<input placeholder="2, 4-6" value={discard} onChange={e=>mark(e.target.value)}/></label>
 <div className="title-row"><button type="button" className="button soft" disabled={!preview||!discard.trim()} onClick={markPages}>{t('Mark pages','पन्ने चुनें')}</button><button type="button" className="text-btn" onClick={()=>{mark('');update({order:o.order.map(p=>({...p,removed:false}))})}}>{t('Restore all','सभी वापस लाएँ')}</button></div>
 <b>{o.order.filter(p=>p.removed).length+t(' marked to delete',' हटाने के लिए चुने')}</b></>}
 {mixed&&<p className="note">{t('Set the order using the buttons beside each file. Pictures become separate pages.','हर फ़ाइल का क्रम चुनें। हर इमेज अलग पन्ने पर आएगी।')}</p>}
 <ConfigPanel id={id} toolId={tool.id} o={o} t={t} update={update} count={id==='images-to-pdf'?files.length:preview?.total||0}/>
 {miss&&target&&<div>{miss.source&&files.length>1&&<strong>{miss.source.name}</strong>}
  <SizeResult t={t} before={miss.source?.size??files.reduce((sum,f)=>sum+f.size,0)} after={miss.bytes} limit={target} attempt/></div>}
 <Alert text={err}/>
 <button className="button primary full" disabled={busy||checking||id==='organize-pdf'&&!preview||deleting&&!o.order.some(p=>p.removed)||(id==='merge-pdf'||mixed)&&files.length<2}>{busy?<><LoaderCircle size={18} className="spin"/>{t('Processing','तैयार हो रहा है')} {progress}</>:<><FileCheck2 size={18}/>{id==='photo'?t('Prepare photo','फ़ोटो तैयार करें'):action}</>}</button>
 {mixed&&files.length<2&&<p className="note">{t('Add another PDF or photo.','एक और PDF या फ़ोटो जोड़ें।')}</p>}
 {id==='merge-pdf'&&files.length<2&&<p className="note">{t('Add another PDF to merge.','जोड़ने के लिए एक और PDF चुनें।')}</p>}
 <span className="fine"><ShieldCheck size={16}/>{t('Processed on this device','इसी डिवाइस पर प्रोसेसिंग')}</span>
 </fieldset></form>
 </div>
 {id==='signature-resizer'&&!o.minKB&&results.some(r=>r.blob.size<10*o.unit)&&<p className="notice" role="status"><Info size={17}/>{t('This file is under 10 KB. SSC, IBPS and SBI forms ask for 10–20 KB. Choose an exam limit above if you are applying there.','यह फ़ाइल 10 KB से छोटी है। SSC, IBPS और SBI के फ़ॉर्म में 10–20 KB चाहिए। वहाँ आवेदन कर रहे हैं तो ऊपर परीक्षा की सीमा चुनें।')}</p>}
 {!!results.length&&<Exports sources={files} limits={target?[target]:undefined} results={results} t={t} onClear={()=>replace([])}/>}
 </>}
 </>
}
