import {catalog,pathFor,type ID,type Local,type Language} from './catalog'
import {categoryFor,type Category} from './directoryGroups'
import {presets} from './pages'

const next:Record<Category,string[]>={
 exams:['exams','photo','signature-resizer','upload-check','studio','passport-photo'],
 pdf:['edit-pdf','organize-pdf','merge-pdf','split-pdf','compress-pdf','sign-pdf'],
 image:['resize-image','compress-image','resize-image-in-cm','crop-image','increase-image-size-in-kb','remove-metadata'],
 convert:['images-to-pdf','pdf-to-jpg','convert-image','pdf-to-word','compress-pdf','heic-to-jpg'],
 scans:['scan-to-pdf','ocr-pdf','pdf-to-text','scan-cleanup','split-spreads','duplex-pdf']
}
const related:Record<string,string[]>={
 'fill-pdf':['sign-pdf','edit-pdf','protect-pdf','scan-to-pdf','forms/w-9'],
 'repair-pdf':['unlock-pdf','compress-pdf','organize-pdf','split-pdf'],
 'crop-pdf':['redact-pdf','delete-pdf-pages','split-spreads','edit-pdf'],
 'photo-name-date':['photo-signature-joiner','passport-photo-print-sheet','photo','compress-image'],
 'photo-signature-joiner':['signature-resizer','photo-name-date','photo','upload-check'],
 'id-card-print':['mask-aadhaar','crop-image','passport-photo-print-sheet','images-to-pdf'],
 'remove-background':['passport-photo','passport-photo-print-sheet','photo-name-date','resize-image'],
 'ai-image-upscaler':['remove-background','resize-image','increase-image-size-in-kb','compress-image'],
 'unlock-pdf':['protect-pdf','mask-aadhaar','redact-pdf','compress-pdf','fill-pdf'],
 'remove-aadhaar-pdf-password':['mask-aadhaar','protect-pdf','id-card-print','redact-pdf'],
 'protect-pdf':['unlock-pdf','redact-pdf','mask-aadhaar','workflows','compress-pdf'],
 'mask-aadhaar':['remove-aadhaar-pdf-password','redact-pdf','protect-pdf','id-card-print'],
 'scan-to-pdf':['workflows','notes-to-pdf-for-whatsapp','ocr-pdf','scan-cleanup','images-to-pdf'],
 'ocr-pdf':['scan-to-pdf','workflows','pdf-to-text','pdf-to-word','krutidev-to-unicode'],
 'workflows':['scan-to-pdf','ocr-pdf','compress-pdf','protect-pdf','batch-tools'],
 'batch-tools':['workflows','compress-image','compress-pdf','ocr-pdf','convert-image'],
 'notes-to-pdf-for-whatsapp':['scan-to-pdf','ocr-pdf','workflows','compress-pdf','images-to-pdf'],
 'whatsapp-chat-to-pdf':['protect-pdf','redact-pdf','fill-pdf','notes-to-pdf-for-whatsapp'],
 'mov-to-mp4':['compress-video-for-whatsapp','mp4-to-gif','notes-to-pdf-for-whatsapp','batch-tools'],
 'mp4-to-gif':['mov-to-mp4','compress-video-for-whatsapp','convert-image','batch-tools'],
 'compress-video-for-whatsapp':['mp4-to-gif','mov-to-mp4','notes-to-pdf-for-whatsapp','whatsapp-chat-to-pdf'],
 'krutidev-to-unicode':['pdf-to-text','ocr-pdf','pdf-to-word','fill-pdf','watermark-pdf'],
 'jxl-to-jpg':['webp-to-jpg','heic-to-jpg','avif-to-jpg','compress-image'],
 'avif-to-jpg':['webp-to-jpg','heic-to-jpg','jxl-to-jpg','compress-image'],
 'webp-to-jpg':['avif-to-jpg','heic-to-jpg','jxl-to-jpg','compress-image'],
 'passport-photo-print-sheet':['passport-photo','resize-image-in-cm','photo-name-date','id-card-print'],
 'upsc-triple-signature':['exams/upsc','signature-resizer','upload-check','studio','resize-image-in-cm'],
 'compress-pdf':['compress-pdf-to-100kb','compress-pdf-to-200kb','compress-pdf-to-500kb','split-pdf','upload-check'],
 'compress-image':['resize-image-to-20kb','resize-image-to-50kb','resize-image-to-100kb','photo','signature-resizer','resize-image-in-cm'],
 'signature-resizer':['resize-image-to-20kb','upload-check','signature','increase-image-size-in-kb','exams'],
 'images-to-pdf':['image-to-pdf-200kb','combine-pdfs','compress-pdf','scan-to-pdf','merge-pdf'],
 'increase-image-size-in-kb':['resize-image-to-50kb','upload-check','signature-resizer','exams','compress-image'],
 'resize-image':['photo','resize-image-in-cm','resize-image-to-20kb','resize-image-to-50kb','crop-image'],
 'resize-image-in-cm':['resize-image','passport-photo','photo','signature-resizer','contact-sheet'],
 'pdf-to-word':['ocr-pdf','pdf-to-text','word-to-pdf','edit-pdf','pdf-to-excel'],
 'edit-pdf':['redact-pdf','compare-pdf','pdf-to-word','sign-pdf','add-image-to-pdf'],
 'passport-photo':['photo','upload-check','resize-image-in-cm','crop-image','compress-image'],
 'merge-pdf':['organize-pdf','combine-pdfs','compress-pdf-to-500kb','page-numbers','delete-pdf-pages'],
 'compress-pdf-to-200kb':['compress-pdf','compress-pdf-to-500kb','image-to-pdf-200kb','split-by-size','upload-check'],
 'compress-pdf-to-500kb':['compress-pdf','compress-pdf-to-200kb','split-by-size','delete-pdf-pages','upload-check'],
 'resize-image-to-20kb':['signature-resizer','increase-image-size-in-kb','exams','resize-image-in-cm','resize-image-to-50kb','upload-check'],
 'resize-image-to-50kb':['compress-image','photo','resize-image-to-20kb','exams','resize-image-in-cm'],
 'image-to-pdf-200kb':['images-to-pdf','compress-pdf-to-200kb','scan-to-pdf','upload-check','combine-pdfs'],
 'resize-image-to-100kb':['compress-image','resize-image-to-50kb','resize-image-to-200kb','photo','upload-check'],
 'resize-image-to-200kb':['compress-image','resize-image-to-100kb','increase-image-size-in-kb','photo','upload-check'],
 'compress-pdf-to-100kb':['compress-pdf','compress-pdf-to-200kb','compress-pdf-to-300kb','split-by-size','upload-check'],
 'compress-pdf-to-300kb':['compress-pdf','compress-pdf-to-200kb','compress-pdf-to-500kb','split-by-size','upload-check'],
 'pdf-to-pptx':['pptx-to-pdf','pdf-to-jpg','pdf-to-word','pdf-to-images','split-pdf'],
 'pptx-to-pdf':['pdf-to-pptx','word-to-pdf','excel-to-pdf','compress-pdf','merge-pdf'],
 'pdf-to-excel':['excel-to-pdf','pdf-to-text','ocr-pdf','pdf-to-word','split-pdf'],
 'excel-to-pdf':['pdf-to-excel','word-to-pdf','pptx-to-pdf','edit-pdf','compress-pdf'],
 'word-to-pdf':['pdf-to-word','excel-to-pdf','pptx-to-pdf','sign-pdf','merge-pdf'],
 'jpg-to-pdf':['pdf-to-jpg','png-to-pdf','image-to-pdf-200kb','scan-to-pdf','compress-pdf'],
 'png-to-pdf':['pdf-to-png','jpg-to-pdf','image-to-pdf-200kb','scan-to-pdf','compress-pdf'],
 'pdf-to-png':['png-to-pdf','pdf-to-jpg','pdf-to-images','resize-image','convert-image'],
 'pdf-to-jpg':['jpg-to-pdf','pdf-to-png','pdf-to-images','resize-image','compress-image'],
 'pdf-to-images':['pdf-to-jpg','pdf-to-png','images-to-pdf','contact-sheet','crop-image'],
 'heic-to-jpg':['convert-image','jpg-to-pdf','compress-image','remove-metadata','crop-image'],
 'redact-pdf':['remove-metadata','edit-pdf','watermark-pdf','compare-pdf','delete-pdf-pages'],
 'remove-metadata':['redact-pdf','convert-image','crop-image','watermark-pdf','upload-check'],
 'upload-check':['compress-pdf','compress-image','signature-resizer','increase-image-size-in-kb','exams'],
 'studio':['exams','upload-check','signature-resizer','photo','compress-pdf']
}

export function Related({slug,id,lang,t}:{slug:string,id:ID|'studio',lang:Language,t:Local}){
 const names=new Map<string,string>([
  ...catalog(t).map(tool=>[tool.id,tool.title] as const),
  ...presets(t).map(p=>[p.slug,p.title] as const),
  ['exams/upsc',t('UPSC requirements','UPSC के नियम')],['exams',t('Exam presets','परीक्षा सेटिंग')],['studio',t('Studio: exam pack','स्टूडियो: परीक्षा पैक')],
  ['increase-image-size-in-kb',t('Increase KB','फ़ोटो का KB बढ़ाएँ')],
  ['resize-image-in-cm',t('Resize in cm','सेमी में आकार बदलें')]
 ])
 const links=slug.startsWith('forms/')?['forms/w-9','forms/ds-11','forms/1099-misc','edit-pdf','sign-pdf','redact-pdf']:
  related[slug]||next[id==='studio'?'exams':categoryFor(id)!]
 return <nav className="related-tools" aria-labelledby="related-title">
  <h2 id="related-title">{t('Related tools','संबंधित टूल')}</h2>
  <div>{links.filter(link=>link!==slug).map(link=><a key={link} href={pathFor(lang,link)}>{names.get(link)}</a>)}</div>
 </nav>
}
