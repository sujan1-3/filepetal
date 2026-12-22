import {catalog,pathFor,translate,toolCount,type Language} from './catalog'
import {countries,countryTitle,artName,spec} from './countries'
import {hubs,formId} from './collections'
import {directory,examHead,examTitle,examAnswer} from './exams'
import {lessons,library} from './lessons'
import {presets,infoPages,postDates} from './pages'
import {questions} from './questions'

export function pageData(origin:string,lang:Language,slug:string){
 const t=translate(lang),tools=catalog(t),collections=hubs(t)
 const country=countries(t).find(c=>slug==='passport-photo/'+c.id)
 const info=infoPages(t).find(x=>x.slug===slug),size=presets(t).find(x=>x.slug===slug)
 const tool=tools.find(a=>a.id===(country?'passport-photo':size?.id||slug))
 const hub=collections.find(c=>c.id===slug),parent=tool&&collections.find(c=>c.tools.includes(tool.id))
 const exams=slug.startsWith('exams')?directory(t):[],exam=exams.find(e=>'exams/'+e.id===slug)
 const entry=exam?{title:examHead(exam,t),description:examAnswer(exam,t)}:slug==='exams'?{title:t('Exam photo and signature size in KB – SSC, UPSC, IBPS','परीक्षा फ़ोटो और सिग्नेचर का साइज़ KB में – SSC, UPSC'),description:t('Check SSC, UPSC, IBPS, RRB, NEET, JEE, PAN and international photo and signature rules with official sources and JPG presets.','SSC, UPSC, IBPS, RRB, NEET, JEE, PAN और अंतरराष्ट्रीय परीक्षा के नियम, आधिकारिक स्रोत और JPG सेटिंग।')}:null
 const lesson=lessons(t).find(x=>x.slug===slug),guide=entry||(slug==='guides'?library(t):lesson)
 const studio=slug==='studio',home=!slug
 const abs=(id:string)=>origin+pathFor(lang,id)
 const url=abs(slug),image=origin+artName(slug,lang).replace(/svg$/,'png')
 const name=country?countryTitle(country,t):info?.title||size?.title||guide?.title||hub?.title||tool?.title||(studio?t('Studio','स्टूडियो'):'FilePetal')
 const specific:Record<string,string>={
  'upsc-triple-signature':t('UPSC triple signature maker for NDA and CDS','UPSC तीन हस्ताक्षर टूल – NDA और CDS'),
  'passport-photo':t('Free passport & visa photo maker by country','देश के अनुसार पासपोर्ट और वीज़ा फ़ोटो बनाएँ'),
  'edit-pdf':t('Free PDF editor – Change text, draw and sign','मुफ़्त PDF एडिटर – टेक्स्ट बदलें और हस्ताक्षर करें'),
  'resize-image-in-cm':t('Resize images in cm – Set photo dimensions and DPI','सेमी में फ़ोटो का आकार और DPI बदलें'),
  'compress-image':t('Image Resizer in KB – Compress JPG, PNG or WebP','फ़ोटो का साइज़ KB में कम करें – JPG, PNG, WebP'),
  'compress-pdf':t('Compress PDF to 200 KB, 500 KB or 1 MB Online','PDF को 200 KB, 500 KB या 1 MB तक छोटा करें'),
  'images-to-pdf':t('Image to PDF Converter – Combine Photos by Size','इमेज से PDF बनाएँ – फ़ोटो जोड़ें और साइज़ चुनें'),
  'signature-resizer':t('Signature Resizer – 140×60 px, 10 to 20 KB JPG','सिग्नेचर का साइज़ 10 से 20 KB करें – हस्ताक्षर रिसाइज़र'),
  'delete-pdf-pages':t('Delete PDF pages online – pages or ranges','PDF से पन्ने हटाएँ – एक या कई'),
  'duplex-pdf':t('Merge front and back scans into one PDF','आगे और पीछे के स्कैन एक PDF में जोड़ें'),
  'signature':t('Signature cleaner – remove paper background','सिग्नेचर साफ़ करें – कागज़ की पृष्ठभूमि हटाएँ'),
  'merge-pdf':t('Merge PDF files in your browser – no upload','PDF जोड़ें – ब्राउज़र में, बिना अपलोड'),
  'pdf-to-word':t('PDF to Word – editable text or page layout','PDF से Word – टेक्स्ट या मूल लेआउट'),
  'heic-to-jpg':t('HEIC to JPG converter for iPhone photos','iPhone की HEIC फ़ोटो को JPG में बदलें'),
  'sign-pdf':t('Sign a PDF – draw or add a signature image','PDF पर हस्ताक्षर करें – बनाएँ या इमेज लगाएँ'),
  'all-tools':t('All '+toolCount+' PDF and image tools, plus 3 forms','सभी '+toolCount+' PDF और इमेज टूल और 3 फ़ॉर्म'),
  'increase-image-size-in-kb':t('Increase Image Size in KB – Set an Exact JPG Size','फ़ोटो का साइज़ बढ़ाएँ – JPG का साइज़ KB में चुनें'),
  'ocr-pdf':t('OCR in seven languages – searchable PDF and Word','सात भाषाओं में OCR – खोजने योग्य PDF और Word'),
  'remove-aadhaar-pdf-password':t('Remove Aadhaar PDF password – offline with your password','आधार PDF का पासवर्ड ऑफ़लाइन हटाएँ'),
  'passport-photo-print-sheet':t('Passport photo print sheet – 4×6 or A4 at 300 DPI','पासपोर्ट फ़ोटो प्रिंट शीट – 300 DPI पर 4×6 या A4'),
  'mask-aadhaar':t('Mask Aadhaar number and QR code with review','आधार नंबर और QR कोड छिपाएँ और जाँचें'),
  'fill-pdf':t('Fill a PDF form – type, tick and sign on scans','स्कैन और PDF फ़ॉर्म में लिखें, टिक और हस्ताक्षर लगाएँ'),
  'scan-to-pdf':t('Document scanner – PDF, JPG or Word without a watermark','बिना वॉटरमार्क स्कैनर – PDF, JPG या Word'),
  'protect-pdf':t('Password protect PDF with AES-256','AES-256 पासवर्ड से PDF सुरक्षित करें'),
  'remove-background':t('Background remover – transparent, white or light blue','फ़ोटो का बैकग्राउंड हटाएँ – पारदर्शी, सफ़ेद या नीला'),
  'whatsapp-chat-to-pdf':t('WhatsApp chat to PDF with SHA-256 report','WhatsApp चैट की PDF और SHA-256 रिपोर्ट बनाएँ'),
  'forms':t('Fill and download W-9, DS-11 and 1099-MISC forms','W-9, DS-11 और 1099-MISC फ़ॉर्म भरें और डाउनलोड करें'),
  'studio':t('Studio – Prepare photos, signatures and PDFs together','Studio – फ़ोटो, हस्ताक्षर और PDF का पैक तैयार करें'),
  'convert-to-pdf':t('Convert Word, Excel, PowerPoint and images to PDF','Word, Excel, PowerPoint और इमेज से PDF बनाएँ'),
  'convert-from-pdf':t('Convert PDF to Word, Excel, PowerPoint and images','PDF को Word, Excel, PowerPoint और इमेज में बदलें')
 }
 const heading=country?name+t(' size and rules',' का आकार और नियम'):info?.title||(size?size.title+t(' – no upload',' – बिना अपलोड'):undefined)||guide?.title||
   (Object.hasOwn(specific,slug)?specific[slug]:tool&&formId(tool.id)?name+t(' form – Fill and download a copy',' फ़ॉर्म भरें और डाउनलोड करें'):name+t(' – free, in your browser',' – मुफ़्त, ब्राउज़र में'))
 const title=home?t('Free PDF and image tools without sign-up','बिना साइन अप के मुफ़्त PDF और इमेज टूल')+' | FilePetal':heading+' | FilePetal'
 const detail=country?name+' · '+country.list.map(r=>r.name+' '+spec(r,t)).join(', ')+'.':
   info?.description||size?.description||guide?.description||hub?.description||tool?.description||(studio?t('Prepare multiple files with custom size limits and download one ZIP.','अलग-अलग साइज़ की फ़ाइलें तैयार करें और एक ZIP डाउनलोड करें।'):
   t('Edit and compress PDFs, convert photos to PDF and resize signatures. Try '+toolCount+' free tools and 3 forms.','PDF एडिट और छोटी करें, फ़ोटो से PDF बनाएँ और हस्ताक्षर का साइज़ बदलें। '+toolCount+' मुफ़्त टूल और 3 फ़ॉर्म।'))
 const description=detail+(info||exam?'':t(' No sign-up. Files stay on your device.',' साइन अप नहीं। फ़ाइलें आपके डिवाइस पर रहती हैं।'))
 const crumbs=[['','FilePetal']]
 if(country&&tool)crumbs.push([tool.id,tool.title])
 else if(parent)crumbs.push([parent.id,parent.title])
 else if(exam)crumbs.push(['exams',t('Exams','परीक्षाएँ')])
 else if(lesson)crumbs.push(['guides',library(t).title])
 if(info?.slug.startsWith('blog/'))crumbs.push(['blog',t('FilePetal blog','FilePetal ब्लॉग')])
 if(size&&tool)crumbs.push([tool.id,tool.title])
 if(!home)crumbs.push([slug,name])
 const items=slug==='exams'?exams.map(e=>['exams/'+e.id,e.name]):hub?hub.tools.map(id=>[id,tools.find(a=>a.id===id)!.title]):slug==='guides'?lessons(t).map(x=>[x.slug,x.title]):[]
 const organization={'@type':'Organization','@id':origin+'/#organization',name:'FilePetal',url:origin+'/',logo:origin+'/icon-512.png',sameAs:['https://github.com/sujan1-3/filepetal']}
 const website={'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:'FilePetal',alternateName:'FilePetal.online',inLanguage:['en','hi'],publisher:organization}
 const node={
   '@type':slug==='faq'?'FAQPage':slug==='about'?'AboutPage':slug==='contact'?'ContactPage':slug==='blog'?'Blog':slug.startsWith('blog/')?'BlogPosting':home||items.length?'CollectionPage':'WebPage',inLanguage:lang,name:title,url,image,description,
   ...(slug.startsWith('blog/')?{headline:name,datePublished:postDates[slug],author:{'@type':'Organization','@id':origin+'/#organization',name:'FilePetal',url:origin+'/about/'}}:{}),
   ...(exam?{dateModified:exam.checked,citation:exam.sources.map(a=>a[1])}:{}),
   '@id':url+'#webpage',isPartOf:website,
   ...(!home?{breadcrumb:{'@type':'BreadcrumbList',itemListElement:crumbs.map(([id,label],i)=>({'@type':'ListItem',position:i+1,name:label,item:abs(id)}))}}:{}),
   ...(slug==='faq'?{mainEntity:questions(t).map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}:
   items.length?{mainEntity:{'@type':'ItemList',itemListElement:items.map(([id,label],i)=>({'@type':'ListItem',position:i+1,name:label,url:abs(id)}))}}:
   tool||studio?{mainEntity:{'@type':'WebApplication','@id':url+'#app',publisher:{'@id':origin+'/#organization'},name,url,description,operatingSystem:'Any',applicationCategory:'UtilitiesApplication',offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}}}:{})
 }
 // The home page states the site and its publisher as separate entities.
 const schema={'@context':'https://schema.org',...(home?{'@graph':[{...node,isPartOf:{'@id':website['@id']}},{...website,publisher:{'@id':organization['@id']}},organization]}:node)}
 return {title,description,image,url,schema}
}
export function refreshHead(lang:Language,slug:string){
 document.documentElement.lang=lang
 const canonical=document.querySelector<HTMLLinkElement>('link[rel=canonical]')
 const origin=canonical?new URL(canonical.href).origin:location.origin
 const page=pageData(origin,lang,slug)
 document.title=page.title
 if(!canonical)return
 canonical.href=page.url
 document.querySelectorAll<HTMLLinkElement>('link[hreflang]').forEach(a=>a.href=origin+pathFor(a.hreflang==='hi'?'hi':'en',slug))
 document.querySelector('meta[name=description]')?.setAttribute('content',page.description)
 for(const [key,value] of Object.entries({title:page.title,description:page.description,url:page.url,image:page.image,'image:secure_url':page.image,'image:alt':page.title})){
   document.querySelector('meta[property="og:'+key+'"]')?.setAttribute('content',value)
 }
 document.querySelector('meta[name="twitter:image"]')?.setAttribute('content',page.image)
 document.querySelector('meta[name="twitter:image:alt"]')?.setAttribute('content',page.title)
 const data=document.querySelector('script[type="application/ld+json"]')
 if(data)data.textContent=JSON.stringify(page.schema).replaceAll('<','\\u003c')
}
