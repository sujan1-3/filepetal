// Additional utilities. The UI loads their processing engines only when needed.
export const products=[
 ['upsc-triple-signature','image','UPSC triple signature maker','UPSC तीन हस्ताक्षर बनाएँ','Check three rows and prepare a 20–100 KB signature.jpg for UPSC, including NDA and CDS.','NDA और CDS सहित UPSC फ़ॉर्म के लिए तीन पंक्तियाँ जाँचें और 20–100 KB की signature.jpg बनाएँ।','purple','sign'],
 ['unlock-pdf','pdf','Unlock PDF','PDF अनलॉक करें','Save a copy with the opening password removed.','सही पासवर्ड से खुलने वाली PDF की खुली कॉपी बनाएँ।','red','UnlockKeyhole'],
 ['remove-aadhaar-pdf-password','pdf','Remove Aadhaar PDF password','आधार PDF का पासवर्ड हटाएँ','Open your e-Aadhaar with its password and save locally.','अपने पासवर्ड से ई-आधार खोलें और इसी डिवाइस पर सेव करें।','red','UnlockKeyhole'],
 ['protect-pdf','pdf','Protect PDF','PDF में पासवर्ड लगाएँ','Require a password to open a PDF with AES-256 encryption.','PDF खोलने के लिए AES-256 पासवर्ड लगाएँ।','red','LockKeyhole'],
 ['crop-pdf','pdf','Crop PDF','PDF के किनारे काटें','Trim visible margins across one or more PDFs.','एक या अधिक PDF के दिखने वाले किनारे काटें।','red','crop'],
 ['repair-pdf','pdf','Repair PDF','PDF की मरम्मत करें','Rebuild a damaged PDF structure and check its pages.','क्षतिग्रस्त PDF की संरचना फिर बनाकर पन्ने जाँचें।','red','Wrench'],
 ['fill-pdf','pdf','Fill a PDF form','PDF फ़ॉर्म भरें','Type on scans, add ticks, dates and signatures, then flatten.','स्कैन पर लिखें, टिक, तारीख़ और हस्ताक्षर जोड़ें और कॉपी बनाएँ।','red','ClipboardList'],
 ['mask-aadhaar','pdf','Mask Aadhaar','आधार छिपाएँ','Find ID numbers and QR codes and add a purpose stamp.','आधार अंक व QR कोड ढूँढें और उद्देश्य की मुहर लगाएँ।','red','EyeOff'],
 ['passport-photo-print-sheet','image','Passport photo print sheet','पासपोर्ट फ़ोटो प्रिंट शीट','Make eight prints on 4 × 6 or 30 on A4 at 300 DPI.','300 DPI पर 4 × 6 में आठ या A4 पर 30 फ़ोटो।','purple','Grid2X2'],
 ['id-card-print','image','Print ID cards','पहचान पत्र प्रिंट करें','Lay out several front and back pairs on A4 at card size.','A4 पर कई कार्ड के आगे और पीछे के हिस्से लगाएँ।','purple','IdCard'],
 ['photo-signature-joiner','image','Photo and signature joiner','फ़ोटो और हस्ताक्षर जोड़ें','Place your own signature under your photograph.','अपनी फ़ोटो के नीचे हस्ताक्षर लगाएँ।','purple','sign'],
 ['photo-name-date','image','Name and date on photo','फ़ोटो पर नाम और तारीख़','Print a clear name and date strip on application photos.','आवेदन की फ़ोटो पर नाम और तारीख़ की पट्टी लगाएँ।','purple','CalendarDays'],
 ['remove-background','image','Remove background','बैकग्राउंड हटाएँ','Cut out a person or object at the original size. Choose white, light blue or transparent.','मूल आकार में व्यक्ति या वस्तु की फ़ोटो काटें। सफ़ेद, हल्का नीला या पारदर्शी चुनें।','blue','Eraser'],
 ['ai-image-upscaler','image','AI image upscaler','AI से इमेज बड़ी करें','Enlarge a photo 2× or 4× with a model on your device.','अपने डिवाइस पर AI मॉडल से फ़ोटो 2× या 4× बड़ी करें।','blue','ZoomIn'],
 ['webp-to-jpg','image','WebP to JPG','WebP से JPG','Convert WebP images to JPG together.','कई WebP इमेज एक साथ JPG में बदलें।','green','convert'],
 ['avif-to-jpg','image','AVIF to JPG','AVIF से JPG','Open AVIF photos and save standard JPG files.','AVIF फ़ोटो खोलकर JPG में सेव करें।','green','convert'],
 ['jxl-to-jpg','image','JPEG XL to JPG','JPEG XL से JPG','Convert .jxl files for sites that accept JPG.','फ़ॉर्म के लिए .jxl फ़ाइलों से JPG बनाएँ।','green','convert'],
 ['krutidev-to-unicode','pdf','Kruti Dev to Unicode','कृति देव से यूनिकोड','Convert legacy Kruti Dev 010 text to readable Hindi.','पुराने कृति देव 010 टेक्स्ट को पढ़ने योग्य हिन्दी में बदलें।','green','Languages'],
 ['compress-video-for-whatsapp','image','Compress video for WhatsApp','WhatsApp के लिए वीडियो छोटा करें','Set a target MB size and save an MP4.','MB में सीमा चुनकर MP4 सेव करें।','green','Film'],
 ['mov-to-mp4','image','MOV to MP4','MOV से MP4','Turn phone videos into shareable MP4 files.','फ़ोन वीडियो को MP4 में बदलें।','green','Film'],
 ['mp4-to-gif','image','MP4 to GIF','MP4 से GIF','Trim a clip and choose width and frame rate.','क्लिप काटें और चौड़ाई व फ़्रेम दर चुनें।','green','ImagePlay'],
 ['notes-to-pdf-for-whatsapp','image','Notes to PDF for WhatsApp','WhatsApp के लिए नोट्स से PDF','Put class notes in order and share one small PDF.','कक्षा के नोट्स क्रम में लगाकर एक छोटी PDF बनाएँ।','teal','BookOpen'],
 ['whatsapp-chat-to-pdf','image','WhatsApp chat to PDF','WhatsApp चैट से PDF','Save a readable transcript with a hash report and Section 63 worksheet.','चैट, हैश रिपोर्ट और धारा 63 कार्यपत्र बनाएँ।','green','MessagesSquare'],
 ['workflows','image','Workflows','एक साथ कई काम','Scan, compress, recognise text and protect a PDF in one run.','एक बार में स्कैन, कंप्रेशन, OCR और PDF सुरक्षा।','teal','Workflow'],
 ['batch-tools','image','Batch tools','बैच टूल','Queue files for repeated tasks and download a ZIP.','एक काम कई फ़ाइलों पर करें और ZIP डाउनलोड करें।','teal','Files'],
] as const
export type ProductId=typeof products[number][0]
export function isProduct(id:string):id is ProductId{return products.some(entry=>entry[0]===id)}
export const fileOnly:Partial<Record<ProductId,string>>={
 'webp-to-jpg':'webp','avif-to-jpg':'avif','jxl-to-jpg':'jxl','mov-to-mp4':'mov','mp4-to-gif':'mp4',
 'compress-video-for-whatsapp':'mp4,mov,m4v,webm','whatsapp-chat-to-pdf':'txt,zip','krutidev-to-unicode':'txt,pdf'
}
export const sourceRoute=(name:string)=>{
 const ext=name.toLowerCase().split('.').at(-1)
 if(!ext)return
 return ({mov:'mov-to-mp4',mp4:'compress-video-for-whatsapp',webm:'compress-video-for-whatsapp',m4v:'compress-video-for-whatsapp',jxl:'jxl-to-jpg',avif:'avif-to-jpg',txt:'whatsapp-chat-to-pdf',zip:'whatsapp-chat-to-pdf'} as Record<string,string>)[ext]
}
