import {useRef,useState,useEffect,type PointerEvent} from 'react'
import {paintSheet,special,type Mark,type Point,type Sheet} from './sheetTools'
import type {Local} from './catalog'

type BoardProps={current:Sheet,t:Local,tool:Mark|'pan'|'move'|'remove',purpose:string,scale:number,
 change:(marks:Mark[])=>void,warn:(s:string)=>void,disabled:boolean}
type Drag={origin:Point,marks:Mark[],i:number,move:boolean}
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
const near=(v:number,a:number,b:number,f=0)=>v>=Math.min(a,b)-f&&v<=Math.max(a,b)+f
function hit(m:Mark,p:Point,ratio:number){
 const a=m.points[0],b=m.points.at(-1)!
 if(special(m.kind))return near(p.x,a.x,b.x)&&near(p.y,a.y,b.y)
 const em=(m.size||15)/600
 if(m.kind==='ink')return m.points.some(q=>Math.hypot(q.x-p.x,(q.y-p.y)*ratio)<.02)
 if(m.kind==='tick')return Math.hypot(a.x-p.x,(a.y-p.y)*ratio)<em*.9
 const lines=(m.value||'').split('\n')
 return near(p.x,a.x,a.x+em*Math.max(1,...lines.map(s=>s.length))*.6,.01)&&near(p.y,a.y,a.y+(lines.length-1)*em*1.36/ratio,em*.8/ratio)
}
export function SheetBoard({current,t,tool,purpose,scale,change,warn,disabled}:BoardProps){
 const ref=useRef<HTMLCanvasElement>(null),active=useRef<Drag|null>(null)
 const [bitmap,store]=useState<ImageBitmap|null>(null)
 const [ghost,update]=useState<Mark[]|null>(null)
 useEffect(()=>{
  let img:ImageBitmap|undefined,ok=true
  createImageBitmap(current.bitmap).then(a=>{if(!ok){a.close();return}img=a;store(a)}).catch(()=>warn(t('Page preview failed. Open the original again.','झलक नहीं बनी। मूल फ़ाइल फिर खोलें।')))
  return()=>{ok=false;img?.close()}
 },[current.bitmap])
 useEffect(()=>{
  if(!bitmap||!ref.current)return
  const c=ref.current
  if(c.width!==bitmap.width||c.height!==bitmap.height){c.width=bitmap.width;c.height=bitmap.height}
  paintSheet(c,bitmap,ghost||current.marks,purpose,t)
 },[current,ghost,bitmap,purpose,t])
 const point=(e:PointerEvent<HTMLCanvasElement>)=>{
  const r=e.currentTarget.getBoundingClientRect()
  return {x:clamp((e.clientX-r.left)/r.width),y:clamp((e.clientY-r.top)/r.height)}
 }
 const begin=(e:PointerEvent<HTMLCanvasElement>)=>{
  if(disabled||!bitmap||!e.isPrimary||e.button!==0||tool==='pan')return
  warn('')
  const p=point(e),marks=[...current.marks]
  let idx=marks.length
  if(tool==='move'||tool==='remove'){
   idx=marks.length-1
   while(idx>=0&&!hit(marks[idx],p,current.height/current.width))idx--
   if(idx<0)return warn(t('Tap an existing mark.','पहले से बने निशान पर टैप करें।'))
   if(tool==='remove'){marks.splice(idx,1);change(marks);return}
  }else{
   if(['text','date'].includes(tool.kind)&&!tool.value?.trim())return warn(t('Enter a value before placing it.','पहले जानकारी लिखें।'))
   marks.push({...tool,points:[p]})
  }
  active.current={origin:p,marks,i:idx,move:tool==='move'}
  e.currentTarget.setPointerCapture(e.pointerId);update(marks)
 }
 const drag=(e:PointerEvent<HTMLCanvasElement>)=>{
  const state=active.current
  if(!state||!e.isPrimary)return null
  const {origin,marks,i,move}=state,p=point(e),m=marks[i]
  const next=marks.slice()
  if(move){
   const dx=p.x-origin.x,dy=p.y-origin.y
   next[i]={...m,points:m.points.map(a=>({x:clamp(a.x+dx),y:clamp(a.y+dy)}))}
  }else if(m.kind==='ink'){
   m.points.push(p)
  }else next[i]={...m,points:m.kind==='box'?[origin,p]:[p]}
  return next
 }
 const end=(e:PointerEvent<HTMLCanvasElement>)=>{
  const value=drag(e),d=active.current
  if(!value||!d)return
  const p=point(e)
  active.current=null;update(null)
  if(!d.move&&value[d.i].kind==='box'&&(Math.abs(p.x-d.origin.x)<.002||Math.abs(p.y-d.origin.y)<.002))return warn(t('Drag from one corner of the area to the opposite corner.','एक कोने से दूसरे कोने तक खींचें।'))
  if(value[d.i].kind==='ink'&&value[d.i].points.length<3)return
  change(value)
 }
 return <div className="sheet-stage">
  <canvas ref={ref} role="img" aria-label={t('Editable page preview','संपादन के लिए पन्ना')} style={{width:scale+'%',aspectRatio:current.width+'/'+current.height,touchAction:tool==='pan'?'auto':'none',cursor:tool==='pan'?'grab':tool==='move'?'move':'crosshair'}}
   onPointerDown={begin} onPointerMove={e=>{const a=drag(e);if(a)update(a)}} onPointerUp={end} onPointerCancel={()=>{active.current=null;update(null)}}/>
 </div>
}
