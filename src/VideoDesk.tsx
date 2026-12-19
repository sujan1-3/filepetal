import {useState} from 'react'
import {JobDesk} from './JobDesk'
import type {ProductProps} from './ProductPage'
import {Field,Select} from './Workspace'

export function VideoDesk(props:ProductProps){
 const {id,t}=props
 const gif=id==='mp4-to-gif',compress=id==='compress-video-for-whatsapp'
 const [mb,target]=useState(100),[edge,max]=useState(compress?'1280':'1920'),[mute,silent]=useState(false)
 const [start,from]=useState(0),[seconds,length]=useState(4),[rate,fps]=useState('10'),[width,pixels]=useState('360')
 return <JobDesk {...props} formats={gif?'MP4':compress?'MP4, MOV, WebM, M4V':'MOV'} accepts={gif?'.mp4,video/mp4':compress?'.mov,.mp4,.m4v,.webm,video/mp4,video/quicktime,video/webm':'.mov,video/quicktime'}
  action={gif?t('Create GIF','GIF बनाएँ'):compress?t('Compress to MP4','MP4 में छोटा करें'):t('Convert to MP4','MP4 में बदलें')}
  settings={<>
   {gif?<><div className="proof-pairs">
    <label className="field">{t('Start · sec','शुरू · सेकंड')}<input type="number" required min={0} step={.1} value={start} onChange={e=>from(+e.target.value)}/></label>
    <Field label={t('Length · sec','अवधि · सेकंड')} value={seconds} min={1} max={30} change={length}/></div>
    <Select label={t('GIF width','GIF की चौड़ाई')} value={width} change={pixels} opts={['240','360','480','640','800'].map(v=>[v,v+' px'])}/>
    <Select label={t('Frame rate','फ़्रेम दर')} value={rate} change={fps} opts={['6','10','12','15','20'].map(v=>[v,v+' fps'])}/>
    <p className="note">{t('The GIF loops without audio. Use a short segment to keep the file small.','बिना आवाज़ के GIF बार-बार चलेगी। छोटी फ़ाइल के लिए छोटी क्लिप लें।')}</p></>:<>
    {compress&&<><label className="field">{t('Target per video · MB','हर वीडियो का लक्ष्य · MB')}<input type="number" min={.1} max={1500} step={.1} required value={mb||''} onChange={e=>target(+e.target.value)}/></label>
    <div className="chips">{[16,25,50,100].map(n=><button type="button" key={n} className={mb===n?'selected':''} onClick={()=>target(n)}>{n} MB</button>)}</div>
    <p className="note">{t('100 MB is a starting target. Check the current limit in the app you plan to use.','100 MB शुरुआती लक्ष्य है। भेजने से पहले ऐप की मौजूदा सीमा जाँच लें।')}</p></>}
    <Select label={t('Longest side up to','सबसे लंबा किनारा')} value={edge} change={max} opts={['480','720','960','1280','1920','3840'].map(v=>[v,v+' px'])}/>
    <label className="pack-check"><input type="checkbox" checked={mute} onChange={e=>silent(e.target.checked)}/>{t('Remove audio','आवाज़ हटाएँ')}</label>
   </>}
   <p className="note">{t('Keep this tab open. The 32 MB video engine loads when you run the tool. Large clips need more memory.','टैब खुला रखें। काम शुरू करने पर 32 MB का इंजन लोड होगा। बड़ी क्लिप को अधिक मेमोरी चाहिए।')}</p>
  </>}
  run={async(files,ctx)=>(await import('./video')).clips(id,files,{mb,edge:+edge,mute,seconds,start,rate:+rate,width:+width},ctx)}/>
}
