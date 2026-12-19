import {languages} from './ocr'
import {type Job,type Options,duplex,sides,corners} from './labCore'
import {Field,Select} from './Workspace'
import {Undo2} from 'lucide-react'
export function LabSettings({job,patch,flip}:{job:Job,patch:(a:Partial<Options>)=>void,flip:(n:number)=>void}){
 const {id,t,o,docs,files}=job,total=docs[0]?.numPages||1,b=docs[1]?.numPages||0
 const range=<label className="field">{t('Pages','पन्ने')}<input value={o.range} placeholder={t('All pages or 1, 3-5','सभी या 1, 3-5')} onChange={e=>patch({range:e.target.value})}/></label>
 function check(field:keyof Options,title:string){
  return <label className="checkline"><input type="checkbox" checked={!!o[field]} onChange={e=>patch({[field]:e.target.checked})}/>{title}</label>
 }
 function slide(key:'divider'|'quality'|'threshold'|'tolerance',label:string,min:number,max:number,unit='%'){
  return <label className="field"><span className="title-row">{label}<output>{o[key]}{unit}</output></span>
  <input type="range" min={min} max={max} value={o[key]} onChange={e=>patch({[key]:+e.target.value})}/></label>
 }
 const paper=<Select label={t('Paper size','कागज़ का आकार')} value={o.paper} opts={[['a4','A4'],['letter','US Letter']]} change={paper=>patch({paper})}/>
 const unit=<Select label={t('Bytes per KB','प्रति KB बाइट')} value={String(o.unit)} change={v=>patch({unit:v==='1024'?1024:1000})} opts={[['1000','1,000'],['1024','1,024']]}/>
 const size=<Field label={t('Maximum per file (KB)','प्रति फ़ाइल सीमा (KB)')} value={o.kb} max={120000} change={kb=>patch({kb})}/>
 const formats=[['jpg','JPG'],['png','PNG'],['webp','WebP']]
 const hint=t('Optional','वैकल्पिक')
 switch(id){
 case 'redact-pdf':return <>
 <b>{o.boxes.length+t(' areas marked',' हिस्से चुने')}</b>
 <div className="title-row"><button type="button" className="button soft" disabled={!o.boxes.length} onClick={()=>{flip(o.boxes.at(-1)!.page);patch({boxes:o.boxes.slice(0,-1)})}}><Undo2 size={17}/>{t('Undo','वापस')}</button><button type="button" className="text-btn" disabled={!o.boxes.length} onClick={()=>patch({boxes:[]})}>{t('Clear all','सभी हटाएँ')}</button></div>
 {total>1&&check('repeat',t('Repeat all boxes on every page','सभी बॉक्स हर पन्ने पर लगाएँ'))}
 <p className="notice">{t('Inspect every page before sharing. The new copy contains only the visible pixels. Text, links and form fields become images.','साझा करने से पहले हर पन्ना देखें। कॉपी में केवल दिखने वाले पिक्सेल होंगे। टेक्स्ट, लिंक और फ़ॉर्म इमेज बन जाएँगे।')}</p></>
 case 'ocr-pdf':return <>
 <Select label={t('Text language','टेक्स्ट की भाषा')} value={o.language} change={language=>patch({language})} opts={languages}/>
 <Select label={t('OCR output','OCR नतीजा')} value={o.recognition} change={recognition=>patch({recognition})} opts={[['both',t('Searchable PDF + Word','खोजने योग्य PDF + Word')],['pdf',t('Searchable PDF','खोजने योग्य PDF')],['docx','Word (DOCX)']]}/>
 {total>1&&range}<p className="note">{t('The reader works one page at a time. There is no fixed OCR page count. Device memory can limit long scans. A text copy is included. Review names and numbers.','रीडर एक बार में एक पन्ना पढ़ता है। OCR में पन्नों की तय सीमा नहीं है। बड़ी फ़ाइलें डिवाइस की मेमोरी पर निर्भर हैं। टेक्स्ट कॉपी भी मिलती है। नाम और अंक जाँचें।')}</p></>
 case 'pdf-to-text':return <>{range}<p className="note">{t('Extracts embedded text. For scanned pages use OCR.','मूल टेक्स्ट निकालें। स्कैन के लिए OCR का उपयोग करें।')}</p></>
 case 'scan-cleanup':return <><b>{o.omit.length+t(' marked to remove',' हटाने के लिए चुने')} · {total-o.omit.length+t(' kept',' रखे')}</b>
 <p className="note">{t('Suggestions use ink coverage and matching previews. Inspect faint marks before selecting pages. Nothing is removed automatically.','सुझाव स्याही और मिलते पूर्वावलोकन पर आधारित हैं। हल्के निशान जाँचें। अपने आप कुछ नहीं हटेगा।')}</p>
 <button type="button" className="button soft" onClick={()=>patch({omit:[]})}>{t('Keep all pages','सभी पन्ने रखें')}</button></>
 case 'compare-pdf':return <>
 <div className="fields"><Field label={t('First page A','आरंभ A')} value={o.skipA+1} max={total} change={v=>{flip(1);patch({skipA:Math.max(0,v-1)})}}/>
 <Field label={t('First page B','आरंभ B')} value={o.skipB+1} max={b} change={v=>{flip(1);patch({skipB:Math.max(0,v-1)})}}/></div>
 {slide('tolerance',t('Ignore small colour differences','रंग अंतर की सीमा'),0,180,' / 255')}
 {check('onlyDiff',t('Only changed pages in PDF','PDF में केवल बदले पन्ने'))}
 <p className="note">{t('Pages align at the top left. A shifted scan can flag many pixels. Check the originals for meaning.','पन्ने ऊपर बाएँ से मिलते हैं। खिसके स्कैन में कई अंतर आ सकते हैं। मूल फ़ाइलें जाँचें।')}</p></>
 case 'split-by-size':return <>{size}{unit}<p className="note">{t('Each part keeps whole pages. If a single page is too big, compress a copy first.','हर भाग में पूरे पन्ने होंगे। एक पन्ना बड़ा हो तो पहले कॉपी छोटी करें।')}</p></>
 case 'split-spreads':return <>{range}
 {total>2&&check('covers',t('Keep first and last pages whole','पहला और अंतिम पन्ना पूरा रखें'))}
 <Select label={t('Split direction','विभाजन')} value={o.vertical?'x':'y'} change={v=>patch({vertical:v==='x'})} opts={[['x',t('Left and right','बायाँ और दायाँ')],['y',t('Top and bottom','ऊपर और नीचे')]]}/>
 {slide('divider',t('Divider position','विभाजन की जगह'),10,90)}
 {check('reverse',o.vertical?t('Right page first','पहले दायाँ पन्ना'):t('Bottom page first','पहले नीचे का पन्ना'))}
 <p className="note">{t('Cropping keeps the full content behind the page boundary. Use Redact to hide private details.','क्रॉप के बाद सीमा के बाहर की जानकारी बनी रहती है। निजी जानकारी के लिए रेडैक्ट करें।')}</p></>
 case 'duplex-pdf':return <>
 {check('reverse',t('Reverse back stack','पीछे के पन्ने उलटें'))}{check('rotate',t('Turn backs by 180°','पीछे के पन्ने 180° घुमाएँ'))}
 <p className="note">{t('A = fronts, B = backs. You can include one extra front at the end.','A = सामने, B = पीछे। अंत में एक अतिरिक्त सामने का पन्ना रख सकते हैं।')}</p>
 <div className="proof-order">{duplex(total,b,o.reverse).map((p,i)=><span key={i}>{p.file?'B':'A'}{p.page}</span>)}</div>
 {total!==b&&total!==b+1&&<p className="notice">{t('Check the page counts.','पन्नों की संख्या जाँचें।')}</p>}</>
 case 'booklet-pdf':return <>{paper}<Field min={0} max={30} label={t('Inside margin (mm)','अंदर का हाशिया (mm)')} value={o.gutter} change={gutter=>patch({gutter})}/>
 {check('rtl',t('Bind on the right','दाहिनी ओर बाँधें'))}
 <b>{Math.ceil(total/4)+t(' sheets · front then back',' शीट · सामने फिर पीछे')}</b>
 <div className="proof-order">{sides(total,o.rtl).map(([a,b],i)=><span key={i}>{a||'–'} | {b||'–'}</span>)}</div>
 <p className="note">{t('Pages become images. Print landscape on both sides at actual size. Flip on the short edge. Dashes are blank slots.','पन्ने इमेज बनेंगे। मूल आकार में लैंडस्केप में दोनों तरफ़ छापें और छोटी धार से पलटें। डैश खाली जगह है।')}</p></>
 case 'scan-to-pdf':return <>
 <Select label={t('Enhancement','सुधार')} value={o.tone} change={tone=>patch({tone})} opts={[['clean',t('Reduce shadows','छाया कम करें')],['color',t('Original colour','मूल रंग')],['gray',t('Grayscale','स्लेटी')],['bw',t('Black & white','काला और सफ़ेद')]]}/>
 {o.tone==='bw'&&slide('threshold',t('Threshold','सीमा'),25,245,'')}
 {paper}<button type="button" className="button soft" onClick={()=>patch({points:corners()})}>{t('Reset corners','कोने रीसेट करें')}</button>
 <p className="note">{t('Save a straightened JPG and a printable PDF. Check light handwriting in the preview.','सीधा JPG और प्रिंट के लिए PDF पाएँ। हल्की लिखावट पूर्वावलोकन में देखें।')}</p></>
 case 'contact-sheet':return <>{paper}
 <label className="field">{t('Sheet title','शीर्षक')}<input placeholder={hint} maxLength={70} value={o.title} onChange={e=>patch({title:e.target.value})}/></label>
 <div className="fields"><Field label={t('Columns','कॉलम')} max={6} value={o.cols} change={cols=>patch({cols})}/><Field label={t('Rows','पंक्तियाँ')} max={8} value={o.rows} change={rows=>patch({rows})}/></div>
 <Select label={t('Caption','कैप्शन')} value={o.labels} change={labels=>patch({labels})} opts={[['index',t('Numbers','अंक')],['name',t('File names','फ़ाइल नाम')],['none',t('None','कोई नहीं')]]}/>
 {!!(o.cols*o.rows)&&<p className="note">{Math.ceil(files.length/(o.cols*o.rows))+t(' printable pages',' प्रिंट पन्ने')}</p>}</>
 case 'upload-check':return <>
 <Select label={t('Required format','ज़रूरी फ़ॉर्मैट')} value={o.format} change={format=>patch({format})} opts={[['any',t('Any supported file','कोई भी समर्थित फ़ाइल')],['pdf','PDF'],...formats]}/>
 <div className="fields">{([['minKB',t('Min KB','न्यूनतम KB')],['kb',t('Max KB','अधिकतम KB')],['maxPages',t('Max PDF pages','अधिकतम पन्ने')],['width',t('Width (px)','चौड़ाई (px)')],['height',t('Height (px)','ऊँचाई (px)')]] as const).map(([k,label])=><label className="field" key={k}>{label}<input type="number" placeholder={hint} min="1" max="120000" value={o[k]||''} onChange={e=>patch({[k]:+e.target.value})}/></label>)}</div>
 {unit}
 <p className="note">{t('Use exact pixel dimensions for photos. Leave limits empty to ignore them. The check cannot predict every portal rule.','फ़ोटो का सटीक पिक्सेल आकार दें। अनावश्यक सीमाएँ खाली रखें। पोर्टल के अन्य नियम भी हो सकते हैं।')}</p></>
 default:return <><Select label={t('Save as','फ़ॉर्मैट')} value={o.out} change={out=>patch({out})} opts={formats.map(([k,v])=>[k==='jpg'?'jpeg':k,v])}/>
 {o.out!=='png'&&slide('quality',t('Quality','गुणवत्ता'),30,100)}
 {id==='remove-metadata'?<>{check('anon',t('Replace original filenames','फ़ाइलों को नए नाम दें'))}
 <p className="note">{t('Exports fresh pixels and checks EXIF again. Visible details stay. Pick PNG for transparency. Animated images become stills.','नई फ़ोटो में EXIF फिर जाँचें। दिखने वाली जानकारी रहेगी। पारदर्शिता के लिए PNG चुनें। एनिमेशन स्थिर हो जाएगा।')}</p></>:<p className="note">{t('Converts the main still photo. Keep originals for motion, depth or HDR.','मुख्य स्थिर फ़ोटो बदलें। गति, गहराई और HDR के लिए मूल फ़ाइल रखें।')}</p>}</>
 }
}
