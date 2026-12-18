import {catalog,pathFor,translate,type Language} from './catalog'
import {countries,countryTitle,artName,spec} from './countries'
import {hubs,formId} from './collections'
import {directory,examHead,examTitle} from './exams'
import {lessons,library} from './lessons'

export function pageData(origin:string,lang:Language,slug:string){
 const t=translate(lang),tools=catalog(t),collections=hubs(t)
 const country=countries(t).find(c=>slug==='passport-photo/'+c.id)
 const tool=tools.find(a=>a.id===(country?'passport-photo':slug))
 const hub=collections.find(c=>c.id===slug),parent=tool&&collections.find(c=>c.tools.includes(tool.id))
 const exams=slug.startsWith('exams')?directory(t):[],exam=exams.find(e=>'exams/'+e.id===slug)
 const entry=exam?{title:examHead(exam,t),description:exam.region+' · '+exam.edition+'. '+t('Photo','फ़ोटो')+' '+exam.photo.spec+'. '+t('Signature','हस्ताक्षर')+' '+exam.sign.spec+'.'}:slug==='exams'?{title:examTitle(t),description:t('Check SSC, UPSC, IBPS, RRB, NEET, JEE, PAN and international photo and signature rules with official sources and JPG presets.','SSC, UPSC, IBPS, RRB, NEET, JEE, PAN और अंतरराष्ट्रीय परीक्षा के नियम, आधिकारिक स्रोत और JPG सेटिंग।')}:null
 const lesson=lessons(t).find(x=>x.slug===slug),guide=entry||(slug==='guides'?library(t):lesson)
 const studio=slug==='studio',home=!slug
 const abs=(id:string)=>origin+pathFor(lang,id)
 const url=abs(slug),image=origin+artName(slug,lang).replace(/svg$/,'png')
 const name=country?countryTitle(country,t):guide?.title||hub?.title||tool?.title||(studio?t('Studio','स्टूडियो'):'FilePetal')
 const specific:Record<string,string>={
  'passport-photo':t('Free passport & visa photo maker by country','देश के अनुसार पासपोर्ट और वीज़ा फ़ोटो बनाएँ'),
  'edit-pdf':t('Free PDF editor – Change text, draw and sign','मुफ़्त PDF एडिटर – टेक्स्ट बदलें और हस्ताक्षर करें'),
  'compress-image':t('Compress images to a target size in KB','फ़ोटो का साइज़ अपनी KB सीमा तक घटाएँ'),
  'compress-pdf':t('Compress PDF to a smaller file size for free','PDF को मुफ़्त में छोटा करें और KB सीमा तय करें'),
  'ocr-pdf':t('Free OCR for English and Hindi scans – PDF & images','स्कैन की गई PDF और इमेज के लिए मुफ़्त हिन्दी और अंग्रेज़ी OCR'),
  'forms':t('Fill and download W-9, DS-11 and 1099-MISC forms','W-9, DS-11 और 1099-MISC फ़ॉर्म भरें और डाउनलोड करें'),
  'studio':t('Studio – Prepare photos, signatures and PDFs together','Studio – फ़ोटो, हस्ताक्षर और PDF का पैक तैयार करें'),
  'convert-to-pdf':t('Convert Word, Excel, PowerPoint and images to PDF','Word, Excel, PowerPoint और इमेज से PDF बनाएँ'),
  'convert-from-pdf':t('Convert PDF to Word, Excel, PowerPoint and images','PDF को Word, Excel, PowerPoint और इमेज में बदलें')
 }
 const heading=country?name+t(' sizes and requirements',' का आकार और नियम'):guide?.title||
   (Object.hasOwn(specific,slug)?specific[slug]:tool&&formId(tool.id)?name+t(' form – Fill and download a copy',' फ़ॉर्म भरें और डाउनलोड करें'):name+t(' online for free',' मुफ़्त'))
 const title=home?t('Free PDF and image tools without sign-up','बिना साइन अप के मुफ़्त PDF और इमेज टूल')+' | FilePetal':heading+' | FilePetal'
 const detail=country?name+' · '+country.list.map(r=>r.name+' '+spec(r,t)).join(', ')+'.':
   guide?.description||hub?.description||tool?.description||(studio?t('Prepare multiple files with custom size limits and download one ZIP.','अलग-अलग साइज़ की फ़ाइलें तैयार करें और एक ZIP डाउनलोड करें।'):
   t('Edit, merge and compress PDFs, convert Office files and resize photos. Try 44 free tools and 3 forms.','PDF एडिट करें, जोड़ें और छोटा करें। Office फ़ाइलें बदलें और फ़ोटो का साइज़ घटाएँ। 44 मुफ़्त टूल और 3 फ़ॉर्म।'))
 const description=detail+t(' No sign-up. Files stay on your device.',' साइन अप नहीं। फ़ाइलें आपके डिवाइस पर रहती हैं।')
 const crumbs=[['','FilePetal']]
 if(country&&tool)crumbs.push([tool.id,tool.title])
 else if(parent)crumbs.push([parent.id,parent.title])
 else if(exam)crumbs.push(['exams',examTitle(t)])
 else if(lesson)crumbs.push(['guides',library(t).title])
 if(!home)crumbs.push([slug,name])
 const items=slug==='exams'?exams.map(e=>['exams/'+e.id,e.name]):hub?hub.tools.map(id=>[id,tools.find(a=>a.id===id)!.title]):slug==='guides'?lessons(t).map(x=>[x.slug,x.title]):[]
 const schema={
   '@context':'https://schema.org','@type':home||items.length?'CollectionPage':'WebPage',inLanguage:lang,name:title,url,image,description,
   ...(exam?{dateModified:exam.checked,citation:exam.sources.map(a=>a[1])}:{}),
   isPartOf:{'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:'FilePetal',inLanguage:['en','hi']},
   ...(!home?{breadcrumb:{'@type':'BreadcrumbList',itemListElement:crumbs.map(([id,label],i)=>({'@type':'ListItem',position:i+1,name:label,item:abs(id)}))}}:{}),
   ...(items.length?{mainEntity:{'@type':'ItemList',itemListElement:items.map(([id,label],i)=>({'@type':'ListItem',position:i+1,name:label,url:abs(id)}))}}:
   tool||studio?{mainEntity:{'@type':'WebApplication',name,url,description,operatingSystem:'Any',applicationCategory:'UtilitiesApplication',offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}}}:{})
 }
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
 for(const [key,value] of Object.entries({title:page.title,description:page.description,url:page.url,image:page.image,'image:alt':page.title})){
   document.querySelector('meta[property="og:'+key+'"]')?.setAttribute('content',value)
 }
 const data=document.querySelector('script[type="application/ld+json"]')
 if(data)data.textContent=JSON.stringify(page.schema).replaceAll('<','\\u003c')
}
