const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
import {PDFDocument} from 'pdf-lib'
import {unzipSync} from 'fflate'
import {preview} from 'vite'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
await fs.mkdir('.qa',{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4490,strictPort:true}})
const root='http://127.0.0.1:4490'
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
import sharp from 'sharp'
const first='.exports .file-row .button'
const ran=[]
const sample=async slug=>{
 await page('/'+slug+'/');await button('Try a sample')
 await p.locator('.lab,.alert').first().waitFor()
}
const run=async slug=>{
 await click('.lab-run')
 await p.locator('.exports,.alert').first().waitFor()
 if(!await p.locator('.exports').count())throw new Error('Failed '+slug+' '+await p.locator('.alert').first().innerText())
 await inspect(slug)
 console.log('PASS',slug,(await p.locator('.exports .file-row small').allTextContents()).join(' ').slice(0,180))
 ran.push(slug)
}
const utf=bytes=>new TextDecoder().decode(bytes)
const tests={
 'ocr-pdf':async()=>{
  await sample('ocr-pdf');await run('ocr-pdf')
  const bytes=await files(first)
  const tx=await textAt(bytes)
  console.log('OCR layer',tx.slice(0,115))
  assert.match(tx.replaceAll('|',''),/8302/)
  assert.match(await p.locator('.readout textarea').inputValue(),/8302/)
  await button('Choose next tool')
  await click('dialog .picks .pickitem:has-text("Check upload limits")')
  await p.locator('.lab-list >> text=notes-searchable.pdf').waitFor()
  await click('.lab-run');await p.locator('.exports').waitFor()
  assert.match(await p.locator('textarea').inputValue(),/PASS/)
  await page('/hi/ocr-pdf/');await button('नमूना आज़माएँ');await run('ocr-hi')
  const hindi=await p.locator('.readout textarea').inputValue()
  console.log('Hindi OCR',hindi.slice(-85))
  assert.match(hindi,/[\u0900-\u097f]{3,}/)
 },
 'redact-pdf':async()=>{
  await sample('redact-pdf')
  const image=p.locator('.maskable img');await image.waitFor()
  await image.scrollIntoViewIfNeeded();const r=await image.boundingBox()
  await p.mouse.move(r.x+r.width*.04,r.y+r.height*.41);await p.mouse.down()
  await p.mouse.move(r.x+r.width*.93,r.y+r.height*.59);await p.mouse.up()
  await p.locator('.lab-options input[type=checkbox]').check()
  await shot('masks')
  await run('redact-pdf')
  const bytes=await files(first)
  assert.equal(await pdf(bytes),4)
  for(let n=1;n<=4;n++)assert.equal(await textAt(bytes,n),'')
  assert.equal(utf(bytes).includes('8302'),false)
  await click('.exports .preview-file');await p.locator('dialog img').first().waitFor()
  await shot('masked-copy')
 },
 'scan-cleanup':async()=>{
  await sample('scan-cleanup');await p.locator('.review-grid').waitFor()
  assert.equal(await p.locator('.review-grid input:checked').count(),0)
  assert.match(await p.locator('.review-grid').innerText(),/Possibly blank/)
  assert.match(await p.locator('.review-grid').innerText(),/Like page 3/)
  await p.locator('.review-grid input').nth(1).check();await p.locator('.review-grid input').nth(3).check()
  await shot('cleanup',true);await run('scan-cleanup');assert.equal(await pdf(await files(first)),3)
 },
 'split-spreads':async()=>{
  await sample('split-spreads');await p.locator('.lab-options input[type=checkbox]').first().check()
  await run('split-spreads')
  const d=await PDFDocument.load(await files(first))
  assert.equal(d.getPageCount(),6)
  assert.deepEqual(d.getPages().map(a=>a.getCropBox().width),[420,420,420,420,420,420])
  assert.equal(d.getPage(2).getCropBox().x,420)
 },
 'duplex-pdf':async()=>{
  await sample('duplex-pdf');await run('duplex-pdf')
  const bytes=await files(first)
  assert.equal(await pdf(bytes),6)
  for(let i=1;i<=6;i++)assert.ok((await textAt(bytes,i)).includes('0'+i))
 },
 'booklet-pdf':async()=>{
  await sample('booklet-pdf');await run('booklet-pdf')
  const d=await PDFDocument.load(await files(first));assert.equal(d.getPageCount(),2)
  assert.ok(d.getPage(0).getWidth()>d.getPage(0).getHeight())
  assert.match(await p.locator('.proof-order').innerText(),/4 \| 1/)
 },
 'compare-pdf':async()=>{
  await sample('compare-pdf');await p.locator('.proof-canvas img').waitFor();await shot('compare')
  await run('compare-pdf');assert.equal(await pdf(await files(first)),2)
  assert.match(await p.locator('textarea').inputValue(),/2 → 2  ·  0.00%/)
  assert.match(await p.locator('.exports').innerText(),/1 \/ 2 changed/)
 },
 'split-by-size':async()=>{
  const d=await PDFDocument.create()
  for(let i=1;i<=4;i++){
   const pg=d.addPage([440,650])
   for(let k=0;k<80;k++)pg.drawText('Page '+i+' test '+(i*k*36652176.31).toFixed(4),{x:10+(k%7),y:20+k*7,size:6.5})
  }
  await page('/split-by-size/');await fixture({name:'CONFIDENTIAL_X.pdf',mimeType:'application/pdf',buffer:Buffer.from(await d.save())})
  const input=p.locator('.lab-options input[type=number]')
  await input.fill('1');await click('.lab-run');await p.locator('.alert').waitFor();assert.match(await p.locator('.alert').innerText(),/alone exceeds/)
  await input.fill('4');await run('split-by-size')
  const pieces=unzipSync(await files('.exports .button.full'))
  assert.ok(Object.keys(pieces).length>=2)
  let n=0
  for(const part of Object.values(pieces)){assert.ok(part.length<=4000);n+=await pdf(part);assert.match(await textAt(part),/Page/)}
  assert.equal(n,4)
 },
 'pdf-to-text':async()=>{
  await sample('pdf-to-text');await p.locator('.lab-options input').fill('2-3')
  await run('pdf-to-text');const txt=utf(await files(first))
  assert.match(txt,/8302/);assert.doesNotMatch(txt,/Page 1/)
  await p.locator('.readout input').fill('8302');await button('Next · 2')
 },
 'upload-check':async()=>{
  const png=await sharp({create:{width:90,height:60,channels:3,background:'orange'}}).png().toBuffer()
  await page('/upload-check/');await fixture({name:'CONFIDENTIAL_X.jpg',mimeType:'image/jpeg',buffer:png})
  await p.locator('.lab-options input').nth(2).fill('150')
  await run('upload-check');assert.match(utf(await files(first)),/extension mismatch · wrong dimensions/)
 },
 'remove-metadata':async()=>{
  const image=await sharp({create:{width:240,height:120,channels:3,background:'purple'}}).withExif({IFD0:{Make:'Test',Model:'Photo'},IFD3:{GPSLatitudeRef:'N',GPSLongitudeRef:'E',GPSLatitude:'35/1 0/1 0/1',GPSLongitude:'120/1 0/1 0/1'}}).jpeg().toBuffer()
  await page('/remove-metadata/');await fixture({name:'CONFIDENTIAL_X.jpg',mimeType:'image/jpeg',buffer:image})
  await run('remove-metadata');const out=await files(first)
  assert.equal((await sharp(out).metadata()).exif,undefined)
  assert.match(await p.locator('.results').innerText(),/GPS, camera/)
  assert.doesNotMatch(await p.locator('.results').innerText(),/CONFIDENTIAL/)
 },
 'contact-sheet':async()=>{
  await sample('contact-sheet')
  for(const i of [0,1])await p.locator('.lab-options input[type=number]').nth(i).fill('1')
  await run('contact-sheet');assert.equal(await pdf(await files(first)),2)
 },
 'scan-to-pdf':async()=>{
  await sample('scan-to-pdf');await p.locator('.proof-result').waitFor()
  await p.locator('.proof-dot').first().press('Shift+ArrowRight');await shot('scan')
  await run('scan-to-pdf');assert.equal(await pdf(await files(first)),1)
  const [w,h]=await dims(await files('.exports .file-row:nth-child(2) .button'));assert.ok(w>900&&w<1000&&h>1100&&h<1200)
 },
 'heic-to-jpg':async()=>{
  await page('/');await fixture({name:'CONFIDENTIAL_X.heic',mimeType:'image/heic',buffer:Buffer.from('AAAAHGZ0eXBoZWljAAAAAG1pZjFoZWljbWlhZgAAAVZtZXRhAAAAAAAAACFoZGxyAAAAAAAAAABwaWN0AAAAAAAAAAAAAAAAAAAAACJpbG9jAAAAAERAAAEAAQAAAAABegABAAAAAAAAAGUAAAAjaWluZgAAAAAAAQAAABVpbmZlAgAAAAABAABodmMxAAAAAA5waXRtAAAAAAABAAAA1mlwcnAAAAC3aXBjbwAAAHhodmNDAQNwAAAAkAAAAAAAPPAA/P34+AAADwNgAAEAGEABDAH//wNwAAADAJAAAAMAAAMAPLoCQGEAAQArQgEBA3AAAAMAkAAAAwAAAwA8oAoIDxZbqSSmubgIaDAgAAADAyAAAAMAIWIAAQAHRAHBcrBiQAAAABNjb2xybmNseAABAA0ABoAAAAAUaXNwZQAAAAAAAAFAAAAA8AAAABBwaXhpAAAAAAMICAgAAAAXaXBtYQAAAAAAAAABAAEEgQIDBAAAAG1tZGF0AAAAYSgBrxMhoED45TPAn/+vqK/8wTPDXKa1Q9FXd0m7vxyPBuKgAAPMAAtYouR4NxUAACEAADFAAYQAS8CTAAC2AARYAAADAAADACmghwAAAwAAAwAAAwAAAwAAAwAAAwAABtw=','base64')});await p.locator('.lab-run').waitFor();await run('heic-to-jpg')
  const out=await files(first);assert.deepEqual(await dims(out),[320,240]);assert.equal(out[0],255)
 }
}
const failures=[]
try{
 const chosen=process.argv.slice(2)
 for(const [slug,test] of Object.entries(tests)){
  if(chosen.length&&!chosen.includes(slug))continue
  try{await test()}catch(e){failures.push(slug);console.log('FAIL',slug,String(e).slice(0,500),await p.locator('.alert').allTextContents());await shot('fail-'+slug)}
 }
 if(!chosen.length){
  await resize(375,812)
  for(const slug of Object.keys(tests)){
   if(slug==='heic-to-jpg')continue
   await page('/hi/'+slug+'/');await button('नमूना आज़माएँ');await p.locator('.lab-options h2').waitFor();await inspect('mobile '+slug)
   if(slug==='scan-to-pdf'){await p.locator('.proof-result').waitFor();await shot('scan-mobile',true)}
  }
 }
 console.log({ran,failures,errors,outside});assert.equal(failures.length+outside.length+errors.length,0)
}finally{await browser.close();server.httpServer.close()}
