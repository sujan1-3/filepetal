// Run against a production build with optional Playwright installed separately.
// All documents and test passwords are synthetic and stay in this browser session.
import {preview} from 'vite'
import {readFile} from 'node:fs/promises'
import {randomUUID,createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {zipSync,unzipSync} from 'fflate'
import {PDFDocument} from 'pdf-lib'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const server=await preview({preview:{host:'127.0.0.1',port:4499,strictPort:true}})
const origin='http://127.0.0.1:4499'
let browser
async function check(){
 browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||undefined,channel:process.env.BROWSER_CHANNEL||undefined,headless:true})
 const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true})
 page.setDefaultTimeout(45000)
 const errors=[],secret=randomUUID()
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{
  if(r.method()!=='GET'||(!r.url().startsWith(origin+'/')&&!/^(blob|data):/.test(r.url()))||r.url().includes(secret)||r.url().includes('PRIVATE_SAMPLE'))errors.push('Unexpected request from '+page.url())
 })
 const at=s=>page.locator(s)
 const go=async slug=>{
  const response=await page.goto(origin+'/'+slug+(slug?'/':''),{waitUntil:'networkidle'})
  assert.equal(response.status(),200,slug)
  await page.evaluate(()=>document.fonts.ready)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),slug+' overflowed')
 }
 const pick=async files=>at('.job-files input[type=file]').first().setInputFiles(files)
 const submit=async()=>{
  await at('.job-options button[type=submit]').click()
  await page.waitForSelector('.exports .results,.job-options [role=alert]')
 }
 const download=async (button='.exports .file-row .button')=>{
  const event=page.waitForEvent('download')
  await at(button).first().click()
  return readFile(await (await event).path())
 }
 const zip=async()=>unzipSync(await download('.exports > button.full'))
 const file=(name,buffer,mimeType)=>({name,buffer,mimeType})
 const doc=await PDFDocument.create()
 for(let i=1;i<=2;i++)doc.addPage([400,600]).drawText('PRIVATE_SAMPLE '+i,{x:12,y:330})
 const pdf=file('PRIVATE_SAMPLE.pdf',Buffer.from(await doc.save()),'application/pdf')
 for(const [q,slug] of [['webp to jpg','webp-to-jpg'],['passport photo print A4','passport-photo-print-sheet'],['compress video 100 MB','compress-video-for-whatsapp'],['UPSC triple signature','upsc-triple-signature'],['mask aadhaar','mask-aadhaar'],['Kruti Dev','krutidev-to-unicode']]){
  await go('')
  await at('.toolbar input').fill(q)
  await at('.toolbar input').press('Enter')
  assert.equal(new URL(page.url()).pathname,'/'+slug+'/',q)
 }
 await go('')
 assert.equal(await at('.tool-group article').count(),75)
 const pic=sharp({create:{width:288,height:192,channels:3,background:'#137c89'}})
 const inputs=[file('PRIVATE_SAMPLE.webp',await pic.clone().webp().toBuffer(),'image/webp'),file('PRIVATE_SAMPLE.avif',await pic.clone().avif().toBuffer(),'image/avif')]
 await at('input[type=file]').first().setInputFiles(inputs)
 await page.waitForURL(origin+'/batch-tools/')
 assert.equal(await at('.job-options select').first().inputValue(),'convert-image')
 await submit()
 const batch=Object.values(await zip())
 assert.equal(batch.length,2)
 for(const b of batch)assert.equal((await sharp(b).metadata()).format,'jpeg')
 console.log('Search, mixed inputs and individual JPGs passed')
 await go('crop-pdf')
 await at('.batch-area summary').click()
 await at('.batch-area input[type=file]').setInputFiles([pdf,pdf])
 for(let i=0;i<2;i++){
  await at('.job-files li').waitFor()
  await submit()
  await at('.batch-collect button').click()
 }
 const items=Object.values(unzipSync(await download('.batch-download')))
 assert.equal(items.length,2)
 for(const b of items)assert.equal((await PDFDocument.load(b)).getPageCount(),2)
 await go('whatsapp-chat-to-pdf')
 const txt=Buffer.from('12/12/2026, 09:53 - Sample: नमस्ते\n12/12/2026, 09:54 - Guest: Welcome!')
 const src=Buffer.from(zipSync({'_chat.txt':txt}))
 await pick(file('export.zip',src,'application/zip'))
 await submit()
 const pack=await zip()
 assert.ok(!pack['export-original.zip'])
 const hashes=Buffer.from(pack['export-hashes.txt']).toString()
 for(const b of [src,txt,pack['export-transcript.pdf']])assert.ok(hashes.includes(createHash('sha256').update(b).digest('hex')))
 assert.equal((await PDFDocument.load(pack['Section-63-certificate-draft.pdf'])).getForm().getFields().length,20)
 console.log('Review queue and transcript verification passed')
 await go('protect-pdf')
 await at('.offline-pack button').click()
 await page.getByRole('button',{name:/Ready offline/}).waitFor()
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await page.context().setOffline(true)
 await go('protect-pdf')
 await pick(pdf)
 const password=at('.job-options input[type=password]')
 for(const field of await password.all())await field.fill(secret)
 await submit()
 const encrypted=await download()
 assert.match(encrypted.toString('latin1'),/\/AESV3/)
 await go('hi/remove-aadhaar-pdf-password')
 await pick(file('locked.pdf',encrypted,'application/pdf'))
 await password.fill('incorrect')
 await submit()
 assert.equal(await at('.exports').count(),0)
 await password.fill(secret)
 await submit()
 assert.equal((await PDFDocument.load(await download())).getPageCount(),2)
 assert.deepEqual(errors,[])
 console.log('Offline PDF round trip in two languages and request checks passed')
}
try{await check()}finally{await browser?.close();await server.close()}
