const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
import {PDFDocument} from 'pdf-lib'
import {unzipSync} from 'fflate'
import {preview} from 'vite'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
await fs.mkdir('.qa',{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4486,strictPort:true}})
const root='http://127.0.0.1:4486'
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||undefined,headless:true})
const p=await browser.newPage({viewport:{width:1440,height:970},reducedMotion:'reduce'})
p.setDefaultTimeout(40000)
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
let passed=[]
try{
 await page('/')
 await shot('desktop');await inspect('desktop')
 await resize(390,844);await shot('mobile');await inspect('mobile')
 await button('Language, English');await button('हिन्दी');await p.locator('html[lang=hi]').waitFor();await p.evaluate(()=>document.fonts.ready);await shot('hindi');await inspect('hindi')
 await resize(1440,920)
 await page('/')
 await click('.card .star');await button('Favorites');assert.equal(await p.locator('.cards .card').count(),1)
 await click('.tabs .tab');await p.locator('.search input').fill('compress');assert.equal(await p.locator('.cards .card').count(),2)
 const [im,doc]=await fixtures()
 await fixture(im);await p.locator('dialog .picks').waitFor();await click('dialog .pickitem');await p.locator('.pass-work').waitFor()
 console.log('Navigation ok')
 for(const id of ['compress-image','photo','resize-image','crop-image','signature','convert-image','images-to-pdf','merge-pdf','compress-pdf','pdf-to-images','split-pdf','organize-pdf']){
  try{
   await page('/'+id+'/')
   const img=['compress-image','photo','resize-image','crop-image','signature','convert-image','images-to-pdf'].includes(id)
   await fixture(id==='merge-pdf'?[doc,doc]:id==='images-to-pdf'||id==='compress-image'?[im,im]:img?im:doc)
   await p.locator('.controls').waitFor()
   if(id==='organize-pdf'){
    await click('.page-tile:nth-child(1) [aria-label="Rotate"]')
    await click('.page-tile:nth-child(1) [aria-label="Move later"]')
    await click('.page-tile:last-child [aria-label="Remove"]')
    await shot('organize',true)
   }
   if(id==='split-pdf')await p.locator('input[placeholder="All pages"]').fill('1,3')
   if(id==='photo'){await p.locator('.preview span').getByText(/px/).or(p.locator('.preview span').filter({hasText:'px'})).first().waitFor();await shot('photo',true)}
   await click('.controls .primary')
   await p.locator('.exports,.alert').first().waitFor({timeout:22000})
   if(!await p.locator('.exports').count())throw new Error(await p.locator('.alert').first().innerText())
   if(id==='photo'||id==='merge-pdf'){
    await click('.preview-file'); const preview=p.locator('.review-box img')
    await preview.waitFor()
    await button('Zoom in')
    assert.equal(await preview.evaluate(node=>node.style.width),'150%')
    if(id==='merge-pdf'){
      const previous=await preview.getAttribute('src')
      await button('Next page')
      await p.waitForFunction(prev=>{const pic=document.querySelector('.review-box img');return pic&&pic.src!==prev&&pic.naturalWidth>0},previous)
      assert.ok((await p.locator('.review-controls').innerText()).includes('2 / 6'))
      await shot('review')
    }
    await p.keyboard.press('Escape')
    await p.locator('dialog').waitFor({state:'hidden'})
   }
   const b=await files('.exports .file-row .button')
   const info=[id,b.length]
   if(['compress-pdf','organize-pdf','merge-pdf','split-pdf','images-to-pdf'].includes(id)){
    const pages=await pdf(b);info.push(pages)
    assert.equal(pages,({'compress-pdf':3,'organize-pdf':2,'merge-pdf':6,'split-pdf':1,'images-to-pdf':2})[id])
    if(id==='compress-pdf')assert.ok(b.length<doc.buffer.length)
    if(id==='organize-pdf'){const d=await PDFDocument.load(b);assert.equal(d.getPage(0).getWidth(),450);assert.equal(d.getPage(1).getRotation().angle,90)}
   }else{
    const a=await dims(b);info.push(a)
    if(id==='photo'){assert.deepEqual(a,[350,450]);assert.ok(b.length<=50000)}
    if(id==='crop-image')assert.deepEqual(a,[1200,800])
    if(id==='compress-image')assert.ok(b.length<=200000)
    if(id==='resize-image')assert.equal(a[1],800)
   }
   if(['compress-image','split-pdf','pdf-to-images'].includes(id)){const z=unzipSync(await files('.exports>.button'));assert.equal(Object.keys(z).length,id==='pdf-to-images'?3:2)}
   console.log('PASS',...info);passed.push(id)
  }catch(e){console.log('FAIL',id,e.message.slice(0,235));await shot('failed-'+id)}
 }
 await page('/studio/')
 await button('Load sample pack');await p.locator('.studio-list .file-row').first().waitFor()
 await button('Prepare & check');await p.locator('.exports,.alert').first().waitFor({timeout:18000});await shot('studio',true)
 const pack=unzipSync(await files('.exports>.button'));console.log('STUDIO',Object.keys(pack));assert.equal(Object.keys(pack).length,4)
 await button('Duplicate item 1')
 const second=p.locator('.rule').nth(1)
 await second.locator('input').nth(0).fill('square')
 await second.locator('input[type=number]').nth(0).fill('300')
 await second.locator('input[type=number]').nth(1).fill('300')
 await button('Prepare & check')
 await p.locator('.exports').waitFor()
 const revised=unzipSync(await files('.exports>.button'))
 assert.equal(Object.keys(revised).length,5)
 assert.deepEqual(await dims(revised['square.jpg']),[300,300])
 assert.deepEqual(await dims(revised['photo.jpg']),[350,450])
 assert.ok(revised['square.jpg'].length<=50000)
 console.log('Two variants from a single photo validated.')
 await p.locator('.studio-side input').last().fill('Example')
 await button('Save template')
 assert.equal(await p.evaluate(()=>localStorage.getItem('filepetal-recipes-v1').includes('sunset.jpg')),false)
 await page('/hi/studio/');await resize(360,800);await button('Example');await inspect('studio-hindi');await shot('hi-studio')
 await click('summary');await p.locator('textarea').fill('फ़ोटो: JPG ३५० × ४५०, १०-५० केबी\nपत्र: PDF २०० केबी')
 await button('शर्तें लागू करें')
 assert.equal(await p.locator('.rule').count(),2)
 assert.equal(await p.locator('.rule').first().locator('input[type=number]').nth(2).inputValue(),'10')
 await page('/photo/');await inspect('guide');await shot('guide',true);await fixture(im);await p.locator('input[type=number]').last().fill('1');await click('.controls .primary');await p.locator('.alert').first().waitFor();await inspect('mobile photo')
 await page('/hi/compress-pdf/'); await inspect('Hindi PDF guide');await button('नमूना आज़माएँ');await p.locator('.controls').waitFor();await click('.controls .primary');await p.locator('.exports').waitFor();await click('.preview-file');await p.locator('.review-box img').waitFor();await inspect('Hindi mobile PDF preview');await shot('review-hi')
 await page('/');await fixture({buffer:Buffer.from('x'),name:'bad.doc',mimeType:'text/plain'});await p.locator('.alert').waitFor()
 await page('/split-pdf/');await fixture({buffer:Buffer.from('broken'),name:'invalid.pdf',mimeType:'application/pdf'});await p.locator('.alert').waitFor()
 console.log('Unsupported, broken PDF and impossible size passed.')
 console.log('External requests, non-GETs or canary names:',outside,'page errors:',errors)
 assert.equal(passed.length,12);assert.equal(outside.length+errors.length,0)
} finally{await browser.close();server.httpServer.close()}
