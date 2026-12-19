import {useState,useRef,useEffect} from 'react'
import {accept} from './catalog'
import {JobDesk} from './JobDesk'
import type {ProductProps} from './ProductPage'
import {Field,Select} from './Workspace'
import type {PrintOpts} from './printTools'
import {Picture} from './ExamKit'

const init:PrintOpts={a4:false,marks:true,fit:false,offset:50,name:'',date:'',width:413,height:531,signHeight:150,min:0,max:200,unit:1000,pad:false}
function Preview({file,o,sheet,alt}:{file:File,o:PrintOpts,sheet:boolean,alt:string}){
 const canvas=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  let active=true
  const c=canvas.current
  if(!c)return
  c.width=0
  createImageBitmap(file).then(img=>{
   if(!active){img.close();return}
   const h=sheet?45:Math.max(1,o.height),w=sheet?35:Math.max(1,o.width),k=500/Math.max(w,h)
   c.width=Math.round(w*k);c.height=Math.round(h*k)
   const g=c.getContext('2d')!
   g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
   const scale=(o.fit?Math.min:Math.max)(c.width/img.width,c.height/img.height),dw=img.width*scale,dh=img.height*scale
   g.drawImage(img,(c.width-dw)/2,(c.height-dh)*(o.fit?50:o.offset)/100,dw,dh)
   img.close()
  }).catch(()=>{})
  return ()=>{active=false}
 },[file,o.width,o.height,o.offset,o.fit,sheet])
 return <canvas ref={canvas} className="pack-preview" role="img" aria-label={alt}/>
}
export function PhotoDesk(props:ProductProps){
 const {t,id}=props
 const cards=id==='id-card-print',sheet=id==='passport-photo-print-sheet',join=id==='photo-signature-joiner'
 const [o,set]=useState(init)
 const update=(patch:Partial<PrintOpts>)=>set(current=>({...current,...patch}))
 const hint=cards?t('Add each card front, then its back. Use tightly cropped, horizontal images. Five pairs fit on one A4 sheet.','पहले कार्ड का आगे और फिर पीछे का चित्र जोड़ें। किनारे काटें और कार्ड आड़ा रखें। एक A4 शीट में पाँच जोड़े आएँगे।'):join?t('Add a portrait followed by a photo of your own signature on white paper. Repeat for each pair.','फ़ोटो के बाद सफ़ेद कागज़ पर अपने हस्ताक्षर की इमेज लगाएँ। अगला जोड़ा भी इसी क्रम में रखें।'):sheet?t('Each photo gets its own sheet. Check the crop before printing.','हर फ़ोटो के लिए अलग शीट बनेगी। प्रिंट करने से पहले किनारे जाँचें।'):t('Use the date the photo was taken. The strip covers the bottom of the picture.','फ़ोटो खिंचवाने की तारीख़ दें। पट्टी फ़ोटो के निचले हिस्से को ढकती है।')
 return <JobDesk {...props} accepts={accept('image')} formats="JPG, PNG, WebP" onClear={()=>update({name:'',date:''})}
  preview={(files)=><><p className="note">{hint}</p>
   {!!files.length&&(cards?<div className="proof-pairs">{files.map((f,i)=><figure key={i}><Picture blob={f} label={f.name}/><figcaption>{Math.floor(i/2)+1} · {i%2?t('Back','पीछे'):t('Front','आगे')}</figcaption></figure>)}</div>:<Preview file={files[0]} sheet={sheet} o={o} alt={t('First photo crop','पहली फ़ोटो का कटाव')}/>)}</>}
  settings={<>
   {sheet&&<Select label={t('Paper and copies','पेपर और प्रतियाँ')} value={o.a4?'A4':'4x6'} change={v=>update({a4:v==='A4'})} opts={[['4x6','4 × 6 in · 8'],['A4','A4 · 30']]}/>}
   {sheet||cards?<><p className="note">{cards?'A4 · 85.60 × 53.98 mm':'35 × 45 mm'} · 300 DPI · PDF + JPG</p>
    <label className="pack-check"><input type="checkbox" checked={o.marks} onChange={e=>update({marks:e.target.checked})}/>{t('Show cut marks','कटाई के निशान लगाएँ')}</label>
    <p className="note">{t('Print the PDF at actual size (100%). Turn off Fit to page and borderless enlargement.','PDF को असली माप (100%) पर प्रिंट करें। Fit to page और बॉर्डरलेस विस्तार बंद रखें।')}</p></>:<>
    {!join&&<><label className="field">{t('Name','नाम')}<input value={o.name} maxLength={90} onChange={e=>update({name:e.target.value})}/></label>
    <label className="field">{t('Date of photograph','फ़ोटो की तारीख़')}<input type="date" value={o.date} onChange={e=>update({date:e.target.value})}/></label></>}
    <div className="proof-pairs"><Field label={t('Width · px','चौड़ाई · px')} value={o.width} min={80} change={v=>update({width:v})}/>
    <Field label={t('Photo height · px','फ़ोटो ऊँचाई · px')} value={o.height} min={80} change={v=>update({height:v})}/></div>
    {join&&<Field label={t('Signature height · px','हस्ताक्षर की ऊँचाई · px')} value={o.signHeight} min={30} change={v=>update({signHeight:v})}/>}
    <div className="proof-pairs"><Field label={t('Minimum KB','न्यूनतम KB')} value={o.min} min={0} change={v=>update({min:v})}/>
    <Field label={t('Maximum KB','अधिकतम KB')} value={o.max} change={v=>update({max:v})}/></div>
    <Select label={t('Bytes per KB','प्रति KB बाइट')} value={String(o.unit)} change={v=>update({unit:v==='1024'?1024:1000})} opts={[['1000','1,000'],['1024','1,024']]}/>
    {o.min>0&&<label className="pack-check"><input type="checkbox" checked={o.pad} onChange={e=>update({pad:e.target.checked})}/>{t('Allow JPEG padding to reach the minimum','न्यूनतम साइज़ के लिए JPG पैडिंग की अनुमति दें')}</label>}
   </>}
   {!cards&&<><label className="pack-check"><input type="checkbox" checked={o.fit} onChange={e=>update({fit:e.target.checked})}/>{t('Keep full photo with white margins','पूरी फ़ोटो सफ़ेद किनारों सहित रखें')}</label>
    {!o.fit&&<label className="field">{t('Vertical crop position','ऊपर या नीचे खिसकाएँ')} · {o.offset}%<input type="range" value={o.offset} onChange={e=>update({offset:+e.target.value})} min="0" max="100"/></label>}</>}
  </>}
  run={async(files,ctx)=>(await import('./printTools')).printJob(id,files,o,ctx)}/>
}
