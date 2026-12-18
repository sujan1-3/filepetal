import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const sitemap=await readFile('dist/sitemap.xml','utf8')
const pages=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]))
const all=new Set(pages.map(u=>u.pathname)),titles=new Set()
const expected=222
assert.equal(pages.length,expected)
assert.equal(all.size,expected)
const graph=new Map(),descriptions=new Set()
const imgs=[...sitemap.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m=>new URL(m[1]).pathname)
for(const path of new Set(imgs))assert.ok((await readFile('dist'+path)).length>200,path)
console.log(new Set(imgs).size+' sitemap images present.')
const robots=await readFile('dist/robots.txt','utf8')
assert.ok(robots.includes(pages[0].origin+'/sitemap.xml'))
for(const url of pages){
 const html=await readFile('dist'+url.pathname+'index.html','utf8')
 const hindi=url.pathname.startsWith('/hi/')
 const en=hindi?url.pathname.slice(3):url.pathname
 assert.ok(html.includes('lang="'+(hindi?'hi':'en')+'"'))
 assert.ok(html.includes('rel="canonical" href="'+url.href+'"'))
 for(const l of ['en','hi','x-default']){
   const path=(l==='hi'?'/hi':'')+en
   assert.ok(html.includes('hreflang="'+l+'" href="'+url.origin+path+'"'))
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
const reachable=new Set(['/'])
for(const path of reachable)for(const target of graph.get(path))reachable.add(target)
assert.deepEqual([...all].filter(path=>!reachable.has(path)),[])
console.log(reachable.size+' pages reachable via plain links, '+descriptions.size+' distinct descriptions.')
assert.equal(titles.size,expected)
console.log('All '+expected+' static routes pass with distinct titles, headings, guides, internal links, language alternates and canonical URLs.')
