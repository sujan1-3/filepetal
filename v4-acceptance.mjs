const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
import {PDFDocument} from 'pdf-lib'
import {zipSync,unzipSync} from 'fflate'
import {preview} from 'vite'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
await fs.mkdir('.qa',{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4494,strictPort:true}})
const root='http://127.0.0.1:4494'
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
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs'
const textAt=async(bytes,n=1)=>{
 const doc=await getDocument({data:bytes.slice(),useSystemFonts:true}).promise
 try{return (await (await doc.getPage(n)).getTextContent()).items.map(a=>a.str).join('|')}
 finally{await doc.loadingTask.destroy()}
}
import * as XLSX from '@e965/xlsx'
import sharp from 'sharp'
const sample=async slug=>{await page('/'+slug+'/');await button('Try a sample')}
const result=async s=>{
 if(s)await click(s)
 await p.locator('.exports,.alert').first().waitFor()
 const error=await p.locator('.alert').allTextContents()
 assert.equal(error.length,0,error.join(' ').slice(0,190))
 return files('.exports .file-row .button')
}
const outputFile=(name,buffer)=>({name:'CONFIDENTIAL_X.'+name,buffer:Buffer.from(buffer),mimeType:'application/octet-stream'})
const office='.office-run'
const text=b=>new TextDecoder().decode(b)
const tests={
 directory:async()=>{
  await page('/');assert.equal(await p.locator('.card').count(),47)
  await click('nav.desktop .pop-root button');await p.locator('.directory').waitFor()
  await shot('directory');assert.equal(await p.locator('.menu-col').count(),5)
  await click('.directory .directory-link');assert.ok(p.url().endsWith('/convert-from-pdf/'));await inspect('from')
  await click('.card:has-text("PDF to Word") a');await p.locator('h1:text("PDF to Word")').waitFor()
  await page('/forms/');await shot('form-directory')
  await page('/');await p.locator('.search input').fill('w-9');assert.equal(await p.locator('.card').count(),1)
 },
 docx:async()=>{
  await sample('pdf-to-word');const docx=await result(office)
  const parts=unzipSync(docx);assert.match(text(parts['word/document.xml']),/Notebooks/)
  await page('/');await fixture(outputFile('docx',docx));await p.waitForURL('**/word-to-pdf/')
  const pdfdoc=await result(office)
  assert.ok(await pdf(pdfdoc)>=2);assert.match((await textAt(pdfdoc)).replaceAll('|',''),/Notebooks/)
  await sample('word-to-pdf');const samplePdf=await result(office);assert.match((await textAt(samplePdf)).replaceAll('|',''),/spring/)
  await click('.preview-file');await p.locator('dialog img').waitFor();await shot('word-result')
  await sample('pdf-to-word');await p.locator('.office select').first().selectOption('image')
  const imgs=unzipSync(await result(office));assert.equal(Object.keys(imgs).filter(f=>f.startsWith('word/media/')&&f.endsWith('.jpg')).length,2)
  parts['word/document.xml']=new TextEncoder().encode(text(parts['word/document.xml']).replace('Notebooks','किताबें'))
  await page('/word-to-pdf/');await fixture(outputFile('docx',zipSync(parts)))
  await p.locator('.office select').first().selectOption('simple')
  assert.ok(await pdf(await result(office))>=1)
 },
 pptx:async()=>{
  await sample('pdf-to-pptx');const pptx=await result(office)
  const parts=unzipSync(pptx);assert.ok(parts['ppt/slides/slide2.xml']);assert.match(text(parts['ppt/slides/slide1.xml']),/p:pic/)
  await page('/pptx-to-pdf/');await fixture(outputFile('pptx',pptx))
  assert.equal(await pdf(await result(office)),2)
  await sample('pdf-to-pptx');await p.locator('.office select').first().selectOption('editable')
  const bytes=await result(office)
  assert.match(text(unzipSync(bytes)['ppt/slides/slide1.xml']),/Notebooks/)
  await page('/pptx-to-pdf/');await fixture(outputFile('pptx',bytes));await p.locator('.office input').first().fill('2')
  assert.equal(await pdf(await result(office)),1)
  await sample('pptx-to-pdf');assert.equal(await pdf(await result(office)),2)
  await click('.preview-file');await p.locator('dialog img').waitFor();await shot('powerpoint-result')
  const png=await p.locator('dialog img').first().screenshot()
  const pixels=await sharp(png).removeAlpha().raw().toBuffer()
  let ink=0
  for(let k=0;k<pixels.length;k+=3)if(pixels[k]<95&&pixels[k+1]<75&&pixels[k+2]<130)ink++
  assert.ok(ink>300,'Title missing on exported PowerPoint page · '+ink+' pixels')
 },
 xlsx:async()=>{
  await sample('pdf-to-excel')
  await p.locator('.office-grid').waitFor();await shot('grid')
  const xlsx=await result(office),wb=XLSX.read(xlsx)
  assert.deepEqual(wb.SheetNames,['Page 1','Page 2'])
  assert.equal(wb.Sheets['Page 1'].B3.v,12)
  await page('/excel-to-pdf/');await fixture(outputFile('xlsx',xlsx));await p.locator('.office-grid').waitFor()
  assert.equal(await pdf(await result(office)),2)
  await sample('excel-to-pdf');await p.locator('.office select').first().selectOption('April')
  assert.equal(await pdf(await result(office)),1)
  await click('.preview-file');await p.locator('dialog img').waitFor();await shot('excel-result')
 },
 forms:async()=>{
  for(const [slug,field,num,pageNum] of [['w-9','Name',6,1],['ds-11','Applicant Last Name',2,1],['1099-misc','Copy B · Payer name and address',2,1]]){
   await page('/forms/'+slug+'/');await click('.fill-open')
   await p.locator('.field-page,.alert').first().waitFor()
   if(await p.locator('.alert').count())throw Error(await p.locator('.alert').innerText())
   await p.getByLabel(field,{exact:true}).fill('EXAMPLE SAMPLE')
   await p.locator('.field-page input[type=checkbox]').first().check()
   if(slug==='ds-11'){await button('Next page');await p.locator('.field-page input[type=text]').first().fill('SAMPLE');await button('Previous page')}
   await p.locator('.form-paper').scrollIntoViewIfNeeded()
   await shot('form-'+slug)
   const bytes=await result('.form-save')
   assert.equal(await pdf(bytes),num)
   assert.ok((await textAt(bytes,pageNum)).replace(/[|\s]/g,'').includes('EXAMPLESAMPLE'))
   if(slug==='ds-11')assert.ok((await textAt(bytes,2)).replace(/[|\s]/g,'').includes('SAMPLE'))
   const blank=await PDFDocument.load(bytes)
   assert.equal(blank.getForm().getFields().length,0)
   if(slug==='1099-misc')assert.match(await textAt(bytes),/Copy B/)
   console.log('FORM',slug,num)
  }
 },
 combine:async()=>{
  await sample('combine-pdfs');const out=await result('.controls .primary');assert.equal(await pdf(out),4);assert.match(await textAt(out),/Daybreak/)
  await sample('delete-pdf-pages')
  await p.locator('input[placeholder="2, 4-6"]').fill('1-2')
  await button('Mark pages')
  const keep=await result('.controls .primary')
  assert.equal(await pdf(keep),1)
  await button('Restore all');assert.ok(await p.locator('.controls .primary').isDisabled())
 },
 images:async()=>{
  for(const format of ['jpg','png']){
   await sample('pdf-to-'+format)
   const image=await result('.controls .primary')
   assert.equal((await sharp(image).metadata()).format,format==='jpg'?'jpeg':'png')
   await page('/'+format+'-to-pdf/');await fixture(outputFile(format,image))
   assert.equal(await pdf(await result('.controls .primary')),1)
  }
 },
 editor:async()=>{
  await sample('sign-pdf')
  const c=p.locator('canvas.draw');await c.waitFor();await c.scrollIntoViewIfNeeded()
  const r=await c.boundingBox()
  await p.mouse.move(r.x+45,r.y+70);await p.mouse.down()
  for(let a=1;a<12;a++)await p.mouse.move(r.x+45+a*9,r.y+70+14*Math.sin(a))
  await p.mouse.up();await p.mouse.move(r.x+45,r.y+88);await p.mouse.down();await p.mouse.move(r.x+95,r.y+88);await p.mouse.up()
  await button('Undo last stroke');await click('.apply-edit');await p.locator('.finish-edit:has-text("(1)")').waitFor()
  assert.equal(await pdf(await result('.finish-edit')),3)
  await sample('add-image-to-pdf')
  const png=await sharp({create:{width:110,height:65,channels:3,background:'#4338bf'}}).png().toBuffer()
  await p.locator('.field input[type=file]').first().setInputFiles({name:'stamp.png',mimeType:'image/png',buffer:png})
  await p.locator('.image-ready').waitFor();await c.click({position:{x:120,y:70}});await click('.apply-edit');await p.locator('.finish-edit:has-text("(1)")').waitFor()
  assert.equal(await pdf(await result('.finish-edit')),3)
 },
 mobile:async()=>{
  await resize(375,820)
  for(const path of ['/hi/','/hi/forms/','/hi/convert-from-pdf/','/hi/convert-to-pdf/','/hi/forms/ds-11/','/hi/pdf-to-excel/','/hi/word-to-pdf/']){
   await page(path)
   if(path.includes('/ds-11/')){await click('.fill-open');await p.locator('.field-page').waitFor()}
   if(path.includes('/pdf-to-excel/')){await button('नमूना आज़माएँ');await p.locator('.office-grid').waitFor();await shot('hi-grid',true)}
   if(path==='/hi/')await shot('hi-new')
   await inspect(path)
  }
 }
}
const failures=[]
try{
 for(const [key,test] of Object.entries(tests)){
  if(process.argv.length>2&&!process.argv.slice(2).includes(key))continue
  try{await test();await inspect(key);console.log('PASS',key)}catch(e){console.log('FAIL',key,String(e).slice(0,320),(await p.locator('.alert').allTextContents()).join(' ').slice(0,200));failures.push(key);await shot('v4-fail-'+key)}
 }
 console.log({failures,outside,errors});assert.equal(failures.length+outside.length+errors.length,0)
}finally{await browser.close();server.httpServer.close()}
