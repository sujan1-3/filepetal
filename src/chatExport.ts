import {PDFDocument,StandardFonts,rgb} from 'pdf-lib'
import {unzipSync} from 'fflate'
import {stem,type Output,type Local} from './catalog'
import {box,pen,fail,InputError} from './engine'
import {pdf,addCanvas} from './labCore'
import type {RunContext} from './JobDesk'

const official='https://www.ncrb.mha.gov.in/uploads/SankalanPortal/ScheduleBSA.html'
const sha=async(b:ArrayBuffer)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('')
const clean=(s:string)=>s.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,'_')
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):undefined
function *wrap(g:CanvasRenderingContext2D,text:string,max:number){
 if(text.length<300&&g.measureText(text).width<=max){yield text;return}
 let line=''
 for(const piece of text.match(/\s+|\S+/gu)||[]){
  if(piece.length<300&&g.measureText(line+piece).width<=max){line+=piece;continue}
  if(line){yield line;line=''}
  if(piece.length<300&&g.measureText(piece).width<=max){line=piece;continue}
  const clusters=segmenter?segmenter.segment(piece):piece
  for(const cluster of clusters){
   const c=typeof cluster==='string'?cluster:cluster.segment
   if(line&&(line.length>512||g.measureText(line+c).width>max)){yield line;line=''}
   line+=c
  }
 }
 if(line)yield line
}
async function transcript(text:string,title:string,hash:string,ctx:RunContext){
 const {t,status,signal}=ctx
 const doc=await PDFDocument.create()
 const lines=text.split(/\r\n?|\n/),W=1400,H=1980
 const font='26px "DM Sans Variable","Noto Sans Devanagari Variable","Segoe UI Emoji",sans-serif'
 await document.fonts.load(font,'Aa पढ़ें').catch(()=>{})
 let c=box(W,H,t),g=pen(c),row=0,n=0
 const start=()=>{
  n++;row=0
  g.fillStyle='#fff';g.fillRect(0,0,W,H)
  g.fillStyle='#2c2449';g.font='bold 32px "DM Sans Variable","Noto Sans Devanagari Variable",sans-serif'
  g.fillText(t('Chat transcript','चैट प्रतिलिपि'),66,72)
  g.font='24px "DM Sans Variable","Noto Sans Devanagari Variable",sans-serif'
  g.textAlign='right';g.fillText(t('Page ','पन्ना ')+n,W-68,72);g.textAlign='left'
  g.fillStyle='#4f506a';g.fillText(clean(title),66,117,W-132)
  g.fillStyle='#dadbe5';g.fillRect(65,145,W-130,2);g.fillRect(65,H-117,W-130,2)
  g.fillStyle='#4f506a';g.font='20px monospace'
  g.fillText('TXT  SHA-256   '+hash,66,H-76,W-132)
  g.font='19px "DM Sans Variable","Noto Sans Devanagari Variable",sans-serif'
  g.fillText(t('Line numbers refer to the export. Text wraps to fit. Preserve the original file.','संख्या निर्यात की पंक्ति है। टेक्स्ट जगह के अनुसार बँटा है। मूल फ़ाइल रखें।'),66,H-36,W-132)
  g.font=font
 }
 const finish=async()=>{status(t('Rendering page ','पन्ना बन रहा है ')+n);await addCanvas(doc,c,595.28,841.89,true)}
 start()
 for(let i=0;i<lines.length;i++){
  let first=true
  for(const line of wrap(g,lines[i].replace(/\t/g,'    '),W-224)){
   signal.throwIfAborted()
   if(row===40){await finish();c=box(W,H,t);g=pen(c);start()}
   const y=198+42*row++
   if(first){
    g.fillStyle='#686980';g.font='20px monospace';g.textAlign='right';g.fillText(String(i+1),122,y,80)
    g.textAlign='left';g.font=font
   }
   first=false
   g.fillStyle='#1b1b24';g.fillText(line,148,y,W-216)
  }
 }
 await finish()
 return doc
}

// Original fillable field layout. It records facts for the person preparing the
// prescribed form. No signatures, declarations or device facts are inferred.
export async function certificate(t:Local){
 const d=await PDFDocument.create(),form=d.getForm()
 const reg=await d.embedFont(StandardFonts.Helvetica),bold=await d.embedFont(StandardFonts.HelveticaBold)
 const ink=rgb(.15,.13,.24),faint=rgb(.32,.33,.4),rule=rgb(.69,.7,.78)
 for(const part of ['A','B']){
  const page=d.addPage([595.28,841.89])
  const write=(text:string,y:number,sz=10,heavy=false)=>page.drawText(text,{x:38,y,size:sz,font:heavy?bold:reg,color:heavy?ink:faint,maxWidth:520,lineHeight:14})
  write('INDIA   /   BHARATIYA SAKSHYA ADHINIYAM, 2023   /   SECTION 63(4)',798,10,true)
  write('Certificate draft    /    Part '+part+'    /    '+(part==='A'?'Party':'Expert'),762,21,true)
  write('Preparation template only. Use the official Schedule for submission. This is not legal advice.',739)
  write('Leave unknown facts blank. Preserve the original export and attach the relevant hash report.',723)
  const fields=[
   'Name, relationship and parent or spouse name',
   'Residential or work address',
   'Record identifier, filenames and what is being submitted',
   'Source type, make, model, colour and serial number',
   'Device, storage or account identifiers as applicable',
   'How, when and by whom the export or copy was produced',
   part==='A'?'Your role and lawful control of the device or source during the relevant period':'Examination method, tools, versions and source material examined',
   part==='A'?'Regular use, ordinary input process, equipment condition and any effect of faults':'Observations, independent verification and any differences or limitations',
   'Hash algorithm and value for each record (attach separate report as needed)',
   'Date (DD/MM/YYYY), time (IST, 24 hours) and place'
  ]
  fields.forEach((label,i)=>{
   const y=696-i*53
   write(label,y,9.7,true)
   const field=form.createTextField(part+'-'+(i+1))
   field.enableMultiline()
   field.addToPage(page,{x:38,y:y-36,width:518,height:30,borderColor:rule,borderWidth:.5,font:reg,backgroundColor:rgb(.985,.985,1)})
   field.setFontSize(9)
  })
  write(part==='A'?'Party name and signature on the prescribed document':'Expert name, qualification and signature on the prescribed document',147,10,true)
  page.drawLine({start:{x:38,y:108},end:{x:556,y:108},thickness:.8,color:rule})
  write('Review the prescribed wording and declarations before signing. Completing these fields does not',84,9)
  write('authenticate a conversation or establish admissibility. Official form and directions are available at',70,9)
  write(official,50,9,true)
 }
 return pdf(d,'Section-63-certificate-draft',t,t('Blank fillable template · Parts A and B','खाली भरने योग्य नमूना · भाग A और B'))
}
async function readExport(f:File,t:Local){
 const original=await f.arrayBuffer()
 const entries:string[]=[]
 let txt=new Uint8Array(original),filename=f.name
 if(/\.zip$/i.test(f.name)||f.type==='application/zip'){
  let count=0
  try{
   const items=unzipSync(txt,{filter:item=>{
    if(!item.name.endsWith('/'))entries.push(JSON.stringify(clean(item.name))+' · '+item.originalSize+' B')
    if(!/\.txt$/i.test(item.name)||/(^|\/)(__MACOSX\/|\._)/.test(item.name))return false
    if(++count>1)return fail(t('This ZIP has multiple text files. Choose the exported chat TXT directly.','ZIP में कई TXT हैं। चैट की TXT सीधे चुनें।'))
    if(item.originalSize>32*1024*1024)return fail(t('Extract the large chat file first and select the TXT directly.','बड़ी चैट पहले निकालें और TXT को सीधे चुनें।'))
    return true
   }})
   const selected=Object.entries(items)[0]
   if(!selected)return fail(t('No exported chat TXT in this archive.','इस ZIP में चैट की TXT नहीं मिली।'))
   filename=selected[0];txt=new Uint8Array(selected[1])
  }catch(e){
   if(e instanceof InputError)throw e
   return fail(t('Choose an intact, unencrypted ZIP or the extracted TXT.','सही, खुली ZIP या निकाली गई TXT चुनें।'))
  }
 }else if(!/\.txt$/i.test(f.name))return fail(t('Select an exported TXT or ZIP.','निर्यात की TXT या ZIP चुनें।'))
 let content=''
 try{content=new TextDecoder('utf-8',{fatal:true}).decode(txt)}catch{fail(t('Choose the original UTF-8 chat export.','मूल UTF-8 चैट निर्यात चुनें।'))}
 if(!content.trim()||content.includes('\x00'))return fail(t('The chat text is empty or unreadable.','चैट खाली है या पढ़ी नहीं जा सकी।'))
 return {content,entries,filename,txt,hash:await sha(original)}
}
export async function chat(f:File,ctx:RunContext,include:boolean):Promise<Output[]>{
 const {t,signal}=ctx
 const {content,entries,filename,txt,hash}=await readExport(f,t)
 const textHash=await sha(txt.buffer)
 const name=stem(f.name)
 signal.throwIfAborted()
 const d=await transcript(content,filename,textHash,ctx)
 const print=await pdf(d,name+'-transcript',t)
 const report=[
  'FilePetal  /  SHA-256 report',
  'Generated by this device at '+new Date().toISOString()+' (not a trusted timestamp)',
  'Original file   '+JSON.stringify(clean(f.name))+'   '+f.size+' B',
  hash,
  'Transcript source   '+JSON.stringify(clean(filename))+'   '+txt.byteLength+' B',
  textHash,
  'Generated copy   '+JSON.stringify(print.name)+'   '+print.blob.size+' B',
  await sha(await print.blob.arrayBuffer()),'',
  'Hashes identify these bytes only. They do not establish authorship, completeness, dates or authenticity.',
  'Keep the original file, source device and media. Visual line wrapping, tabs and fonts can differ.',
  'Dates, speakers and time zones are left as exported. Device and expert declarations are left blank.',
  'Use the prescribed Schedule for any submission. Not legal advice.',official,
  ...(entries.length?['','Archive inventory from its directory. Media are not extracted or individually checked.',...entries]:[])
 ].join('\r\n')
 return [print,{name:name+'-hashes.txt',blob:new Blob([report],{type:'text/plain;charset=utf-8'}),info:'SHA-256'},...(include?[{name:name+'-original.'+(entries.length?'zip':'txt'),blob:f,info:t('Original bytes','मूल फ़ाइल')}]:[])]
}
