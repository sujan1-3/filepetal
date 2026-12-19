import fs from 'node:fs/promises'
import {createHash} from 'node:crypto'

// The worker is registered only after an explicit "Save for offline use" click.
// There is deliberately no runtime caching of arbitrary requests.
function pdfOffline(cacheName,paths){
 const allow=new Set(paths)
 self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
   const cache=await caches.open(cacheName)
   await cache.addAll(paths.map(path=>new Request(path,{cache:'reload',credentials:'omit'})))
   await self.skipWaiting()
  })())
 })
 self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
   const keys=await caches.keys()
   await Promise.all(keys.filter(k=>k.startsWith('filepetal-pdf-v')&&k!==cacheName).map(k=>caches.delete(k)))
   await self.clients.claim()
  })())
 })
 self.addEventListener('fetch',event=>{
  const {request}=event
  const url=new URL(request.url)
  if(request.method!=='GET'||url.origin!==self.location.origin||url.search||!allow.has(url.pathname))return
  event.respondWith((async()=>{
   const cached=await (await caches.open(cacheName)).match(url.pathname)
   if(!cached)return fetch(request)
   if(url.pathname.startsWith('/assets/'))return cached
   try{
    const fresh=await fetch(request)
    if(fresh.ok)return fresh
   }catch{}
   return cached
  })())
 })
}
export async function buildOffline(assets){
 const items=new Set(['/favicon.ico','/favicon-96.png','/petal.svg','/apple-touch-icon.png','/site.webmanifest','/paper.svg','/folder.svg'])
 const routes=['/protect-pdf/','/unlock-pdf/','/remove-aadhaar-pdf-password/']
 for(const slug of routes){
  items.add(slug);items.add('/hi'+slug)
  for(const lang of ['en','hi'])items.add('/diagrams/'+lang+slug.slice(0,-1)+'.svg')
 }
 const pick=async file=>{
  const path='/assets/'+file
  if(items.has(path)||!assets.includes(file))return
  items.add(path)
  if(!file.endsWith('.js'))return
  const js=await fs.readFile('dist'+path,'utf8')
  for(const match of js.matchAll(/(?:from|import)\s*["']\.\/([^"']+\.js)["']/g))await pick(match[1])
 }
 for(const f of assets){
  if(/\.(?:css|woff2)$/.test(f)||/^(?:index|ProductPage|FlowDesk|pdf|pdfOps|PDFButton|pdf\.worker\.min|qpdf(?:\.worker)?)-.*\.(?:m?js|wasm)$/.test(f))await pick(f)
 }
 const paths=[...items].sort(),hash=createHash('sha256')
 for(const path of paths)hash.update(path).update(await fs.readFile('dist'+path+(path.endsWith('/')?'index.html':'')))
 const key='filepetal-pdf-v'+hash.digest('hex').slice(0,16)
 await fs.writeFile('dist/pdf-offline.js','('+pdfOffline.toString()+')('+JSON.stringify(key)+','+JSON.stringify(paths)+')\n')
}
