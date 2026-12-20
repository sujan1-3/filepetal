const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib'
import {unzipSync} from 'fflate'
import {preview} from 'vite'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
await fs.mkdir('.qa',{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4487,strictPort:true}})
const root='http://127.0.0.1:4487'
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||undefined,headless:true})
const p=await browser.newPage({viewport:{width:1440,height:970},reducedMotion:'reduce'})
p.setDefaultTimeout(42000)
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
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs'
const textAt=async(bytes,n=1)=>{
 const doc=await getDocument({data:bytes.slice(),useSystemFonts:true}).promise
 try{return (await (await doc.getPage(n)).getTextContent()).items.map(a=>a.str).join('|')}
 finally{await doc.loadingTask.destroy()}
}
const change=async (i,val)=>p.locator('.pass-select select').nth(i).selectOption(val)
const download='.exports .file-row .button'
const clickDownload=async()=>{await p.locator('.exports,.alert').first().waitFor();if(!await p.locator('.exports').count())throw new Error('Export failed');return files(download)}
const checkPhoto=async (w,h,min,max)=>{
 await button('Prepare JPG')
 const out=await clickDownload()
 assert.deepEqual(await dims(out),[w,h])
 assert.ok(out.byteLength<=max*1000&&out.byteLength>=min*1000)
 console.log('JPG',w,h,out.byteLength)
}
const sample=async slug=>{await page('/'+slug+'/');await button('Try a sample')}
try{
 if(!process.env.PDF_ONLY){
 await page('/')
 const [im,doc]=await fixtures()
 await shot('homepage')
 assert.equal(await p.locator('.card').count(),47)
 await click('a[href="/passport-photo/"]')
 await shot('choose-country')
 await button('Try a sample')
 await p.locator('.id-crop canvas').waitFor()
 await click('.fit-head')
 const box=await p.locator('.id-crop').boundingBox()
 const tap=async a=>p.locator('.id-crop').click({position:{x:box.width*.5,y:box.height*a}})
 await tap(.1);await tap(.71)
 await p.locator('.pass-left [role=status]').waitFor({timeout:4500})
 await shot('autofit')
 await button('Replace')
 await fixture(im)
 await p.locator('.id-crop canvas').waitFor()
 await shot('framing',true)
 await checkPhoto(600,600,0,240)
 await change(1,'1')
 await button('Create print sheet')
 const sheet=await PDFDocument.load(await clickDownload())
 const paper=sheet.getPage(0)
 assert.ok(Math.abs(paper.getWidth()-288)<.01&&Math.abs(paper.getHeight()-432)<.01)
 const {PDFArray,decodePDFRawStream}=await import('pdf-lib')
 const content=paper.node.Contents()
 const ops=Buffer.from(decodePDFRawStream(content instanceof PDFArray?content.lookup(0):content).decode()).toString('ascii')
 assert.match(ops,/144 0 0 144/)
 console.log('Verified 2-inch image on 4x6 print sheet')
 await change(0,'india')
 await checkPhoto(600,600,10,1000)
 await change(1,'1');await checkPhoto(630,810,0,250)
 await change(0,'united-kingdom')
 await p.locator('.verdict').first().waitFor()
 assert.equal(await p.locator('.pass-settings .primary').count(),0)
 await change(0,'singapore');await checkPhoto(400,514,0,8000)
 await change(0,'china');await checkPhoto(354,472,40,120)
 await change(0,'france')
 assert.equal(await p.locator('.studio-only').count(),1)
 await button('Language, English');await button('हिन्दी')
 await resize(370,824)
 await inspect('france-hi');await shot('french-hi',true)
 assert.ok(p.url().endsWith('/hi/passport-photo/france/'))
 await change(0,'india');await inspect('india-hi');await shot('india-hi',true)
 await resize(1340,970)
 }
 await sample('edit-pdf')
 await button('Edit Daybreak')
 const canvasPixels=i=>p.locator('.paper-edit canvas').nth(i).evaluate(c=>c.toDataURL())
 assert.ok(await p.locator('.editor-page').evaluate(el=>el.querySelector('.paper-edit').offsetWidth>el.offsetWidth*.8))
 await p.getByLabel('Replacement text').fill('Sunrise')
 await p.locator('.edit-preview[data-state=ready]').waitFor()
 const previewPixels=await canvasPixels(1)
 await shot('editor',true)
 await click('.apply-edit')
 await p.getByRole('button',{name:'Edit Sunrise',exact:true}).waitFor()
 assert.ok(previewPixels===await canvasPixels(0),'Preview must match the rendered export')
 await button('Undo')
 await p.getByRole('button',{name:'Edit Daybreak',exact:true}).waitFor()
 await button('Redo')
 await p.getByRole('button',{name:'Edit Sunrise',exact:true}).waitFor()
 await click('.finish-edit')
 const bytes=await clickDownload()
 const raw=await textAt(bytes)
 assert.ok(raw.includes('Sunrise')&&!raw.includes('Daybreak'))
 const {inspectText}=await import('./src/textEdit.ts')
 const run=(await inspectText(bytes,1)).find(a=>a.text==='Sunrise')
 assert.equal(run.font,'Helvetica-Bold')
 console.log('Native text, original Helvetica-Bold retained. Undo/redo passed.')
 await button('Edit Sunrise');await p.getByLabel('Replacement text').fill('本')
 assert.equal(await p.locator('.apply-edit').isDisabled(),true)
 await button('Discard draft')
 await button('Edit Sunrise')
 await p.getByLabel('Use a visual replacement').check()
 await p.getByLabel('Replacement text').fill('Evening')
 await click('.apply-edit');await p.locator('.paper-edit').waitFor()
 await p.locator('.finish-edit').filter({hasText:'(2)'}).waitFor()
 await click('.finish-edit')
 const visual=await clickDownload()
 assert.ok((await textAt(visual)).includes('Sunrise'))
 await button('Undo')
 await p.getByRole('button',{name:'Edit Sunrise',exact:true}).waitFor()
 console.log('Visual replacement kept the underlying text as disclosed.')
 await button('Add text')
 await p.getByLabel('Text',{exact:true}).fill('Hello')
 const canvas=p.locator('canvas.draw')
 await canvas.click({position:{x:90,y:130}})
 await click('.apply-edit')
 await p.locator('.paper-edit').waitFor();await button('Edit text');await p.getByRole('button',{name:'Edit Hello',exact:true}).waitFor({timeout:6000})
 await button('Highlight')
 const bb=await canvas.boundingBox()
 await p.mouse.move(bb.x+50,bb.y+120);await p.mouse.down();await p.mouse.move(bb.x+280,bb.y+159,{steps:6});await p.mouse.up()
 await click('.apply-edit')
 await p.locator('.paper-edit').waitFor();await button('Edit text');await p.getByRole('button',{name:'Edit Hello',exact:true}).waitFor({timeout:6000})
 await click('.finish-edit')
 const modified=await clickDownload()
 assert.ok((await textAt(modified)).includes('Hello'))
 console.log('Native additions and annotations preserved.')
 // A scan with coloured paper, two copies of a word and invisible search text.
 await page('/edit-pdf/')
 const png=await p.evaluate(()=>{
   const c=document.createElement('canvas');c.width=960;c.height=640
   const g=c.getContext('2d')
   g.fillStyle='#f8f6f1';g.fillRect(0,0,960,640);g.fillStyle='#162933';g.font='36px Arial'
   g.fillText('Fresh',70,170);g.fillText('notes',179,170)
   g.fillText('Fresh',70,270);g.fillText('draft',179,270)
   return c.toDataURL().split(',')[1]
 })
 const pdfScan=await PDFDocument.create(),sheet=pdfScan.addPage([480,320]),ctx=pdfScan.context
 const scanImage=await pdfScan.embedPng(Buffer.from(png,'base64')),face=await pdfScan.embedFont(StandardFonts.Helvetica)
 sheet.node.set(PDFName.of('Resources'),ctx.obj({Font:{F1:face.ref},XObject:{Im1:scanImage.ref}}))
 const scanBody='q 480 0 0 320 0 0 cm /Im1 Do Q BT /F1 18 Tf 3 Tr '+
   '1 0 0 1 35 235 Tm (Fresh ) Tj 1 0 0 1 89.5 235 Tm (notes ) Tj '+
   '1 0 0 1 35 185 Tm (Fresh ) Tj 1 0 0 1 89.5 185 Tm (draft ) Tj ET'
 sheet.node.set(PDFName.of('Contents'),ctx.register(ctx.flateStream(scanBody)))
 await fixture({name:'scan.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdfScan.save())})
 await p.locator('.scan-target[title=Fresh]').nth(1).click()
 assert.equal(await p.locator('.edit-side input[type=color]').first().inputValue(),'#162933')
 const crop=()=>p.locator('.scan-detail').evaluate(c=>c.toDataURL())
 await button('Match surrounding print')
 assert.equal(await p.getByLabel('Replacement text').inputValue(),'Fresh')
 assert.ok(await p.locator('.apply-edit').isEnabled())
 assert.ok(await p.locator('.scan-help [role=status]').innerText().then(s=>/[1-5] of 5/.test(s)))
 await button('Discard draft')
 await p.locator('.scan-target[title=Fresh]').nth(1).click()
 const oldCrop=await crop()
 await p.getByLabel('Replacement text').fill('Frost')
 const matched=await crop()
 await click('.scan-controls summary')
 await p.locator('.scan-controls select').selectOption('Courier New')
 assert.equal(await p.getByLabel('Match letters from the scan').isChecked(),false)
 assert.ok(matched!==await crop())
 await p.getByLabel('Match letters from the scan').check()
 assert.ok(matched===await crop())
 await click('.scan-controls summary')
 await p.getByLabel('Replacement text').fill('Final')
 await button('Edit full line')
 assert.equal(await p.getByLabel('Replacement text').inputValue(),'Final draft')
 assert.ok(oldCrop!==await crop())
 await click('.apply-edit')
 await p.locator('.scan-target[title=Final]').waitFor()
 await click('.finish-edit')
 const scanOutput=await clickDownload()
 assert.deepEqual((await inspectText(scanOutput,1)).map(r=>r.text.trim()),['Fresh','notes','Final','draft'])
 assert.match(await textAt(scanOutput),/Final[ |]*draft/)
 console.log('Selected scan word, line expansion, colour and searchable download passed.')
 await resize(375,850);await inspect('edit-mobile');await shot('mobile-editor',true)
 await resize(1300,900)
 await sample('page-numbers')
 await p.getByPlaceholder('All pages').fill('2-3');await p.getByLabel('Start at').fill('5')
 await button('Add page numbers')
 const numbered=await clickDownload()
 assert.ok((await textAt(numbered,2)).includes('Page 5 of 6'))
 assert.ok(!(await textAt(numbered)).includes('Page 5'))
 await sample('watermark-pdf');await p.getByLabel('Watermark text').fill('समीक्षा')
 await button('Watermark PDF')
 const stamped=await clickDownload()
 assert.ok((await textAt(stamped)).includes('Daybreak'))
 await click('.preview-file');await p.locator('.review-box img').waitFor()
 await shot('stamp')
 console.log('Page numbering and Hindi watermark work.')
 await resize(360,790)
 for(const path of ['/passport-photo/','/hi/passport-photo/canada/','/hi/passport-photo/united-kingdom/','/hi/','/hi/edit-pdf/','/hi/watermark-pdf/','/hi/page-numbers/']){
   await page(path);await inspect(path)
   if(path==='/hi/watermark-pdf/'){await button('नमूना आज़माएँ');await p.locator('.controls .primary').waitFor();await inspect('mobile stamp settings')}
 }
 console.log('Network and app errors',outside,errors);assert.equal(errors.length+outside.length,0)
} catch(e){
 console.log('Alerts:',(await p.locator('.alert').allTextContents()).join(' ').slice(0,340))
 await shot('pro-fail',true)
 throw e
} finally{await browser.close();server.httpServer.close()}
