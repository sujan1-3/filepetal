// Run against dist or --live. Only the public tag JS and site assets are fetched.
// Intercept reporting at the browser boundary so tests don't count as visits.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
import assert from 'node:assert/strict'
import {preview} from 'vite'
import {PDFDocument} from 'pdf-lib'
import fs from 'node:fs/promises'
const live=process.argv.includes('--live')
const site='https://filepetal.online'
const tag='https://www.googletagmanager.com/gtm.js?id=GTM-MF7JFN69'
const server=live?null:await preview({preview:{host:'127.0.0.1',port:4907,strictPort:true}})
const source=live?site:'http://127.0.0.1:4907'
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH||undefined,
  proxy:{server:'http://127.0.0.1:1'}})
try{
  const context=await browser.newContext({serviceWorkers:'block',reducedMotion:'reduce',viewport:{width:1400,height:890}})
  const views=[],errors=[],reports=[],tags=[]
  const canary='PRIVATE_TEST_VALUE'
  let script
  await context.route('**/*',async route=>{
    const req=route.request(),url=new URL(req.url())
    if(url.origin===site&&req.method()==='GET'){
      const res=await fetch(source+url.pathname)
      if(!res.ok)errors.push([res.status,url.pathname])
      return route.fulfill({body:Buffer.from(await res.arrayBuffer()),status:res.status,contentType:res.headers.get('content-type')||'application/octet-stream'})
    }
    if(req.url()===tag){
      tags.push(tag)
      script??=await fetch(tag).then(r=>{assert.equal(r.status,200);return r.text()})
      return route.fulfill({body:script,contentType:'application/javascript'})
    }
    if(url.hostname.endsWith('.google-analytics.com')&&url.pathname.endsWith('/collect')){
      const data=url.search+'&'+(req.postData()||'')
      if(data.includes(canary))errors.push('Private data in analytics report')
      const args=new URLSearchParams(data)
      reports.push(args.get('en'))
      if(args.get('en')==='page_view')views.push(args)
      return route.fulfill({status:204,headers:{'access-control-allow-origin':site,'access-control-allow-credentials':'true'}})
    }
    errors.push(['outside',url.origin,url.pathname])
    return route.abort()
  })
  const p=await context.newPage()
  p.setDefaultTimeout(24000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
  const cookies=async()=> (await context.cookies(site)).filter(c=>c.name.startsWith('fpview_ga'))
  const at=s=>p.locator(s)
  const go=async path=>{
    const r=await p.goto(site+path,{waitUntil:'networkidle'})
    assert.equal(r.status(),200)
    await at('.visit-settings').waitFor({state:'attached'})
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  }
  async function view(path){
    const expected=views.length+1
    await p.waitForResponse(r=>r.url().includes('/g/collect')&&r.url().includes('en=page_view'),{timeout:13000})
    assert.equal(views.length,expected)
    const v=views.at(-1)
    assert.equal(v.get('dl'),site+path)
    assert.equal(v.get('dt'),await p.title())
    assert.match(v.get('tid'),/^G-[A-Z0-9]+$/)
    assert.equal(v.get('gcs'),'G101')
    assert.equal(v.get('npa'),'1')
    assert.equal(await p.evaluate(()=>typeof window.google_tag_manager),'undefined')
    console.log(path,'received one page_view for',v.get('tid'),'with advertising disabled')
  }
  await fs.mkdir('.qa',{recursive:true})
  await go('/?search='+canary+'#'+canary)
  assert.equal(tags.length,0)
  await p.screenshot({path:'.qa/visit-desktop.png'})
  await at('.visit-choice button').first().click()
  await p.setViewportSize({width:375,height:812})
  await go('/hi/edit-pdf/')
  assert.equal(await at('.visit-choice').count(),0)
  assert.deepEqual(await cookies(),[])
  assert.deepEqual(tags,[])
  await at('.visit-settings').click()
  await at('.visit-choice').screenshot({path:'.qa/visit-settings.png'})
  const first=view('/hi/edit-pdf/')
  await at('.visit-choice button').last().click()
  await first
  assert.ok((await cookies()).length)
  const d=await PDFDocument.create()
  d.addPage([300,200]).drawText(canary,{x:30,y:112,size:14})
  await at('input[type=file]').first().setInputFiles({name:canary+'.pdf',mimeType:'application/pdf',buffer:Buffer.from(await d.save())})
  await at('.line-target').first().waitFor()
  await at('.line-target').first().click()
  await at('.edit-side textarea').fill(canary+'B')
  await at('.edit-preview[data-state=ready]').waitFor()
  await at('.apply-edit').click()
  await at('.finish-edit').click()
  await Promise.all([p.waitForEvent('download'),at('.exports .file-row .button').first().click()])
  const second=view('/hi/')
  await at('header.top .brand-link').click()
  await second
  assert.equal(views[1].get('dr'),site+'/hi/edit-pdf/')
  const third=view('/privacy/')
  await go('/privacy/?q='+canary+'#'+canary)
  await third
  assert.equal(views[0].get('cid'),views[2].get('cid'))
  assert.equal(views.length,3)
  assert.equal(tags.length,3)
  assert.ok(!reports.includes('file_download')&&!reports.includes('form_start'))
  await at('.visit-settings').click()
  await at('.visit-choice button').first().click()
  await at('#filepetal-page-view').waitFor({state:'detached'})
  assert.deepEqual(await cookies(),[])
  await go('/edit-pdf/')
  assert.equal(tags.length,3)
  assert.equal(views.length,3)
  await p.evaluate(()=>localStorage.clear())
  await go('/hi/')
  await p.screenshot({path:'.qa/visit-mobile.png'})
  assert.equal(tags.length,3)
  assert.deepEqual(errors,[])
  console.log('Pass',source,'opt-in, page changes, download isolation, cookie removal, opt-out and bilingual layout')
}finally{
  await browser.close()
  if(server)await server.close()
}
