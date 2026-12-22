import {products} from './src/products.ts'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const sitemap=await readFile('dist/sitemap.xml','utf8')
const content=await readFile('dist/third-party.txt','utf8')
assert.match(content,/MODNet/)
assert.match(content,/FFmpeg/)
for(const [,path] of content.matchAll(/https:\/\/filepetal\.online(\/licenses\/[^\s]+)/g))assert.ok((await readFile('dist'+path)).length>100,path)
for(const path of ['pdf-offline.js','models/u2netp.onnx','models/modnet-int8.onnx','models/ort-wasm-simd-threaded.wasm','models/x2/model.json','models/x4/model.json','media/ffmpeg-core.wasm',...['eng','hin','mar','ben','tam','tel','guj'].map(l=>'ocr/'+l+'.traineddata')]){
 assert.ok((await readFile('dist/'+path)).length>300,path)
}
const pages=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]))
const all=new Set(pages.map(u=>u.pathname)),titles=new Set()
const expected=280+products.length*2
assert.ok(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'))
const localized=[...sitemap.matchAll(/<url>(.*?)<\/url>/gs)].map(m=>m[1])
assert.equal(localized.length,expected)
const missing=await readFile('dist/404.html','utf8')
assert.match(missing,/<link [^>]*rel="stylesheet"[^>]*href="\/assets\/[^"]+.css"/)
assert.ok(missing.includes('content="noindex"')&&missing.includes('href="/contact/"'))
const manifest=JSON.parse(await readFile('dist/site.webmanifest','utf8'))
assert.ok(manifest.icons.some(i=>i.purpose==='maskable'&&i.sizes==='512x512'))
const ico=await readFile('dist/favicon.ico')
assert.equal(ico.readUInt16LE(2),1)
assert.equal(ico.readUInt16LE(4),3)
for(const [i,n] of [16,32,48].entries()){
 const at=6+i*16,offset=ico.readUInt32LE(at+12)
 assert.equal(ico[at],n)
 assert.equal(ico.readUInt32BE(offset+16),n)
 assert.equal(ico.readUInt32BE(offset+20),n)
}
for(const i of manifest.icons)assert.ok((await readFile('dist'+i.src)).length>200)
assert.equal(pages.length,expected)
assert.equal(all.size,expected)
const graph=new Map(),descriptions=new Set()
const imgs=[...sitemap.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m=>new URL(m[1]).pathname)
for(const path of new Set(imgs))assert.ok((await readFile('dist'+path)).length>200,path)
console.log(new Set(imgs).size+' sitemap images present.')
const robots=await readFile('dist/robots.txt','utf8')
assert.ok(robots.includes(pages[0].origin+'/sitemap.xml'))
let expanded=0,utilities=0
const metrics=await readFile('dist/page-view.html','utf8')
assert.ok(metrics.includes('noindex')&&metrics.includes('src="/page-view.js"'))
assert.ok((await readFile('dist/page-view.js','utf8')).includes('#filepetal-analytics'))
const optIn=/<template id="filepetal-analytics">\s*<script async src="https:\/\/www\.googletagmanager\.com\/gtm\.js\?id=GTM-MF7JFN69"><\/script>\s*<script>([^<]+)<\/script>\s*<\/template>/g
for(const [index,url] of pages.entries()){
 const html=await readFile('dist'+url.pathname+'index.html','utf8')
 const tags=[...html.matchAll(optIn)]
 assert.equal(tags.length,1,'Expected a single opt-in container on '+url.href)
 const hash=createHash('sha256').update(tags[0][1].replaceAll('\r','')).digest('base64')
 assert.ok(metrics.includes("'sha256-"+hash+"'"),'Tag initialization does not match the page view policy')
 const appHtml=html.replace(optIn,'')
 assert.ok(appHtml.includes("connect-src 'self' blob:;")&&appHtml.includes("script-src 'self' 'wasm-unsafe-eval';"))
 const hindi=url.pathname.startsWith('/hi/')
 const en=hindi?url.pathname.slice(3):url.pathname
 const body=html.match(/<main\b[^>]*>(.*?)<\/main>/s)?.[1]
 assert.ok(body,url.href)
 assert.ok(html.includes('rel="manifest" href="/site.webmanifest"')&&html.includes('rel="icon" href="/favicon-96.png"'),url.href)
 assert.doesNotMatch(appHtml,/<script>|<div hidden id="S:|<!--\$\?-->/)
 assert.ok(html.includes('rel="icon" href="/favicon.ico"'),url.href)
 const image=html.match(/<meta property="og:image" content="([^"]+)"/)?.[1]
 assert.ok(image?.startsWith(url.origin+'/diagrams/')&&html.includes('name="twitter:image" content="'+image+'"'),url.href)
 if(en==='/'){
   const groups=[...body.matchAll(/<section class="tool-group" aria-labelledby="group-([^"]+)">(.+?)<\/section>/gs)]
   assert.deepEqual(groups.map(g=>g[1]),['popular','exams','pdf','convert','image','scans'])
   const tools=new Set()
   const prefix=hindi?'/hi/':'/'
   for(const [i,[,name,markup]] of groups.entries()){
     const href=['all-tools','exams-and-forms','pdf-tools','convert','image-tools','scan-tools'][i]
     assert.ok(markup.includes('href="'+prefix+href+'/"'),name)
     const entries=[...markup.matchAll(/<article class="card"><a href="([^"]+)"><span class="glyph" data-category="([^"]+)"/g)]
     if(!i)assert.equal(entries.length,8)
     assert.ok(entries.length>0)
     for(const [,link,category] of entries){
       assert.ok(!tools.has(link),link+' listed twice')
       if(i)assert.equal(category,name)
       tools.add(link)
     }
   }
   assert.equal(tools.size,50+products.length)
   assert.equal([...tools].filter(path=>path.startsWith(prefix+'forms/')).length,3)
   assert.ok(tools.has(prefix+'resize-image-in-cm/'))
   assert.ok(body.includes('class="quick-pills"')&&body.includes('class="shell trust-strip"'))
   assert.doesNotMatch(body,/class="tabs"|Works offline|Free, no limits/)
   for(const id of ['about','contact','privacy','terms','blog','faq','compress-pdf-to-200kb','resize-image-to-20kb','resize-image-to-50kb']){
     assert.ok(html.includes('href="'+(hindi?'/hi':'')+'/'+id+'/"'),id)
   }
   assert.doesNotMatch(body,/href="[^"]*#kb=/)
 }
 if(['/exams/jee/','/exams/upsc/','/exams/ibps/','/exams/neet/'].includes(en)){
   assert.ok(body.includes('id="studio-pack"')&&body.includes('href="#studio-pack"'),en)
 }
 if(body.includes('class="tool-guide reading"')){
   expanded++
   assert.ok(body.includes('<ol>')&&body.includes('<details>'),url.href)
   const content=body.replace(/<(nav|button|select|svg)\b[^>]*>.*?<\/\1>/gs,'')
   const words=[...content.matchAll(/<(p|li|summary|h2)\b[^>]*>.*?<\/\1>/gs)].map(m=>m[0]).join(' ').replace(/<[^>]+>/g,' ').split(/\s+/u).filter(w=>/[\p{L}\p{N}]/u.test(w)).length
   assert.ok(words>=300&&words<=600,url.href+' has '+words+' guide words')
 }
 assert.ok(html.includes('lang="'+(hindi?'hi':'en')+'"'))
 assert.ok(html.includes('rel="canonical" href="'+url.href+'"'))
 for(const l of ['en','hi','x-default']){
   const path=(l==='hi'?'/hi':'')+en
   assert.ok(html.includes('hreflang="'+l+'" href="'+url.origin+path+'"'))
   assert.ok(localized[index].includes('<xhtml:link rel="alternate" hreflang="'+l+'" href="'+url.origin+path+'"/>'),url.href)
   assert.ok(all.has(path))
 }
 const product=products.find(([id])=>en==='/'+id+'/')
 if(product||en==='/scan-to-pdf/'){
  const modules=product?['FlowDesk','ProductPage']:['FlowDesk']
  for(const name of modules){
   assert.ok(html.includes('rel="modulepreload" crossorigin href="/assets/'+name+'-'),url.href+' initial script '+name)
   assert.ok(html.includes('rel="stylesheet" crossorigin href="/assets/'+name+'-'),url.href+' initial style '+name)
  }
 }
 if(product&&product[0]!=='upsc-triple-signature'){
  assert.ok(body.includes('class="job-files')||body.includes('class="panel job-files'),url.href+' file picker')
  assert.match(body,/<input [^>]*type="file"/,url.href)
  const guide=body.match(/<section class="tool-guide job-guide">(.*?)<\/section>/s)?.[1]||''
  assert.equal((guide.match(/<li>/g)||[]).length,3,url.href+' steps')
  assert.match(guide,/<h3>.+<\/h3>/,url.href+' FAQ')
 }
 titles.add(html.match(/<title>([^<]+)<\/title>/)[1])
 const data=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
 const schema=data['@graph']?.[0]??data
 if(en==='/')assert.deepEqual(data['@graph'].slice(1).map(x=>x['@type']),['WebSite','Organization'])
 if(schema.mainEntity?.['@type']==='WebApplication'){
   utilities++
   const nav=body.match(/<nav class="related-tools"[^>]*>(.*?)<\/nav>/s)?.[1]
   assert.ok(nav,url.href)
   const links=[...nav.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(m=>m[1])
   assert.ok(links.length>=4&&links.length<=6,url.href)
   assert.equal(new Set(links).size,links.length)
   for(const link of links)assert.ok(link!==url.pathname&&link.startsWith('/hi/')===hindi&&all.has(link),link)
   const preset=en.match(/-(\d+)kb\/$/)
   if(preset){
     const svg=await readFile('dist'+new URL(image).pathname.replace(/png$/,'svg'),'utf8')
     assert.ok(svg.includes(preset[1]+' KB</text>'),en)
   }
 }
 assert.equal(schema.url,url.href)
 assert.ok(schema.isPartOf['@id'].endsWith('/#website')&&html.includes('"name":"FilePetal"'))
 assert.ok(html.includes(hindi?'साइन अप':'No sign-up'))
 assert.ok(html.includes('property="og:url" content="'+url.href+'"'))
 assert.equal(schema.inLanguage,hindi?'hi':'en')
 assert.ok(schema.description.length>40)
 if(en.startsWith('/exams/')&&en!=='/exams/'){
   assert.ok(html.includes('<table class="ex-table"'))
   assert.ok(schema.citation.length>0&&schema.citation.every(url=>url.startsWith('https://')))
   assert.match(schema.dateModified,/^\d{4}-\d\d-\d\d$/)
   assert.ok(html.includes(schema.dateModified))
 }
 descriptions.add(schema.description)
 if(en!=='/'){
   assert.equal(schema.breadcrumb['@type'],'BreadcrumbList')
   assert.equal(schema.breadcrumb.itemListElement.at(-1).item,url.href)
   for(const crumb of schema.breadcrumb.itemListElement)assert.ok(all.has(new URL(crumb.item).pathname))
 }
 graph.set(url.pathname,new Set())
 assert.equal((html.match(/<h1>/g)||[]).length,1)
 if(!['/','/studio/'].includes(en))assert.ok(/class="[^"]*\btool-guide\b/.test(html))
 for(const [_,path] of html.matchAll(/<a [^>]*href="([^"]+)"/g)){
   if(new URL(path,url).origin===url.origin){
     const local=new URL(path,url).pathname
     if(local==='/third-party.txt')continue
     if(/^\/blanks\/(w9|ds11|misc)\.pdf$/.test(local)){
       const blank=await readFile('dist'+local)
       assert.equal(blank.subarray(0,5).toString(),'%PDF-')
     }else {assert.ok(all.has(local),path);graph.get(url.pathname).add(local)}
   }
 }
 assert.doesNotMatch(appHtml,/<(?:script|img) [^>]*src="https?:\/\//)
}
assert.equal(expanded,70)
const reachable=new Set(['/'])
for(const path of reachable)for(const target of graph.get(path))reachable.add(target)
assert.deepEqual([...all].filter(path=>!reachable.has(path)),[])
assert.equal(utilities,150+products.length*2)
console.log('Both directories and '+utilities+' related-tool rows verified.')
console.log(reachable.size+' pages reachable via plain links, '+descriptions.size+' distinct descriptions.')
assert.equal(titles.size,expected)
console.log('All '+expected+' static routes pass with distinct titles, headings, guides, internal links, language alternates and canonical URLs.')
