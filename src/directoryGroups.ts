import type {ID,Local} from './catalog'

// These are task categories. A PDF scanner, for example, can take an image as input.
export const categories={
 exams:['passport-photo-print-sheet','id-card-print','photo-signature-joiner','photo-name-date','upsc-triple-signature','passport-photo','signature-resizer','photo','signature','upload-check','forms/w-9','forms/ds-11','forms/1099-misc'],
 pdf:['fill-pdf','unlock-pdf','protect-pdf','mask-aadhaar','remove-aadhaar-pdf-password','crop-pdf','repair-pdf','compress-pdf','edit-pdf','merge-pdf','sign-pdf','split-pdf','organize-pdf','redact-pdf','compare-pdf','split-by-size','add-image-to-pdf','combine-pdfs','delete-pdf-pages','watermark-pdf','page-numbers','booklet-pdf'],
 convert:['webp-to-jpg','avif-to-jpg','jxl-to-jpg','krutidev-to-unicode','compress-video-for-whatsapp','mov-to-mp4','mp4-to-gif','whatsapp-chat-to-pdf','images-to-pdf','pdf-to-word','word-to-pdf','pdf-to-pptx','pptx-to-pdf','pdf-to-excel','excel-to-pdf','pdf-to-images','pdf-to-jpg','pdf-to-png','jpg-to-pdf','png-to-pdf','convert-image','heic-to-jpg'],
 image:['remove-background','ai-image-upscaler','compress-image','resize-image','resize-image-in-cm','increase-image-size-in-kb','crop-image','remove-metadata','contact-sheet'],
 scans:['ocr-pdf','workflows','notes-to-pdf-for-whatsapp','batch-tools','scan-to-pdf','scan-cleanup','split-spreads','duplex-pdf','pdf-to-text']
} satisfies Record<string,ID[]>
export type Category=keyof typeof categories
export const categoryIds=Object.keys(categories) as Category[]
const byId=new Map<ID,Category>(categoryIds.flatMap(key=>categories[key].map(id=>[id,key] as const)))
export const categoryFor=(id:ID)=>byId.get(id)
export const popular:ID[]=['compress-pdf','compress-image','signature-resizer','images-to-pdf','edit-pdf','merge-pdf','pdf-to-word','passport-photo']
export const directories={exams:'exams-and-forms',pdf:'pdf-tools',convert:'convert',image:'image-tools',scans:'scan-tools',popular:'all-tools'}
export function directoryGroups(t:Local){
 const labels={
  popular:t('Popular','लोकप्रिय'),exams:t('Exams & forms','परीक्षाएँ और फ़ॉर्म'),pdf:'PDF',
  convert:t('Convert','फ़ॉर्मैट बदलें'),image:t('Image','इमेज'),scans:t('Scans','स्कैन')
 }
 // On the homepage show each utility once. The full directories include popular tools too.
 return (['popular',...categoryIds] as const).map(key=>({
  key,label:labels[key],href:directories[key],ids:key==='popular'?popular:categories[key].filter(id=>!popular.includes(id))
 }))
}
export function categoryPages(t:Local){
 return [
  {id:directories.exams,title:t('Exam photos, signatures & forms','परीक्षा फ़ोटो, हस्ताक्षर और फ़ॉर्म'),tools:categories.exams as ID[],
   description:t('Prepare an application photo or signature, check a file against an upload limit, or fill a U.S. form.','आवेदन के लिए फ़ोटो या हस्ताक्षर तैयार करें, अपलोड की सीमा जाँचें या अमेरिकी फ़ॉर्म भरें।'),
   tip:t('Find your exam first for photo and signature rules. If you already know the limits, set them together in Studio.','फ़ोटो और हस्ताक्षर के नियम देखने के लिए परीक्षा चुनें। सीमाएँ मालूम हैं तो उन्हें एक साथ स्टूडियो में भरें।')},
  {id:directories.pdf,title:t('PDF tools','PDF टूल'),tools:categories.pdf as ID[],
   description:t('Edit text, sign a document, change page order or make a PDF small enough to attach.','टेक्स्ट बदलें, हस्ताक्षर करें, पन्नों का क्रम तय करें या PDF का साइज़ घटाएँ।'),
   tip:t('Merge joins documents in order. Organize pages lets you move, rotate or remove individual pages. Use Redact to hide private details.','PDF जोड़ने से दस्तावेज़ क्रम में जुड़ते हैं। पन्ने हटाने, घुमाने या उनका क्रम बदलने के लिए पन्ने व्यवस्थित करें। निजी विवरण छिपाने के लिए रेडैक्ट चुनें।')},
  {id:directories.convert,title:t('File converters','फ़ाइल कन्वर्टर'),tools:categories.convert as ID[],
   description:t('Convert between PDF, Word, PowerPoint, Excel and common image formats.','PDF, Word, PowerPoint, Excel और इमेज को दूसरे फ़ॉर्मैट में बदलें।'),
   tip:t('Choose the file you have first. For example, PDF to JPG gives you one picture per page, while JPG to PDF joins photos into a document.','पहले अपनी फ़ाइल का फ़ॉर्मैट देखें। PDF से JPG में हर पन्ने की अलग फ़ोटो मिलती है। JPG से PDF में फ़ोटो मिलकर एक दस्तावेज़ बनती हैं।')},
  {id:directories.image,title:t('Image tools','इमेज टूल'),tools:categories.image as ID[],
   description:t('Compress photos, change their dimensions in pixels or centimetres, crop edges and clear location data.','फ़ोटो का साइज़ घटाएँ, पिक्सेल या सेंटीमीटर में माप बदलें, किनारे काटें और स्थान की जानकारी हटाएँ।'),
   tip:t('KB measures file size. Pixels set the shape of the image. For printing, use centimetres and choose the resolution in DPI.','KB से फ़ाइल का साइज़ पता चलता है और पिक्सेल से फ़ोटो का माप। प्रिंट के लिए सेंटीमीटर और DPI चुनें।')},
  {id:directories.scans,title:t('Scanning & OCR tools','स्कैन और OCR टूल'),tools:categories.scans as ID[],
   description:t('Turn a phone photo into a document, clean up scans, separate book pages and extract text.','फ़ोन की फ़ोटो से दस्तावेज़ बनाएँ, स्कैन साफ़ करें, किताब के पन्ने अलग करें और टेक्स्ट निकालें।'),
   tip:t('Try selecting a word in the PDF. If it selects, extract the text directly. For a page that behaves like a picture, use OCR.','PDF में कोई शब्द चुनें। अगर वह चुना जाता है तो सीधे टेक्स्ट निकालें। पन्ना फ़ोटो जैसा हो तो OCR इस्तेमाल करें।')},
  {id:directories.popular,title:t('All tools & forms','सभी टूल और फ़ॉर्म'),tools:directoryGroups(t).flatMap(group=>group.ids),
   description:t('Browse every PDF, image, conversion, scan and application tool in one place.','PDF, इमेज, फ़ाइल बदलने, स्कैन और आवेदन के सभी टूल एक जगह देखें।'),
   tip:t('Select a star to save a tool to Favorites in this browser. Press / to find a tool by name or file size.','इस ब्राउज़र में टूल को पसंदीदा बनाने के लिए तारा चुनें। नाम या फ़ाइल साइज़ से टूल खोजने के लिए / दबाएँ।')}
 ]
}
