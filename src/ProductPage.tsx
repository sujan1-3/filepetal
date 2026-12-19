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
import {directory,upscUploadGuide} from './exams'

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
   <section className="tool-guide reading job-guide">
    <h2>{t('How to prepare one signature file','हस्ताक्षर की एक फ़ाइल कैसे बनाएँ')}</h2>
    <ol><li>{t('Sign by hand three times on the same white page in black ink. Leave a clear gap between rows.','सफ़ेद पन्ने पर काली स्याही से तीन बार अपने हस्ताक्षर करें। पंक्तियों के बीच साफ़ जगह छोड़ें।')}</li>
    <li>{t('Scan all three together in good light. Remove borders, shadows and any other writing before you start. For a batch, choose one complete sheet per file.','अच्छी रोशनी में तीनों को एक साथ स्कैन करें। किनारे, छाया और अन्य लिखावट हटाएँ। बैच में हर फ़ाइल एक पूरी शीट हो।')}</li>
    <li>{t('Inspect the cleaned JPG at full size. The ink and row checks are estimates. Check orientation and make sure all three originals are legible.','साफ़ JPG पूरे आकार में देखें। स्याही और पंक्तियों की जाँच अनुमान है। दिशा और तीनों हस्ताक्षरों की स्पष्टता जाँचें।')}</li></ol>
    <h2>{t('Why can a 60 KB signature still fail?','60 KB के हस्ताक्षर की जाँच क्यों असफल हो सकती है?')}</h2>
    <p>{t('A JPG can meet the 20–100 KB limit and still have two rows instead of three. If the checker finds too few rows, look for strokes touching the line above or a shadow joining two signatures. Scan the full sheet again in even light. Never duplicate a single signature.','JPG 20–100 KB के अंदर हो सकती है, फिर भी उसमें तीन की जगह दो पंक्तियाँ हो सकती हैं। अगर कम पंक्तियाँ मिलें तो देखें कि कोई रेखा या छाया दो हस्ताक्षरों को जोड़ तो नहीं रही। एक जैसी रोशनी में पूरा पन्ना फिर से स्कैन करें। एक हस्ताक्षर की कॉपी बनाकर न लगाएँ।')}</p>
    <h2>{t('NDA I and CDS I 2027 signature rules','NDA I और CDS I 2027 के हस्ताक्षर नियम')}</h2>
    <p>{t('Both exam notices call for three handwritten signatures, one below the other, on plain white paper in black ink. Save the scan as signature.jpg. The portal guide says 350–500 pixels. FilePetal uses 450 × 450 px by default. The live photo is a separate step on the UPSC portal.','दोनों सूचनाओं में सादे सफ़ेद कागज़ पर काली स्याही से एक के नीचे एक तीन हस्ताक्षर करने को कहा गया है। स्कैन को signature.jpg नाम से सेव करें। पोर्टल गाइड में 350–500 पिक्सेल दिए हैं। FilePetal का शुरुआती माप 450 × 450 पिक्सेल है। लाइव फ़ोटो अलग से UPSC पोर्टल पर लें।')}</p>
    <p>{t('Checked on 19 December 2026. Follow the latest instructions for your own application.','19 दिसंबर 2026 को जाँच की गई। अपने आवेदन के लिए नवीनतम निर्देश देखें।')}</p>
    <p><a href="https://cms.upsc.gov.in/active-examinations/national-defence-academy-and-naval-academy-examination-i-2027/">{t('UPSC notice for NDA and NA I 2027','NDA और NA I 2027 की UPSC सूचना')}</a></p>
    <p><a href="https://cms.upsc.gov.in/active-examinations/combined-defence-services-examination-i-2027/">{t('UPSC notice for CDS I 2027','CDS I 2027 की UPSC सूचना')}</a></p>
    <p><a href={upscUploadGuide}>{t('UPSC upload guide (PDF, page 5)','UPSC अपलोड गाइड (PDF, पृष्ठ 5)')}</a></p>
    <p><a href={pathFor(lang,'exams/upsc')}>{t('Civil Services photo and signature requirements','सिविल सेवा के लिए फ़ोटो और हस्ताक्षर के नियम')}</a></p>
   </section>
  </>}
 </>
}
