import {BatchArea} from './BatchArea'
import {lazy,Suspense,startTransition,useEffect,useRef,useState,type MouseEvent} from 'react'
import {infoPages,mainExams,mainTools,presets,publicSize} from './pages'
import './reading.css'
import {isProduct,sourceRoute,fileOnly} from './products'
import {Related} from './Related'
import {useSnowfall} from './Snowfall'
import {useAnalytics} from './Analytics'
import {Proof} from './Proof'
import {directoryGroups,directories} from './directoryGroups'
import {Layers3,LayoutGrid,Search,ChevronDown,Star,ShieldCheck,Check,Globe2,X,Menu,LockKeyhole,UserRoundCheck,Stamp,Infinity as Unlimited,ArrowRight,Eraser,Files,SlidersHorizontal,Languages} from 'lucide-react'
import {Lab} from './Lab'
import {catalog,toolCount,accept,isHeic,heicAccept,limit,flexible,extra,translate,validType,pathFor,kindCheck,type Language,type Tool,type ID,type Input,type Local} from './catalog'
import {Chain,Mark,Drop,Layer,Glyph,Info,Alert} from './ui'
import {Workspace} from './Workspace'
import {Studio} from './Studio'
import {Passport} from './Passport'
import {PdfPro} from './PdfPro'
import {countries,artName} from './countries'
import {Finder,resultName,resultPath,otherResults} from './Finder'
import {findTools} from './discover'
import {Guides} from './Guides'
import {Exams} from './ExamPages'
import {directory} from './exams'
import {lessons,library} from './lessons'
import {refreshHead} from './seo'
import {ShareLink} from './ShareLink'
import './pro.css'
import './directory.css'
import './discovery.css'
import {Office} from './Office'
import {Forms} from './Forms'
import {isOffice,officeInputs,officeFile,officeAccept,groups,hubs,matching,formId,shortcut} from './collections'

type Tab='privacy'|'all'|'star'
const ProductPage=lazy(()=>import('./ProductPage'))
const Information=lazy(()=>import('./Information'))
const ToolReading=lazy(()=>import('./ToolReading'))
const ExamReading=lazy(()=>import('./ExamReading'))
type Popup='privacy'|'how'|'pick'|'menu'|'language'|'tools'|'finder'|null
export const oneOnly=(id:ID)=>isOffice(id)||id==='add-image-to-pdf'||id==='sign-pdf'||id==='delete-pdf-pages'||shortcut(id)==='pdf-to-images'?true:extra(id)?limit(id)===1:['passport-photo','edit-pdf','watermark-pdf','page-numbers'].includes(id)||id==='split-pdf'||id==='organize-pdf'||id==='pdf-to-images'
export function App({initialPath}:{initialPath:string}){
 const [path,setPath]=useState(initialPath)
 const [preset,setPreset]=useState('')
 const [files,choose]=useState<File[]>([])
 const [popup,setPopup]=useState<Popup>(null)
 const [fav,setFav]=useState<string[]>([])
 const [tab,setTab]=useState<Tab>('all')
 const [query,search]=useState('')
 const [err,error]=useState('')
 const [warn,warnStorage]=useState('')
 const [pending,select]=useState<File[]>([])
 const input=useRef<HTMLInputElement>(null)
 const lang:Language=path.split('/')[1]==='hi'?'hi':'en'
 const t=translate(lang),tools=catalog(t)
 const local=path.replace(/^\/hi(\/|$)/,'/').split('/')
 const slug=['forms','guides','exams','blog'].includes(local[1])&&local[2]?local[1]+'/'+local[2]:local[1]||'',studio=slug==='studio',place=slug==='passport-photo'?(local[2]||''):''
 const info=infoPages(t).find(x=>x.slug===slug),sizePage=presets(t).find(x=>x.slug===slug)
 const collections=hubs(t),hub=collections.find(h=>h.id===slug)
 const lesson=lessons(t).find(x=>x.slug===slug),isGuide=slug==='guides'||!!lesson
 const exam=slug.startsWith('exams/')?directory(t).find(e=>slug==='exams/'+e.id):undefined,isExam=slug==='exams'||!!exam
 const baseTool=tools.find(a=>a.id===(sizePage?.id||slug))
 const tool=baseTool&&sizePage?{...baseTool,title:sizePage.title,description:sizePage.description}:baseTool
 const home=!(studio||tool||hub||isGuide||isExam||info)
 const snow=useSnowfall(t,home)
 const parent=tool&&collections.find(c=>c.tools.includes(tool.id))
 const b=(name:string)=>pathFor(lang,name)
 const privacy=t('Privacy','गोपनीयता'),how=t('How it works','कैसे काम करता है'),all=t('All tools','सभी टूल')
 const close=()=>{setPopup(null);select([])}
 const navigate=(href:string,items:File[]=[])=>{
   const [pathname,hash='']=href.split('#')
   if(href!==location.pathname+location.hash)window.history.pushState(null,'',href)
   setPreset(hash?'#'+hash:'');setPath(pathname);choose(items);search('');setTab('all');error('');close();window.scrollTo(0,0)
 }
 const follow=(href:string)=>(e:MouseEvent<HTMLAnchorElement>)=>{
  if(e.button!==0||e.shiftKey||e.ctrlKey||e.metaKey||e.altKey)return
  e.preventDefault();navigate(href)
 }
 const changeLang=(l:Language)=>{
  const url=pathFor(l,slug+(place?'/'+place:''));history.replaceState(null,'',url+preset);setPath(url);close()
 }
 useEffect(()=>{
   // Let React finish hydrating the visible page before reading client-only preferences into it.
   startTransition(()=>{
    try{
     const stored=JSON.parse(localStorage.getItem('petal-stars')||'[]')
     if(Array.isArray(stored)&&stored.length)setFav(stored)
    }catch{}
    if(location.hash)setPreset(location.hash)
   })
   const back=()=>{setPreset(location.hash);setPath(location.pathname);close();choose([]);search('');setTab('all');error('')}
   const outside=(e:Event)=>{if(!(e.target as HTMLElement)?.closest?.('.pop-root'))setPopup(p=>p==='language'||p==='tools'||p==='menu'?null:p)}
   const prevent=(e:Event)=>e.preventDefault()
   window.addEventListener('popstate',back);document.addEventListener('pointerdown',outside)
   window.addEventListener('dragover',prevent);window.addEventListener('drop',prevent)
   return()=>{window.removeEventListener('popstate',back);document.removeEventListener('pointerdown',outside);window.removeEventListener('dragover',prevent);window.removeEventListener('drop',prevent)}
 },[])
 useEffect(()=>{
  refreshHead(lang,slug+(place?'/'+place:''))
 },[path])
 const analytics=useAnalytics(t,path,b('privacy'))
 useEffect(()=>{
  const keys=(e:KeyboardEvent)=>{
    if(e.key==='Escape'&&!e.isComposing&&(popup==='finder'||popup==='pick')){e.preventDefault();close();return}
    if(e.key==='Escape'&&(popup==='language'||popup==='tools'||popup==='menu'))close()
    if(e.key==='/'&&!popup&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing&&!(e.target as Element)?.closest?.('input,textarea,select,[contenteditable],dialog')){
      e.preventDefault()
      if(home){input.current?.focus({preventScroll:true});input.current?.scrollIntoView({block:'center'})}
      else setPopup('finder')
    }
  }
  window.addEventListener('keydown',keys);return()=>window.removeEventListener('keydown',keys)
 },[path,popup])
 function star(id:ID){
  const next=fav.includes(id)?fav.filter(x=>x!==id):fav.concat(id)
  setFav(next);try{localStorage.setItem('petal-stars',JSON.stringify(next))}catch{warnStorage(t('Favorites are available for this visit only.','पसंदीदा टूल सिर्फ़ इस सत्र तक रहेंगे।'))}
 }
 function receive(a:File[]){
  const direct=sourceRoute(a[0]?.name||'')
  if(direct&&a.every(f=>sourceRoute(f.name)===direct))return navigate(b(direct),a)
  const office=a.length&&officeFile(a[0].name)
  if(a.length===1&&office)return navigate(b(office),a)
  if(a.length>1&&officeFile(a[0].name)&&a.every(f=>officeFile(f.name)===officeFile(a[0].name)))return navigate(b('batch-tools'),a)
  if(a.some(f=>officeFile(f.name)))return error(t('Open one Office document at a time.','एक बार में एक Office दस्तावेज़ खोलें।'))
  if(a.length>1&&a.every(f=>/\.(heic|heif|avif|jxl|webp|jpg|jpeg|png)$/i.test(f.name))&&a.some(f=>/\.(heic|heif|avif|jxl)$/i.test(f.name)))return navigate(b('batch-tools'),a)
  if(a.length&&a.every(isHeic))return navigate(b('heic-to-jpg'),a)
  const problem=kindCheck(a,t)
  error(problem)
  if(!problem){select(a);setPopup('pick')}
 }
 const choices=tools.filter(x=>!home||tab==='all'||(tab==='star'?fav.includes(x.id):['remove-metadata','redact-pdf','mask-aadhaar','protect-pdf','watermark-pdf','upload-check','scan-cleanup'].includes(x.id)))
 const browse=tab==='all'&&!query.trim()
 const toggle=(id:Tab)=>{setTab(tab===id?'all':id);search('')}
 const matches=findTools(choices,home?query:'')
 const more=tab==='all'?otherResults(query,t):[]
 const first=more[0]?.href||(matches[0]?resultPath(matches[0],t):undefined)
 const searchTitle=t('Search tools','टूल खोजें')
 const examsLink=<a className="navlink exams-link" href={b('exams')} onClick={follow(b('exams'))}>{t('Exams','परीक्षाएँ')}</a>
 const guidesLink=<a className="navlink" href={b('guides')} onClick={follow(b('guides'))}>{t('Guides','गाइड')}</a>
 const assurance=t('No sign-up · Files stay on this device','बिना साइन अप · फ़ाइलें इसी डिवाइस पर रहती हैं')
 const alternate=pathFor(lang==='hi'?'en':'hi',slug+(place?'/'+place:''))
 const region=place?countries(t).find(c=>c.id===place):undefined
 const shareTitle=region?region.name+' · '+tool?.title:info?.title||tool?.title||hub?.title||lesson?.title||exam?.name||
   (isExam?t('Exam photo & signature','परीक्षा फ़ोटो और हस्ताक्षर'):isGuide?library(t).title:studio?'FilePetal Studio':t('Free PDF & image tools','मुफ़्त PDF और इमेज टूल'))
 const shortcuts=[
   [b('exams'),t('Exam presets','परीक्षा सेटिंग')],
   [b('resize-image-to-20kb'),t('Image to 20 KB','इमेज 20 KB')],
   [b('resize-image-to-50kb'),t('Photo to 50 KB','फ़ोटो 50 KB')],
   [b('compress-pdf-to-200kb'),t('PDF to 200 KB','PDF 200 KB')]
 ]
 const clean=t('Redact & clean','छिपाएँ और साफ़ करें'),favorites=t('Favorites','पसंदीदा')
 const benefits=[
  [LockKeyhole,t('No upload','कोई अपलोड नहीं')],
  [UserRoundCheck,t('No sign-up','बिना साइन अप')],
  [Stamp,t('No watermark','बिना वॉटरमार्क')],
  [Unlimited,t('Free, no daily cap','मुफ़्त, रोज़ की सीमा नहीं')]
 ] as const
 const display=(a:Tool)=> <a key={a.id} className="pickitem" href={b(a.id)} onClick={follow(b(a.id))}><Glyph tool={a}/>{a.title}</a>
 const kinds=groups(t).map(section=><div className="menu-col" key={section.title}><strong>{section.title}</strong>
 {section.links.map(display)}
 {section.hub&&<a className="directory-link" href={b(section.hub)} onClick={follow(b(section.hub))}>{section.hub==='forms'?t('View all forms','सभी फ़ॉर्म देखें'):t('View all','सभी देखें')}</a>}</div>)
 const collectionNav=<>{collections.slice(0,3).map(h=><a className="navlink" key={h.id} href={b(h.id)} onClick={follow(b(h.id))}>{h.title}</a>)}</>
 const howLink=<button className="navlink" onClick={()=>setPopup('how')}>{how}</button>
 const privacyLink=<a className="navlink" href={b('privacy')}>{privacy}</a>
 const studioTitle=t('Studio exam pack','स्टूडियो परीक्षा पैक')
 const studioBtn=<a title={studioTitle} aria-label={studioTitle} href={b('studio')} onClick={follow(b('studio'))} className="button studio-nav"><Layers3 aria-hidden="true"/>{t('Studio','स्टूडियो')}<span>{t(' exam pack',' परीक्षा पैक')}</span></a>
 const types=Array.from(new Set(pending.map(f=>validType(f))))
 const fit=tools.filter(a=>a.id!==slug&&!formId(a.id)&&(!(isProduct(a.id)&&fileOnly[a.id])||a.id==='webp-to-jpg'&&pending.every(f=>/\.webp$/i.test(f.name))||a.id==='krutidev-to-unicode'&&pending.every(f=>validType(f)==='pdf'))&&!officeInputs[a.id]&&a.id!=='heic-to-jpg'&&pending.every(f=>matching(a.id,f))&&(types.length===1&&types[0]===a.kind||flexible(a.id)||a.id==='combine-pdfs')&&(a.id==='scan-to-pdf'?true:extra(a.id)?pending.length<=limit(a.id):pending.length===1||!oneOnly(a.id)))
 const CardHeading=hub&&hub.id!==directories.popular?'h2':'h3'
 const cards=(hits:typeof matches)=> <div className="cards">{hits.map(hit=>{const tool=hit.tool,url=resultPath(hit,t);return <article className="card" key={tool.id}>
 <a href={url} onClick={follow(url)}><Glyph tool={tool}/><CardHeading>{resultName(hit,t)}</CardHeading><p>{tool.description}</p></a>
 <button className="round star" aria-pressed={fav.includes(tool.id)} onClick={()=>star(tool.id)} title={fav.includes(tool.id)?t('Remove from favorites','पसंदीदा से हटाएँ'):t('Save to favorites','पसंदीदा में रखें')} aria-label={t('Favorite ','पसंदीदा ')+tool.title}><Star size={19} strokeWidth={1.8} fill={fav.includes(tool.id)?'currentColor':'none'}/></button>
 </article>})}</div>
 const byId=new Map(matches.map(hit=>[hit.tool.id,hit]))
 const grouped=()=>directoryGroups(t).map(group=>{
    const url=b(group.href)
    return <section className="tool-group" key={group.key} aria-labelledby={'group-'+group.key}>
     <div className="group-heading"><h2 id={'group-'+group.key}>{group.label}<span>{group.ids.length}</span></h2>
     {slug===group.href?<button className="text-btn" onClick={()=>setPopup('finder')}><Search/>{searchTitle}</button>:<a href={url} onClick={follow(url)} aria-label={t('See all · ','सभी देखें · ')+group.label}>{t('See all','सभी देखें')}<ArrowRight aria-hidden="true"/></a>}</div>
     {cards(group.ids.map(id=>byId.get(id)!))}
    </section>
 })
 return <Chain.Provider value={receive}>
 <a href="#main-content" className="skip-to-content">{t('Skip to content','मुख्य सामग्री पर जाएँ')}</a>
 <header className="top"><div className="shell header-inner">
 <a className="brand-link" href={b('')} onClick={follow(b(''))}><Mark/></a>
 <nav className="desktop"><div className="pop-root">
 <button className={'navlink '+(popup==='tools'?'active':'')} onClick={()=>setPopup(popup==='tools'?null:'tools')} aria-expanded={popup==='tools'}>{all}<ChevronDown size={15}/></button>
 {popup==='tools'&&<div className="pop mega directory">{kinds}<a className="directory-all" href={b('')+'#tools'} onClick={e=>{follow(b(''))(e);requestAnimationFrame(()=>document.getElementById('tools')?.scrollIntoView())}}><LayoutGrid size={17}/>{t('Browse all '+toolCount+' tools and 3 forms','सभी '+toolCount+' टूल और 3 फ़ॉर्म देखें')}</a></div>}
 </div><a className="navlink" href={b('forms')} onClick={follow(b('forms'))}>{t('Forms','फ़ॉर्म')}</a>{examsLink}{guidesLink}{privacyLink}</nav>
 <div className="actions">{snow.button}<button className="round quick-find" aria-label={searchTitle} title={searchTitle+' (/)'} onClick={()=>setPopup('finder')}><Search size={20}/></button><div className="pop-root">
 <button className="navlink lang-toggle" onClick={()=>setPopup(popup==='language'?null:'language')} aria-expanded={popup==='language'} aria-label={t('Language, English','भाषा, हिन्दी')}><Globe2 size={18}/><span>{t('English','हिन्दी')}</span><ChevronDown size={14}/></button>
 {popup==='language'&&<div className="pop lang-menu">{(['en','hi'] as const).map(l=><button key={l} lang={l} onClick={()=>changeLang(l)}>{l==='hi'?'हिन्दी':'English'}{l===lang&&<Check size={17}/>}</button>)}</div>}</div>
 {studioBtn}
 <div className="mobile pop-root"><button className="round" onClick={()=>setPopup(popup==='menu'?null:'menu')} aria-expanded={popup==='menu'} aria-label={t('Menu','मेन्यू')}><Menu/></button>
 {popup==='menu'&&<div className="pop mobmenu"><a className="navlink" href={b('')} onClick={follow(b(''))}>{all}</a>{collectionNav}{examsLink}{guidesLink}<a className="navlink menu-studio" href={b('studio')} onClick={follow(b('studio'))}>{studioTitle}</a>{howLink}{privacyLink}</div>}</div>
 </div>
 </div></header>
 {analytics.banner}
 {snow.layer}
 {home?<main id="main-content" tabIndex={-1}>
 <section className="hero">
 <div className="shell desk">
 <div className="intro">
 <h1><span className="free-word">{t('Free','मुफ़्त')}<svg viewBox="0 0 128 12" fill="currentColor" preserveAspectRatio="none" aria-hidden="true"><path d="M2 8C28 1 83 -3 125 5Q130 7 123 8C75 5 42 7 4 12Q-2 12 2 8Z"/></svg></span>{t(' PDF & image tools',' PDF और इमेज टूल')}</h1>
 <p><span className="intro-long">{t('Compress a PDF, resize a photo or prepare an exam form. All '+toolCount+'\u00a0tools run right in your browser.','PDF छोटी करें, फ़ोटो का साइज़ बदलें या परीक्षा फ़ॉर्म तैयार करें। सभी '+toolCount+' टूल आपके ब्राउज़र में चलते हैं।')}</span>
 <span className="intro-short">{t(toolCount+' tools to edit, convert and compress files right in your browser.','अपने ब्राउज़र में फ़ाइलें बदलने और छोटी करने के लिए '+toolCount+' टूल।')}</span></p>
 <Drop home accepts={accept()+','+heicAccept+','+officeAccept+',.avif,.jxl,.mov,.mp4,.webm,.m4v,.txt,.zip'} t={t} onFiles={receive}><span className="formats">PDF, Word, PowerPoint, Excel, JPG, PNG, WebP, HEIC</span></Drop>
 <Alert text={err}/>
 <div className="shell trust-strip"><button type="button" onClick={()=>setPopup('privacy')}>{benefits.map(([Icon,label])=><span key={label}><Icon aria-hidden="true"/>{label}</span>)}</button></div>
 </div><Proof t={t} open={(file,kb)=>{
   const page=publicSize('compress-image',kb)
   navigate(page?b(page):b('compress-image')+'#kb='+kb,[file])
 }}/></div>
 </section>
 <section className="shell tools" id="tools" aria-label={all}>
 <div className="toolbar">
 <label className="search"><Search size={19}/><input type="search" ref={input} maxLength={120} autoComplete="off" spellCheck={false} enterKeyHint="go" placeholder={t('Search tools, formats or sizes','टूल, फ़ॉर्मैट या साइज़ खोजें')} aria-label={searchTitle} aria-controls="results" value={query} onChange={e=>search(e.target.value)} onKeyDown={e=>{
   if(e.nativeEvent.isComposing)return
   if(e.key==='Enter'&&first){e.preventDefault();navigate(first)}
   if(e.key==='ArrowDown'&&first){e.preventDefault();document.querySelector<HTMLElement>('#results a')?.focus()}
   if(e.key==='Escape'){e.preventDefault();if(query)search('');else input.current?.blur()}
 }}/>{!query&&<kbd>/</kbd>}</label>
 <button className="favorite-filter" title={favorites} aria-label={favorites} aria-pressed={tab==='star'} onClick={()=>toggle('star')}><Star size={17} fill={tab==='star'?'currentColor':'none'}/></button>
 <nav className="quick-pills" aria-label={t('Quick start','सीधे खोलें')}><span>{t('Quick start','सीधे खोलें')}</span>
 {shortcuts.map(([url,label])=><a key={url} href={url} onClick={follow(url)}>{label}</a>)}
 <button aria-pressed={tab==='privacy'} onClick={()=>toggle('privacy')}><Eraser size={15}/>{clean}</button></nav></div>
 {warn&&<p>{warn}</p>}
 <div id="results"><div role="status" className="match-status">{query&&<>{matches.length+more.length}{t(' results',' परिणाम')}{first&&<span>{t('Press Enter to open the first','पहला खोलने के लिए Enter दबाएँ')}</span>}<button className="text-btn" onClick={()=>{search('');input.current?.focus()}}><X size={14}/>{t('Clear','हटाएँ')}</button></>}</div>
 {more.length>0&&<div className="guide-links">{more.map(({href,title,Icon})=><a key={href} href={href} onClick={follow(href)}><Icon size={17}/>{title}</a>)}</div>}
 {browse?grouped():<section className="tool-group"><div className="group-heading"><h2>{tab==='star'?favorites:tab==='privacy'?clean:t('Search results','खोज के नतीजे')}</h2>
 <button className="text-btn" onClick={()=>{setTab('all');search('')}}>{all}<ArrowRight/></button></div>{cards(matches)}</section>}
 </div>
 {!matches.length&&!more.length&&<div className="empty">{tab==='star'?<Star/>:<Search/>}<h2>{tab==='star'&&!fav.length?t('No favorites yet','अभी कोई पसंदीदा टूल नहीं है'):t('No matching tools','कोई टूल नहीं मिला')}</h2><p>{tab==='star'&&!fav.length?t('Select the star on a tool to keep it here.','किसी टूल को यहाँ रखने के लिए उसके तारे पर क्लिक करें।'):t('Try a shorter search or browse all tools.','छोटे शब्द खोजें या सभी टूल देखें।')}</p><button className="button soft" onClick={()=>{setTab('all');search('')}}>{all}</button></div>}
 <div className="promo"><img width="1200" height="630" loading="lazy" className="mini-illustration" src={artName('studio',lang)} alt={t('Pack a photo, signature and PDF together','फ़ोटो, हस्ताक्षर और PDF का पैक')}/><div className="grow"><h2>{t('One application, many file limits?','एक आवेदन में कई अलग फ़ाइल सीमाएँ?')}</h2><p>{t('Set the rules in Studio and download your whole pack in one ZIP.','Studio में शर्तें तय करें और सारा काम एक ZIP में डाउनलोड करें।')}</p></div><a href={b('studio')} onClick={follow(b('studio'))} className="button primary">{t('Try Studio','स्टूडियो आज़माएँ')}</a></div>
 </section>
 </main>:<main className="work-bg" id="main-content" tabIndex={-1}><div className="work shell">
 <BatchArea key={path} tool={tool} lang={lang} t={t} choose={choose} enable={!!tool||studio} trail={
 <nav className="crumb" aria-label={t('Breadcrumb','पेज की स्थिति')}><a href={b('')} onClick={follow(b(''))}><LayoutGrid size={15}/>{all}</a><span>/</span>
 {parent&&<><a href={b(parent.id)} onClick={follow(b(parent.id))}>{parent.title}</a><span>/</span></>}
 {exam&&<>{examsLink}<span>/</span></>}
 {lesson&&<>{guidesLink}<span>/</span></>}
 {info&&<>{slug.startsWith('blog/')&&<><a href={b('blog')}>{t('Blog','ब्लॉग')}</a><span>/</span></>}{info.title}</>}
 {sizePage&&baseTool&&<><a href={b(baseTool.id)}>{baseTool.title}</a><span>/</span></>}
 {isExam?exam?.name||t('Exams','परीक्षाएँ'):isGuide?lesson?.short||library(t).title:hub?hub.title:place?<><a href={b('passport-photo')} onClick={follow(b('passport-photo'))}>{tool?.title}</a><span>/</span>{countries(t).find(c=>c.id===place)?.name}</>:studio?t('Studio','स्टूडियो'):tool?.title}
 <button className="fine assurance" onClick={()=>setPopup('privacy')}><ShieldCheck size={15}/>{assurance}</button></nav>}>
 <Alert text={err}/>{info?<Suspense fallback={null}><Information page={info} lang={lang} t={t}/></Suspense>:sizePage&&tool?
 <Workspace key={slug} preset={'#kb='+sizePage.kb} tool={tool} t={t} initial={files} onReset={()=>choose([])} dedicated/>:
 isExam?<Exams key={slug} exam={exam} lang={lang} t={t}/>:isGuide?<Guides key={slug} lesson={lesson} t={t}/>:hub?<section className="collection">
 <div className="tool-guide"><img className="guide-picture" width="1200" height="630" src={artName(hub.id,lang)} alt=""/><div><h1>{hub.title}</h1><p>{hub.description}</p><p className="note">{hub.tip}</p></div></div>
 {hub.id===directories.exams&&<nav className="guide-links">{examsLink}{studioBtn}</nav>}
 {hub.id===directories.popular?grouped():cards(hub.tools.map(id=>byId.get(id)!))}
 <nav className="other-collections">{collectionNav}</nav></section>:tool&&isProduct(tool.id)?<Suspense fallback={<p role="status">{t('Opening tool…','टूल खुल रहा है…')}</p>}><ProductPage key={tool.id} tool={tool} id={tool.id} t={t} lang={lang} initial={files} onReset={()=>choose([])}/></Suspense>:tool&&formId(tool.id)?<Forms key={tool.id} t={t} tool={tool}/>:tool&&isOffice(tool.id)?<Office key={tool.id} tool={tool} t={t} initial={files} onReset={()=>choose([])}/>:tool&&extra(tool.id)?<Lab key={tool.id} tool={tool} t={t} initial={files} onReset={()=>choose([])}/>:tool?.id==='passport-photo'?<Passport place={place} lang={lang} t={t} initial={files} onReset={()=>choose([])} route={href=>{if(href!==path)history.pushState(null,'',href);setPath(href);close()}}/>:tool&&['edit-pdf','sign-pdf','add-image-to-pdf','watermark-pdf','page-numbers'].includes(tool.id)?<PdfPro key={tool.id} tool={tool} t={t} initial={files} onReset={()=>choose([])}/>:tool?<Workspace preset={preset} key={tool.id+preset} tool={tool} t={t} initial={files} onReset={()=>choose([])}/>:<Studio t={t} initial={files} onReset={()=>choose([])}/>}
 </BatchArea>
 {!place&&(sizePage||mainTools.includes(slug))&&<Suspense fallback={null}><ToolReading slug={slug} lang={lang} t={t}/></Suspense>}
 {exam&&mainExams.includes(exam.id)&&<Suspense fallback={null}><ExamReading exam={exam} lang={lang} t={t}/></Suspense>}
 {(tool||studio)&&<Related slug={slug} id={tool?.id||'studio'} lang={lang} t={t}/>}
 </div></main>}
 <footer>
 <nav className="shell resource-nav" aria-label={t('About and help','जानकारी और मदद')}>
  {[[t('About','परिचय'),'about'],[t('Contact','संपर्क'),'contact'],[t('Blog','ब्लॉग'),'blog'],[t('FAQ','सवाल-जवाब'),'faq'],[privacy,'privacy'],[t('Terms','शर्तें'),'terms']].map(([label,id])=><a key={id} href={b(id)}>{label}</a>)}
  {analytics.button}
 </nav>
 {analytics.controls}
 <nav className="shell site-map" aria-label={t('Explore FilePetal','FilePetal देखें')}>
 <section><h2>{t('PDF tools','PDF टूल')}</h2>{['edit-pdf','merge-pdf','compress-pdf','ocr-pdf'].map(id=><a key={id} href={b(id)} onClick={follow(b(id))}>{tools.find(a=>a.id===id)?.title}</a>)}</section>
 <section><h2>{t('Photos','फ़ोटो')}</h2>{['passport-photo','resize-image','resize-image-in-cm','compress-image','remove-metadata'].map(id=><a key={id} href={b(id)} onClick={follow(b(id))}>{tools.find(a=>a.id===id)?.title}</a>)}</section>
 <section><h2>{t('Collections','संग्रह')}</h2><a href={b(directories.popular)} onClick={follow(b(directories.popular))}>{all}</a>{collectionNav}{examsLink}<a href={b('studio')} onClick={follow(b('studio'))}>Studio</a></section>
 <section><h2>{guidesLink}</h2>{lessons(t).map(g=><a key={g.slug} href={b(g.slug)} onClick={follow(b(g.slug))}>{g.short}</a>)}</section>
 </nav>
 <div className="shell"><a className="brand-link" href={b('')} onClick={follow(b(''))}><Mark/></a><span className="fine"><LockKeyhole size={14}/>{t('Processed on your device','प्रोसेसिंग आपके डिवाइस पर')}</span><div>
 <ShareLink t={t} path={b(home?'':slug+(region?'/'+region.id:''))} name={shareTitle}/>
 {howLink}<a className="navlink" href={alternate} hrefLang={lang==='hi'?'en':'hi'} onClick={e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();changeLang(lang==='en'?'hi':'en')}}}><Languages size={16}/>{t('हिन्दी','English')}</a></div></div></footer>
 {popup==='finder'&&<Layer t={t} title={searchTitle} close={close}><Finder t={t} tools={tools} go={href=>navigate(href)}/></Layer>}
 {(popup==='privacy'||popup==='how')&&<Layer t={t} title={popup==='privacy'?privacy:how} close={close}><Info t={t} privacy={popup==='privacy'}/></Layer>}
 {popup==='pick'&&<Layer t={t} title={t('What would you like to do?','आप क्या करना चाहते हैं?')} close={close}>
 <p className="selectsummary"><Files size={18}/>{pending.length===1?pending[0].name:pending.length+t(' files selected',' फ़ाइलें चुनी गईं')}</p>
 {fit.length?<div className="picks fit-finder"><Finder t={t} tools={fit} go={href=>navigate(href,pending)} compatible/></div>:<p>{t('Use Studio to prepare images and PDFs together.','इमेज और PDF साथ तैयार करने के लिए Studio खोलें।')}</p>}
 <button className="button soft full" onClick={()=>navigate(b('studio'),pending)}><SlidersHorizontal size={17}/>{t('Set custom limits in Studio','Studio में अपनी सीमा चुनें')}</button>
 </Layer>}
 </Chain.Provider>
}
