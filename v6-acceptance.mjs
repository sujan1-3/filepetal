const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
import {PDFDocument} from 'pdf-lib'
import {zipSync,unzipSync} from 'fflate'
import {preview} from 'vite'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
await fs.mkdir('.qa',{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4498,strictPort:true}})
const root='http://127.0.0.1:4498'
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

const item=async(id,lang='')=>{await page(lang+'/exams/'+id+'/');await p.locator('.ex-table').waitFor();assert.equal(await p.locator('.ex-layout tbody tr').count()>=2,true);assert.ok((await p.locator('.ex-cite a').count())>0);assert.match(await p.locator('time').getAttribute('datetime'),/^\d{4}-\d\d-\d\d$/);await inspect(id+lang)}
const choose=async ()=>{const [im]=await fixtures();await fixture(im)}
const save=async(min,max,w,h,dpi)=>{
 await p.locator('.ex-save,.result-line.incorrect,.alert').first().waitFor()
 if(!await p.locator('.ex-save').count())throw Error(await p.locator('.ex-make').innerText())
 const data=await files('.ex-save')
 assert.ok(data.length>=min*1024&&data.length<=max*1000,'bytes '+data.length)
 assert.deepEqual(await dims(data),[w,h])
 if(dpi){const view=Buffer.from(data);assert.equal(view[13],1);assert.equal(view.readUInt16BE(14),dpi);assert.equal(view.readUInt16BE(16),dpi)}
 console.log('JPEG',data.length,w,h,dpi||'')
}
const tests={
 directory:async()=>{
  await page('/');await shot('v6-home')
  const field=p.locator('.toolbar input')
  for(const [q,id] of Object.entries({'ssc signature':'ssc','upsc':'upsc','ibps photo':'ibps','rrb':'rrb','neet':'neet','JEE photo':'jee','pan card':'pan','जेईई':'jee','sat':'sat','IELTS':'ielts','gate':'gate','exams':''})){
   await field.fill(q)
   assert.equal(await p.locator('#results a').first().getAttribute('href'),'/exams/'+(id?id+'/':''),q)
  }
  await field.press('Enter');await p.locator('.ex-item').first().waitFor()
  assert.equal(await p.locator('.ex-item').count(),41);await shot('v6-exams')
  await button('India');assert.equal(await p.locator('.ex-item').count(),14)
  await button('World');assert.equal(await p.locator('.ex-item').count(),27)
  await button('JPG presets');console.log('Presets',await p.locator('.ex-item').count())
  await button('All')
  await p.locator('.ex-tools input').fill('UPSC')
  await click('.ex-item');await p.locator('.ex-table').waitFor()
  assert.ok((await p.locator('.ex-cite a').count())>=3)
  await click('.quick-find');await p.locator('dialog input').fill('neet');await p.locator('dialog input').press('Enter')
  await p.waitForURL('**/exams/neet/');await p.locator('.ex-table').waitFor()
  await click('footer a[hreflang=hi]');await p.locator('html[lang=hi]').waitFor()
  await p.waitForFunction(()=>document.querySelector('link[rel=canonical]').href.endsWith('/hi/exams/neet/'))
  assert.ok((await p.locator('.ex-table').innerText()).includes('हस्ताक्षर'))
 },
 photos:async()=>{
  await item('jee');await shot('v6-jee');await choose();await save(10,200,1200,1480)
  await button('Signature');await choose();await save(10,100,1200,1480)
  await item('ibps');await choose();await save(20,50,200,230)
  await item('gate');await choose();await save(5,600,413,531,300)
  await button('Signature');await choose();await save(3,300,480,150)
  await item('pan');await choose();await save(0,50,175,245,178)
  await button('Signature');await choose();await save(0,50,315,140,178)
  await item('csat');await choose();await save(0,500,413,531,300)
 },
 limits:async()=>{
  await item('ssc');assert.equal(await p.locator('.ex-switch button').count(),1)
  assert.equal(await p.locator('.ex-switch button').innerText(),'Signature')
  const sharp=(await import('sharp')).default
  const buffer=await sharp({create:{width:100,height:90,channels:3,background:'#fff'}}).png().toBuffer()
  await fixture({name:'CONFIDENTIAL_X.png',buffer,mimeType:'image/png'})
  await p.locator('.result-line.incorrect').waitFor()
  assert.equal(await p.locator('.ex-save').count(),0)
  await button('Clear');await p.locator('.drop').waitFor()
  await item('rrb');await choose();await save(30,49,551,315,400)
  for(const id of ['ielts','sat','toefl','det','utme','toeic','gaokao']){
   await item(id);assert.equal(await p.locator('input[type=file]').count(),0)
   await click('.ex-option input');assert.match(await p.locator('.ex-make output').innerText(),/1 \/ 3/)
  }
 },
 mobile:async()=>{
  for(const width of [1024,930,821,768,390,320]){
   await resize(width,845)
   for(const lang of ['/hi','']){
    await page(lang+'/');await inspect('home '+width);if(width===390&&!lang)await shot('v6-mobile-home')
    await page(lang+'/exams/');await inspect('exams '+width);if(width===390&&lang)await shot('v6-mobile-directory')
    await item('upsc',lang);if(width===390&&lang)await shot('v6-mobile-hi',true)
    await item('ibps',lang)
    if(width===320){await choose();await p.locator('.result-line').first().waitFor();await inspect('ibps photo')}
   }
  }
 }
}
const failures=[]
try{
 for(const [key,test] of Object.entries(tests)){
  if(process.argv.length>2&&!process.argv.slice(2).includes(key))continue
  try{await test();await inspect(key);console.log('PASS',key)}catch(e){console.log('FAIL',key,String(e).slice(0,320),(await p.locator('.alert').allTextContents()).join(' ').slice(0,200));failures.push(key);await shot('v6-fail-'+key)}
 }
 console.log({failures,outside,errors});assert.equal(failures.length+outside.length+errors.length,0)
}finally{await browser.close();server.httpServer.close()}
