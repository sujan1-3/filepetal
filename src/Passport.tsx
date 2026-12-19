import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {FlaskConical,FileCheck2,BookUser,ExternalLink,ScanLine,Settings2,ShieldCheck,Move,Printer,CheckCircle2,Camera,Info} from 'lucide-react'
import {type Local,type Language,kindCheck,accept,size,type Output,pathFor} from './catalog'
import {countries,type Rule,artName,countryTitle,paper,spec,bounds} from './countries'
import {SizeResult} from './SizeResult'
import {SizeTargetError,defaults,frame,openImage,encode,message,fail,targetJPEG} from './engine'
import {Alert,Drop,Exports} from './ui'
import {Select} from './Workspace'
import type {Paper} from './print'

function Sources({r,t}:{r:Rule,t:Local}){
 return <div className="sources">{r.links.map((link,i)=><a key={link} target="_blank" rel="noopener noreferrer" href={link}><ExternalLink size={14}/>{i?t('More requirements','अन्य शर्तें'):t('Official rules','सरकारी निर्देश')}</a>)}</div>
}
export function Passport({initial,place,lang,t,onReset,route}:{initial:File[],place:string,lang:Language,t:Local,onReset:()=>void,route:(href:string)=>void}){
 const all=countries(t),country=all.find(a=>a.id===place)||all[0]
 const [index,choose]=useState(0),r=country.list[index]||country.list[0]
 const [file,setFile]=useState<File|undefined>(initial[0]),[image,setImage]=useState<ImageBitmap>(),[mime,type]=useState('')
 const [pos,move]=useState({zoom:100,x:50,y:50}),[show,toggle]=useState(true)
 const [miss,setMiss]=useState<number>()
 const [out,done]=useState<Output[]>([]),[error,report]=useState(''),[busy,wait]=useState(false)
 const [sheet,pickSheet]=useState<Paper>('4 × 6 in'),[copies,number]=useState(0),[ticks,marks]=useState(true),[width,setWidth]=useState(0)
 const [lines,setLines]=useState<number[]>([])
 const [marking,mark]=useState<'top'|'chin'|''>(''),pins=useRef([0,0])
 const [fitMessage,note]=useState('')
 const canvas=useRef<HTMLCanvasElement>(null),anchor=useRef<number[]>([]),area=useRef<HTMLDivElement>(null)
 const print=r.mode==='print',check=r.mode==='check',guide=r.mode==='guide'
 const w=print?Math.round(r.w*(r.ppi||300)/25.4):width||r.w,h=print?Math.round(r.h*(r.ppi||300)/25.4):Math.round(w*r.h/(r.w||1))
 const crop=!check&&!guide
 const crown=r.top??(r.head?Math.min(14,(100-r.head[1])*.44):12)
 const levels=lines.length?lines:[crown,r.eyes?(r.eyes[0]+r.eyes[1])/2:40,crown+(r.head?(r.head[0]+r.head[1])/2:60)]
 const [top,eyes,chin]=levels
 const ratio=image?(check?image.width/image.height:w/h):r.w&&r.h?r.w/r.h:.8
 const lab=t('Choose a country','देश चुनें'),base='passport-photo'
 function invalidate(){setMiss(undefined);report('');done([])}
 function reset(){mark('');note('');invalidate();move({zoom:100,x:50,y:50});setWidth(0);setLines([]);toggle(true);number(0)}
 function clear(){setFile(undefined);setImage(undefined);onReset();reset()}
 function add(files:File[]){
  const bad=kindCheck(files,t,'image')
  if(bad||files.length!==1){report(bad||t('Select one photo.','एक फ़ोटो चुनें।'));return}
  reset();setFile(files[0]);setImage(undefined);type('')
 }
 async function demo(){
  wait(true)
  try{
   const photo=new Image();photo.src='/diagrams/sample-portrait.png';await photo.decode()
   const c=document.createElement('canvas');c.width=photo.width;c.height=photo.height;c.getContext('2d')!.drawImage(photo,0,0)
   add([new File([await encode(c,'jpeg',.98)],'FilePetal-sample.jpg',{type:'image/jpeg'})]);c.width=0
  }catch(e){report(message(e,t))}finally{wait(false)}
 }
 function selectPlace(id:string){reset();choose(0);route(pathFor(lang,base+(id?'/'+id:'')))}
 useEffect(()=>{reset();choose(0)},[place])
 useEffect(()=>{
  if(!file)return
  let active=true,img:ImageBitmap|undefined
  Promise.all([openImage(file,t),file.slice(0,4).arrayBuffer()]).then(([i,b])=>{
    if(!active){i.close();return}
    img=i;setImage(i)
    const bytes=new Uint8Array(b)
    type(bytes[0]===255&&bytes[1]===216?'JPG':bytes[0]===137&&bytes[1]===80?'PNG':'WebP')
  }).catch(e=>{if(active)report(message(e,t))})
  return()=>{active=false;img?.close()}
 },[file])
 function framed(preview:boolean){
  const scale=preview?Math.min(1,860/Math.max(w,h)):1
  return frame(image!,{...defaults('photo'),width:Math.max(1,Math.round(w*scale)),height:Math.max(1,Math.round(h*scale)),...pos},'photo',t)
 }
 useEffect(()=>{
   if(!canvas.current||!image||guide)return
   const c=canvas.current,ctx=c.getContext('2d')!
   try{
    const k=Math.min(1,900/Math.max(image.width,image.height)),tmp=check?image:framed(true)
    c.width=check?Math.max(1,Math.round(k*image.width)):tmp.width
    c.height=check?Math.max(1,Math.round(k*image.height)):tmp.height
    ctx.drawImage(tmp,0,0,c.width,c.height)
    if(tmp instanceof HTMLCanvasElement)tmp.width=0
   }catch(e){report(message(e,t))}
 },[image,check,guide,r.name,w,h,pos])
 function fit(e:PointerEvent<HTMLDivElement>){
   if(!image||!r.head||busy)return
   const b=e.currentTarget.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height
   if(marking==='top'){pins.current=[x,y];mark('chin');return}
   const [tx,ty]=pins.current
   if(y-ty<.08){note(t('Select the top of the head first, then the chin.','पहले सिर का ऊपरी हिस्सा, फिर ठुड्डी चुनें।'));mark('top');return}
   const head=(r.head[0]+r.head[1])/200,initial=Math.max(w/image.width,h/image.height)
   const oldW=image.width*initial*pos.zoom/(w*100),oldH=image.height*initial*pos.zoom/(h*100)
   const zoom=Math.round(Math.min(350,Math.max(100,pos.zoom*head/(y-ty))))
   const wide=oldW*zoom/pos.zoom,tall=oldH*zoom/pos.zoom
   const mid=(x+tx)/2+(oldW-1)*pos.x/100,above=ty+(oldH-1)*pos.y/100
   const px=wide>1.00001?100*(mid*zoom/pos.zoom-.5)/(wide-1):50
   const py=tall>1.00001?100*(above*zoom/pos.zoom-crown/100)/(tall-1):50
   const clamp=(a:number)=>Math.min(100,Math.max(0,a))
   const actual=(y-ty)*zoom/pos.zoom*100,moveTop=100*above*zoom/pos.zoom-(tall-1)*clamp(py)
   invalidate();mark('');move({zoom,x:clamp(px),y:clamp(py)})
   const ok=actual>=r.head[0]&&actual<=r.head[1]&&moveTop>=0&&moveTop+actual<=100
   setLines(ok?[moveTop,moveTop+.47*actual,moveTop+actual]:[])
   note(ok?t('Estimated head height ','सिर की अनुमानित ऊँचाई ')+actual.toFixed(1)+t('%. Check centring and adjust the eye line manually.','%। बीच में रखें और आँखों की रेखा जाँचें।'):t('Too little space for this framing. Use a wider original and try again.','इस फ़्रेम के लिए जगह कम है। अधिक जगह वाली मूल फ़ोटो लें।'))
 }
 function slide(e:PointerEvent<HTMLDivElement>){
   if(!crop||!image||busy||marking||!e.currentTarget.hasPointerCapture(e.pointerId))return
   const [x,y,px,py]=anchor.current;note('')
   const k=Math.max(w/image.width,h/image.height)*pos.zoom/100
   const clamp=(a:number)=>Math.max(0,Math.min(100,a))
   const ax=(image.width*k/w-1)*e.currentTarget.clientWidth,ay=(image.height*k/h-1)*e.currentTarget.clientHeight
   move({...pos,x:ax>1?clamp(px-100*(e.clientX-x)/ax):50,y:ay>1?clamp(py-100*(e.clientY-y)/ay):50})
   invalidate()
 }
 const list=country.list,screen=countryTitle(country,t)
 const details=(rule:Rule)=>[spec(rule,t),bounds(rule)].filter(Boolean).join(' · ')
 const sourceRatio=image?Math.max(w/image.width,h/image.height)*pos.zoom/100:0
 async function create(){
  if(!image||!crop||busy)return
  wait(true);invalidate()
  try{
   const c=framed(false),name=country.id+'-'+(index+1)+'-'+w+'x'+h
   let blob=await encode(c,'jpeg',.98)
   if(country.code==='US'&&!print&&w*h*3/blob.size>20)blob=await encode(c,'jpeg',1)
   if(r.max&&blob.size>r.max*1000)blob=(await targetJPEG(c,r.max,false,t)).blob
   if(r.min&&blob.size<r.min*1000)blob=await encode(c,'jpeg',1)
   c.width=0
   if(r.min&&blob.size<r.min*1000||r.max&&blob.size>r.max*1000)throw new SizeTargetError(t('The photo is outside the size range. Try a more detailed original or another allowed resolution.','फ़ोटो साइज़ सीमा से बाहर है। अधिक स्पष्ट मूल फ़ोटो या दूसरा मान्य आकार लें।'),blob.size,file)
   const warn=country.code==='US'&&!print&&w*h*3/blob.size>20?t('Estimated compression exceeds 20 to 1. Use a more detailed source before applying.','अनुमानित कंप्रेशन 20 गुना से अधिक है। आवेदन के लिए और स्पष्ट मूल फ़ोटो लें।'):''
   const a:Output[]=[{blob,name:name+'.jpg',info:w+' × '+h+' px',notice:warn}]
   if(print){
     const mod=await import('./print')
     a.unshift(await mod.printSheet(blob,r.w,r.h,sheet,copies,name,ticks))
   }
   done(a)
  }catch(e){
   if(e instanceof SizeTargetError)setMiss(e.bytes)
   report(message(e,t))
  }finally{wait(false)}
 }
 const verified=file&&image&&check?[
   [mime+' · '+image.width+' × '+image.height+' px',image.width>=r.w&&image.height>=r.h&&(!r.maxW||image.width<=r.maxW)&&(!r.maxH||image.height<=r.maxH)&&(!r.ratio||image.width*r.h===image.height*r.w)&&(country.code!=='GB'||image.width<image.height)],
   [size(file.size)+' · '+bounds(r),file.size>=(r.min||0)*1000&&file.size<=(r.max||120000)*1000],
   [t('Original format','मूल फ़ॉर्मैट')+' · '+mime,r.jpeg?mime==='JPG':mime==='JPG'||mime==='PNG']
 ] as const:[]
 const px=(n:number)=>Math.round(n*10)/10
 const adjust=(n:number,x:number)=>setLines(levels.map((y,i)=>n===i?x:y))
 const nameOf=(r:Rule)=>({guide:t('Studio required or recommended','फ़ोटो स्टूडियो के निर्देश'),check:t('Check original','मूल फ़ाइल जाँचें'),jpg:t('Digital JPG','डिजिटल JPG'),print:t('Print sheet','प्रिंट शीट')})[r.mode]
 return <>
 <div className="page-head"><span className="studio-icon"><BookUser size={28}/></span><div><h1>{place?screen:t('Passport & visa photo maker','पासपोर्ट और वीज़ा फ़ोटो बनाएँ')}</h1>
 <p>{t('Choose the issuing country and the way you will apply.','पासपोर्ट या वीज़ा जारी करने वाला देश और आवेदन का तरीका चुनें।')}</p></div></div>
 <fieldset className="pass-work" disabled={busy}>
 <div className="panel pass-select">
 <Select label={lab} value={country.id} opts={all.map(a=>[a.id,a.name])} change={selectPlace}/>
 <Select label={t('Document & application','दस्तावेज़ और आवेदन')} value={String(list.indexOf(r))} opts={list.map((a,i)=>[String(i),a.name])} change={v=>{reset();choose(Number(v))}}/>
 <div className="pass-limit"><small>{nameOf(r)}</small><b>{details(r)}</b></div></div>
 <div className="work-grid">
 <div className="panel pass-left">
 {guide?<div className="studio-only">{file&&<div className="title-row"><b className="filename">{file.name}</b><button className="text-btn" onClick={clear}>{t('Clear photo','फ़ोटो हटाएँ')}</button></div>}<img src={artName('passport-photo/'+country.id,lang)} width="1200" height="630" alt={screen+' · '+details(r)}/><h2>{t('Take these details to your photographer','फ़ोटोग्राफ़र को ये निर्देश दिखाएँ')}</h2><p>{r.tip}</p><Sources t={t} r={r}/></div>:!file?<><Drop t={t} accepts={accept('image')} onFiles={add} multiple={false}><span className="formats">JPG, PNG{!check?', WebP':''}</span></Drop><div className="title-row below"><span className="fine local"><ShieldCheck size={17}/>{t('Photo stays on device','फ़ोटो इसी डिवाइस पर रहेगी')}</span><button className="text-btn" onClick={demo}><FlaskConical size={17}/>{t('Try a sample','नमूना आज़माएँ')}</button></div></>:<>
 <div className="title-row"><b className="filename">{file.name}</b><button className="text-btn" onClick={clear}>{t('Replace','बदलें')}</button></div>
 {image&&<>
 {crop&&r.head&&<><div className="title-row"><button className="button soft fit-head" onClick={()=>{note('');mark(marking?'':'top');toggle(true)}}><ScanLine size={17}/>{marking?t('Cancel','रद्द करें'):t('Fit head in two taps','दो टैप से सिर सेट करें')}</button>
 {marking&&<b>{marking==='top'?t('1. Tap the top of the head','1. सिर के ऊपर टैप करें'):t('2. Tap the chin','2. ठुड्डी पर टैप करें')}</b>}</div>
 {fitMessage&&<p className="note" role="status">{fitMessage}</p>}</>}
 <div className="mat"><div className={'id-crop '+(marking?'select-point':crop?'dragging':'')} ref={area} style={{aspectRatio:ratio,width:'min(100%, '+Math.min(475*ratio,460)+'px)'}}
  onPointerDown={e=>{if(marking){fit(e);return}if(crop&&!busy){e.currentTarget.setPointerCapture(e.pointerId);anchor.current=[e.clientX,e.clientY,pos.x,pos.y]}}} onPointerMove={slide}>
  <canvas ref={canvas}/>
  {marking==='chin'&&<span className="pin" style={{left:pins.current[0]*100+'%',top:pins.current[1]*100+'%'}}/>}
  {show&&!marking&&<div className="measure">
   <div className="midline"/>{levels.map((n,i)=><span key={i} style={{top:n+'%'}}>{[t('Crown','सिर'),t('Eyes','आँखें'),t('Chin','ठुड्डी')][i]}</span>)}
   {r.eyes&&<div className="eyezone" style={{top:r.eyes[0]+'%',height:(r.eyes[1]-r.eyes[0])+'%'}}/>}
  </div>}
 </div></div>
 <div className="title-row"><small className="fine">{crop?<><Move size={15}/>{t('Drag to position','खींचकर सेट करें')}</>:t('Original · unchanged','बिना बदलाव')}</small>
 <button className="text-btn" aria-pressed={show} onClick={()=>toggle(!show)}><ScanLine size={17}/>{show?t('Hide guides','गाइड हटाएँ'):t('Show guides','गाइड दिखाएँ')}</button></div>
 {crop&&<><label className="field">{t('Zoom','ज़ूम')} · {pos.zoom}%<input type="range" min="100" max="350" value={pos.zoom} onChange={e=>{invalidate();note('');move({...pos,zoom:Number(e.target.value)})}}/></label>
 <div className="fields">{(['x','y'] as const).map(k=><label key={k} className="field">{k==='x'?t('Horizontal','क्षैतिज'):t('Vertical','लंबवत')}<input type="range" value={pos[k]} onChange={e=>{move({...pos,[k]:Number(e.target.value)});invalidate();note('')}}/></label>)}</div></>}
 {show&&<details className="rules"><summary><Settings2 size={16}/>{t('Measure head and eye position','सिर और आँखों की स्थिति मापें')}</summary>
 <p className="note">{t('Move each line to the matching feature. These measurements are manual. Guides never appear on exports.','हर रेखा को चेहरे पर सही जगह रखें। माप आप तय करते हैं। रेखाएँ डाउनलोड में नहीं आएँगी।')}</p>
 {levels.map((v,i)=><label className="field" key={i}>{[t('Crown','सिर'),t('Eyes','आँखें'),t('Chin','ठुड्डी')][i]} · {px(v)}%<input type="range" min={i?levels[i-1]+1:0} max={i===2?100:levels[i+1]-1} step=".1" value={v} onChange={e=>adjust(i,Number(e.target.value))}/></label>)}
 <strong>{t('Head height','सिर की ऊँचाई')} · {px(chin-top)}% {print?' / '+px((chin-top)*r.h/100)+' mm':''}</strong>
 {r.head&&<div>{t('Target','लक्ष्य')} · {px(r.head[0])}–{px(r.head[1])}%</div>}
 <div>{t('Eyes from bottom','नीचे से आँखें')} · {px(100-eyes)}%</div>
 </details>}
 </>}
 </>}
 {miss!==undefined&&file&&r.max&&<SizeResult before={file.size} after={miss} limit={{min:r.min,max:r.max}} t={t} attempt/>}
 <Alert text={error}/>
 </div>
 <div className="panel stack pass-settings"><h2><Camera size={19}/> {r.name}</h2>
 {!guide&&<><p>{r.tip}</p><Sources r={r} t={t}/></>}
 {guide&&<p className="notice"><Info size={17}/>{t('Use the official photo service or original prints for this application. This mode is a reference only.','इस आवेदन में अधिकृत सेवा या मूल प्रिंट का उपयोग करें। यहाँ सिर्फ़ जानकारी दी गई है।')}</p>}
 {check&&<><p className="notice"><Info size={17}/>{t('No cropping or conversion. Submit the original directly to the authority.','फ़ोटो काटी या बदली नहीं जाएगी। मूल फ़ाइल सीधे संबंधित विभाग में दें।')}</p>
 {verified.map(([label,pass],i)=><div className={'verdict '+(pass?'ok':'bad')} key={i}>{pass?<CheckCircle2 size={17}/>:<Info size={17}/>} {label} · {pass?t('OK','सही'):t('Check','जाँचें')}</div>)}</>}
 {crop&&<>
 {r.variants&&<Select label={t('Output pixels','पिक्सेल')} value={String(w)} opts={r.variants.map(n=>[String(n),n+' × '+Math.round(n*r.h/r.w)])} change={n=>{invalidate();setWidth(Number(n))}}/>}
 {print&&<>
 <Select label={t('Paper size','कागज़ का आकार')} value={sheet} opts={['4 × 6 in','5 × 7 in','A4','US Letter'].map(a=>[a,a])} change={s=>{pickSheet(s as Paper);invalidate()}}/>
 <Select label={t('Copies per sheet','प्रति शीट कॉपी')} value={String(copies)} opts={[['0',t('Fill the sheet','पूरी शीट भरें')],['1','1'],['2','2']]} change={v=>{number(Number(v));invalidate()}}/>
 <label className="checkline"><input type="checkbox" checked={ticks} onChange={e=>{marks(e.target.checked);invalidate()}}/>{t('Cut marks','काटने के निशान')}</label>
 <p className="note">{t('Print the PDF at actual size (100%). Turn off fit to page. Check the physical dimensions with a ruler.','PDF को वास्तविक आकार (100%) पर प्रिंट करें। फ़िट बंद करें। स्केल से आकार जाँचें।')}</p></>}
 <p className="note">{w} × {h} px · JPG {print?'+ PDF':''}</p>
 {image&&sourceRatio>1.01&&<span className="notice">{t('This crop enlarges the original. Use a larger photo to keep details sharp.','इस कटाई से मूल फ़ोटो बड़ी होगी। स्पष्टता के लिए बड़ी फ़ोटो लें।')}</span>}
 <button className="button primary full" disabled={!image||busy||!!marking} onClick={create}>{print?<Printer size={18}/>:<FileCheck2 size={18}/>}{busy?t('Preparing…','बन रहा है…'):print?t('Create print sheet','प्रिंट शीट बनाएँ'):t('Prepare JPG','JPG बनाएँ')}</button></>}
 <p className="note">{t('Check framing, background and current rules yourself. Only the issuing authority can accept a photo.','फ़्रेम, पृष्ठभूमि और ताज़ा नियम ख़ुद जाँचें। अंतिम निर्णय संबंधित विभाग का है।')}</p></div>
 </div></fieldset>
 {!!out.length&&<Exports sources={file?[file]:[]} limits={!print&&r.max?[{min:r.min,max:r.max}]:undefined} results={out} t={t} onClear={clear}/>}
 {!file&&<section className="country-guide tool-guide">{!guide&&<img src={artName(place?'passport-photo/'+country.id:'passport-photo',lang)} alt={screen+' · '+details(list[0])} width="1200" height="630" className="guide-picture"/>}
 <div><h2>{screen}</h2>{list.map((rule,n)=><div className="rule-tip" key={n}><button className="text-btn" onClick={()=>{reset();choose(n);window.scrollTo(0,0)}}>{rule.name} · {details(rule)}</button>{(r!==rule||!guide)&&<p>{rule.tip}</p>}<Sources r={rule} t={t}/></div>)}</div></section>}
 <section className="country-links"><h2>{t('Photo sizes by country or region','देश या क्षेत्र के अनुसार फ़ोटो')}</h2><div>{all.map(c=><a key={c.id} aria-current={place===c.id?'page':undefined} href={pathFor(lang,base+'/'+c.id)} onClick={e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();selectPlace(c.id);window.scrollTo(0,0)}}}><span>{c.code}</span>{c.name}</a>)}</div></section>
 </>
}
