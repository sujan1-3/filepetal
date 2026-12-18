// Public release task, never shipped as a client script. Check by default, send only with --submit.
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
import {releasePaths} from './search-releases.mjs'
const origin='https://filepetal.online'
const {hostname:host}=new URL(origin)
const keyFile=(await fs.readdir('public')).find(p=>/^[a-f0-9]{32}\.txt$/.test(p))
assert.ok(keyFile,'Missing public IndexNow verification file')
const key=keyFile.slice(0,-4),keyLocation=origin+'/'+keyFile
async function get(url){
 const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(30000)})
 assert.equal(r.status,200,url)
 assert.doesNotMatch(r.headers.get('x-robots-tag')||'',/noindex/i,url)
 return r.text()
}
const [robots,map,proof,local]=await Promise.all([get(origin+'/robots.txt'),get(origin+'/sitemap.xml'),get(keyLocation),fs.readFile('dist/sitemap.xml','utf8')])
assert.equal(proof.trim(),key,'Public key mismatch')
assert.ok(robots.includes('Sitemap: '+origin+'/sitemap.xml')&&!/^Disallow:\s*\/\s*$/mi.test(robots))
const pages=s=>[...new Set([...s.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]))]
const urlList=pages(map)
assert.deepEqual(urlList,pages(local),'Published URLs differ from this release')
assert.ok(urlList.length&&urlList.length<=10000)
for(const url of urlList){
 const u=new URL(url)
 assert.ok(u.origin===origin&&url===origin+u.pathname&&/^\/([a-z0-9-]+\/)*$/.test(u.pathname))
}
const submit=process.argv.includes('--submit')
const changed=[...new Set(releasePaths.map(path=>origin+path))]
assert.ok(changed.length&&changed.every(url=>urlList.includes(url)),'Update the release paths before submitting')
const queue=process.argv.includes('--check-all')?urlList.slice():submit?changed.slice():urlList.filter(url=>['/','/hi/','/guides/','/hi/compress-pdf/'].includes(new URL(url).pathname))
const count=queue.length,failures=[]
await Promise.all(Array.from({length:4},async()=>{
 while(queue.length){
   const url=queue.shift()
   try{
     const html=await get(url)
     assert.ok(html.includes('rel="canonical" href="'+url+'"'))
     assert.ok(html.includes('class="quick-find')||html.includes('class="round quick-find'))
     assert.doesNotMatch(html,/<meta [^>]*noindex/i)
     assert.equal((html.match(/<h1>/g)||[]).length,1)
   }catch(e){failures.push([url,e.message.slice(0,120)])}
 }
}))
if(failures.length)console.error(failures.slice(0,5))
assert.equal(failures.length,0,'Public checks failed')
console.log('Verified public site, robots, sitemap, verification file and '+count+' pages. '+urlList.length+' public URLs in this release.')
if(submit){
 const r=await fetch('https://www.bing.com/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},redirect:'error',body:JSON.stringify({host,key,keyLocation,urlList:changed}),signal:AbortSignal.timeout(30000)})
 console.log(changed.length+' changed URLs sent. IndexNow HTTP',r.status,r.status===200?'received':r.status===202?'received, validation pending':'see indexnow.org/documentation')
 if(![200,202].includes(r.status))process.exitCode=1
}
