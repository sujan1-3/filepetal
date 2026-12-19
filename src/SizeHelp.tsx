import {ArrowUpRight} from 'lucide-react'
import {pathFor,type ID,type Local} from './catalog'
import {publicSize} from './pages'

type Item=[string,string,string]

function suggestions(t:Local):Partial<Record<ID,Item[]>>{
 const check:Item=['upload-check',t('Check a file before applying','आवेदन से पहले फ़ाइल जाँचें'),t('Compare the final bytes, format and pixel dimensions with the limits on the form.','फ़ाइल के बाइट, फ़ॉर्मैट और पिक्सेल की तुलना फ़ॉर्म की सीमाओं से करें।')]
 const signature:Item=['signature-resizer',t('Resize a signature without cropping','हस्ताक्षर बिना काटे छोटा करें'),t('Fit all the strokes into the exact width and height. You can set both a minimum and a maximum in KB.','पूरे हस्ताक्षर को तय चौड़ाई और ऊँचाई में रखें। न्यूनतम और अधिकतम KB भी चुन सकते हैं।')]
 const increase:Item=['increase-image-size-in-kb',t('JPG smaller than the minimum?','JPG न्यूनतम सीमा से छोटी है?'),t('If the pixels are already right, choose a larger file size without stretching the photo.','अगर पिक्सेल सही हैं तो फ़ोटो को खींचे बिना फ़ाइल का साइज़ बढ़ाएँ।')]
 const photo:Item=['photo',t('Set pixels and KB together','पिक्सेल और KB साथ तय करें'),t('For a 350 × 450 px portrait, frame the face first and keep both dimensions fixed while reducing the file size.','350 × 450 पिक्सेल में पहले चेहरा सेट करें। फ़ाइल छोटी करते समय दोनों माप तय रहेंगे।')]
 const scans:Item=['images-to-pdf#kb=200',t('Make a 200 KB PDF from photos','फ़ोटो से 200 KB तक की PDF बनाएँ'),t('Start with the original photos. The size limit covers every page together, including the PDF structure.','मूल फ़ोटो से शुरू करें। सभी पन्नों और PDF की संरचना पर एक ही सीमा लागू होगी।')]
 const compress:Item=['compress-image#kb=50',t('Make a photo fit 50 KB','फ़ोटो को 50 KB तक छोटा करें'),t('Use a maximum when only the file size matters. Set 49 KB if the rule says strictly less than 50 KB.','सिर्फ़ फ़ाइल साइज़ तय हो तो अधिकतम सीमा चुनें। 50 KB से कम चाहिए तो 49 KB रखें।')]
 return {
  'compress-pdf':[scans,
   ['split-by-size',t('Keep selectable text','चुनने योग्य टेक्स्ट रखें'),t('If several files are allowed, split the original by size. A single page that is too large still needs compression.','कई फ़ाइलों की अनुमति हो तो मूल PDF साइज़ से बाँटें। कोई एक पन्ना बड़ा हो तो उसे छोटा करें।')],
   ['guides/compress-pdf-to-2mb',t('How much space does each page get?','हर पन्ने को कितनी जगह मिलेगी?'),t('A 200 KB file with four pages has about 50 KB per page. Use the calculator to plan for longer scans.','200 KB में चार पन्नों को औसतन 50 KB मिलेंगे। लंबे स्कैन के लिए कैलकुलेटर इस्तेमाल करें।')]],
  'compress-image':[photo,signature,increase],
  'signature-resizer':[
   ['exams',t('Find exam signature sizes','परीक्षा के हस्ताक्षर का साइज़ देखें'),t('Check the edition and source for SSC, IBPS, RRB and other applications before picking a frame.','फ़्रेम चुनने से पहले SSC, IBPS, RRB और अन्य आवेदनों का संस्करण और स्रोत देखें।')],
   ['sign-pdf',t('Put your signature on a PDF','PDF पर हस्ताक्षर लगाएँ'),t('Place the saved image on a page and adjust its width. This adds a visible mark without a digital certificate.','सेव की हुई इमेज पन्ने पर लगाएँ और चौड़ाई बदलें। यह बिना डिजिटल प्रमाणपत्र का दृश्य हस्ताक्षर होगा।')],check],
  'increase-image-size-in-kb':[compress,signature,check],
  'images-to-pdf':[
   ['compress-pdf#kb=200',t('Already have a PDF?','PDF पहले से है?'),t('Try a 200 KB limit on a scan. Keep your original if you need fillable fields or searchable text.','स्कैन पर 200 KB की सीमा आज़माएँ। भरने योग्य फ़ील्ड या खोजने योग्य टेक्स्ट के लिए मूल फ़ाइल रखें।')],
   ['scan-to-pdf',t('Straighten a tilted page','टेढ़े पन्ने को सीधा करें'),t('Mark the four corners of a document photo to fix perspective and reduce shadows before sharing.','दस्तावेज़ की फ़ोटो के चार कोने चुनें। साझा करने से पहले पन्ना सीधा करें और परछाईं घटाएँ।')],
   ['combine-pdfs',t('Mix images and existing PDFs','इमेज और PDF साथ जोड़ें'),t('Keep existing PDF pages together with new receipts or phone photos in a single file.','मौजूदा PDF पन्नों के साथ नई रसीदें या फ़ोन की फ़ोटो एक ही फ़ाइल में जोड़ें।')]],
  signature:[signature,check],photo:[signature,increase],
  'resize-image':[compress,increase,signature],
  'upload-check':[photo,signature,scans],
  'jpg-to-pdf':[scans,check],'png-to-pdf':[scans,check]
 }
}

export function SizeHelp({id,t}:{id:ID,t:Local}){
 const items=suggestions(t)[id]
 if(!items)return null
 const lang=t('en','hi')==='hi'?'hi':'en'
 return <nav className="size-help" aria-label={t('Related tasks','संबंधित काम')}>
  {items.map(([link,title,detail])=>{
   const [slug,hash]=link.split('#')
   const page=publicSize(slug,Number(hash?.slice(3)))
   return <a key={link} href={pathFor(lang,page||slug)+(hash&&!page?'#'+hash:'')}>
    <h3>{title}<ArrowUpRight size={17}/></h3><p>{detail}</p>
   </a>
  })}
 </nav>
}
