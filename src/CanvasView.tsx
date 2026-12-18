import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {ChevronLeft,ChevronRight,ZoomIn,ZoomOut} from 'lucide-react'
import {type Job,type Options,type Point,type Mask,surface,pagePairs} from './labCore'
import {compare} from './paperTools'
import {flatten} from './photoTools'
import {message} from './engine'
import {Alert} from './ui'
import {ranges} from './pdf'
import {Select} from './Workspace'
type Props={job:Job,page:number,flip:(n:number)=>void,patch:(x:Partial<Options>)=>void,locked:boolean}
const clamp=(x:number)=>Math.max(0,Math.min(1,x))
function bounds(a:Point,b:Point,page:number):Mask{
 return {page,x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x),h:Math.abs(a.y-b.y)}
}
export function CanvasView({job,page,flip,patch,locked}:Props){
 const {files,docs,t,id,o}=job,scan=id==='scan-to-pdf',redact=id==='redact-pdf',diff=id==='compare-pdf',cut=id==='split-spreads',duplex=id==='duplex-pdf'
 const [mode,show]=useState('map'),[back,toggle]=useState(false),[zoom,magnify]=useState(false)
 const [preview,src]=useState(''),[error,warn]=useState(''),[label,note]=useState(''),[result,set]=useState('')
 const [draft,move]=useState<Mask|null>(null),start=useRef<Point|null>(null),[waiting,wait]=useState(true)
 const [handle,drag]=useState(-1),frame=useRef<HTMLDivElement>(null)
 const which=duplex&&back?1:0,doc=docs[which]
 const max=diff?pagePairs(docs[0].numPages,docs[1].numPages,o).length:doc?.numPages||1
 const n=Math.min(max,page)||1
 let divided=false
 if(cut)try{divided=ranges(o.range,max,t).includes(n-1)&&(!o.covers||n!==1&&n!==max)}catch{}
 useEffect(()=>{
  let active=true
  wait(true);warn('');note('');src('')
  async function load(){
   if(diff){
    const x=await compare(job,n-1,1500)
    if(active){src((mode==='map'?x.out:mode==='before'?x.before:x.after).toDataURL());note(x.label)}
    x.before.width=x.after.width=x.out.width=0
   }else{
    const {c}=await surface(files[which],doc,n,t,scan?1000:1650)
    if(active)src(c.toDataURL())
    c.width=0
   }
  }
  load().catch(e=>{if(active)warn(message(e,t))}).finally(()=>{if(active)wait(false)})
  return ()=>{active=false}
 },[files,doc,n,mode,o.tolerance,o.skipA,o.skipB,t])
 useEffect(()=>{
  if(!scan||!preview||handle!==-1)return
  let active=true
  const timer=setTimeout(async()=>{
   try{
    const {c}=await surface(files[0],undefined,1,t,900)
    if(active){const out=flatten(c,o,t);set(out.toDataURL('image/jpeg',.94));warn('');out.width=0}
    c.width=0
   }catch(e){if(active){warn(message(e,t));set('')}}
  },80)
  return ()=>{active=false;clearTimeout(timer)}
 },[preview,handle,o.points,o.tone,o.threshold,t])
 const point=(e:PointerEvent)=>{
  const rect=frame.current!.getBoundingClientRect()
  return {x:clamp((e.clientX-rect.left)/rect.width),y:clamp((e.clientY-rect.top)/rect.height)}
 }
 const place=(i:number,p:Point)=>patch({points:o.points.map((x,k)=>k===i?p:x)})
 const masks=o.boxes.filter(m=>o.repeat||m.page===n)
 return <>
 <div className="title-row proof-nav">
  {duplex&&<button className="button soft" onClick={()=>{toggle(!back);flip(1)}}>{back?t('Backs','पीछे'):t('Fronts','सामने')} ⇄</button>}
  {max>1?<div className="proof-step"><button className="round" aria-label={t('Previous page','पिछला पन्ना')} disabled={n<=1} onClick={()=>flip(n-1)}><ChevronLeft/></button>
  <select aria-label={t('Preview page','पन्ना देखें')} value={n} onChange={e=>flip(+e.target.value)}>{Array.from({length:max},(_,i)=><option key={i} value={i+1}>{i+1} / {max}</option>)}</select>
  <button className="round" aria-label={t('Next page','अगला पन्ना')} disabled={n>=max} onClick={()=>flip(n+1)}><ChevronRight/></button></div>:<strong>{t('Preview','पूर्वावलोकन')}</strong>}
  <button className="round" aria-label={zoom?t('Zoom out','छोटा करें'):t('Zoom in','बड़ा करें')} onClick={()=>magnify(!zoom)}>{zoom?<ZoomOut size={19}/>:<ZoomIn size={19}/>}</button>
 </div>
 {diff&&<><Select label={t('View','दृश्य')} value={mode} change={show} opts={[['map',t('Changes','अंतर')],['before',t('Before','पहले')],['after',t('After','बाद में')]]}/>
 <div className="proof-key"><b>{t('Lighter or removed','हल्का या हटा')}</b><b>{t('Darker or added','गहरा या जुड़ा')}</b></div>{label&&<strong>{label}</strong>}</>}
 {scan&&<p className="note">{t('Drag each dot onto a corner of the paper. Use arrow keys to fine-tune.','बिंदु कागज़ के कोनों पर खींचें। सटीक बदलाव के लिए तीर कुंजियाँ दबाएँ।')}</p>}
 {redact&&<p className="note">{t('Drag across the information to cover. Leave a small margin around it.','जिस हिस्से को ढकना है उस पर खींचें। चारों ओर थोड़ी जगह छोड़ें।')}</p>}
 <div className={'proof-window'+(zoom?' enlarged':'')}>
 {waiting&&<p className="note">{t('Rendering…','पूर्वावलोकन बन रहा है…')}</p>}
 {preview&&<div className={'proof-canvas'+(redact?' maskable':'')} ref={frame}
 onPointerDown={e=>{if(!redact||locked||e.button!==0||!e.isPrimary)return;e.currentTarget.setPointerCapture(e.pointerId);start.current=point(e)}}
 onPointerMove={e=>{if(start.current&&e.isPrimary)move(bounds(start.current,point(e),n))}}
 onPointerCancel={()=>{start.current=null;move(null)}}
 onPointerUp={e=>{if(!start.current||!e.isPrimary)return;const box=bounds(start.current,point(e),n);if(box.w>.002&&box.h>.002)patch({boxes:o.boxes.concat(box)});start.current=null;move(null)}}>
 <img draggable="false" src={preview} style={which&&o.rotate?{transform:'rotate(180deg)'}:{}} alt={t('Source preview','मूल फ़ाइल का पूर्वावलोकन')}/>
 {redact&&(draft?[...masks,draft]:masks).map((m,i)=><span key={i} className="ink-block" style={{left:m.x*100+'%',top:m.y*100+'%',width:m.w*100+'%',height:m.h*100+'%'}}/>)}
 {divided&&<span className="proof-split" style={o.vertical?{left:o.divider+'%',height:'100%',width:3,top:0}:{top:o.divider+'%',width:'100%',height:3,left:0}}/>}
 {scan&&<><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polygon points={o.points.map(p=>p.x*100+','+p.y*100).join(' ')}/></svg>
 {o.points.map((p,i)=><button key={i} className="proof-dot" disabled={locked} aria-label={t('Corner ','कोना ')+(i+1)} style={{left:p.x*100+'%',top:p.y*100+'%'}}
 onKeyDown={e=>{if(e.key.startsWith('Arrow')){e.preventDefault();const k=e.shiftKey ? .02 : .002;place(i,{x:clamp(p.x+(e.key==='ArrowLeft'?-k:e.key==='ArrowRight'?k:0)),y:clamp(p.y+(e.key==='ArrowUp'?-k:e.key==='ArrowDown'?k:0))})}}}
 onPointerDown={e=>{if(e.isPrimary){e.currentTarget.setPointerCapture(e.pointerId);drag(i)}}}
 onPointerMove={e=>{if(handle===i&&e.currentTarget.hasPointerCapture(e.pointerId))place(i,point(e))}}
 onLostPointerCapture={()=>drag(-1)}/>)}</>}
 </div>}</div>
 <Alert text={error}/>
 {scan&&result&&<><b>{t('Corrected scan','सुधारा हुआ स्कैन')}</b><div className="proof-window"><img className="proof-result" src={result} alt={t('Corrected page','सुधारा पन्ना')}/></div></>}
 </>
}
