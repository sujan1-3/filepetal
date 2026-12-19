import {useState} from 'react'
import {ArrowRight,BookOpen} from 'lucide-react'
import {catalog,pathFor,type Local} from './catalog'
import {artName} from './countries'
import {lessons,library,type Lesson} from './lessons'
import {publicSize} from './pages'

function Calculator({lesson,t}:{lesson:Lesson,t:Local}){
 const [size,setSize]=useState(lesson.mode==='pdf'?2000:50)
 const [count,number]=useState(10)
 const [w,width]=useState(35),[h,height]=useState(45),[ppi,density]=useState(300)
 const [scan,choose]=useState(true)
 const input=(label:string,v:number,set:(n:number)=>void,max:number,step=1)=><label className="field">{label}<input type="number" inputMode={step===1?'numeric':'decimal'} min={1} max={max} step={step} value={v||''} onChange={e=>set(Number(e.target.value))}/></label>
 const open=(slug:string,title:string,hash='')=><a className="button primary" href={pathFor(t('en','hi')==='hi'?'hi':'en',slug)+hash}>{title}<ArrowRight size={17}/></a>
 if(lesson.mode==='ocr')return <>
   <h2>{t('Can you copy a word?','क्या एक शब्द कॉपी हो रहा है?')}</h2>
   <div className="chips">{[true,false].map(s=><button key={String(s)} aria-pressed={s===scan} className={s===scan?'selected':''} onClick={()=>choose(s)}>{s?t('No, it’s a picture','नहीं, यह इमेज है'):t('Yes, text is selectable','हाँ, टेक्स्ट चुन सकता हूँ')}</button>)}</div>
   <output>{scan?t('Add a searchable text layer to the scan.','स्कैन में खोजने योग्य टेक्स्ट जोड़ें।'):t('Read the existing text without OCR.','बिना OCR के मौजूदा टेक्स्ट पढ़ें।')}</output>
   {scan?open('ocr-pdf',t('Open OCR','OCR खोलें')):open('pdf-to-text',t('Extract text','टेक्स्ट निकालें'))}
 </>
 if(lesson.mode==='ruler'){
   const x=Math.round(w*ppi/25.4),y=Math.round(h*ppi/25.4)
   const ok=w>=1&&h>=1&&Math.max(w,h)<=250&&Number.isInteger(ppi)&&ppi>=1&&ppi<=1200&&x>0&&y>0&&Math.max(x,y)<=10000&&x*y<=24000000
   return <>
     <h2>{t('Photo size calculator','फ़ोटो साइज़ कैलकुलेटर')}</h2>
     <div className="calc-pair">{input(t('Width (mm)','चौड़ाई (मिमी)'),w,width,250,.1)}{input(t('Height (mm)','ऊँचाई (मिमी)'),h,height,250,.1)}</div>
     {input(t('Pixels per inch','पिक्सेल प्रति इंच'),ppi,density,1200)}
     <div className="chips">{[[35,45],[50.8,50.8]].map(([a,b])=><button key={a} className={w===a&&h===b?'selected':''} onClick={()=>{width(a);height(b)}}>{a===35?'35 × 45 mm':'2 × 2 in'}</button>)}</div>
     <output>{ok?x+' × '+y+' px':t('Use 1–250 mm and 1–1,200 PPI, up to 24 MP.','1–250 मिमी और 1–1,200 PPI चुनें, अधिकतम 24 MP।')}</output>
     {ok&&open('resize-image',t('Crop to this size','इसी आकार में काटें'),'#px='+x+'x'+y)}
   </>
 }
 const pdf=lesson.mode==='pdf',ok=Number.isInteger(size)&&size>=1&&size<=100000&&(!pdf||(count>=1&&count<=80&&Number.isInteger(count)))
 const tool=pdf?'compress-pdf':'compress-image',page=publicSize(tool,size)
 return <>
   <h2>{t('Set your file limit','फ़ाइल सीमा चुनें')}</h2>
   {input(t('Maximum size (KB)','अधिकतम साइज़ (KB)'),size,setSize,100000)}
   <div className="chips">{(pdf?[200,500,1000,2000,5000]:[20,50,100,200]).map(n=><button key={n} className={size===n?'selected':''} onClick={()=>setSize(n)}>{n>=1000?n/1000+' MB':n+' KB'}</button>)}</div>
   {pdf&&input(t('Number of pages','कुल पन्ने'),count,number,80)}
   <output>{ok?pdf?Number((size/count).toFixed(2))+t(' KB per page on average',' KB औसत प्रति पन्ना'):(size*1000).toLocaleString('en-US')+t(' bytes maximum',' बाइट अधिकतम'):t('Use 1–100,000 KB and up to 80 PDF pages.','1–100,000 KB और अधिकतम 80 PDF पन्ने चुनें।')}</output>
   {ok&&open(page||tool,pdf?t('Compress PDF','PDF छोटा करें'):t('Compress photo','फ़ोटो छोटी करें'),page?'':'#kb='+size)}
 </>
}

export function Guides({lesson,t}:{lesson?:Lesson,t:Local}){
 const lang=t('en','hi')==='en'?'en':'hi',intro=lesson||library(t)
 const tools=catalog(t)
 return <article className="collection guides">
  <div className="tool-guide"><img className="guide-picture" width="1200" height="630" src={artName(lesson?.slug||'guides',lang)} alt=""/><div><h1>{intro.title}</h1><p>{intro.description}</p></div></div>
  {lesson?<div className="reading">
    <aside className="panel calculator"><Calculator t={t} lesson={lesson}/></aside>
    <section><ol>{lesson.steps.map(([heading,body])=><li key={heading}><h2>{heading}</h2><p>{body}</p></li>)}</ol>
     <p className="guide-hint">{lesson.hint}</p>
     <nav className="guide-links">{lesson.links.map(id=><a key={id} href={pathFor(lang,id)}>{tools.find(a=>a.id===id)?.title}<ArrowRight size={15}/></a>)}</nav>
    </section>
  </div>:<div className="lesson-list">{lessons(t).map(entry=><a key={entry.slug} href={pathFor(lang,entry.slug)}>
    <img width="1200" height="630" src={artName(entry.slug,lang)} alt=""/><div><h2>{entry.title}</h2><p>{entry.description}</p><span><BookOpen size={17}/>{t('Open guide','गाइड खोलें')}<ArrowRight size={16}/></span></div></a>)}</div>}
 </article>
}
