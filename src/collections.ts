import {categoryPages,directories} from './directoryGroups'
import {catalog,type Local,type ID} from './catalog'
export const officeInputs:Record<string,string>={'word-to-pdf':'docx','excel-to-pdf':'xlsx','pptx-to-pdf':'pptx'}
export const isOffice=(id:string)=>['pdf-to-word','pdf-to-pptx','pdf-to-excel'].includes(id)||Object.hasOwn(officeInputs,id)
export const officeAccept='.docx,.xlsx,.xls,.pptx'
const officeByExtension:Record<string,ID>={docx:'word-to-pdf',xlsx:'excel-to-pdf',xls:'excel-to-pdf',pptx:'pptx-to-pdf'}
export function officeFile(name:string){
 const ext=name.split('.').at(-1)?.toLowerCase()||''
 return Object.hasOwn(officeByExtension,ext)?officeByExtension[ext]:undefined
}
export const formId=(id:string)=>id.startsWith('forms/')
export const shortcut=(id:ID):ID=>({
 'resize-image-in-cm':'resize-image','delete-pdf-pages':'organize-pdf','jpg-to-pdf':'images-to-pdf','png-to-pdf':'images-to-pdf','pdf-to-jpg':'pdf-to-images','pdf-to-png':'pdf-to-images'
} as Partial<Record<ID,ID>>)[id]||id
export const matching=(id:ID,f:File)=>id==='jpg-to-pdf'?/\.jpe?g$/i.test(f.name)||f.type==='image/jpeg':id==='png-to-pdf'?/\.png$/i.test(f.name)||f.type==='image/png':true
export const fromPDF:ID[]=['pdf-to-word','pdf-to-pptx','pdf-to-excel','pdf-to-jpg','pdf-to-png','pdf-to-text','ocr-pdf','pdf-to-images']
export const toPDF:ID[]=['word-to-pdf','pptx-to-pdf','excel-to-pdf','jpg-to-pdf','png-to-pdf','scan-to-pdf','images-to-pdf','combine-pdfs','contact-sheet']
export const govt:ID[]=['forms/w-9','forms/ds-11','forms/1099-misc']
export const hubIds=['convert-from-pdf','convert-to-pdf','forms',...Object.values(directories)]
export function hubs(t:Local){
 return [
 {id:hubIds[0],title:t('Convert from PDF','PDF से बदलें'),description:t('Turn a PDF into an Office document, pictures or searchable text.','PDF से Office फ़ाइलें, इमेज और खोजने योग्य टेक्स्ट बनाएँ।'),tools:fromPDF,tip:t('For scans, start with OCR. For a visual copy, use a page image.','स्कैन के लिए OCR और मूल रूप के लिए पन्ने की इमेज चुनें।')},
 {id:hubIds[1],title:t('Convert to PDF','PDF में बदलें'),description:t('Create PDFs from documents, slides, spreadsheets and photos.','दस्तावेज़, स्लाइड, स्प्रेडशीट और फ़ोटो से PDF बनाएँ।'),tools:toPDF,tip:t('Check page breaks and fonts in the preview before sharing.','भेजने से पहले पूर्वावलोकन में पन्ने और फ़ॉन्ट जाँचें।')},
 {id:hubIds[2],title:t('Forms','फ़ॉर्म'),description:t('Fill official U.S. forms in your browser and download a copy.','अमेरिकी फ़ॉर्म अपने ब्राउज़र में भरकर कॉपी डाउनलोड करें।'),tools:govt,tip:t('FilePetal is independent. It does not file forms, send your details or store a draft. Check the agency link for the latest edition.','FilePetal स्वतंत्र है। यह फ़ॉर्म जमा नहीं करता, आपकी जानकारी नहीं भेजता और ड्राफ्ट नहीं सहेजता। नया संस्करण सरकारी लिंक पर जाँचें।')},
 ...categoryPages(t)
 ]
}
export function groups(t:Local){
 const list=catalog(t)
 const section=(title:string,ids:ID[],hub='')=>({title,hub,links:ids.map(id=>list.find(x=>x.id===id)!)})
 const [from,to,forms]=hubs(t)
 return [
  section(t('Edit PDF','PDF संपादन'),['edit-pdf','add-image-to-pdf','watermark-pdf','compress-image','compress-pdf','ocr-pdf','sign-pdf']),
  section(t('Split and Merge','बाँटें और जोड़ें'),['split-pdf','merge-pdf','combine-pdfs','delete-pdf-pages','organize-pdf','split-by-size']),
  section(from.title,fromPDF.slice(0,5),from.id),section(to.title,toPDF.slice(0,5),to.id),
  section(forms.title,govt,forms.id)
 ]
}
