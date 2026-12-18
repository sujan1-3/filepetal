const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
import {PDFDocument} from 'pdf-lib'
import {zipSync,unzipSync} from 'fflate'
import {preview} from 'vite'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
await fs.mkdir('.qa',{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4497,strictPort:true}})
const root='http://127.0.0.1:4497'
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||undefined,headless:true})
const p=await browser.newPage({viewport:{width:1440,height:970},reducedMotion:'reduce'})
p.setDefaultTimeout(16000)
const errors=[],outside=[]
p.on('pageerror',e=>{errors.push(e.message);console.log('PAGEERROR',e.message.slice(0,270))})
p.on('console',m=>{if(m.type()==='error')console.log('ERR',m.text().slice(0,260))})
p.on('request',q=>{if(!q.url().startsWith(root)&&!q.url().startsWith('blob:')&&!q.url().startsWith('data:')||q.method()!=='GET'||q.url().includes('CONFIDENTIAL_X'))outside.push([q.method(),q.url().slice(0,110)])})
const page=async path=>{const r=await p.goto(root+path,{waitUntil:'load'});assert.equal(r.status(),200);await p.evaluate(()=>document.fonts.ready)}
const shot=async(name,fullPage=false)=>{await p.screenshot({path:'.qa/'+name+'.png',fullPage,animations:'disabled'})}
const click=async s=>p.locator(s).first().click()
const button=async s=>p.getByRole('button',{name:s,exact:true}).first().click()
const fixture=async (files)=>p.locator('input[type=file]').first().setInputFiles(files)
const files=async s=>{const [d]=await Promise.all([p.waitForEvent('download'),click(s)]);return new Uint8Array(await fs.readFile(await d.path()))}
const pdf=async bytes=>(await PDFDocument.load(bytes)).getPageCount()
const dims=async bytes=>p.evaluate(async str=>{const blob=new Blob([Uint8Array.from(atob(str),s=>s.charCodeAt(0))]);const i=await createImageBitmap(blob);return [i.width,i.height]},Buffer.from(bytes).toString('base64'))
const resize=async(width,height)=>p.setViewportSize({width,height})
async function inspect(label){
 let over=await p.evaluate(()=>document.body.scrollWidth>innerWidth+1)
 if(over)errors.push('overflow '+label)
}
async function fixtures(){
 const f=await p.evaluate(()=>{
  const c=document.createElement('canvas');c.width=1200;c.height=1480;let ctx=c.getContext('2d')
  let data=ctx.createImageData(c.width,c.height)
  for(let i=0;i<data.data.length;i+=4){const a=200+Math.random()*55;data.data.set([a,a,a,255],i)}
  ctx.putImageData(data,0,0)
  ctx.fillStyle='#6543d3';ctx.font='bold 130px Arial';ctx.fillText('FilePetal',220,560)
  return c.toDataURL('image/jpeg',.98).split(',')[1]
 })
 const bytes=Buffer.from(f,'base64')
 const doc=await PDFDocument.create(),pic=await doc.embedJpg(bytes)
 for(let n=0;n<3;n++){const a=doc.addPage([440+n*10,640]);a.drawImage(pic,{x:0,y:0,width:430,height:580});a.drawText('Sample '+(n+1),{x:35,y:595,size:20})}
 return [{name:'CONFIDENTIAL_X.jpg',buffer:bytes,mimeType:'image/jpeg'},{name:'CONFIDENTIAL_X.pdf',buffer:Buffer.from(await doc.save()),mimeType:'application/pdf'}]
}
const search=p.locator('.toolbar input')
const assertTop=async (q,target)=>{
 await search.fill(q)
 assert.equal(await p.locator('#results a').first().getAttribute('href',{timeout:1600}),target,q)
}
const finish=async()=>{await click('.controls .primary');return files('.exports .file-row button.button')}
const head=async path=>{
 await p.waitForFunction(path=>document.querySelector('link[rel=canonical]').href.endsWith(path)&&document.querySelector('meta[property="og:url"]').content.endsWith(path),path)
 assert.equal(await p.evaluate(()=>JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent).url),await p.locator('link[rel=canonical]').getAttribute('href'))
}
const tests={
 tasks:async()=>{
   await page('/');await shot('v5-home');assert.equal(await p.locator('.card').count(),47)
   await p.keyboard.press('/');assert.ok(await search.evaluate(el=>el===document.activeElement))
   for(const [q,id] of Object.entries({'PDF to docx':'pdf-to-word','docx to PDF':'word-to-pdf','pdf2word':'pdf-to-word','pdf to ppt':'pdf-to-pptx','ppt to pdf':'pptx-to-pdf','pdf ka size kam':'compress-pdf','compres pdf':'compress-pdf','merg pdf':'merge-pdf','w9':'forms/w-9','DS11':'forms/ds-11','1099 misc':'forms/1099-misc','ocr':'ocr-pdf','PDF से Word':'pdf-to-word','भारत वीज़ा':'passport-photo/india','UK passport':'passport-photo/united-kingdom','usa visa':'passport-photo/united-states','jpg to pdf':'jpg-to-pdf','PDF to PNG':'pdf-to-png','edit pdf':'edit-pdf','remove metadata':'remove-metadata','pdf to excel':'pdf-to-excel','sign':'sign-pdf','image to text':'ocr-pdf','photo to PDF':'images-to-pdf'}))await assertTop(q,'/'+id+'/')
   await assertTop('PDF 2 MB','/compress-pdf/#kb=2000')
   await assertTop('फोटो ५० केबी','/compress-image/#kb=50')
   await search.fill('xx000zzz');assert.equal(await p.locator('.card').count(),0)
   await search.press('Escape');assert.equal(await p.locator('.card').count(),47)
   await assertTop('india visa','/passport-photo/india/');await search.press('Enter');await head('/passport-photo/india/')
   await p.keyboard.press('/');const box=p.locator('dialog input[type=search]');await box.waitFor()
   await box.fill('pdf to word');await shot('v5-finder')
   await box.press('ArrowDown');await p.keyboard.press('Enter');await head('/pdf-to-word/')
   await click('.quick-find');await box.fill('w9');await box.press('Enter');await head('/forms/w-9/')
 },
 formats:async()=>{
   await page('/')
   await assertTop('image to pdf','/images-to-pdf/')
   await assertTop('कंप्रेस पीडीएफ','/compress-pdf/')
   await assertTop('pdf converter','/convert-from-pdf/')
   await assertTop('forms','/forms/')
   await assertTop('jpg to png','/convert-image/')
   await assertTop('pdf to image','/pdf-to-images/')
   await assertTop('Add image to PDF','/add-image-to-pdf/')
 },
 sizes:async()=>{
   await page('/')
   const [im,doc]=await fixtures()
   await fixture(im)
   const box=p.locator('dialog input[type=search]')
   await box.fill('photo ko 50kb');await box.press('Enter')
   await head('/compress-image/')
   assert.ok(p.url().endsWith('/compress-image/#kb=50'))
   assert.equal(await p.getByLabel('Maximum size (KB)').inputValue(),'50')
   const jpg=await finish();assert.ok(jpg.length<=50000&&jpg.length>2000);console.log('Photo bytes',jpg.length)
   await page('/guides/compress-pdf-to-2mb/')
   assert.match(await p.locator('.calculator output').innerText(),/200 KB/)
   await click('.calculator a')
   // A static page includes the hidden file field before the Choose files button is wired.
   // Wait for the client to apply the URL preset before simulating a native selection.
   await p.locator('.preset-pill').waitFor()
   assert.match(await p.locator('.preset-pill').innerText(),/2000 KB/)
   await fixture(doc);assert.equal(await p.getByLabel('Size limit in KB (optional)').inputValue(),'2000')
   const pdfOut=await finish();assert.ok(pdfOut.length<=2000000);assert.equal(await pdf(pdfOut),3);console.log('PDF bytes',pdfOut.length)
 },
 guides:async()=>{
   await page('/guides/');await shot('v5-hub')
   await click('.lesson-list a[href*="passport-photo-pixels"]')
   await p.locator('.calculator').waitFor();await shot('v5-ruler')
   assert.equal(await p.locator('.calculator output').innerText(),'413 × 531 px')
   await button('2 × 2 in');assert.equal(await p.locator('.calculator output').innerText(),'600 × 600 px')
   await click('.calculator a');await p.locator('.preset-pill').waitFor();await button('Try a sample')
   assert.equal(await p.getByLabel('Width (px)').inputValue(),'600')
   const jpg=await finish();assert.deepEqual(await dims(jpg),[600,600])
   await page('/guides/make-a-pdf-searchable/');await click('.calculator .chips button:nth-child(2)')
   assert.equal(await p.locator('.calculator a').getAttribute('href'),'/pdf-to-text/')
   await page('/hi/guides/compress-photo-to-50kb/');await click('.calculator a');await p.locator('.preset-pill').waitFor()
   await button('नमूना आज़माएँ');assert.equal(await p.getByLabel('अधिकतम साइज़ (KB)').inputValue(),'50')
 },
 responsive:async()=>{
   for(const width of [1024,821,768,390,360,320]){
    await resize(width,850)
    for(const lng of ['/','/hi/']){
     await page(lng);await inspect('home '+lng+width)
     if(width===390){await shot('v5-mob'+(lng==='/'?'en':'hi'));await click('.quick-find');await p.locator('dialog input').fill('50 kb');await inspect('finder');await p.keyboard.press('Escape');await p.locator('dialog').waitFor({state:'hidden',timeout:1500})}
     if(width===821&&lng==='/')await shot('v5-tablet')
     if(lng==='/hi/')await assertTop('फोटो ५० केबी','/hi/compress-image/#kb=50')
     await page(lng+'guides/passport-photo-pixels/');await inspect('ruler '+lng+width)
     if(width===390&&lng==='/hi/')await shot('v5-rulerhi')
     await page(lng+'guides/');await inspect('guides '+lng+width)
    }
   }
 }
}

const failures=[]
try{
 for(const [key,test] of Object.entries(tests)){
  if(process.argv.length>2&&!process.argv.slice(2).includes(key))continue
  try{await test();await inspect(key);console.log('PASS',key)}catch(e){console.log('FAIL',key,String(e).slice(0,320),(await p.locator('.alert').allTextContents()).join(' ').slice(0,200));failures.push(key);await shot('v5-fail-'+key)}
 }
 console.log({failures,outside,errors});assert.equal(failures.length+outside.length+errors.length,0)
}finally{await browser.close();server.httpServer.close()}
