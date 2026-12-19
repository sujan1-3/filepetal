import {writeFile} from 'node:fs/promises'
import sharp from 'sharp'

// Use one vector source for browser tabs, saved shortcuts and install icons.
export async function writeIcons(){
 const source='public/petal.svg'
 const png=n=>sharp(source).resize(n,n).png().toBuffer()
 const sizes=[16,32,48],images=await Promise.all(sizes.map(png))
 const header=Buffer.alloc(6+16*sizes.length)
 header.writeUInt16LE(1,2)
 header.writeUInt16LE(sizes.length,4)
 let offset=header.length
 for(const [i,image] of images.entries()){
   const at=6+16*i
   header[at]=header[at+1]=sizes[i]
   header.writeUInt16LE(1,at+4)
   header.writeUInt16LE(32,at+6)
   header.writeUInt32LE(image.length,at+8)
   header.writeUInt32LE(offset,at+12)
   offset+=image.length
 }
 await writeFile('dist/favicon.ico',Buffer.concat([header,...images]))
 await writeFile('dist/favicon-96.png',await png(96))
 const padded=async (name,n,pad)=>{
   const background='#ffffff'
   await sharp(source).resize(n,n).extend({top:pad,bottom:pad,left:pad,right:pad,background})
    .flatten({background}).png().toFile('dist/'+name)
 }
 await padded('apple-touch-icon.png',144,18)
 await padded('maskable-512.png',320,96)
 const icons=[]
 for(const n of [192,512]){
   const src='/icon-'+n+'.png'
   await writeFile('dist'+src,await png(n))
   icons.push({src,type:'image/png',sizes:n+'x'+n,purpose:'any'})
 }
 icons.push({src:'/maskable-512.png',type:'image/png',sizes:'512x512',purpose:'maskable'})
 await writeFile('dist/site.webmanifest',JSON.stringify({
  id:'/',name:'FilePetal – PDF and image tools',short_name:'FilePetal',start_url:'/',scope:'/',display:'browser',
  background_color:'#ffffff',theme_color:'#ffffff',icons
 }))
}
