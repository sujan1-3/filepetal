import {products} from './src/products.ts'
import {readFileSync} from 'node:fs'
// Self-contained FilePetal artwork for guides, image sitemaps and share cards.
// Every scene uses a 600 × 315 drawing surface at 2× for the exported SVG.
const purple='#7145ed',ink='#292047',teal='#0a967d',red='#e83953',lilac='#c1b3fd'
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const g=(x,y,inner,scale=1,rotation=0)=>`<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})">${inner}</g>`
const rect=(x,y,w,h,r,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`
const circle=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const path=(d,fill)=>`<path d="${d}" fill="${fill}"/>`
const stroke=(d,c,w,dash='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash?' stroke-dasharray="'+dash+'"':''}/>`
const label=(x,y,value,size=26,color=ink,weight=700)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle" font-weight="${weight}">${esc(value)}</text>`
const gloss=id=>'url(#'+id+')'
const shadow=body=>'<g filter="url(#shadow)">'+body+'</g>'
const gradient=(id,a,b)=>`<linearGradient id="${id}" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const defs=`<defs>
${gradient('paper','#ffffff','#faf9ff')}${gradient('iris','#af87ff','#6933ee')}${gradient('pink','#ff9298','#f03755')}${gradient('jade','#56e5bf','#0dae97')}${gradient('sky','#70afff','#d6f1ff')}${gradient('horizon','#ff9a81','#ffe8b3')}
<linearGradient id="wash" x1="0" x2="1" y1=".1" y2=".85"><stop stop-color="#eae3ff"/><stop offset=".52" stop-color="#f6f5ff"/><stop offset="1" stop-color="#ffeee7"/></linearGradient>
<pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle r=".9" cx="4" cy="4" fill="#b7a8ec" opacity=".38"/></pattern>
<pattern id="transparency" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="white"/><path fill="#e1e0ee" d="M0 0H11V11H0ZM11 11H22V22H11Z"/></pattern>
<filter id="shadow" x="-50%" y="-50%" width="210%" height="220%" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#432577" flood-opacity=".16"/></filter>
<clipPath id="land">${rect(-90,-65,180,130,10,'white')}</clipPath>
<clipPath id="portrait">${rect(-70,-90,140,180,9,'white')}</clipPath>
</defs>`
const star=(x,y,s,c)=>g(x,y,path('M0 -13Q2 -2 12 0Q2 2 0 13Q-2 2 -12 0Q-2 -2 0 -13Z',c),s)
const backdrop=rect(0,0,600,315,22,gloss('wash'))+rect(0,0,600,315,22,gloss('dots'))+
 stroke('M-15 209Q29 152 68 173C137 210 105 230 84 216S100 160 188 159M612 59Q553 145 523 95T600 91',lilac,2,'4 8')+
 star(42,75,1.1,'#986fee')+star(554,220,1,'#ff9568')+star(346,45,.78,'#ff9c77')+star(253,252,.72,'#9874f5')+circle(69,267,4,'#85dccc')+circle(524,43,5,lilac)+circle(272,73,5,'#fff')
const badge=(x,y,str,w=95,h=43,color='iris',size=26)=>g(x,y,shadow(rect(-w/2,-h/2,w,h,12,gloss(color),'stroke="#ffffff" stroke-opacity=".6" stroke-width="1.5"'))+label(0,size*.33,str,size,'white',800))
const ok=(x,y,s=1)=>g(x,y,shadow(circle(0,0,27,'#ffffff')+circle(0,0,24,gloss('jade')))+stroke('M-11 0L-3 8L12 -9','white',6),s)
const step=(y=137)=>g(300,y,shadow(circle(0,0,30,'white'))+stroke('M-14 0H13M2 -12L14 0L2 12',purple,6))
const basePage=shadow(path('M-53 -90H28L70 -48V73Q70 90 53 90H-53Q-70 90 -70 73V-73Q-70 -90 -53 -90Z','#d8d0f8')+
 path('M-53 -94H27Q31 -94 34 -91L67 -58Q70 -55 70 -51V69Q70 86 53 86H-53Q-70 86 -70 69V-77Q-70 -94 -53 -94Z',gloss('paper'))+
 path('M28 -94V-65Q28 -52 41 -52H70Z','#e9e3ff')+path('M28 -94L70 -52H42Q28 -52 28 -65Z','#dfd7fd'))
const copyLines=(y=-29,count=4,w=2)=>Array.from({length:count},(_,i)=>rect(-48,y+i*16,i===count-1?65:96,6+w,4,i%2?'#dad4ef':'#e5e0f7')).join('')
const page=(accent=purple,lower='')=>basePage+rect(-48,-65,58,11,5,accent)+copyLines(-37,4)+lower
const pdf=()=>page(red,badge(-15,48,'PDF',111,51,'pink',34))
const landscape=(sunset=false)=>shadow(rect(-100,-73,200,152,18,'#d3caf7')+rect(-100,-75,200,150,18,'white'))+
 '<g clip-path="url(#land)">'+rect(-90,-65,180,130,10,gloss(sunset?'horizon':'sky'))+circle(43,-31,19,'#fff9cc')+
 path('M-116 31L-44 -24Q-35 -32 -23 -18L63 71H-116Z',sunset?'#c979aa':'#8173f7')+
 path('M-128 65L-61 13Q-52 5 -38 14L20 65Z',sunset?'#8850af':'#4a54d7')+
 path('M-56 67L39 0Q52 -8 63 1L126 54V70Z',sunset?'#9958d8':'#5951e0')+
 path('M-90 61Q-59 29 17 44Q61 50 102 35V85H-91Z',sunset?'#e88591':'#9870f2')+'</g>'
const cropCorners=(w,h,c=purple,b=6)=>[-1,1].map(a=>[-1,1].map(j=>stroke(`M${a*(w-19)} ${j*h}H${a*w}V${j*(h-19)}`,c,b)).join('')).join('')
const portrait=()=>shadow(rect(-79,-97,158,198,15,'#d4c9ed')+rect(-79,-99,158,198,15,'white'))+
 '<g clip-path="url(#portrait)">'+rect(-70,-90,140,180,10,'#dcf4ff')+
 path('M-76 98Q-70 61 -35 55L-15 49H15L35 55Q70 61 76 98Z',gloss('iris'))+
 path('M-18 18H18V48L26 53Q0 83 -26 53L-18 48Z','#f4ad89')+
 path('M-18 32Q-4 47 18 42V26H-18Z','#e88c71')+circle(-38,0,10,'#f2a784')+circle(38,0,10,'#f2a784')+
 rect(-38,-59,76,98,37,'#ffcca8')+path('M-41 1Q-59 -51 -27 -65Q-9 -78 10 -68Q51 -66 41 0L35 -8Q34 -30 17 -40Q9 -21 -28 -26L-36 -3Z','#31294d')+
 circle(-15,-3,3.5,ink)+circle(15,-3,3.5,ink)+stroke('M-23 -14Q-16 -18 -10 -15M23 -14Q16 -18 10 -15','#52354e',2.8)+stroke('M0 1L-2 8H1','#db8b70',2.5)+stroke('M-7 19H7','#ad5c5d',3.3)+'</g>'
const scribble=stroke('M-75 22Q-51 -4 -51 18C-42 -23 0 -63 -19 -14Q-37 21 -35 29C-10 -9 -15 19 -5 9S3 2 6 12Q9 18 22 6C31 0 27 15 42 7L65 -4M-51 33Q-11 27 75 20','#36338b',4.5)
const logo=readFileSync(new URL('./public/petal.svg',import.meta.url),'utf8').trim().replace(/^<svg[^>]*>|<\/svg>$/g,'')
const petal=g(-34,-34,logo,68/44)
const cornerMark=g(20,20,petal,.37)
const caption=(x,text,size=26,color=ink)=>label(x,282,text,size,color)
const pair=(a,b,left,right,extra='')=>g(150,138,a)+step()+g(450,138,b)+caption(150,left)+caption(450,right,26,'#5727c3')+extra
const titles={
 ...Object.fromEntries(products.map(([slug,,en,hi])=>[slug,[en,hi]])),
 'guides':['Guides for files and photos','फ़ाइल और फ़ोटो गाइड'],
 'guides/compress-photo-to-50kb':['A photo reduced to 50 KB','फ़ोटो को 50 KB में बदलें'],
 'guides/compress-pdf-to-2mb':['A PDF under 2 MB','2 MB के अंदर PDF'],
 'guides/passport-photo-pixels':['Photo dimensions in pixels','फ़ोटो का साइज़ पिक्सेल में'],
 'guides/make-a-pdf-searchable':['A scan with a text layer','स्कैन पर टेक्स्ट की परत'],
 '':['FilePetal PDF and image tools','FilePetal के PDF और इमेज टूल'],
 'compress-pdf':['Example of a PDF made smaller','PDF फ़ाइल का साइज़ कम करने का उदाहरण'],
 'compress-image':['An image reduced to a target size','चुनी हुई सीमा में इमेज बनाएँ'],
 'merge-pdf':['Combine two documents into one PDF','दो दस्तावेज़ जोड़कर एक PDF बनाएँ'],
 'split-pdf':['Separate PDF pages','PDF के पन्ने अलग करें'],
 'organize-pdf':['Change PDF page order','PDF में पन्नों का क्रम बदलें'],
 'images-to-pdf':['Combine photos into a PDF','तस्वीरों को एक PDF में जोड़ें'],
 'pdf-to-images':['Export PDF pages to images','PDF पन्नों को इमेज में सेव करें'],
 'resize-image-in-cm':['Set print dimensions and DPI','फ़ोटो का माप और DPI चुनें'],
 'resize-image':['Resize a picture in pixels','पिक्सेल में तस्वीर का आकार बदलें'],
 'crop-image':['Choose a square crop from a photo','फ़ोटो से चौकोर हिस्सा काटें'],
 'convert-image':['Convert a JPG to WebP','JPG को WebP में बदलें'],
 'signature':['Remove the paper background behind ink','हस्ताक्षर के पीछे का कागज़ हटाएँ'],
 'signature-resizer':['Fit a signature inside a fixed JPG frame','हस्ताक्षर को तय JPG फ़्रेम में रखें'],
 'increase-image-size-in-kb':['Increase file size at the same dimensions','पिक्सेल बदले बिना साइज़ बढ़ाएँ'],
 'photo':['Prepare a portrait for an application','आवेदन के लिए फ़ोटो तैयार करें'],
 'passport-photo':['Choose a destination and check the photo frame','देश चुनें और फ़ोटो का फ़्रेम जाँचें'],
 'edit-pdf':['Select text in a PDF and change it','PDF में टेक्स्ट चुनें और बदलें'],
 'watermark-pdf':['Add a draft watermark to a PDF','PDF पर ड्राफ़्ट का वॉटरमार्क लगाएँ'],
 'page-numbers':['Add numbers to PDF pages','PDF के पन्नों पर नंबर लगाएँ'],
 'studio':['Bundle multiple documents into a ZIP','कई दस्तावेज़ों की ZIP बनाएँ']
}
function draw(slug,t,kb){
 const sheet=(n,c=purple)=>page(c,label(0,66,n,54,c,800))
 const set=g(-44,-24,sheet('1',purple),.74,-11)+g(43,24,sheet('2',red),.74,9)
 const book=g(-9,-5,basePage,1,-7)+g(5,4,pdf())+ok(75,71,.9)
 const photos=g(-16,-27,landscape(true),.83,-11)+g(18,28,landscape(),.83,9)
 if(slug.startsWith('exams/')){
   const code=slug.slice(6).toUpperCase()
   return pair(portrait(),basePage+copyLines(-56,4)+stroke('M-47 37Q12 -18 -3 28T19 31L38 21L55 26',purple,5)+ok(59,67),code,t('Checklist','जाँच सूची'))
 }
 const padlock=(open=false)=>shadow(stroke(open?'M-20 1V-23A20 20 0 0 1 20 -23':'M-20 1V-23A20 20 0 0 1 20 -23V1',open?teal:purple,10)+rect(-36,-3,72,54,12,gloss(open?'jade':'iris'))+circle(0,18,7,'white')+stroke('M0 18V32','white',6))
 const video=landscape(true)+circle(0,0,33,'white')+path('M-9 -17L18 0L-9 17Z',purple)
 const card=shadow(rect(-98,-60,196,120,12,'white'))+g(-52,0,portrait(),.46)+g(34,6,copyLines(-36,4),.87)+rect(0,26,61,9,3,teal)
 const cutout=portrait().replace('#dcf4ff','url(#transparency)')
 switch(slug){
 case 'upsc-triple-signature':
  return pair(g(0,0,basePage+[-53,0,53].map((y,i)=>g(0,y,scribble,.62,i*3-5)).join(''),.96,-7),basePage+[-49,0,49].map((y,i)=>g(0,y,scribble,.66,i-1)).join('')+ok(66,65),t('3 signatures','3 हस्ताक्षर'),'1 JPG')
 case 'protect-pdf':return pair(pdf(),pdf()+g(61,52,padlock()),'PDF','AES-256')
 case 'unlock-pdf':return pair(pdf()+g(57,43,padlock()),pdf()+g(57,43,padlock(true)),t('Password','पासवर्ड'),t('Open copy','खुली कॉपी'))
 case 'remove-aadhaar-pdf-password':return pair(card+g(47,29,padlock(),.9),card+g(62,33,padlock(true),.9),'e-Aadhaar',t('Open PDF','खुली PDF'))
 case 'mask-aadhaar':return pair(card,card+rect(-7,-5,52,16,2,ink)+rect(29,13,37,36,2,ink)+ok(-80,44),'0000 1234 5678','XXXX  XXXX  5678')
 case 'fill-pdf':return pair(page(purple),page(teal)+g(4,46,scribble,.62)+ok(68,62),t('Blank form','खाली फ़ॉर्म'),t('Filled PDF','भरी PDF'))
 case 'crop-pdf':return pair(g(0,0,pdf())+cropCorners(57,74,teal),g(0,0,pdf(),.84)+ok(55,63),t('Margins','किनारे'),t('Page crop','कटाव'))
 case 'repair-pdf':return pair(pdf()+stroke('M22 -83L-12 -39L11 -26L-17 26','#ffeee1',10),pdf()+ok(65,68),t('Broken index','खराब इंडेक्स'),t('Rebuilt PDF','सुधरी PDF'))
 case 'passport-photo-print-sheet':return pair(portrait(),basePage+Array.from({length:8},(_,i)=>g(-30+60*(i%2),-63+42*Math.floor(i/2),portrait(),.239,90)).join(''),'35 × 45 mm','8 · 4 × 6 in')
 case 'id-card-print':return pair(g(-12,-22,card,.77,-7)+g(13,24,card,.78,6),basePage+Array.from({length:6},(_,i)=>g(-31+62*(i%2),-50+48*Math.floor(i/2),card,.27)).join(''),t('Front + back','आगे + पीछे'),'A4 · 100%')
 case 'photo-signature-joiner':return pair(g(0,-26,portrait(),.69)+g(0,67,scribble,.7),basePage+g(0,-26,portrait(),.58)+g(0,58,scribble,.58),t('Two files','दो फ़ाइलें'),'1 JPG')
 case 'photo-name-date':return pair(portrait(),portrait()+rect(-70,49,140,41,2,'white')+label(0,66,t('NAME','नाम'),15)+label(0,82,'DD/MM/YYYY',12),t('Portrait','फ़ोटो'),t('Name + date','नाम + तारीख़'))
 case 'remove-background':return pair(portrait(),cutout+ok(65,68),t('Portrait','फ़ोटो'),'PNG')
 case 'ai-image-upscaler':return pair(g(0,0,landscape(),.48),g(0,0,landscape(),1.11)+badge(63,66,'4×',66,45,'jade',26),'1×','2× / 4×')
 case 'jxl-to-jpg':case 'webp-to-jpg':case 'avif-to-jpg':return pair(photos,landscape()+ok(63,61),slug.split('-')[0].toUpperCase(),'JPG')
 case 'krutidev-to-unicode':return pair(sheet('Aa'),sheet('अ',teal)+ok(66,65),'Kruti Dev','Unicode')
 case 'mp4-to-gif':return pair(video,g(-13,-12,video,.8,-8)+g(12,20,video,.82,7),'MP4','GIF')
 case 'mov-to-mp4':return pair(video,video+ok(78,61),'MOV','MP4')
 case 'compress-video-for-whatsapp':return pair(video,g(0,0,video,.75)+ok(66,51),t('Video','वीडियो'),'< 100 MB')
 case 'notes-to-pdf-for-whatsapp':return pair(set,book,t('Notes','नोट्स'),t('One PDF','एक PDF'))
 case 'whatsapp-chat-to-pdf':return pair(rect(-88,-57,149,52,19,teal)+rect(-56,16,152,52,19,purple)+label(-18,-23,'···',34,'white')+label(22,51,'···',34,'white'),pdf()+badge(47,52,'SHA-256',113,40,'iris',20),'TXT / ZIP',t('PDF + report','PDF + रिपोर्ट'))
 case 'batch-tools':return pair(photos,book+badge(49,58,'ZIP',86,43,'jade',23),t('Many files','कई फ़ाइलें'),'1 ZIP')
 case 'workflows':return pair(g(0,0,page(purple),1,-8),pdf()+g(59,44,padlock(),.84),'OCR + KB','PDF · AES-256')
 case 'privacy':case 'terms':case 'about':case 'contact':case 'blog':case 'faq':
  return pair(g(0,0,petal,2.2),book,'FilePetal',({
   privacy:t('Privacy','गोपनीयता'),terms:t('Terms','शर्तें'),about:t('About','परिचय'),contact:t('Contact','संपर्क'),blog:t('Blog','ब्लॉग'),faq:t('FAQ','सवाल-जवाब')
  })[slug])
 case 'blog/kb-vs-pixels':return pair(portrait(),landscape()+ok(68,60),'350 × 450 px','50 KB')
 case 'blog/scan-or-original':return pair(g(0,0,page(teal),.95,-7),sheet('Aa'),t('Scan','स्कैन'),t('Original','मूल PDF'))
 case 'exams-and-forms':case 'exams':return pair(portrait(),book+ok(65,60),t('Photo','फ़ोटो'),t('Exam guide','परीक्षा गाइड'))
 case 'pdf-to-word':case 'pdf-to-excel':case 'pdf-to-pptx':case 'convert-from-pdf':{
  const [letter,kind,color]=slug.endsWith('word')?['W','DOCX','#3169df']:slug.endsWith('excel')?['X','XLSX',teal]:slug.endsWith('pptx')?['P','PPTX','#ef712f']:['Aa','Office',purple]
  return pair(g(0,0,pdf(),1,-6),sheet(letter,color)+ok(76,48),'PDF',kind)
 }
 case 'word-to-pdf':case 'excel-to-pdf':case 'pptx-to-pdf':case 'convert-to-pdf':{
  const [letter,kind,color]=slug.startsWith('word')?['W','DOCX','#3169df']:slug.startsWith('excel')?['X','XLSX',teal]:slug.startsWith('pptx')?['P','PPTX','#ef712f']:['Aa','Office',purple]
  return pair(g(0,0,sheet(letter,color),1,-6),book,kind,'PDF')
 }
 case 'forms':case 'forms/w-9':case 'forms/ds-11':case 'forms/1099-misc':{
  const key=slug.split('/')[1]?.toUpperCase()||t('Forms','फ़ॉर्म')
  return pair(page(purple)+rect(-62,15,124,43,8,purple)+label(0,43,key,key.length>5?18:24,'white'),page(teal)+ok(32,49),key,t('Print copy','प्रिंट कॉपी'))
 }
 case 'pdf-to-jpg':case 'pdf-to-png':return pair(pdf(),photos,'PDF',slug.slice(-3).toUpperCase())
 case 'jpg-to-pdf':case 'png-to-pdf':return pair(photos,book,slug.slice(0,3).toUpperCase(),'PDF')
 case 'sign-pdf':return pair(pdf(),page(teal)+stroke('M-46 56Q18 -25 -7 33T23 30L32 47L52 40',purple,4),'PDF',t('Sign','हस्ताक्षर'))
 case 'add-image-to-pdf':return pair(landscape(),pdf()+g(17,36,landscape(),.43),t('Photo','फ़ोटो'),'PDF')
 case 'combine-pdfs':return pair(set+g(9,50,landscape(),.58),book,t('Mixed files','कई फ़ाइलें'),'PDF')
 case 'delete-pdf-pages':return pair(set+g(46,20,stroke('M-17 -17L17 17M17 -17L-17 17',red,9)),sheet('1')+ok(72,64),t('Remove','हटाएँ'),t('Keep','रखें'))
 case 'ocr-pdf':return pair(g(0,0,page(teal),1,-7)+stroke('M-94 5H94',purple,6),sheet('Aa')+ok(75,65),t('Scan','स्कैन'),t('Searchable','खोजें'))
 case 'redact-pdf':return pair(page(purple),page(purple)+rect(-58,-8,116,14,3,ink)+rect(-58,20,72,14,3,ink),t('Original','मूल'),t('Redacted','ढका हुआ'))
 case 'compare-pdf':return pair(set,page(purple)+rect(-55,-8,99,12,3,red)+rect(-55,18,65,12,3,teal),'A + B',t('Changes','अंतर'))
 case 'split-by-size':return pair(pdf(),set+ok(75,65),'3.8 MB','≤ 2 MB')
 case 'scan-cleanup':return pair(g(-34,-10,sheet('1'),.8,-10)+g(32,14,basePage,.82,9),sheet('1')+ok(70,66),t('Check blanks','खाली जाँचें'),t('Keep','रखें'))
 case 'split-spreads':return pair(g(-53,0,sheet('1'),.68)+g(53,0,sheet('2',red),.68)+stroke('M0 -90V90',purple,4,'5 6'),set,t('Spread','जोड़ी'),t('Pages','पन्ने'))
 case 'duplex-pdf':return pair(g(-48,-14,sheet('A'),.72,-9)+g(48,16,sheet('B',teal),.72,9),book,'A + B','A1 B1 A2 B2')
 case 'booklet-pdf':return pair(book,g(-53,0,sheet('4'),.68)+g(53,0,sheet('1',teal),.68),t('4 pages','4 पन्ने'),t('Fold here','यहाँ मोड़ें'))
 case 'pdf-to-text':return pair(pdf(),sheet('Aa',teal),'PDF','TXT')
 case 'upload-check':return pair(photos,book+ok(-58,64,.75),t('Limits','सीमाएँ'),t('Checked','जाँच हुई'))
 case 'remove-metadata':return pair(landscape()+rect(-44,-23,88,46,10,ink)+label(0,9,'GPS',23,'white'),landscape()+ok(75,60),'EXIF',t('Clean copy','नई कॉपी'))
 case 'contact-sheet':return pair(photos,basePage+[-1,1].map(i=>[-1,1].map(k=>g(i*34,k*33,landscape(i===k),.34)).join('')).join(''),t('Photos','फ़ोटो'),t('Grid','ग्रिड'))
 case 'scan-tools':case 'scan-to-pdf':return pair(g(0,0,page(purple),1,-15),page(teal)+ok(77,55),t('Photo','फ़ोटो'),t('Straighten','सीधा करें'))
 case 'heic-to-jpg':return pair(g(0,0,landscape(true),.98,-6),landscape()+ok(79,48),'HEIC','JPG / PNG')
 case 'guides':return pair(photos,book+ok(68,62),t('Your files','फ़ाइलें'),t('Guides','गाइड'))
 case 'guides/compress-photo-to-50kb':return pair(g(0,0,landscape(true),1.1,-6),g(0,0,landscape(true),.75)+ok(63,41),'640 KB','≤ 50 KB')
 case 'guides/compress-pdf-to-2mb':return pair(set,g(0,0,pdf(),.85)+ok(65,60),'8 MB','≤ 2 MB')
 case 'guides/passport-photo-pixels':return pair(portrait(),portrait()+cropCorners(71,91),'35 × 45 mm','413 × 531 px')
 case 'guides/make-a-pdf-searchable':return pair(g(0,0,page(teal),.95,-7),sheet('Aa')+badge(42,51,'OCR',92,43,'jade'),t('Scan','स्कैन'),t('Text','टेक्स्ट'))
 case 'pdf-tools':case 'compress-pdf':
  return pair(g(0,0,pdf(),1.04,-6),g(0,9,pdf(),.79,5)+ok(54,-43,.87),'2 MB',(kb||200)+' KB')
 case 'image-tools':case 'compress-image':
  return pair(g(0,0,landscape(),1.05,-7),g(0,0,landscape(),.78,5)+ok(68,54,.88),'1 MB',(kb||50)+' KB')
 case 'merge-pdf':return pair(set,book,t('2 files','2 फ़ाइलें'),'1 PDF')
 case 'split-pdf':return pair(g(0,0,pdf(),1,-6),set,'1 PDF',t('2 files','2 फ़ाइलें'))
 case 'images-to-pdf':return pair(photos,book,t('Photos','तस्वीरें'),kb?kb+' KB':'1 PDF')
 case 'pdf-to-images':return pair(g(0,0,pdf(),1,-6),photos,'PDF','JPG / PNG')
 case 'organize-pdf':{
  const row=nums=>nums.map((n,i)=>g((i-1)*72,0,sheet(n,[purple,teal,red][n-1]),.5)).join('')
  return pair(row([1,2,3])+stroke('M-65 -55Q-40 -106 0 -74L-3 -91M0 -74L-18 -74',purple,6),row([2,1,3])+ok(0,-71,.76),t('Before','पहले'),t('After','बाद में'))
 }
 case 'resize-image-in-cm':return pair(portrait(),g(0,0,portrait(),.9)+ok(68,55),'3.5 × 4.5 cm','300 DPI')
 case 'resize-image':{
  const ruler=(w,y)=>stroke(`M-${w} ${y}H${w}`,purple,3)+circle(-w,y,5,purple)+circle(w,y,5,purple)
  return pair(landscape()+ruler(98,95),g(0,0,landscape(),.69)+ruler(68,77),'1200 px','800 px')
 }
 case 'crop-image':{
  const selected='<clipPath id="selected">'+rect(-65,-65,130,130,0,'#fff')+'</clipPath><g clip-path="url(#selected)">'+landscape()+'</g>'
  const outside=rect(-90,-65,25,130,3,'#28205999')+rect(65,-65,25,130,3,'#28205999')
  return pair(landscape()+outside+cropCorners(65,65,'white',5),g(0,0,shadow(rect(-73,-73,146,146,13,'white'))+selected+cropCorners(66,66),1.15),'4 × 3','1 × 1')
 }
 case 'convert':case 'convert-image':
  return pair(g(0,0,landscape(true),.98,-6),g(0,0,landscape(true),.98,6)+ok(80,59,.9),'JPG','WebP')
 case 'signature-resizer':
  return pair(g(0,0,shadow(rect(-102,-80,204,160,12,'white'))+scribble,1,-8),shadow(rect(-108,-46,216,92,7,'white'))+scribble+cropCorners(108,46)+ok(91,48,.75),t('Your scan','आपका स्कैन'),'140 × 60 px')
 case 'increase-image-size-in-kb':
  return pair(landscape(true)+badge(0,53,'JPG',80,35,'iris',21),landscape(true)+badge(0,53,'JPG',80,35,'jade',21)+ok(85,-56,.85),'18 KB','50 KB')
 case 'signature':{
  const paper=shadow(rect(-106,-73,212,146,12,'#f7e2cc'))+[-49,-23,3,29,55].map(y=>stroke('M-105 '+y+'H105','#e8d2bf',2)).join('')
  const transparent=shadow(rect(-103,-55,206,110,14,gloss('transparency'),'stroke="white" stroke-width="6"'))
  return pair(g(0,0,paper+scribble,1,-7),transparent+scribble+ok(91,49,.82),t('Paper','कागज़'),t('Clear PNG','पारदर्शी PNG'))
 }
 case 'photo':{
  const dim=stroke('M-74 -109H74M-74 -115V-103M74 -115V-103M93 -90V90M87 -90H99M87 90H99',purple,3)
  return pair(portrait()+dim,g(0,0,portrait(),.88,4)+badge(0,58,'JPG',88,41,'iris',25)+ok(62,-65,.83),'350 × 450 px','50 KB')
 }
 case 'passport-photo':{
  const globe=circle(0,-7,43,'none')+stroke('M-43 -7A43 43 0 1 1 43 -7A43 43 0 1 1 -43 -7M-43 -7H43M-35 -31Q0 -21 35 -31M-35 17Q0 7 35 17M0 -50C-23 -34 -23 20 0 36C23 20 23 -34 0 -50M-27 59H27','#fff0b3',4)
  const cover=shadow(rect(-76,-94,146,194,15,'#5031ba')+rect(-70,-92,146,186,14,'white')+rect(-74,-99,148,186,14,gloss('iris')))+stroke('M-61 -95V82','#7f53ea',4)
  const guide=stroke('M-65 -3H65','#6943e1',2.3,'6 6')+cropCorners(76,96,purple,5)
  return pair(g(0,3,cover+globe,1,-8),portrait()+guide,t('Destination','देश'),t('Check framing','फ़्रेम जाँचें'))
 }
 case 'edit-pdf':{
  const doc=(word,active)=>basePage+copyLines(-59,1)+copyLines(10,4)+rect(-59,-38,118,39,4,active?'#e9ddff':'#d4e8ff')+label(-2,-8,word,32,active?purple:ink,800)+(active?stroke('M42 -34V-5',purple,3):'')
  const pen=rect(-12,-44,24,72,5,gloss('iris'))+path('M-12 25H12L0 48Z','#ffd79c')+path('M-5 39H5L0 48Z',ink)+rect(-12,-33,24,6,0,'#ffb2ba')
  return pair(g(0,0,doc('2025',false),1,-5),doc('2026',true)+g(64,41,pen,1,36),t('Select','चुनें'),t('Edit text','बदलें'))
 }
 case 'watermark-pdf':{
  const draft=rect(-91,-23,182,46,8,'#fff3f5','stroke="#e93a5d" stroke-width="4"')+label(0,12,t('DRAFT','ड्राफ़्ट'),34,red,800)
  return pair(g(0,0,pdf(),1,-5),page(red,copyLines(42,2))+g(0,0,draft,1,-26),t('Original','मूल PDF'),t('Watermark','वॉटरमार्क'))
 }
 case 'page-numbers':
  return [1,2,3].map((n,i)=>g(127+i*173,141,page([purple,teal,red][i])+badge(0,50,n,58,51,['iris','jade','pink'][i],34),.94,(i-1)*6)).join('')+caption(300,t('Page numbers','पन्नों के नंबर'),27)
 case 'studio':{
  const folder=shadow(path('M-103 -55Q-103 -74 -85 -74H-44Q-35 -74 -28 -66L-16 -56H85Q103 -56 103 -38V60Q103 79 85 79H-85Q-103 79 -103 60Z','#6732d4')+rect(-91,-44,182,95,12,'white')+path('M-110 -14Q-112 -33 -93 -33H93Q112 -33 110 -14L103 64Q102 81 83 81H-83Q-102 81 -103 64Z',gloss('iris')))+label(0,43,'ZIP',42,'white',800)
  const collage=g(-44,-25,pdf(),.71,-12)+g(51,-10,portrait(),.67,8)+g(-5,51,shadow(rect(-86,-38,172,76,11,'white'))+scribble,.92,-3)
  return pair(collage,g(0,0,folder,1,4)+ok(83,-46,.96),t('Your files','आपकी फ़ाइलें'),t('One ZIP','एक ZIP'))
 }
 default:
  return g(104,139,landscape(),.8,-11)+g(492,138,pdf(),.98,12)+ok(532,207,.88)+g(299,120,petal,1.66)+label(300,230,'FilePetal',44,ink,800)
 }
}

export function samplePortrait(){
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="-70 -87.5 140 175">'+defs+portrait()+'</svg>'
}
export function photoCard(country,rule,lang,measure,limit){
 const hi=lang==='hi'
 const title=country.name+' · '+rule.name
 const foot=limit||(hi?'प्रिंट का आकार':'Print size')
 const type=rule.mode==='check'?(hi?'मूल फ़ाइल':'Original file'):rule.mode==='jpg'?'JPG':(hi?'प्रिंट':'Print')
 const info=badge(392,67,country.code+'   /   '+type,194,42,'iris',18)+
 label(392,126,country.name,Math.min(33,435/(country.name.length||1)),ink)+
 label(392,160,rule.name,Math.min(19,460/(rule.name.length||1)),'#4b4962',500)+
 label(392,209,measure,Math.min(28,410/(measure.length||1)),purple,800)+
 label(392,245,foot,20,'#514973',600)
 const ratio=rule.w?rule.w/rule.h:.8
 const width=190*ratio,left=125-width/2,right=125+width/2
 const guide=stroke('M'+left+' 150H'+right+'M'+left+' 82H'+right+'M'+left+' 192H'+right,'#835cef',2,'5 6')+stroke('M'+left+' 270V281H'+right+'V270','#8155ef',2.7)
 const mask='<clipPath id="mat"><rect x="'+left+'" y="58" width="'+width+'" height="190" rx="9"/></clipPath>'
 const art=mask+shadow(rect(left-6,52,width+12,202,14,'white'))+'<g clip-path="url(#mat)">'+rect(left,58,width,190,9,'#dcf4ff')+g(125,152,portrait().slice(portrait().indexOf('<g clip-path')))+ '</g>'
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 600 315" role="img" xml:lang="'+lang+'"><title>'+esc(title+' · '+measure)+'</title>'+defs+'<g font-family="Arial, Nirmala UI, sans-serif">'+backdrop+art+guide+info+cornerMark+'</g></svg>'
}

export function illustration(slug='',lang='en',kb){
 const hi=lang==='hi', t=(en,hn)=>hi?hn:en
 const title=slug.startsWith('exams')?(slug.split('/')[1]?.toUpperCase()||'FilePetal')+t(' application guide',' आवेदन गाइड'):(Object.hasOwn(titles,slug)?titles[slug]:titles[''])[hi?1:0]
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" xml:lang="${hi?'hi':'en'}" aria-labelledby="title"><title id="title">${esc(title)}</title>${defs}<g transform="scale(2)" font-family="Arial, 'Noto Sans Devanagari', sans-serif">${backdrop}${draw(slug,t,kb)}${slug&&slug!=='all-tools'?cornerMark:''}</g></svg>`
}
