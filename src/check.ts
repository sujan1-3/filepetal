import {openImage,fail} from './engine'
import {step,txt,type Job} from './labCore'
import {view} from './pdf'
function identify(buf:ArrayBuffer){
 const data=new Uint8Array(buf),tag=String.fromCharCode(...data)
 return tag.slice(0,5)==='%PDF-'?'pdf':data[0]===255&&data[1]===216&&data[2]===255?'jpg':
 tag.startsWith('\x89PNG\r\n\x1a\n')?'png':tag.startsWith('RIFF')&&tag.slice(8,12)==='WEBP'?'webp':'?'
}
export async function check(j:Job){
 const {t,files,o}=j,lines:string[]=[]
 if(o.minKB&&o.kb&&o.minKB>o.kb)fail(t('The minimum is above the maximum.','न्यूनतम सीमा अधिकतम से ज़्यादा है।'))
 let pass=0
 for(const [index,f] of files.entries()){
  step(j,index+1,files.length)
  const ext=f.name.split('.').pop()!.toLowerCase().replace(/^jpeg$/,'jpg')
  const actual=identify(await f.slice(0,16).arrayBuffer()),issues:string[]=[]
  const facts=[actual.toUpperCase(),f.size.toLocaleString('en-US')+' '+t('bytes','बाइट')]
  if(ext!==actual)issues.push(t('file extension mismatch','एक्सटेंशन अलग है'))
  if(o.format!=='any'&&actual!==o.format)issues.push(t('expected ','आवश्यक ')+o.format.toUpperCase())
  facts.push(Number((f.size/o.unit).toFixed(2))+' KB · '+o.unit+' B/KB')
  if(o.minKB&&f.size<o.minKB*o.unit)issues.push(t('below ','सीमा से कम ')+o.minKB+' KB')
  if(o.kb&&f.size>o.kb*o.unit)issues.push(t('over ','सीमा से अधिक ')+o.kb+' KB')
  try{
   if(actual==='pdf'){
    const d=await view(f)
    facts.push(d.numPages+t(' pages',' पन्ने'))
    if(o.maxPages&&d.numPages>o.maxPages)issues.push(t('too many pages','ज़्यादा पन्ने'))
    await d.loadingTask.destroy()
   }else if(actual!=='?'){
    const img=await openImage(new File([f],'photo.'+actual,{type:'image/'+(actual==='jpg'?'jpeg':actual)}),t)
    facts.push(img.width+' × '+img.height+' px')
    if(o.width&&img.width!==o.width||o.height&&img.height!==o.height)issues.push(t('wrong dimensions','आकार अलग है'))
    img.close()
   }else issues.push(t('unrecognized type','फ़ॉर्मैट अज्ञात'))
  }catch{issues.push(t('could not read file','फ़ाइल नहीं पढ़ पाए'))}
  if(!issues.length)pass++
  lines.push((issues.length?t('CHECK','जाँचें'):t('PASS','सही'))+'   '+f.name.replace(/[\r\n]/g,' ')+'\n'+[...facts,...issues].join(' · '))
 }
 const info=pass+' / '+files.length+t(' passed',' सही')
 return [txt('upload-check.txt',info+'\n\n'+lines.join('\n\n'),info)]
}
