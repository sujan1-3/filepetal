import type {ID,Local} from './catalog'

export const presetPages=[
 ['compress-pdf-to-200kb','compress-pdf',200,'Compress PDF to 200 KB','PDF को 200 KB तक छोटा करें','Fit a certificate or short scan into 200,000 bytes. Preview fine print and check the final size before uploading.','प्रमाणपत्र या छोटे स्कैन को 2,00,000 बाइट तक छोटा करें। अपलोड से पहले बारीक अक्षर और साइज़ जाँचें।'],
 ['compress-pdf-to-500kb','compress-pdf',500,'Compress PDF to 500 KB','PDF को 500 KB तक छोटा करें','Keep a multi-page document together under a 500 KB limit. See how much space each page has and compare the result.','कई पन्नों को एक PDF में 500 KB तक रखें। हर पन्ने की औसत जगह समझें और नतीजा जाँचें।'],
 ['resize-image-to-20kb','compress-image',20,'Resize image to 20 KB','फ़ोटो को 20 KB तक छोटा करें','Make a small JPG for a form or signature. Check both the size limit and the legibility of thin lines.','फ़ॉर्म या हस्ताक्षर के लिए छोटी JPG बनाएँ। फ़ाइल साइज़ और पतली रेखाओं की स्पष्टता जाँचें।'],
 ['resize-image-to-50kb','compress-image',50,'Resize image to 50 KB','फ़ोटो को 50 KB तक छोटा करें','Reduce a portrait or other photo to a JPG within 50 KB. Check framing, face detail and final pixels.','पोर्ट्रेट या दूसरी फ़ोटो की 50 KB तक की JPG बनाएँ। फ़्रेम, चेहरे की बारीकियाँ और पिक्सेल जाँचें।'],
 ['image-to-pdf-200kb','images-to-pdf',200,'Image to PDF under 200 KB','फ़ोटो से 200 KB तक की PDF बनाएँ','Combine pictures into one PDF with a 200 KB limit for the entire document. Arrange the pages and inspect the result.','तस्वीरों को जोड़कर 200 KB तक की एक PDF बनाएँ। पन्नों का क्रम और अंतिम साइज़ जाँचें।'],
 ["resize-image-to-100kb","compress-image",100,"Resize image to 100 KB","फ़ोटो को 100 KB तक छोटा करें","Fit a photo or scanned ID image into a 100 KB JPG. Keep the pixel size you need and check the detail before uploading.","फ़ोटो या स्कैन की गई ID इमेज को 100 KB तक की JPG में रखें। ज़रूरी पिक्सेल साइज़ बनाए रखें और अपलोड से पहले बारीकियाँ जाँचें।"],
 ["resize-image-to-200kb","compress-image",200,"Resize image to 200 KB","फ़ोटो को 200 KB तक छोटा करें","Reduce a detailed photo or document image to a JPG within 200 KB. Compare fine print, edges and final dimensions.","ज़्यादा बारीकी वाली फ़ोटो या दस्तावेज़ की इमेज को 200 KB तक की JPG में लाएँ। बारीक अक्षर, किनारे और अंतिम माप मिलाएँ।"],
 ["compress-pdf-to-100kb","compress-pdf",100,"Compress PDF to 100 KB","PDF को 100 KB तक छोटा करें","Shrink a short letter or scan into 100,000 bytes. Check the smallest print, the page count and the final size.","छोटे पत्र या स्कैन को 1,00,000 बाइट तक छोटा करें। सबसे बारीक अक्षर, पन्नों की संख्या और अंतिम साइज़ जाँचें।"],
 ["compress-pdf-to-300kb","compress-pdf",300,"Compress PDF to 300 KB","PDF को 300 KB तक छोटा करें","Fit a few pages into 300,000 bytes. Compare the busiest page with the original and check the saved size.","कुछ पन्नों को 3,00,000 बाइट में रखें। सबसे भरे पन्ने को मूल से मिलाएँ और सेव किया गया साइज़ जाँचें।"],
] as const satisfies readonly (readonly [string,ID,number,string,string,string,string])[]
export const information=[
 ['privacy','Privacy policy','गोपनीयता नीति','How FilePetal handles files, site requests, browser storage, downloads and shared links.','FilePetal में फ़ाइलों, ब्राउज़र स्टोरेज, डाउनलोड और साझा लिंक का उपयोग जानें।'],
 ['terms','Terms of use','उपयोग की शर्तें','Read the rules for using FilePetal, reviewing your results and checking third-party requirements.','FilePetal के इस्तेमाल, नतीजों की जाँच और दूसरी वेबसाइटों के नियम समझें।'],
 ['about','About FilePetal','FilePetal के बारे में','Learn why FilePetal runs in your browser, what it can do and how we maintain our application guides.','जानें कि FilePetal आपके ब्राउज़र में क्यों चलता है और आवेदन की गाइड कैसे तैयार होती हैं।'],
 ['contact','Contact FilePetal','FilePetal से संपर्क करें','Report a bug, suggest a tool or flag a change to an exam notice without sharing your personal files.','निजी फ़ाइलें साझा किए बिना समस्या बताएँ, टूल सुझाएँ या परीक्षा की सूचना में बदलाव की जानकारी दें।'],
 ['faq','Frequently asked questions','अक्सर पूछे जाने वाले सवाल','Find answers about file limits, privacy, rejected uploads, downloads, OCR and working on a phone.','फ़ाइल सीमा, गोपनीयता, अपलोड की समस्या, डाउनलोड, OCR और फ़ोन पर काम के जवाब पाएँ।'],
 ['blog','FilePetal blog','FilePetal ब्लॉग','Practical notes on application uploads, scanning and keeping private documents on your device.','आवेदन में फ़ाइलें लगाने, स्कैन बनाने और निजी दस्तावेज़ सुरक्षित रखने के व्यावहारिक सुझाव।'],
 ['blog/kb-vs-pixels','Why a 50 KB photo can still be rejected','50 KB की फ़ोटो फिर भी क्यों अस्वीकार होती है','A worked example of file size, pixel dimensions and aspect ratio for application forms.','एक उदाहरण से फ़ाइल साइज़, पिक्सेल और अनुपात के बीच का अंतर समझें।'],
 ['blog/scan-or-original','Should you scan a PDF you already have?','पहले से मौजूद PDF को फिर स्कैन करें या नहीं?','When a screenshot loses searchable text, links and signature information, and how to choose a better copy.','स्क्रीनशॉट से टेक्स्ट, लिंक और हस्ताक्षर की जानकारी कब खोती है और बेहतर कॉपी कैसे चुनें।']
] as const
// Each post keeps its own publication date. A new post must add one here.
export const postDates:Record<string,string>={'blog/kb-vs-pixels':'2026-12-19','blog/scan-or-original':'2026-12-19'}
export const permanentSlugs=[...information.map(x=>x[0]),...presetPages.map(x=>x[0])]
export const infoPages=(t:Local)=>information.map(([slug,en,hi,a,b])=>({slug,title:t(en,hi),description:t(a,b)}))
export const presets=(t:Local)=>presetPages.map(([slug,id,kb,en,hi,a,b])=>({slug,id,kb,title:t(en,hi),description:t(a,b)}))
export const publicSize=(id:string,kb:number)=>presetPages.find(x=>x[1]===id&&x[2]===kb)?.[0]
export const mainTools=['compress-pdf','compress-image','signature-resizer','images-to-pdf','increase-image-size-in-kb','resize-image','pdf-to-word','edit-pdf','passport-photo','merge-pdf']
export const mainExams=['ssc','ssc-chsl','ssc-gd','ssc-mts','ibps-clerk','sbi-clerk','upsc','jee','ibps','rrb','neet','cuet','gate','sat','act','pan']
