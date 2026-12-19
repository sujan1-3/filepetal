import {catalog,translate,type Tool,type ID} from './catalog'
import {countries} from './countries'

const aliases:Partial<Record<ID,string>>={
 'webp-to-jpg':'webp jpeg webp2jpg वेबपी',
 'avif-to-jpg':'avif jpeg avif2jpg एवीआईएफ',
 'jxl-to-jpg':'jxl jpeg xl jxl2jpg जेपीईजी एक्सएल',
 'mov-to-mp4':'iphone video mov file converter mp4',
 'mp4-to-gif':'make gif from video animated gif generator',
 'photo-name-date':'photo name date strip stamp photograph नाम और तारीख',
 'photo-signature-joiner':'combine photo with signature join merge name sign',
 'passport-photo-print-sheet':'passport photo print sheet 4x6 a4 300 dpi 8 photos 30 copies',
 'batch-tools':'bulk batch convert zip all files many at once multiple',
 'upsc-triple-signature':'upsc three signatures black ink triple stack sign तीन हस्ताक्षर',
 'remove-background':'remove bg cutout white light blue passport transparent background',
 'mask-aadhaar':'aadhar adhar aadhaar pan mask first 8 digits QR redact',
 'remove-aadhaar-pdf-password':'aadhar adhar e aadhaar unlocked offline known password',
 'protect-pdf':'password encryption aes lock security',
 'unlock-pdf':'remove password security decrypt bank statement',
 'workflows':'pipeline scan ocr compress protect tools together automate',
 'whatsapp-chat-to-pdf':'chat evidence pack section 63 bsa transcript txt zip',
 'notes-to-pdf-for-whatsapp':'CBSE board class notes pdf share whatsapp',
 'krutidev-to-unicode':'kruti dev mangal unicode hindi कृतिदेव converter',
 'fill-pdf':'fill forms scan date tick sign checkbox type anywhere flatten',
 'ai-image-upscaler':'enhance photo 2x 4x image enlarger super resolution',
 'id-card-print':'aadhaar voter ID PAN A4 print',
 'compress-video-for-whatsapp':'video size reducer 100 MB HD WhatsApp mp4',
 'merge-pdf':'merge pdfs join pdf join documents combine pdf pdf jodo जोड़ना milao ek sath',
 'combine-pdfs':'combine files pdf jpg png join pictures and pdf mixed',
 'split-pdf':'separate pdf pages extract page cut alag karo',
 'organize-pdf':'rotate rearrange reorder sort pages move',
 'compress-image':'compress photo compress jpg compress png photo size reducer small image resize resizer kb mb kam karo ghatao फोटो छोटा करें कम आकार घटाना',
 'signature-resizer':'resize signature resizer sign photo image size kb jpg pixels 140x60 300x80 हस्ताक्षर सिग्नेचर साइन साइज़ पिक्सेल',
 'increase-image-size-in-kb':'increase image size in kb jpg jpeg photo enlarger make larger bigger exact minimum increase badhao badhana फोटो बड़ा बढ़ाना बढ़ाएं साइज़',
 'compress-pdf':'pdf size reducer compress pdfs reduce size kb mb pdf chota kam karo साइज़ कम घटाएँ घटाना',
 'edit-pdf':'editor change replace text modify write on pdf pdf edit karna',
 'add-image-to-pdf':'insert photo in pdf paste add picture logo',
 'sign-pdf':'e sign esign signature on pdf sign document digital hand drawn',
 'pdf-to-pptx':'pdf to slides', 'pptx-to-pdf':'slides to pdf',
 'pdf-to-excel':'pdf to sheet spreadsheet tables', 'excel-to-pdf':'spreadsheet to pdf sheet',
 'word-to-pdf':'document to pdf', 'pdf-to-word':'pdf to document',
 'pdf-to-images':'pdf to photo picture', 'images-to-pdf':'photo to pdf picture photos to pdf',
 'remove-metadata':'hide location geotag gps remove metadata',
 'passport-photo':'passport photo passport size pic visa maker id पासपोर्ट वीजा',
 'resize-image-in-cm':'resize photo in cm centimeters centimetres centimeter centimetre cm to pixel dpi print size JPG सेमी सेंटीमीटर',
 'resize-image':'resize photo dimensions pixel px resolution change',
 'photo':'form photo 350x450 application photo form fill',
 'ocr-pdf':'scan to text read photo extract text hindi english हिंदी हिन्दी',
 'crop-image':'crop photo cut trim photo', 'upload-check':'file validator size check',
 'heic-to-jpg':'iphone heic to jpeg heif to jpg', 'signature':'signature maker remove background sign',
 'forms/w-9':'w9 w 9', 'forms/ds-11':'ds11 ds 11', 'forms/1099-misc':'1099misc 1099 misc'
}
const swaps:Record<string,string>={docx:'word',ppt:'pptx',powerpoint:'pptx',xls:'excel',xlsx:'excel',jpeg:'jpg',केबी:'kb',एमबी:'mb',पीडीएफ:'pdf',कंप्रेस:'compress',कम्प्रेस:'compress',वर्ड:'word',एक्सेल:'excel',जेपीजी:'jpg',पीएनजी:'png',मर्ज:'merge',एडिटर:'editor',कन्वर्ट:'convert',कनवर्ट:'convert',से:'to',टू:'to',se:'to',mein:'to',में:'to',compressor:'compress',compression:'compress',merger:'merge',splitter:'split'}
const normalize=(s:string)=>s.normalize('NFKC').toLowerCase()
 .replace(/[०-९]/g,c=>String(c.charCodeAt(0)-2406)).replace(/\u093c/g,'')
 .replace(/(pdf|word|docx|png|jpg|jpeg|pptx?|xlsx?|excel|heic|powerpoint)(?:2|to)(?=[a-z])/g,'$1 to ')
 .replace(/(\d)\s*(kb|mb|केबी|एमबी)/g,'$1 $2')
 .replace(/[^\p{L}\p{M}\d]+/gu,' ').trim().split(/\s+/).map(w=>Object.hasOwn(swaps,w)?swaps[w]:w).join(' ')
function targetTool(phrase:string){
 const formats:Record<string,string>={images:'image',photos:'image',photo:'image',picture:'image','फोटो':'image','इमेज':'image',image:'image',pdf:'pdf',jpg:'jpg',png:'png',webp:'webp',avif:'avif',jxl:'jxl',mov:'mov',mp4:'mp4',gif:'gif',pptx:'pptx',word:'word',excel:'excel',text:'text',heic:'heic',heif:'heic'}
 const parts=phrase.split(' ').filter(k=>Object.hasOwn(formats,k)).map(k=>formats[k])
 if(parts.length!==2||parts[0]===parts[1]||/\b(add|insert|put|merge|combine|compress|sign|edit|paste|logo|watermark)\b/.test(phrase))return ''
 const [a,b]=parts
 if(a==='image'&&b==='pdf')return 'images-to-pdf'
 if(b==='image'&&a==='pdf')return 'pdf-to-images'
 if(['image','jpg','png','webp'].includes(a)&&b==='text')return 'ocr-pdf'
 if(a==='webp'&&b==='jpg')return 'webp-to-jpg'
 if(['jpg','png','webp'].includes(a)&&['jpg','png','webp'].includes(b))return 'convert-image'
 if(a==='heic'&&['jpg','png'].includes(b))return 'heic-to-jpg'
 return a+'-to-'+b
}
const filler=new Set(['free','online','tool','tools','how','can','i','the','a','and','for','file','files','convert','converter','का','की','को','करना','कैसे','करें','मुफ्त','ka','ki','ko','karo','karna','hai','kare','in','under','below','less','than'])
const english=catalog(translate('en')), hindi=catalog(translate('hi'))
const index=english.map((a,i)=>{
 const titles=[a.id.replace('forms/',''),a.title,hindi[i].title].map(normalize)
 const alias=normalize(aliases[a.id]||''), words=normalize(a.search)+' '+alias
 return {id:a.id,titles,alias,words:words.split(' ')}
})
const names=countries(translate('hi'))
const places=countries(translate('en')).map((c,i)=>({id:c.id,names:[c.name,c.id,names[i].name,c.code,...(c.code==='US'?['USA','America','अमरीका']:c.code==='GB'?['UK','Britain']:c.code==='IN'?['Indian','Bharat','इंडिया']:[])].map(normalize)}))
function near(a:string,b:string){
 if(a.length<4||Math.abs(a.length-b.length)>1||!/^[a-z]+$/.test(a))return false
 if(a.length>b.length)[a,b]=[b,a]
 let i=0
 while(i<a.length&&a[i]===b[i])i++
 return a.length===b.length?a.slice(i+1)===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2):a.slice(i)===b.slice(i+1)
}
export function readLimit(hash:string,max=100000){
 const m=hash.match(/^#?kb=([1-9]\d{0,5})$/)
 return m&&Number(m[1])<=max?Number(m[1]):0
}
export function findTools(pool:Tool[],raw:string){
 const q=normalize(raw.slice(0,120))
 const plain=pool.map(tool=>({tool,slug:tool.id as string,limit:0,score:0}))
 if(!q)return plain
 // Specific tasks win over generic size / country matches.
 const aadhaar=/aadh?aar|aadhar|adhar|आधार/.test(q)
 // NDA can also mean a non-disclosure agreement. Keep contract searches separate.
 const defenceExam=/(?:^| )(?:nda|cds|एनडीए|सीडीएस)(?:1|2|i|ii)?(?: |$)/.test(q)
   &&!/\b(?:contract|agreement|disclosure|pdf|docx?|esign|digital)\b|अनुबंध|समझौता/.test(q)
 const tripleSignature=(defenceExam||/upsc|यूपीएससी/.test(q))
   &&/triple|\bsign(?:ature)?s?\b|stack|तीन|हस्ताक्षर|सिग्नेचर|साइन/.test(q)
 const intent=
   aadhaar&&/mask|redact|cover|hide|blur|qr|छिप|मास्क/.test(q)?'mask-aadhaar':
   aadhaar&&/pass|unlock|open|offline|पासवर्ड|अनलॉक/.test(q)?'remove-aadhaar-pdf-password':
   /(?:passport|पासपोर्ट)/.test(q)&&/print|sheet|4x6|4 x 6|a4|प्रिंट|शीट/.test(q)?'passport-photo-print-sheet':
   tripleSignature?'upsc-triple-signature':
   /whatsapp|whats app|व्हाट्सऐप/.test(q)&&/chat|evidence|transcript|चैट|63/.test(q)?'whatsapp-chat-to-pdf':
   /whatsapp|whats app|व्हाट्सऐप/.test(q)&&/notes|pdf|नोट्स/.test(q)?'notes-to-pdf-for-whatsapp':
   /video|वीडियो|mp4/.test(q)&&/gif/.test(q)?'mp4-to-gif':
   /video|वीडियो|mp4/.test(q)&&/compress|reduce|size|whatsapp|छोटा|mb/.test(q)?'compress-video-for-whatsapp':
   /(?:jpeg|jpg) xl/.test(q)&&/jpg|jpeg/.test(q)?'jxl-to-jpg':
   /(?:remove|change|white|blue|transparent|हटा|बदल)/.test(q)&&/background|\bbg\b|बैकग्राउंड/.test(q)?'remove-background':
   /kruti|कृति देव|कृतिदेव/.test(q)?'krutidev-to-unicode':
   /(?:photo|image|फोटो)/.test(q)&&/(?:join|merge|combine|जोड़|जोड)/.test(q)&&/sign|हस्ताक्षर/.test(q)?'photo-signature-joiner':''
 const exact=plain.find(item=>item.tool.id===intent)
 if(exact)return [{...exact,score:510}]
 const country=places.find(c=>c.names.some(n=>(' '+q+' ').includes(' '+n+' ')&&(n!=='in'||q==='in'||/visa|passport/.test(q))))
 const size=q.match(/(?:^| )(\d{1,6}) (kb|mb)(?: |$)/)
 const limit=size?readLimit('kb='+Number(size[1])*(size[2]==='mb'?1000:1)):0
 const terms=q.split(' ').filter(w=>!filler.has(w)&&w!=='to'&&w!==size?.[1])
 const phrase=q.split(' ').filter(w=>!filler.has(w)).join(' ')
 const target=targetTool(phrase)
 const imagePdf=target==='images-to-pdf'||target==='png-to-pdf'||target==='jpg-to-pdf'
 const increase=!terms.includes('pdf')&&terms.some(k=>['increase','larger','bigger','badhao','बढाए','बढाएं','बढाना','बडा','minimum'].includes(k))
 const sign=!terms.includes('pdf')&&terms.some(k=>['signature','sign','सिग्नेचर','साइन','हस्ताक्षर'].includes(k))&&
   (limit||terms.some(w=>['size','resize','resizer','pixels','kb','साइज','पिक्सेल'].includes(w)))
 const sizeTool=imagePdf?target:increase?'increase-image-size-in-kb':sign?'signature-resizer':terms.includes('pdf')?'compress-pdf':'compress-image'
 const results=plain.map(item=>{
   const row=index.find(x=>x.id===item.tool.id)!
   if(target===row.id&&!limit&&!country)return {...item,score:490}
   if(country&&row.id==='passport-photo')return {...item,slug:row.id+'/'+country.id,score:500}
   if((limit||sign||increase)&&row.id===sizeTool&&!terms.some(w=>['split','check','validate'].includes(w)))return {...item,limit:limit>10000&&(sign||increase)?0:limit,score:550}
   const tokens=terms.length?terms:q.split(' ')
   let score=0
   for(const w of tokens){
     const rank=row.titles.some(s=>s.split(' ').includes(w))?12:row.words.includes(w)?7:
       row.words.some(a=>a.startsWith(w))?4:row.words.some(a=>near(w,a))?1:0
     if(!rank)return item
     score+=rank
   }
   if(phrase){
     if(row.titles.includes(phrase))score+=180
     else if(row.titles.some(v=>v.startsWith(phrase)))score+=70
     else if(row.alias.includes(phrase))score+=38
     if(row.titles.some(v=>v.replaceAll(' ','')===phrase.replaceAll(' ','')))score+=40
   }
   return {...item,score}
 }).filter(x=>x.score>0)
 const direct=results.find(a=>a.score===490||a.score===500)
 return direct?[direct]:results.sort((a,b)=>b.score-a.score)
}
export type Match=ReturnType<typeof findTools>[number]
