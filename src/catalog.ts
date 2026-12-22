import {products} from './products'
export type Language = 'en' | 'hi'
export type Local = (en:string,hi:string)=>string
export const translate = (lang:Language):Local => (a,b)=>lang==='hi'?b:a
export type Input = 'image'|'pdf'
export const extraSearch:Record<string,string>={
 "ocr-pdf": "image to text read scan OCR searchable copy digitize tamil telugu bengali hindi marathi gujarati english docx",
 "redact-pdf": "privacy hide sensitive remove black out screenshot censor mask",
 "compare-pdf": "compare revision differences diffs overlay redline contracts",
 "split-by-size": "split kb mb maximum limit email 2mb 5mb",
 "scan-cleanup": "remove duplicates clean blank pages scanner",
 "split-spreads": "cut halves two pages per sheet book split spread crop rtl",
 "duplex-pdf": "odd even reverse alternating mix duplex scan",
 "booklet-pdf": "pdf print layout imposition folding binding signature",
 "pdf-to-text": "extract txt copy searchable text reader",
 "upload-check": "validate upload failed requirements preflight file size kb photos image",
 "remove-metadata": "EXIF privacy GPS names strip location tags remove clean image data",
 "contact-sheet": "thumbnails index pictures grid collage photos print",
 "scan-to-pdf": "document scan camera to pdf corners perspective crop deskew receipt",
 "heic-to-jpg": "heif heic image apple iphone batch convert"
}
export const extra=(id:string)=>Object.hasOwn(extraSearch,id)
export const isHeic=(f:File)=>/\.(heic|heif)$/i.test(f.name)||/^image\/hei[cf]$/.test(f.type)
export const heicAccept='.heic,.heif,image/heic,image/heif'
export const flexible=(id:string)=>['ocr-pdf','redact-pdf','upload-check','mask-aadhaar','fill-pdf','notes-to-pdf-for-whatsapp','workflows','batch-tools'].includes(id)
export const limit=(id:string)=>['compare-pdf','duplex-pdf'].includes(id)?2:['contact-sheet','remove-metadata','heic-to-jpg','upload-check'].includes(id)?30:1
const entries = [
 ...products,
 ['passport-photo','image','Passport & visa photo','पासपोर्ट और वीज़ा फ़ोटो','Choose a country, check a photo or make a print sheet.','देश चुनें, फ़ोटो जाँचें या प्रिंट शीट बनाएँ।','violet','passport'],
 ['edit-pdf','pdf','Edit PDF','PDF एडिट करें','Change text, add images, draw and highlight.','टेक्स्ट बदलें, चित्र जोड़ें, लिखें और हाइलाइट करें।','red','editor'],
 ['compress-pdf','pdf','Compress PDF','PDF छोटा करें','Reduce a PDF to 200 KB, 500 KB, 1 MB or a custom limit.','PDF को 200 KB, 500 KB, 1 MB या अपनी तय सीमा तक छोटा करें।','red','compress'],
 ['compress-image','image','Compress image','इमेज का साइज़ घटाएँ','Resize a photo to 20 KB, 50 KB, 100 KB or a custom JPG size.','फ़ोटो को 20 KB, 50 KB, 100 KB या अपनी सीमा में JPG बनाएँ।','blue','picture'],
 ['signature-resizer','image','Signature resizer','हस्ताक्षर का साइज़ बदलें','Fit your signature to exact pixels and a KB limit without stretching it.','बिना खींचे अपने हस्ताक्षर को तय पिक्सेल और KB सीमा में रखें।','violet','sign'],
 ['images-to-pdf','image','Images to PDF','इमेज से PDF','Combine JPG, PNG or WebP photos in order and set one PDF size limit.','JPG, PNG या WebP फ़ोटो क्रम से जोड़ें और पूरी PDF की साइज़ सीमा चुनें।','pink','imagepdf'],
 ['increase-image-size-in-kb','image','Increase image size in KB','फ़ोटो का साइज़ KB में बढ़ाएँ','Make a larger JPG for a minimum file size while keeping the same pixel dimensions.','पिक्सेल बदले बिना न्यूनतम फ़ाइल साइज़ के लिए बड़ी JPG बनाएँ।','green','resize'],
 ["ocr-pdf","pdf","OCR PDF & images","PDF और इमेज OCR","Searchable PDF and Word in seven languages.","सात भाषाओं में खोजने योग्य PDF और Word बनाएँ।","blue","ScanText"],
 ["redact-pdf","pdf","Redact PDF & photos","PDF और फ़ोटो छिपाएँ","Permanently black out selected areas in a fresh copy.","नई कॉपी में चुने हुए हिस्से पूरी तरह काले करें।","red","EyeOff"],
 ["compare-pdf","pdf","Compare PDFs","PDF की तुलना","Spot changes with a colour overlay and report.","रंगों और रिपोर्ट से बदलाव पकड़ें।","green","CopyCheck"],
 ["split-by-size","pdf","Split PDF by size","साइज़ से PDF बाँटें","Keep each part under an upload limit.","हर भाग को अपलोड सीमा के अंदर रखें।","orange","PackageOpen"],
 ["pdf-to-word","pdf","PDF to Word","PDF से Word","Get editable text or keep the page layout in a DOCX.","संपादन योग्य टेक्स्ट या मूल पन्ने वाली DOCX बनाएँ।","blue","FileType2"],
 ["word-to-pdf","pdf","Word to PDF","Word से PDF","Make a shareable PDF from a DOCX document.","DOCX दस्तावेज़ को PDF में बदलें।","blue","FileType2"],
 ["pdf-to-pptx","pdf","PDF to PPTX","PDF से PPTX","Turn selected pages into PowerPoint slides.","चुने पन्नों से PowerPoint स्लाइड बनाएँ।","orange","Presentation"],
 ["pptx-to-pdf","pdf","PPTX to PDF","PPTX से PDF","Save slides as a PDF for presenting or printing.","स्लाइड को प्रिंट या साझा करने के लिए PDF बनाएँ।","orange","Presentation"],
 ["pdf-to-excel","pdf","PDF to Excel","PDF से Excel","Extract columns and rows into an XLSX workbook.","पंक्तियाँ और कॉलम XLSX शीट में निकालें।","green","Table2"],
 ["excel-to-pdf","pdf","Excel to PDF","Excel से PDF","Fit worksheets to printed pages and repeat headers.","शीट को पन्नों में फ़िट करें और हेडर दोहराएँ।","green","Table2"],
 ['merge-pdf','pdf','Merge PDF','PDF जोड़ें','Combine multiple PDFs into one file.','कई PDF को एक फ़ाइल में जोड़ें।','violet','merge'],
 ['resize-image-in-cm','image','Resize image in cm','सेंटीमीटर में फ़ोटो का आकार बदलें','Set print size and DPI for a JPG.','JPG के प्रिंट का माप और DPI चुनें।','green','resize'],
 ['resize-image','image','Resize image','इमेज का आकार बदलें','Set exact dimensions in pixels.','पिक्सेल में सही चौड़ाई और ऊँचाई चुनें।','green','resize'],
 ['split-pdf','pdf','Split PDF','PDF बाँटें','Extract pages or split a PDF into parts.','चुने हुए पन्ने निकालें या PDF को भागों में बाँटें।','orange','split'],
 ['pdf-to-images','pdf','PDF to images','PDF से इमेज','Save pages as JPG or PNG images.','पन्नों को JPG या PNG में सेव करें।','cyan','pages'],
 ['crop-image','image','Crop image','इमेज काटें','Frame a photo with a custom crop.','अपनी पसंद का हिस्सा चुनकर काटें।','amber','crop'],
 ['organize-pdf','pdf','Organize PDF','PDF के पन्ने सँवारें','Reorder, rotate or remove pages.','पन्ने घुमाएँ, हटाएँ या उनका क्रम बदलें।','violet','organize'],
 ['convert-image','image','Convert image','इमेज फ़ॉर्मैट बदलें','Switch between JPG, PNG and WebP.','JPG, PNG और WebP में बदलें।','green','convert'],
 ["scan-cleanup","pdf","Clean up scans","स्कैन साफ़ करें","Review blank and duplicate PDF pages.","खाली और दोहराए गए पन्ने जाँचें।","violet","ScanSearch"],
 ["split-spreads","pdf","Split book scans","किताब के पन्ने काटें","Divide two-page spreads and keep single covers.","जुड़े हुए पन्ने अलग करें और कवर बचाएँ।","blue","BookOpen"],
 ["duplex-pdf","pdf","Merge front and back scans","आगे-पीछे के पन्ने जोड़ें","Interleave two one-sided scans in reading order.","दो स्कैन के पन्नों को बारी-बारी जोड़ें।","cyan","Shuffle"],
 ["booklet-pdf","pdf","Print a booklet","बुकलेट बनाएँ","Arrange pages for folding and stapling.","मोड़ने और स्टेपल के लिए पन्ने सजाएँ।","pink","BookCopy"],
 ["pdf-to-text","pdf","PDF to text","PDF से टेक्स्ट","Copy, search and save text from selected pages.","चुने हुए पन्नों का टेक्स्ट कॉपी या सेव करें।","blue","TextSelect"],
 ["upload-check","pdf","Check upload limits","अपलोड जाँचें","Check size, format, pixel and page limits together.","साइज़, फ़ॉर्मैट, पिक्सेल और पन्ने साथ जाँचें।","green","ListChecks"],
 ["remove-metadata","image","Remove photo metadata","फ़ोटो मेटाडेटा हटाएँ","Check GPS and camera tags before and after.","पहले और बाद में GPS और कैमरा टैग जाँचें।","green","MapPinOff"],
 ["contact-sheet","image","Photo contact sheet","फ़ोटो संपर्क शीट","Fit a labelled gallery on printable PDF pages.","नाम के साथ कई फ़ोटो एक PDF शीट पर लगाएँ।","pink","Grid2X2"],
 ["scan-to-pdf","image","Document scanner","दस्तावेज़ स्कैनर","Straighten a photographed page and clean shadows.","दस्तावेज़ सीधा करें और छाया घटाएँ।","violet","ScanLine"],
 ["heic-to-jpg","image","HEIC to JPG","HEIC से JPG","Convert iPhone photos to JPG, PNG or WebP.","iPhone फ़ोटो को JPG, PNG या WebP में बदलें।","cyan","ImagePlay"],
 ["add-image-to-pdf","pdf","Add image to PDF","PDF में इमेज जोड़ें","Place photos, logos or a signature on any page.","किसी भी पन्ने पर फ़ोटो, लोगो या हस्ताक्षर लगाएँ।","violet","ImagePlus"],
 ["sign-pdf","pdf","Sign PDF","PDF पर हस्ताक्षर","Draw a signature or place a signature image.","हस्ताक्षर बनाएँ या उसकी इमेज लगाएँ।","blue","sign"],
 ["combine-pdfs","pdf","Combine PDFs","PDF मिलाएँ","Collect PDFs and photos in a single document.","PDF और फ़ोटो एक साथ एक दस्तावेज़ में रखें।","pink","Files"],
 ["delete-pdf-pages","pdf","Delete PDF pages","PDF पन्ने हटाएँ","Remove individual pages or a range, with undo.","एक पन्ना या कई हटाएँ और वापस लाएँ।","red","FileMinus2"],
 ["pdf-to-jpg","pdf","PDF to JPG","PDF से JPG","Export selected pages as compact JPEG images.","चुने हुए पन्नों को JPG में सेव करें।","orange","pages"],
 ["pdf-to-png","pdf","PDF to PNG","PDF से PNG","Save sharp diagrams and text as PNG images.","चित्र और टेक्स्ट साफ़ PNG में सेव करें।","cyan","pages"],
 ["jpg-to-pdf","image","JPG to PDF","JPG से PDF","Arrange JPEG photos into a printable PDF.","JPEG फ़ोटो सजाकर प्रिंट के लिए PDF बनाएँ।","blue","imagepdf"],
 ["png-to-pdf","image","PNG to PDF","PNG से PDF","Combine screenshots and PNG graphics into a PDF.","स्क्रीनशॉट और PNG चित्रों की PDF बनाएँ।","green","imagepdf"],
 ["forms/w-9","pdf","W-9","W-9","Fill in the IRS taxpayer identification form.","IRS की करदाता पहचान से जुड़ी जानकारी भरें।","blue","ClipboardList"],
 ["forms/ds-11","pdf","DS-11","DS-11","Prepare a U.S. passport application for printing.","अमेरिकी पासपोर्ट का आवेदन प्रिंट के लिए तैयार करें।","violet","BookUser"],
 ["forms/1099-misc","pdf","1099-MISC","1099-MISC","Prepare an IRS recipient copy and check instructions.","IRS की प्राप्तकर्ता कॉपी बनाएँ और निर्देश देखें।","green","ReceiptText"],
 ['signature','image','Clean signature','हस्ताक्षर साफ़ करें','Remove paper and trim blank edges.','कागज़ की पृष्ठभूमि और खाली किनारे हटाएँ।','blue','sign'],
 ['watermark-pdf','pdf','Watermark PDF','PDF वॉटरमार्क','Add text or a logo across selected pages.','चुने पन्नों पर टेक्स्ट या लोगो लगाएँ।','pink','watermark'],
 ['page-numbers','pdf','Add page numbers','पन्ने के नंबर जोड़ें','Number PDF pages with a custom start and layout.','PDF में पन्नों के नंबर और जगह चुनें।','blue','numbers'],
 ['photo','image','Application photo','आवेदन की फ़ोटो','Fit a portrait to a form’s photo limits.','फ़ॉर्म के अनुसार फ़ोटो का आकार और साइज़ चुनें।','red','portrait']
] as const
export type ID = typeof entries[number][0]
export const toolCount=entries.filter(([id])=>!id.startsWith('forms/')).length
export const catalog=(t:Local)=>entries.map(([id,kind,title,hindi,desc,hi,color,glyph])=>({id,kind,title:t(title,hindi),description:t(desc,hi),color,glyph,search:[id.startsWith('forms/')?'forms form us government irs passport tax फ़ॉर्म':id==='delete-pdf-pages'?'delete page remove delete pages':id==='pdf-to-excel'?'xlsx spreadsheet':id==='pdf-to-pptx'?'powerpoint presentation':id==='pdf-to-word'?'docx document': '',extraSearch[id]||'',title,hindi,desc,hi,kind,id,id==='edit-pdf'?'editor text editor signature highlight draw annotate type font':id==='passport-photo'?'id photo 2x2 35x45 visa passport size pass port identity print sheet': ''].join(' ').toLowerCase()}))
export type Tool=ReturnType<typeof catalog>[number]
export const pathFor=(lang:Language,slug='')=> (lang==='hi'?'/hi':'')+(slug?'/'+slug:'')+'/'
export const validType = (file:File):Input|undefined=>/\.pdf$/i.test(file.name)||file.type==='application/pdf'?'pdf':/\.(jpe?g|png|webp)$/i.test(file.name)||['image/jpeg','image/png','image/webp'].includes(file.type)?'image':undefined
export const imageTypes='image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp'
export const accept=(kind?:Input)=>kind==='pdf'?'application/pdf,.pdf':kind==='image'?imageTypes:imageTypes+',application/pdf,.pdf'
export const size=(n:number)=>n>=1000000?(n/1000000).toFixed(2)+' MB':n>=1000?Number((n/1000).toFixed(2))+' KB':n+' B'
export const stem=(s:string)=>s.replace(/\.[^.]+$/,'').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').slice(0,90).trim()||'file'
export type Output={blob:Blob,name:string,info?:string,notice?:string}
export const kindCheck=(files:File[],t:Local,kind?:Input)=>{
 if(!files.length)return t('Choose a file first.','पहले फ़ाइल चुनें।')
 if(files.length>30||files.reduce((n,f)=>n+f.size,0)>120000000)return t('For this device, use up to 30 files and 120 MB per batch.','एक बार में अधिकतम 30 फ़ाइलें और कुल 120 MB चुनें।')
 if(files.some(f=>!f.size))return t('An empty file was selected. Choose a file with content.','चुनी हुई फ़ाइल खाली है। दूसरी फ़ाइल चुनें।')
 if(files.some(f=>!validType(f)||(kind&&validType(f)!==kind)))return kind==='pdf'?t('Choose PDF files only.','सिर्फ़ PDF फ़ाइलें चुनें।'):kind==='image'?t('Choose JPG, PNG or WebP images.','JPG, PNG या WebP इमेज चुनें।'):t('Supported formats are PDF, JPG, PNG and WebP.','PDF, JPG, PNG और WebP फ़ाइलें चुनें।')
 return ''
}
