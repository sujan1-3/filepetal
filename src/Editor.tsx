import {useState,useEffect,useRef,type PointerEvent} from 'react'
import {Highlighter,Type,FilePenLine,PenLine,Square,ImagePlus,Undo2,Redo2,ChevronLeft,ChevronRight,ZoomIn,ZoomOut,Check,LoaderCircle,Download} from 'lucide-react'
import {accept,kindCheck,stem,type Local,type Output} from './catalog'
import {message,openImage} from './engine'
import {Alert,Exports} from './ui'
import {Select} from './Workspace'
import {replaceText,replacementIssue} from './textEdit'
import {type Draft,type Mode,type Line,type Place,readForEdit,paint,overlay} from './editCanvas'
const start=(mode:Mode):Draft=>({mode,path:[],text:'',color:mode==='highlight'?'#ffcd0b':'#241e43',bg:'#ffffff',size:mode==='image'?100:mode==='ink'||mode==='rect'?2:18,family:'sans-serif',bold:false})
export default function Editor({file,t,clear,initialMode='edit'}:{file:File,t:Local,clear:()=>void,initialMode?:Mode}){
 const [history,save]=useState<Uint8Array[]>([]),[index,setIndex]=useState(0),data=history[index]
 const [page,turn]=useState(1),[zoom,scale]=useState(100),[view,set]=useState<Place>(),[draft,edit]=useState<Draft>(()=>start(initialMode))
 const [err,error]=useState(''),[busy,wait]=useState(false),[out,done]=useState<Output[]>([]),[visual,over]=useState(false)
 const [search,find]=useState(''),[count,revision]=useState(0)
 const base=useRef<HTMLCanvasElement>(null),layer=useRef<HTMLCanvasElement>(null)
 const {mode,line,text,path,picture}=draft
 const tools=[['edit',t('Edit text','टेक्स्ट बदलें'),FilePenLine],['type',t('Add text','टेक्स्ट जोड़ें'),Type],['highlight',t('Highlight','हाइलाइट'),Highlighter],['ink',t('Draw / sign','लिखें / हस्ताक्षर'),PenLine],['rect',t('Rectangle','आयत'),Square],['image',t('Image','इमेज'),ImagePlus]] as const
 useEffect(()=>{let live=true;file.arrayBuffer().then(b=>{if(live)save([new Uint8Array(b)])}).catch(e=>error(message(e,t)));return()=>{live=false}},[file])
 useEffect(()=>{
   if(!data)return
   let live=true,c:HTMLCanvasElement|undefined
   set(undefined);error('');find('')
   readForEdit(data,page,t).then(v=>{
     if(!live){v.canvas.width=0;return}
     c=v.canvas;set(v)
   }).catch(e=>{if(live)error(message(e,t))})
   return()=>{live=false;if(c)c.width=0}
 },[data,page])
 useEffect(()=>{if(view&&base.current){base.current.getContext('2d')!.drawImage(view.canvas,0,0)}},[view])
 useEffect(()=>{
  if(!view||!layer.current)return
  let current=true
  paint(layer.current,view,draft)
  if(/[\u0900-\u097f]/.test(draft.text))document.fonts.load('600 28px "Noto Sans Devanagari Variable"',draft.text).then(()=>{
   if(current&&layer.current)paint(layer.current,view,draft)
  }).catch(()=>{})
  return ()=>{current=false}
 },[draft,view])
 useEffect(()=>()=>picture?.close(),[picture])
 function reset(mode:Mode='edit'){edit(start(mode));over(false);done([]);error('');find('')}
 function patch(a:Partial<Draft>){edit(old=>({...old,...a}));error('');done([])}
 const invalid=line?.run?replacementIssue(line.run,text):'Missing'
 const natural=!!line?.run?.editable&&!visual
 function choose(l:Line){
   const name=l.run?.font||l.family
   edit({...start('edit'),line:l,text:l.run?.text??l.text,size:Math.round(l.size*10)/10,path:[{x:l.x,y:l.y}],bold:/bold|black/i.test(name),family:/courier|mono/i.test(name)?'monospace':/times|^serif/i.test(name)?'serif':'sans-serif'})
   done([]);error('');over(false)
 }
 function point(e:PointerEvent<HTMLCanvasElement>,first:boolean){
   if(!view||busy||mode==='edit')return
   if(first)e.currentTarget.setPointerCapture(e.pointerId)
   else if(!e.currentTarget.hasPointerCapture(e.pointerId))return
   const b=e.currentTarget.getBoundingClientRect()
   const p={x:(e.clientX-b.left)/b.width*view.w,y:(e.clientY-b.top)/b.height*view.h}
   edit(o=>({...o,path:mode==='ink'?[...o.path,{...p,newStroke:first}]:first||mode==='type'||mode==='image'?[p]:[o.path[0]||p,p]}))
   done([]);error('')
 }
 const original=line?.run?.text??line?.text
 const ready=path.length&&(mode==='edit'?!!line&&text!==original&&(natural?!invalid:visual):mode==='type'?!!text.trim():mode==='image'?!!picture:mode==='ink'?path.length>1:path.length>1&&Math.abs(path[0].x-path[1].x)>1&&Math.abs(path[0].y-path[1].y)>1)
 async function apply(){
   if(!ready||busy||!view||!layer.current)return
   error('');wait(true)
   try{
     if(!natural&&/[\u0900-\u097f]/.test(draft.text)){
      await document.fonts.load('600 28px "Noto Sans Devanagari Variable"',draft.text)
      paint(layer.current,view,draft)
     }
     const next=natural&&line?.run?await replaceText(data,[{page,before:line.run.text,after:text}]):await overlay(data,page,layer.current,view,draft)
     const h=[...history.slice(0,index+1),next]
     while(h.length>12||h.length>2&&h.reduce((a,b)=>a+b.length,0)>160000000)h.shift()
     set(undefined);save(h);setIndex(h.length-1);revision(count+1);reset(mode)
   }catch(e){error(natural?t('This text cannot be replaced directly. Try a shorter line or choose a visual edit.','यह टेक्स्ट सीधे नहीं बदल पाया। कम शब्द या दृश्य संपादन चुनें।'):message(e,t))}
   finally{wait(false)}
 }
 const step=(i:number)=>{set(undefined);setIndex(i);revision(count+i-index);reset()}
 function finish(){
   done([{blob:new Blob([new Uint8Array(data)],{type:'application/pdf'}),name:stem(file.name)+'-edited.pdf',info:count+t(' edits',' बदलाव')}])
 }
 const movable=mode!=='edit',type=mode==='type'||mode==='edit'&&line
 const hint=mode==='ink'?t('Draw one or more strokes on the page. Apply the signature when it is complete. For a saved signature, choose Image.','पन्ने पर हस्ताक्षर की सभी रेखाएँ बनाएँ और फिर लागू करें। सहेजे हस्ताक्षर के लिए इमेज चुनें।'):mode==='edit'?t('Select a line on the page or find it below.','पन्ने पर पंक्ति चुनें या नीचे खोजें।'):mode==='type'||mode==='image'?t('Tap the page to place it. Drag to adjust.','जगह चुनने के लिए पन्ने पर टैप करें और खींचें।'):t('Drag on the page, then apply the mark.','पन्ने पर खींचें और बदलाव लागू करें।')
 const filtered=view?.lines.filter(l=>l.text.toLowerCase().includes(search.toLowerCase()))||[]
 return <>
 <fieldset disabled={busy} className="edit-space">
 <div className="toolstrip panel">{tools.map(([key,name,Icon])=><button key={key} aria-pressed={mode===key} onClick={()=>reset(key)}><Icon size={18}/>{name}</button>)}
 <div className="undo"><button className="round" aria-label={t('Undo','पूर्ववत करें')} disabled={!index} onClick={()=>step(index-1)}><Undo2 size={18}/></button><button className="round" aria-label={t('Redo','फिर करें')} disabled={index+1>=history.length} onClick={()=>step(index+1)}><Redo2 size={18}/></button></div></div>
 <div className="editor-grid">
 <div className="panel desk">
 <div className="paging"><div><button className="round" aria-label={t('Previous page','पिछला पन्ना')} disabled={page<2||!view} onClick={()=>{turn(page-1);reset(mode)}}><ChevronLeft size={17}/></button> {page} / {view?.total||'…'} <button className="round" aria-label={t('Next page','अगला पन्ना')} disabled={!view||page>=view.total} onClick={()=>{turn(page+1);reset(mode)}}><ChevronRight size={17}/></button></div>
 <div><button className="round" aria-label={t('Zoom out','छोटा करें')} disabled={zoom<=75} onClick={()=>scale(zoom-25)}><ZoomOut size={18}/></button> {zoom}% <button className="round" aria-label={t('Zoom in','बड़ा करें')} disabled={zoom>=250} onClick={()=>scale(zoom+25)}><ZoomIn size={18}/></button></div></div>
 <div className="paper-scroll">
 {view?<div className="paper-edit" style={{width:zoom+'%',aspectRatio:view.w/view.h}}>
 <canvas width={view.canvas.width} height={view.canvas.height} ref={base}/>
 <canvas className={movable?'draw':''} width={view.canvas.width} height={view.canvas.height} ref={layer} onPointerDown={e=>point(e,true)} onPointerMove={e=>point(e,false)}/>
 {mode==='edit'&&view.lines.map((l,i)=><button key={i} type="button" title={l.text} aria-label={t('Edit ','बदलें ')+l.text} aria-pressed={line===l} className="line-target" style={{top:l.y/view.h*100+'%',left:l.x/view.w*100+'%',width:l.w/view.w*100+'%',height:l.h/view.h*100+'%'}} onClick={()=>choose(l)}/>)}
 </div>:err?<Alert text={err}/>:<LoaderCircle className="spin"/>}</div></div>
 <div className="stack panel edit-side"><h2>{tools.find(a=>a[0]===mode)?.[1]}</h2>
 {mode!=='edit'||!line?<p className="note">{hint}</p>:<button className="text-btn" onClick={()=>reset()}>{t('Choose another line','दूसरी पंक्ति चुनें')}</button>}
 {view&&mode==='edit'&&!line&&(view.lines.length?<><label className="field">{t('Find text on this page','इस पन्ने पर खोजें')}<input type="search" value={search} onChange={e=>find(e.target.value)}/></label>
 <div className="line-list">{filtered.slice(0,140).map((l,i)=><button key={i} onClick={()=>choose(l)}>{l.text}</button>)}{!filtered.length&&<p>{t('No matching text','कोई टेक्स्ट नहीं मिला')}</p>}</div></>:<p className="notice">{t('No selectable horizontal text found. For a scan, use Add text or draw on the page.','चुनने लायक सीधा टेक्स्ट नहीं मिला। स्कैन पर नया टेक्स्ट जोड़ें या लिखें।')}</p>)}
 {line&&<><span className="font-info">{line.run?.font||t('Font unavailable','फ़ॉन्ट उपलब्ध नहीं')} · {Math.round(line.size*10)/10} pt</span>
 {natural&&<b className="verdict ok"><Check size={15}/>{t('Original font','मूल फ़ॉन्ट')}</b>}
 {line.run?.editable&&<label className="checkline"><input type="checkbox" checked={visual} onChange={e=>over(e.target.checked)}/>{t('Use a visual replacement','दृश्य बदलाव करें')}</label>}
 {!line.run?.editable&&<><p className="notice">{t('This line cannot be uniquely matched to editable font data.','इस पंक्ति का मूल फ़ॉन्ट निश्चित रूप से नहीं मिला।')}</p><label className="checkline"><input type="checkbox" checked={visual} onChange={e=>over(e.target.checked)}/>{t('Use a visual replacement','दृश्य बदलाव करें')}</label></>}
 {visual&&<p className="notice">{t('Covers the line with a coloured box. Original text may remain searchable. Use Redact PDF & photos for sensitive information.','यह पंक्ति को ढकता है। मूल टेक्स्ट खोजा जा सकता है। निजी जानकारी छिपाने के लिए PDF और फ़ोटो रेडैक्ट करें।')}</p>}</>}
 {type&&<label className="field">{mode==='edit'?t('Replacement text','नया टेक्स्ट'):t('Text','टेक्स्ट')}<input autoComplete="off" value={text} maxLength={1000} onChange={e=>patch({text:e.target.value})}/></label>}
 {natural&&invalid&&text!==original&&<p className="notice">{/wide/.test(invalid)?t('Use fewer characters to fit this line.','कम अक्षर लिखें।'):t('These characters are unavailable in this font. Try a visual replacement.','इस फ़ॉन्ट में ये अक्षर नहीं हैं। दृश्य बदलाव चुनें।')}</p>}
 {natural&&<p className="note">{t('Apply to see the actual font. A slightly longer line is fitted to the original width.','असली फ़ॉन्ट देखने के लिए लागू करें। थोड़ा लंबा टेक्स्ट मूल चौड़ाई में फ़िट होगा।')}</p>}
 {mode==='image'&&picture&&<small className="verdict ok image-ready">{t('Image loaded. Tap the page to place it.','इमेज तैयार है। पन्ने पर जगह चुनें।')}</small>}
 {mode==='image'&&<label className="field">{t('Image or signature','इमेज या हस्ताक्षर')}<input type="file" accept={accept('image')} onChange={async e=>{const f=e.target.files?.[0];if(!f)return;const bad=kindCheck([f],t,'image');if(bad)return error(bad);try{patch({picture:await openImage(f,t)})}catch(e){error(message(e,t))}}}/></label>}
 {type&&!natural&&<><Select label={t('Typeface','फ़ॉन्ट')} value={draft.family} opts={[['sans-serif','Sans'],['serif','Serif'],['monospace','Mono']]} change={family=>patch({family})}/>
 <label className="checkline"><input type="checkbox" checked={draft.bold} onChange={e=>patch({bold:e.target.checked})}/>{t('Bold','मोटा')}</label></>}
 {(movable||visual)&&<>{mode!=='highlight'&&<label className="field">{mode==='image'?t('Width','चौड़ाई'):t('Size','आकार')} · {draft.size} pt<input type="range" min="1" max={mode==='image'?500:mode==='ink'||mode==='rect'?20:150} value={draft.size} onChange={e=>patch({size:Number(e.target.value)})}/></label>}
 {mode!=='image'&&<div className="fields"><label className="field">{t('Colour','रंग')}<input type="color" value={draft.color} onChange={e=>patch({color:e.target.value})}/></label>
 {visual&&<label className="field">{t('Background','पृष्ठभूमि')}<input type="color" value={draft.bg} onChange={e=>patch({bg:e.target.value})}/></label>}</div>}</>}
 <Alert text={err}/>
 <button className="button primary full apply-edit" disabled={!ready||busy||!view} onClick={apply}>{busy?<LoaderCircle className="spin"/>:<Check size={18}/>}{t('Apply edit','लागू करें')}</button>
 {mode==='ink'&&path.length>0&&<button className="text-btn" onClick={()=>patch({path:path.slice(0,Math.max(0,path.findLastIndex(p=>!!p.newStroke)))})}>{t('Undo last stroke','अंतिम रेखा हटाएँ')}</button>}
 {path.length>0&&<button className="text-btn" onClick={()=>reset(mode)}>{t('Discard draft','बदलाव रद्द करें')}</button>}
 <button className="button soft full finish-edit" disabled={!count||busy||!!ready||!view} onClick={finish}><Download size={17}/>{t('Finish PDF','PDF बनाएँ')} ({count})</button>
 <p className="note">{t('Apply each change before switching tools or pages. Edits can invalidate digital signatures.','टूल या पन्ना बदलने से पहले बदलाव लागू करें। डिजिटल हस्ताक्षर अमान्य हो सकते हैं।')}</p>
 </div></div></fieldset>
 {!!out.length&&<Exports sources={[file]} results={out} t={t} onClear={clear}/>}
 </>
}
