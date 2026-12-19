import {ProductGuide} from './ProductGuide'
import {BatchDesk} from './BatchDesk'
import {SheetDesk} from './SheetDesk'
import {ChatDesk} from './ChatDesk'
import {VideoDesk} from './VideoDesk'
import {KrutiDesk} from './KrutiDesk'
import {ImageDesk} from './ImageDesk'
import {PhotoDesk} from './PhotoDesk'
import {FlowDesk} from './FlowDesk'
import {PdfDesk} from './PdfDesk'
import {type Language,type Local,type Tool,pathFor} from './catalog'
import {type ProductId} from './products'
import {Glyph} from './ui'
import {ExamKit} from './ExamKit'
import {directory} from './exams'

export type ProductProps={tool:Tool,id:ProductId,lang:Language,t:Local,initial:File[],onReset:()=>void}
export default function ProductPage(props:ProductProps){
 const {tool,id,lang,t,initial}=props
 return <>
  <div className="page-head"><Glyph tool={tool}/><div><h1>{tool.title}</h1><p>{tool.description}</p></div></div>
  {id==='batch-tools'&&<BatchDesk {...props}/>}
  {['fill-pdf','mask-aadhaar'].includes(id)&&<SheetDesk {...props}/>}
  {id==='whatsapp-chat-to-pdf'&&<ChatDesk {...props}/>}
  {['mp4-to-gif','compress-video-for-whatsapp','mov-to-mp4'].includes(id)&&<VideoDesk {...props}/>}
  {id==='krutidev-to-unicode'&&<KrutiDesk {...props}/>}
  {['remove-background','ai-image-upscaler','webp-to-jpg','avif-to-jpg','jxl-to-jpg'].includes(id)&&<ImageDesk {...props}/>}
  {['passport-photo-print-sheet','id-card-print','photo-signature-joiner','photo-name-date'].includes(id)&&<PhotoDesk {...props}/>}
  {['workflows','notes-to-pdf-for-whatsapp'].includes(id)&&<FlowDesk {...props}/>}
  {['protect-pdf','unlock-pdf','remove-aadhaar-pdf-password','repair-pdf','crop-pdf'].includes(id)&&<PdfDesk {...props}/>}
  {id!=='upsc-triple-signature'&&<ProductGuide id={id} title={tool.title} lang={lang} t={t}/>}
  {id==='upsc-triple-signature'&&<>
   <ExamKit exam={directory(t).find(e=>e.id==='upsc')!} t={t} lang={lang} initial={initial} triple/>
   <section className="tool-guide reading product-guide">
    <h2>{t('How to prepare one signature file','हस्ताक्षर की एक फ़ाइल कैसे बनाएँ')}</h2>
    <ol><li>{t('Sign by hand three times on the same white page in black ink. Leave a clear gap between rows.','सफ़ेद पन्ने पर काली स्याही से तीन बार अपने हस्ताक्षर करें। पंक्तियों के बीच साफ़ जगह छोड़ें।')}</li>
    <li>{t('Scan all three together in good light. Remove borders, shadows and any other writing before you start. For a batch, choose one complete sheet per file.','अच्छी रोशनी में तीनों को एक साथ स्कैन करें। किनारे, छाया और अन्य लिखावट हटाएँ। बैच में हर फ़ाइल एक पूरी शीट हो।')}</li>
    <li>{t('Inspect the cleaned JPG at full size. The ink and row checks are estimates. Check orientation and make sure all three originals are legible.','साफ़ JPG पूरे आकार में देखें। स्याही और पंक्तियों की जाँच अनुमान है। दिशा और तीनों हस्ताक्षरों की स्पष्टता जाँचें।')}</li></ol>
    <p>{t('Based on the UPSC portal guide and CSE 2026 notice. Check the new cycle before submitting.','UPSC पोर्टल गाइड और CSE 2026 सूचना पर आधारित। जमा करने से पहले नए सत्र की सूचना देखें।')}</p>
    <a className="text-btn" href={pathFor(lang,'exams/upsc')}>{t('UPSC sources and dates','UPSC स्रोत और तारीखें')}</a>
   </section>
  </>}
 </>
}
