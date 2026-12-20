import {createContext,useContext,useState,useRef,Fragment,type ReactNode} from 'react'
import {Files,FileArchive,X,Plus} from 'lucide-react'
import {archive,message,safeNames} from './engine'
import {type Tool,type Output,type Local,type Language,accept,heicAccept,flexible,pathFor,size} from './catalog'
import {formId,officeInputs} from './collections'
import {isProduct,fileOnly} from './products'
import './batchArea.css'

type Bucket={add:(items:Output[])=>void,left:number}
const Context=createContext<Bucket|null>(null)
export function BatchCollect({results,t,report}:{results:Output[],t:Local,report?:string}){
 const queue=useContext(Context)
 if(!queue||!results.length)return null
 return <div className="batch-collect">
  <button type="button" className="text-btn" onClick={()=>queue.add(report?[...results,{name:'report.txt',blob:new Blob([report],{type:'text/plain;charset=utf-8'})}]:results)}>
   <Plus size={17}/>{queue.left?t('Add to batch and open next','बैच में जोड़ें और अगली खोलें'):t('Add to batch and start another','बैच में जोड़ें और फिर शुरू करें')}
  </button>
  {queue.left>0&&<small>{queue.left} {t('waiting','बाकी')}</small>}
 </div>
}
function formats(tool?:Tool){
 if(!tool)return accept()
 const {id,kind}=tool
 if(id==='heic-to-jpg')return heicAccept
 const ext=officeInputs[id]
 if(ext)return ext==='xlsx'?'.xls,.xlsx':'.'+ext
 if(isProduct(id)){
  const list=fileOnly[id]
  if(list)return list.split(',').map(v=>'.'+v).join(',')
  if(['fill-pdf','notes-to-pdf-for-whatsapp'].includes(id))return accept()
 }
 return accept(flexible(id)?undefined:kind)
}
export function BatchArea({tool,t,lang,choose,enable,trail,children}:{trail:ReactNode,tool?:Tool,t:Local,lang:Language,choose:(f:File[])=>void,enable:boolean,children:ReactNode}){
 const [batch,add]=useState<Output[]>([]),[waiting,set]=useState<File[][]>([])
 const [generation,update]=useState(0),[busy,hold]=useState(false),[error,say]=useState('')
 const ref=useRef<HTMLDetailsElement>(null)
 const [open,setOpen]=useState(false)
 if(!enable||tool?.id==='batch-tools')return <>{trail}{children}</>
 const id=tool?.id||'studio'
 const pair=['compare-pdf','duplex-pdf','photo-signature-joiner','id-card-print'].includes(id)
 const acceptsQueue=!formId(id)&&!['merge-pdf','combine-pdfs','studio'].includes(id)
 const next=(groups:File[][])=>{
  set(groups.slice(1));choose(groups[0]||[]);update(n=>n+1);say('')
  if(ref.current){
   ref.current.open=true
   ref.current.scrollIntoView({block:'start'})
  }
 }
 const append=(outputs:Output[])=>{
  add(existing=>safeNames([...existing,...outputs]))
  next(waiting)
 }
 const load=(files:File[])=>{
  if(!files.length)return
  if(pair&&files.length%2){say(t('Choose an even number of files, in pairs.','फ़ाइलें जोड़ियों में चुनें।'));return}
  const groups:File[][]=[]
  for(let i=0;i<files.length;i+=pair?2:1)groups.push(files.slice(i,i+(pair?2:1)))
  next(groups)
 }
 return <Context.Provider value={{add:append,left:waiting.length}}>
  <div className="work-nav">
  {trail}
  <details className="batch-area" ref={ref} onToggle={e=>setOpen(e.currentTarget.open)}>
   <summary><Files size={16}/><span>{t('Batch mode','बैच मोड')}</span>
    {!!(batch.length+waiting.length)&&<b>{batch.length} {t('saved','तैयार')} · {waiting.length} {t('waiting','बाकी')}</b>}</summary>
   <div className="batch-body">
    <p className="note">{t('After each run, select “Add to batch” to keep the outputs here. Download the ZIP before changing tools or closing this page.','हर बार “बैच में जोड़ें” चुनें। टूल बदलने या पन्ना बंद करने से पहले ZIP डाउनलोड करें।')}</p>
    {open&&acceptsQueue&&!waiting.length&&<label className="batch-pick button soft">
     {pair?t('Start a new queue of pairs','जोड़ियों की नई कतार'):t('Start a new queue','नई कतार शुरू करें')}
     <input type="file" multiple accept={formats(tool)} onChange={e=>{load(Array.from(e.target.files||[]));e.target.value=''}}/>
    </label>}
    {acceptsQueue&&!waiting.length&&<small>{t('A new queue replaces the current inputs. Results already saved here are kept.','नई कतार मौजूदा इनपुट बदलेगी। इस बैच में पहले से सहेजी फ़ाइलें रहेंगी।')}</small>}
    {!!waiting.length&&<div className="batch-buttons"><small>{t('Up next','अगली फ़ाइल')} · {waiting[0].map(f=>f.name).join(' + ')}</small>
     <button className="text-btn" type="button" onClick={()=>next(waiting)}>{t('Skip current','मौजूदा छोड़ें')}</button>
     <button className="text-btn" type="button" onClick={()=>set([])}>{t('Clear queue','कतार हटाएँ')}</button></div>}
    {!!batch.length&&<>
     <ul>{batch.map(({name,blob},i)=><li key={name}><span>{name} · {size(blob.size)}</span>
      <button type="button" className="round" aria-label={t('Remove ','हटाएँ ')+name} disabled={busy} onClick={()=>add(batch.filter((_,n)=>n!==i))}><X size={15}/></button></li>)}</ul>
     <div className="batch-buttons">
      <button type="button" className="button primary batch-download" disabled={busy} onClick={async()=>{
       hold(true);say('')
       try{await archive(batch,'FilePetal-batch.zip')}catch(e){say(message(e,t))}finally{hold(false)}
      }}><FileArchive size={17}/>{t('Download batch ZIP','बैच ZIP डाउनलोड करें')} · {batch.length}</button>
      <button type="button" className="text-btn" disabled={busy} onClick={()=>add([])}>{t('Clear saved results','बैच की फ़ाइलें हटाएँ')}</button>
     </div>
    </>}
    <a href={pathFor(lang,'batch-tools')}>{t('Apply one conversion to many files','कई फ़ाइलों पर एक साथ काम करें')} →</a>
    {error&&<p className="warning" role="alert">{error}</p>}
   </div>
  </details>
  </div>
  <Fragment key={generation}>{children}</Fragment>
 </Context.Provider>
}
