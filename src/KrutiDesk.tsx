import {useState,useMemo} from 'react'
import {toUnicode} from '@kovapdf/krutidev-unicode'
import type {ProductProps} from './ProductPage'
import {JobDesk,each,type RunContext} from './JobDesk'
import {stem} from './catalog'
import {fail} from './engine'
import {wordFile} from './ocr'

export async function extractLegacy(f:File,ctx:RunContext){
 const {t,signal,status}=ctx
 if(/\.pdf$/i.test(f.name)||f.type==='application/pdf'){
  const {view}=await import('./pdf')
  const doc=await view(f),pages:string[]=[]
  try{
   for(let n=1;n<=doc.numPages;n++){
    signal.throwIfAborted();status(f.name+' · '+n+' / '+doc.numPages)
    const p=await doc.getPage(n)
    const text=await p.getTextContent({disableNormalization:true})
    pages.push(text.items.flatMap(i=>'str' in i?[i.str+(i.hasEOL?'\n':'')]:[]).join(''))
    p.cleanup()
   }
  }finally{await doc.loadingTask.destroy()}
  if(!pages.some(s=>s.trim()))return fail(t('No selectable text. Try Hindi OCR for a scanned page.','चुनने योग्य टेक्स्ट नहीं मिला। स्कैन के लिए हिन्दी OCR आज़माएँ।'))
  return pages
 }
 if(!/\.txt$/i.test(f.name)&&f.type!=='text/plain')return fail(t('Choose a TXT or PDF file.','TXT या PDF फ़ाइल चुनें।'))
 const bytes=await f.arrayBuffer()
 try{return [new TextDecoder('utf-8',{fatal:true}).decode(bytes)]}
 catch{return [new TextDecoder('windows-1252').decode(bytes)]}
}
export async function krutiFile(f:File,ctx:RunContext){
 const pages=(await extractLegacy(f,ctx)).map(line=>toUnicode(line)),name=stem(f.name)+'-unicode'
 const doc=await wordFile(name,pages,ctx.t)
 return [{name:name+'.txt',blob:new Blob([pages.join('\n\f\n')],{type:'text/plain;charset=utf-8'})},{...doc,name:name+'.docx'}]
}
export function KrutiDesk(props:ProductProps){
 const {t}=props
 const [raw,write]=useState(''),[preview,set]=useState(''),[copied,success]=useState(false)
 const result=useMemo(()=>raw?toUnicode(raw):preview,[raw,preview])
 return <JobDesk {...props} accepts=".txt,text/plain,.pdf,application/pdf" formats={t('Optional · TXT or selectable PDF','वैकल्पिक · TXT या टेक्स्ट वाली PDF')} allowEmpty
  before={<p className="note">{t('Paste text, add files, or do both. Use only passages typed with Kruti Dev 010. English in the same passage can turn into Hindi characters.','टेक्स्ट पेस्ट करें या फ़ाइलें जोड़ें। सिर्फ़ कृति देव 010 में लिखा भाग लें। साथ के अंग्रेज़ी अक्षर भी हिन्दी में बदल सकते हैं।')}</p>}
  onClear={()=>{write('');set('');success(false)}} onFiles={()=>{set('');success(false)}}
  preview={()=><><label className="field">{t('Kruti Dev 010 text','कृति देव 010 टेक्स्ट')}<textarea rows={6} value={raw} autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder="esjk uke jke gSA" onChange={e=>{write(e.target.value);success(false);set('')}}/></label>
  <button type="button" className="text-btn" onClick={()=>{write('esjk uke jke gSA');success(false)}}>{t('Try a sentence','एक वाक्य आज़माएँ')}</button></>}
  settings={<><label className="field">{t('Hindi preview','हिन्दी में झलक')}<textarea readOnly lang="hi" value={result} rows={7} placeholder={t('Paste text or run a file to preview it.','टेक्स्ट पेस्ट करें या फ़ाइल बदलें।')}/></label>
   <button type="button" className="button soft" disabled={!result} onClick={async e=>{
    const box=e.currentTarget.closest('fieldset')?.querySelector('textarea')
    try{await navigator.clipboard.writeText(result);success(true)}catch{box?.select()}
   }}>{copied?t('Copied','कॉपी हो गया'):t('Copy Hindi text','हिन्दी कॉपी करें')}</button>
   <span className="note">{t('Save as Unicode TXT and Word. Check names, conjuncts, digits and punctuation before using the text.','यूनिकोड TXT और Word में सेव करें। नाम, संयुक्त अक्षर, अंक और विराम चिह्न जाँच लें।')}</span></>}
  action={t('Create TXT and Word','TXT और Word बनाएँ')}
  run={async(files,ctx)=>{
   const all=raw.trim()?[new File([raw],'Hindi.txt',{type:'text/plain'}),...files]:files
   if(!all.length)return fail(t('Paste text or select a file.','टेक्स्ट पेस्ट करें या फ़ाइल चुनें।'))
   const out=await each(all,ctx,f=>krutiFile(f,ctx))
   const sample=await out[0].blob.text()
   if(!ctx.signal.aborted){set(sample);success(false)}
   return out
  }}/>
}
