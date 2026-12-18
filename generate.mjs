import fs from 'node:fs/promises'
import sharp from 'sharp'
import {lastModified} from './search-releases.mjs'
import {gunzipSync} from 'node:zlib'
import {illustration,photoCard,samplePortrait} from './utility-illustrations.mjs'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
const origin = new URL(process.env.PUBLIC_ORIGIN || 'https://filepetal.online').origin
const server = await createServer({server:{middlewareMode:true,hmr:false},appType:'custom',optimizeDeps:{noDiscovery:true}})
try {
 const { App }=await server.ssrLoadModule('/src/App.tsx')
 const { translate,catalog,pathFor }=await server.ssrLoadModule('/src/catalog.ts')
 const {pageData}=await server.ssrLoadModule('/src/seo.ts')
 const {directory}=await server.ssrLoadModule('/src/exams.ts')
 const {guideSlugs}=await server.ssrLoadModule('/src/lessons.ts')
 const {hubIds}=await server.ssrLoadModule('/src/collections.ts')
 const {countries,artName,spec,bounds}=await server.ssrLoadModule('/src/countries.ts')
 const template=await fs.readFile('dist/index.html','utf8')
 const assets=await fs.readdir('dist/assets')
 const releaseDay=new Date(Date.now()+19800000).toISOString().slice(0,10)
 const urls=[]
 await sharp('public/petal.svg').resize(96,96).png().toFile('dist/favicon-96.png')
 await sharp('public/petal.svg').resize(144,144).extend({top:18,bottom:18,left:18,right:18,background:'white'}).flatten({background:'white'}).png().toFile('dist/apple-touch-icon.png')
 await fs.mkdir('dist/diagrams',{recursive:true})
 await sharp(Buffer.from(samplePortrait())).png().toFile('dist/diagrams/sample-portrait.png')
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
 for(const lang of ['en','hi']){
  const t=translate(lang),list=catalog(t),regions=countries(t)
  await fs.mkdir('dist/diagrams/'+lang,{recursive:true})
  for(const slug of ['',...list.map(a=>a.id),...hubIds,...guideSlugs,'exams',...directory(t).map(e=>'exams/'+e.id),'studio',...regions.map(c=>'passport-photo/'+c.id)]){
   const country=regions.find(c=>'passport-photo/'+c.id===slug)
   const path=pathFor(lang,slug)
   const img=artName(slug,lang),jpg=img.replace(/svg$/,'png')
   const first=country?.list[0]
   const svg=country?photoCard(country,first,lang,spec(first,t),bounds(first)):illustration(slug,lang)
   await fs.writeFile('dist'+img,svg)
   // Reuse a local QA render only when the entire source illustration is identical.
   let reused=false
   if(process.env.FILEPETAL_REUSE_DIAGRAMS==='1'){
     const prev='.qa/previous-diagrams/'+lang+'/'+img.split('/').at(-1)
     if(await fs.readFile(prev,'utf8').catch(()=>null)===svg){
       const png=prev.replace(/svg$/,'png')
       const meta=await sharp(png).metadata().catch(()=>null)
       if(meta?.width===1200&&meta.height===630){await fs.copyFile(png,'dist'+jpg);reused=true}
     }
   }
   if(!reused)await sharp(Buffer.from(svg)).resize(1200,630).png({palette:true,quality:92}).toFile('dist'+jpg)
   const data=pageData(origin,lang,slug)
   const title=escape(data.title),desc=escape(data.description),schema=data.schema
   const body=renderToString(createElement(App,{initialPath:path}))
   const fonts=assets.filter(x=>x.endsWith('.woff2')&&(x.startsWith('dm-sans-latin-wght-normal-')||lang==='hi'&&x.startsWith('noto-sans-devanagari-devanagari-wght-normal-'))).map(x=>'<link rel="preload" href="/assets/'+x+'" as="font" type="font/woff2" crossorigin/>')
   const tags=[...fonts,'<title>'+title+'</title>','<meta name="description" content="'+desc+'"/>','<meta property="og:title" content="'+title+'"/>','<meta property="og:description" content="'+desc+'"/>','<link rel="canonical" href="'+origin+path+'"/>',...['en','hi','x-default'].map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+origin+pathFor(l,slug)+'"/>')].join('\n  ')
   const extra=['<meta property="og:image" content="'+origin+jpg+'"/>','<meta property="og:image:width" content="1200"/>','<meta property="og:image:height" content="630"/>','<meta property="og:image:alt" content="'+title+'"/>','<meta property="og:url" content="'+origin+path+'"/>','<meta property="og:type" content="website"/>','<meta property="og:site_name" content="FilePetal"/>','<meta name="twitter:card" content="summary_large_image"/>','<meta name="robots" content="max-image-preview:large"/>','<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>'].join('\n  ')
   const html=template.replace('lang="en"','lang="'+lang+'" data-release-day="'+releaseDay+'"').replace('<title>FilePetal</title>',tags+'\n  '+extra).replace('<div id="root"></div>',()=>'<div id="root">'+body+'</div>')
   await fs.mkdir('dist'+path,{recursive:true})
   await fs.writeFile('dist'+path+'index.html',html)
   const media=[...new Set([jpg,...Array.from(body.matchAll(/<img [^>]*?src="(\/[^"]+)"/g),m=>m[1]).filter(a=>!a.endsWith('petal.svg'))])]
   urls.push('<url><loc>'+origin+path+'</loc><lastmod>'+lastModified(slug)+'</lastmod>'+media.map(a=>'<image:image><image:loc>'+origin+a+'</image:loc></image:image>').join('')+'</url>')
  }
 }
 await fs.writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+urls.join('\n')+'\n</urlset>')
 await fs.writeFile('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n')
 await fs.writeFile('dist/404.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>FilePetal</title><main style="font:18px system-ui;text-align:center;margin:25vh auto"><h1>Page not found</h1><a href="/">All tools</a> · <a href="/hi/">सभी टूल</a></main></html>')
 for (const dir of ['cmaps','standard_fonts','wasm','iccs']) await fs.cp('node_modules/pdfjs-dist/'+dir,'dist/reader/'+dir,{recursive:true})
 await fs.mkdir('dist/ocr',{recursive:true})
 await fs.copyFile('node_modules/tesseract.js/dist/worker.min.js','dist/ocr/worker.min.js')
 for(const variant of ['','-simd','-relaxedsimd']){
   const file='tesseract-core'+variant+'-lstm.wasm.js'
   await fs.copyFile('node_modules/tesseract.js-core/'+file,'dist/ocr/'+file)
 }
 for(const lang of ['eng','hin']){
   const data=await fs.readFile('node_modules/@tesseract.js-data/'+lang+'/4.0.0_best_int/'+lang+'.traineddata.gz')
   await fs.writeFile('dist/ocr/'+lang+'.traineddata',gunzipSync(data))
 }
 await fs.mkdir('dist/licenses',{recursive:true})
 for(const pkg of ['docx','docx-to-pdf-wasm','pptx-browser','pptxgenjs','@e965/xlsx','jszip','nanoid','@fontsource-variable/dm-sans','@fontsource-variable/noto-sans-devanagari','pdfjs-dist','pdf-lib','fflate','react','react-dom','scheduler','lucide-react','@pdf-lib/standard-fonts','@pdf-lib/upng','pako','tslib','exifr','tesseract.js','tesseract.js-core','heic-to','wasm-feature-detect','@tesseract.js-data/eng','@tesseract.js-data/hin']){
  const p='node_modules/'+pkg
  const license=(await fs.readdir(p)).find(f=>/^licen[sc]e(\.md|\.txt)?$/i.test(f))
  if(license)await fs.copyFile(p+'/'+license,'dist/licenses/'+pkg.replaceAll('/','_')+'.txt')
 }
 await fs.writeFile('dist/licenses/sources.txt','FilePetal uses heic-to 1.6.7 under LGPL-3.0 (https://github.com/hoppergee/heic-to, https://registry.npmjs.org/heic-to/-/heic-to-1.6.7.tgz), built on libheif (https://github.com/strukturag/libheif). The HEIC module is loaded separately for conversion. Tesseract.js and the English and Hindi OCR data come from https://github.com/naptha/tesseract.js and https://github.com/tesseract-ocr/tessdata_fast (Apache 2.0).')
 console.log('Prepared '+urls.length+' static pages with local fonts, PDF support files and license notices.')
} finally {await server.close()}
