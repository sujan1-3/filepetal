import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const sitemap=await readFile('dist/sitemap.xml','utf8')
const pages=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]))
const all=new Set(pages.map(u=>u.pathname)),titles=new Set()
const expected=248
assert.ok(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'))
const localized=[...sitemap.matchAll(/<url>(.*?)<\/url>/gs)].map(m=>m[1])
assert.equal(localized.length,expected)
const missing=await readFile('dist/404.html','utf8')
assert.match(missing,/<link [^>]*rel="stylesheet"[^>]*href="\/assets\/[^"]+.css"/)
assert.ok(missing.includes('content="noindex"')&&missing.includes('href="/contact/"'))
const manifest=JSON.parse(await readFile('dist/site.webmanifest','utf8'))
for(const i of manifest.icons)assert.ok((await readFile('dist'+i.src)).length>200)
assert.equal(pages.length,expected)
assert.equal(all.size,expected)
const graph=new Map(),descriptions=new Set()
const imgs=[...sitemap.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m=>new URL(m[1]).pathname)
for(const path of new Set(imgs))assert.ok((await readFile('dist'+path)).length>200,path)
console.log(new Set(imgs).size+' sitemap images present.')
const robots=await readFile('dist/robots.txt','utf8')
assert.ok(robots.includes(pages[0].origin+'/sitemap.xml'))
let expanded=0
for(const [index,url] of pages.entries()){
 const html=await readFile('dist'+url.pathname+'index.html','utf8')
 const hindi=url.pathname.startsWith('/hi/')
 const en=hindi?url.pathname.slice(3):url.pathname
 const body=html.match(/<main\b[^>]*>(.*?)<\/main>/s)?.[1]
 assert.ok(body,url.href)
 assert.ok(html.includes('rel="manifest" href="/site.webmanifest"')&&html.includes('rel="icon" href="/favicon-96.png"'),url.href)
 assert.doesNotMatch(html,/<script>|<div hidden id="S:|<!--\$\?-->/)
 if(en==='/'){
   for(const id of ['about','contact','privacy','terms','blog','faq','compress-pdf-to-200kb','resize-image-to-20kb','resize-image-to-50kb']){
     assert.ok(html.includes('href="'+(hindi?'/hi':'')+'/'+id+'/"'),id)
   }
   assert.doesNotMatch(body,/href="[^"]*#kb=/)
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
 titles.add(html.match(/<title>([^<]+)<\/title>/)[1])
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
 assert.equal(schema.url,url.href)
 assert.equal(schema.isPartOf.name,'FilePetal')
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
     if(/^\/blanks\/(w9|ds11|misc)\.pdf$/.test(local)){
       const blank=await readFile('dist'+local)
       assert.equal(blank.subarray(0,5).toString(),'%PDF-')
     }else {assert.ok(all.has(local),path);graph.get(url.pathname).add(local)}
   }
 }
 assert.doesNotMatch(html,/<(?:script|img) [^>]*src="https?:\/\//)
}
assert.equal(expanded,52)
const reachable=new Set(['/'])
for(const path of reachable)for(const target of graph.get(path))reachable.add(target)
assert.deepEqual([...all].filter(path=>!reachable.has(path)),[])
console.log(reachable.size+' pages reachable via plain links, '+descriptions.size+' distinct descriptions.')
assert.equal(titles.size,expected)
console.log('All '+expected+' static routes pass with distinct titles, headings, guides, internal links, language alternates and canonical URLs.')
