import {useState} from 'react'
import {JobDesk,each} from './JobDesk'
import {pen,fail,encode} from './engine'
import type {ProductProps} from './ProductPage'
import {accept,stem,type Local} from './catalog'
import {Select} from './Workspace'

export async function convertNewImage(f:File,quality:number,t:Local){
 let img:ImageBitmap
 try{img=await createImageBitmap(f)}
 catch{
  const file=await f.arrayBuffer()
  const decoded=/\.jxl$/i.test(f.name)?await (await import('@jsquash/jxl/decode.js')).default(file):
   /\.avif$/i.test(f.name)?await (await import('@jsquash/avif/decode.js')).default(file):null
  if(!decoded)return fail(t('Choose a supported still image.','एक समर्थित स्थिर इमेज चुनें।'))
  img=await createImageBitmap(decoded)
 }
 try{
  const c=document.createElement('canvas')
  c.width=img.width;c.height=img.height
  const g=pen(c);g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0)
  const blob=await encode(c,'jpeg',quality/100)
  c.width=0
  return {blob,name:stem(f.name)+'.jpg',info:img.width+' × '+img.height+' px · JPG'}
 }finally{img.close()}
}
export function ImageDesk(props:ProductProps){
 const {id,t}=props
 const bg=id==='remove-background',up=id==='ai-image-upscaler'
 const [subject,choose]=useState('person')
 const [color,tint]=useState<'white'|'blue'|'transparent'>('transparent'),[scale,resize]=useState('2'),[quality,set]=useState(93)
 const format=id.split('-')[0]
 return <JobDesk {...props} accepts={bg||up?accept('image'):'.'+format+',image/'+format} formats={bg||up?'JPG, PNG, WebP':format.toUpperCase()}
 settings={bg?<><Select label={t('Background','बैकग्राउंड')} value={color} change={v=>tint(v==='white'||v==='blue'?v:'transparent')}
 opts={[['transparent',t('Transparent · PNG','पारदर्शी · PNG')],['white',t('White · JPG','सफ़ेद · JPG')],['blue',t('Light blue · JPG','हल्का नीला · JPG')]]}/>
 <Select label={t('Subject','मुख्य आकृति')} value={subject} change={choose} opts={[['person',t('Portrait or ID photo','व्यक्ति या पहचान की फ़ोटो')],['object',t('Product or object','उत्पाद या वस्तु')]]}/>
 <p className="note">{subject==='object'?t('Use one clear subject against a contrasting background. Check thin edges and shadows.','अलग रंग के बैकग्राउंड पर एक साफ़ वस्तु लें। पतले किनारे और छाया जाँचें।'):t('For portraits. Check hair, glasses and clothing edges at full size. Some ID rules prohibit changing the background.','पोर्ट्रेट के लिए। बाल, चश्मा और कपड़ों के किनारे जाँचें। कुछ फ़ॉर्म बैकग्राउंड बदलने की अनुमति नहीं देते।')}</p></>:up?<><Select label={t('Enlarge by','स्केल')} value={scale} change={resize} opts={[['2','2×'],['4','4×']]}/>
 <p className="note">{t('The model estimates detail. Start with a small photo. Large pictures can take several minutes. Transparent areas become white.','मॉडल विवरण का अनुमान लगाता है। छोटी फ़ोटो से शुरू करें। बड़ी फ़ोटो में समय लग सकता है। पारदर्शी हिस्से सफ़ेद होंगे।')}</p></>:<>
 <label className="field">{t('JPEG quality','JPG गुणवत्ता')} · {quality}%<input type="range" min="40" max="100" value={quality} onChange={e=>set(+e.target.value)}/></label>
 <p className="note">{t('The first frame is saved. Transparent areas turn white. Original files stay unchanged.','पहला फ़्रेम सेव होगा। पारदर्शी हिस्से सफ़ेद होंगे। मूल फ़ाइल नहीं बदलेगी।')}</p></>}
 run={async(files,ctx)=>{
  if(bg)return (await import('./imageAI')).removeBackground(files,color,ctx,subject==='object')
  if(up)return (await import('./imageAI')).upscale(files,+scale,ctx)
  return each(files,ctx,f=>{
   if(!f.name.toLowerCase().endsWith('.'+format)&&f.type!=='image/'+format)fail(t('Expected file type','फ़ाइल का प्रकार चुनें')+' · '+format.toUpperCase())
   return convertNewImage(f,quality,t)
  })
 }}/>
}
