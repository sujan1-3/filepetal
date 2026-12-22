import {useState} from 'react'
import {Check,Link2,SlidersHorizontal} from 'lucide-react'
import {catalog,pathFor,type ID,type Local} from './catalog'
import {ShareLink} from './ShareLink'
import {publicSize} from './pages'
import {shortcut} from './collections'
import {readLimit} from './discover'
import type {Config} from './engine'
import './size.css'
import './packs.css'

const special=(id:ID)=>id==='increase-image-size-in-kb'||id==='signature-resizer'
export const sizeControl=(id:ID)=>special(id)||['compress-image','compress-pdf','images-to-pdf','photo'].includes(shortcut(id))
export function sizePreset(id:ID,hash:string):Partial<Config>{
 const params=new URLSearchParams(hash.replace(/^#/,''))
 const unit=params.get('unit')==='1024'?1024 as const:1000 as const
 const minimum=Number(params.get('min')||0)
 hash=hash.replace(/&unit=(?:1024|1000)$/,'')
 if(id!=='signature-resizer')hash=hash.replace(/&min=\d+$/,'')
 if(id==='signature-resizer'){
   const parsed=hash.match(/^#kb=([1-9]\d{0,4})&px=([1-9]\d{0,4})x([1-9]\d{0,4})&min=(\d{1,5})$/)
   if(parsed){
     const [,kb,width,height,minKB]=parsed.map(Number)
     if(kb<=10000&&minKB<=kb&&width<=10000&&height<=10000&&width*height<=24000000)return {kb,width,height,minKB,unit}
   }
 }
 const kb=readLimit(hash,sizeCap(id))
 return kb?{kb,unit,minKB:Number.isInteger(minimum)&&minimum>0&&minimum<=kb?minimum:0}:{}
}
const sizeCap=(id:ID)=>special(id)?10000:id==='compress-pdf'?120000:100000

// SSC states about 6 × 2 cm without a DPI. 472 × 157 px is that box at 200 DPI. IBPS and SBI prefer 140 × 60 px.
const examLimits=[['SSC · 10–20 KB',{kb:20,minKB:10,width:472,height:157}],['IBPS, SBI · 10–20 KB',{kb:20,minKB:10,width:140,height:60}]] as const
type Props={toolId:ID,o:Config,t:Local,update:(c:Partial<Config>)=>void,pages?:number}
function CopySize({hash,t,toolId,detail}:{hash:string,t:Local,toolId:ID,detail:string}){
 const [copied,setCopied]=useState(''),[manual,setManual]=useState('')
 const page=publicSize(toolId,Number(hash.slice(4)))
 const href=pathFor(t('en','hi')==='hi'?'hi':'en',page||toolId)+(page?'':hash)
 async function copy(){
   const url=location.origin+href
   try{
     await navigator.clipboard.writeText(url)
     setManual('');setCopied(href)
     setTimeout(()=>setCopied(''),2800)
   }catch{setManual(url)}
 }
 return <div className="size-copy">
  <button type="button" className="text-btn" onClick={copy}>
   {copied===href?<Check size={16}/>:<Link2 size={16}/>}<span aria-live="polite">{copied===href?t('Size link copied','साइज़ लिंक कॉपी हुआ'):t('Copy size link','साइज़ लिंक कॉपी करें')}</span>
  </button>
  <ShareLink t={t} path={href} name={catalog(t).find(tool=>tool.id===toolId)!.title} detail={detail}/>
  {manual.endsWith(href)&&<input type="text" readOnly aria-label={t('Link to size settings','साइज़ सेटिंग का लिंक')} value={manual} onFocus={e=>e.currentTarget.select()}/>}
 </div>
}

export function SizeControls({toolId,o,t,update,pages}:Props){
 const id=shortcut(toolId),sign=id==='signature-resizer',exact=id==='increase-image-size-in-kb'
 const pdf=id==='compress-pdf'||id==='images-to-pdf'
 const max=sizeCap(id)
 const valid=Number.isInteger(o.kb)&&o.kb>=1&&o.kb<=max&&o.minKB<=o.kb&&(!sign||(
   Number.isInteger(o.minKB)&&o.minKB>=0&&o.minKB<=o.kb&&
   Number.isInteger(o.width)&&Number.isInteger(o.height)&&Math.min(o.width,o.height)>0&&Math.max(o.width,o.height)<=10000&&o.width*o.height<=24000000
 ))
 const hash='#kb='+o.kb+(sign?'&px='+o.width+'x'+o.height+'&min='+o.minKB:o.minKB?'&min='+o.minKB:'')+(o.unit===1024?'&unit=1024':'')
 const detail=(sign?o.width+' × '+o.height+' px  ·  ':'')+(o.minKB?o.minKB+'–':exact?'':'≤ ')+o.kb+' KB'
 const input=(field:'width'|'height'|'kb'|'minKB',label:string,limit:number,optional=false)=>{
   return <label className="field">{label}<input type="number" required={!optional} value={o[field]||''} inputMode="numeric"
     min={optional?0:1} max={limit} step={1} placeholder={optional?t('Optional','वैकल्पिक'):''}
     onChange={e=>update({[field]:Number(e.target.value)})}/></label>
 }
 const limits=pdf?[100,200,500,1000,2000]:sign?[10,20,30,50,100]:[20,50,100,200,500]
 const heading=exact?t('Target JPG size','JPG का तय साइज़'):id==='images-to-pdf'?t('One limit for the whole PDF','पूरी PDF की एक सीमा'):sign?t('Signature size','हस्ताक्षर का साइज़'):t('File size limit','फ़ाइल साइज़ सीमा')
 const maxLabel=exact?t('Exact size (KB)','तय साइज़ (KB)'):pdf?t('Size limit in KB (optional)','KB सीमा (वैकल्पिक)'):t('Maximum size (KB)','अधिकतम साइज़ (KB)')
 return <div className="size-controls">
  <div className="size-title"><strong><SlidersHorizontal size={16}/>{heading}</strong>
   {valid&&<CopySize key={hash} toolId={toolId} t={t} hash={hash} detail={detail}/>}
  </div>
  {sign&&<div className="size-frames">
   <div className="chips" role="group" aria-label={t('Exam limits','परीक्षा की सीमाएँ')}>{examLimits.map(([label,p])=>{
     const on=o.kb===p.kb&&o.minKB===p.minKB&&o.width===p.width&&o.height===p.height
     return <button key={label} type="button" aria-pressed={on} className={on?'selected':''} onClick={()=>update(p)}>{label}</button>
   })}</div>
   <div className="fields">{input('width',t('Width (px)','चौड़ाई (px)'),10000)}{input('height',t('Height (px)','ऊँचाई (px)'),10000)}</div>
   <div className="chips">{[[140,60],[300,80],[400,150]].map(([width,height])=>{
     const selected=o.width===width&&o.height===height
     return <button key={width} type="button" aria-pressed={selected} className={selected?'selected':''} onClick={()=>update({width,height})}>{width} × {height}</button>
   })}</div>
  </div>}
  <div className="size-choices">
   <div className={!exact?'fields':'size-number'}>
    {!exact&&input('minKB',t('Minimum (KB)','न्यूनतम (KB)'),Math.min(o.kb,max),true)}
    {input('kb',maxLabel,max,pdf)}
   </div>
   <div className="chips">{(pdf?[0,...limits]:limits).map(kb=><button key={kb} type="button" className={o.kb===kb?'selected':''}
    aria-pressed={o.kb===kb} onClick={()=>update({kb})}>{kb===0?(id==='images-to-pdf'?t('No limit','बिना सीमा'):t('Auto','अपने आप')):kb>=1000&&o.unit===1000?kb/1000+' MB':kb+' KB'}</button>)}</div>
  </div>
  <div className="pack-controls">
   <label className="field pack-unit">{t('Bytes per KB','प्रति KB बाइट')}<select value={o.unit} onChange={e=>update({unit:Number(e.target.value)===1024?1024:1000})}><option value="1000">1,000</option><option value="1024">1,024</option></select></label>
   {(id==='compress-image'||id==='photo')&&o.minKB>0&&<label className="pack-check"><input type="checkbox" checked={o.allowPadding} onChange={e=>update({allowPadding:e.target.checked})}/>{t('Allow blank JPEG comments if necessary. Some portals strip them.','ज़रूरत हो तो JPG में खाली टिप्पणियाँ जोड़ें। कुछ पोर्टल इन्हें हटाते हैं।')}</label>}
  </div>
  {!exact&&o.minKB>0&&o.minKB>o.kb&&<p role="alert" className="note">{t('The minimum is higher than the maximum.','न्यूनतम साइज़ अधिकतम से बड़ा है।')}</p>}
  {valid&&pdf&&!!pages&&pages>1&&<output className="size-budget">
   {pages} {t('pages','पन्ने')} · {Number((o.kb/pages).toFixed(2))}{t(' KB per page on average, including PDF structure. Check small print after saving.',' KB प्रति पन्ना औसत, PDF संरचना सहित। सेव करके छोटे अक्षर जाँचें।')}
  </output>}
  {exact&&<p className="note">{t('Use a target above the original size. The JPG is re-encoded and may include blank JPEG comments to reach that size. Extra bytes add no image detail.','मूल फ़ाइल से बड़ा साइज़ चुनें। नई JPG में साइज़ पूरा करने के लिए खाली JPEG टिप्पणियाँ जुड़ सकती हैं। इससे तस्वीर में नई बारीकियाँ नहीं आतीं।')}</p>}
  {sign&&o.minKB===10&&o.kb===20&&<p className="note">{t('IBPS and SBI prefer 140 × 60 px, a frame that often stays under 10 KB. If that happens, use a clearer scan or a larger frame with the same shape, such as 280 × 120 px, and check the portal preview. SSC gives about 6 × 2 cm and no pixel size, so 472 × 157 px is an example at 200 DPI.','IBPS और SBI में 140 × 60 px बेहतर बताया गया है, पर इस माप की फ़ाइल अक्सर 10 KB से छोटी रहती है। ऐसा हो तो ज़्यादा साफ़ स्कैन लें या उसी अनुपात का बड़ा फ़्रेम चुनें, जैसे 280 × 120 px, और पोर्टल पर झलक देखें। SSC में लगभग 6 × 2 सेमी लिखा है, पिक्सेल नहीं। 472 × 157 px, 200 DPI पर एक उदाहरण है।')}</p>}
  {sign&&<p className="note">{t('The signature fits inside a white JPG. Check your form for the required dimensions.','हस्ताक्षर सफ़ेद JPG में पूरा रखा जाएगा। ज़रूरी पिक्सेल अपने फ़ॉर्म में देखें।')}</p>}
 </div>
}
