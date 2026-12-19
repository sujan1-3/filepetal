import {artName} from './countries'
import type {Local,Language} from './catalog'
import type {ProductId} from './products'
import {instructions} from './productHelp'

export function ProductGuide({lang,t,id,title}:{lang:Language,t:Local,id:Exclude<ProductId,'upsc-triple-signature'>,title:string}){
 const steps=instructions(t)[id]
 return <section className="tool-guide job-guide">
  <div className="job-steps"><div><h2>{t('How to use ','इस्तेमाल कैसे करें · ')}{title}</h2>
   <ol>{steps.slice(0,3).map(step=><li key={step}>{step}</li>)}</ol></div>
   <img className="job-picture" loading="lazy" width={1200} height={630} alt="" src={artName(id,lang)}/>
  </div>
  <h3>{steps[3]}</h3><p>{steps[4]}</p>
  {['mask-aadhaar','remove-aadhaar-pdf-password'].includes(id)&&<p><a href="https://www.uidai.gov.in/en/aadhaar-online-services" rel="noreferrer" target="_blank">{t('UIDAI guidance on e-Aadhaar and Masked Aadhaar','ई-आधार और मास्क्ड आधार के लिए UIDAI निर्देश')} ↗</a></p>}
  {id==='whatsapp-chat-to-pdf'&&<p><a href="https://www.ncrb.mha.gov.in/uploads/SankalanPortal/ChaptersBSA.html" rel="noreferrer" target="_blank">{t('Bharatiya Sakshya Adhiniyam, 2023 · Section 63','भारतीय साक्ष्य अधिनियम 2023 · धारा 63')} ↗</a> · <a href="https://www.ncrb.mha.gov.in/uploads/SankalanPortal/ScheduleBSA.html" rel="noreferrer" target="_blank">{t('Prescribed Schedule','निर्धारित अनुसूची')} ↗</a></p>}
  {['ai-image-upscaler','remove-background','compress-video-for-whatsapp','mov-to-mp4','mp4-to-gif'].includes(id)&&<p><a href="/third-party.txt">{t('Model and software credits','मॉडल और सॉफ़्टवेयर का श्रेय')}</a></p>}
 </section>
}
