// Only used with freshly encoded canvas JPEGs. Keep APP0/APP1 headers first.
// Empty JPEG comments change the file length without modifying the scan data.
export async function extendJpeg(encoded:Blob,bytes:number){
 const gap=bytes-encoded.size
 if(!Number.isSafeInteger(bytes)||gap<0||bytes>10_240_000||encoded.type!=='image/jpeg')throw Error('Invalid JPG size')
 if(!gap)return encoded
 const header=new Uint8Array(await encoded.slice(0,65542).arrayBuffer())
 if(header[0]!==0xff||header[1]!==0xd8||header[2]!==0xff)throw Error('Invalid JPG')
 const offset=header[3]===0xe0||header[3]===0xe1?4+header[4]*256+header[5]:2
 if(header[offset]!==0xff)throw Error('Invalid JPG header')
 const padding=new Uint8Array(gap).fill(0x20)
 let pos=0
 while(gap-pos>=5){
   // Maximum comment payload is 65533 bytes. Leave room for the marker and length.
   const segment=Math.min(65537,gap-pos)
   padding.set([0xff,0xfe,(segment-2)>>8,(segment-2)&255],pos)
   pos+=segment
 }
 // JPEG permits FF fill bytes immediately before a marker.
 padding.fill(0xff,pos)
 return new Blob([encoded.slice(0,offset),padding,encoded.slice(offset)],{type:'image/jpeg'})
}

export async function jpgWithDensity(blob:Blob,dpi:number){
 const bytes=new Uint8Array(await blob.slice(0,18).arrayBuffer())
 // JFIF stores the density unit at offset 13 when APP0 immediately follows the SOI.
 if(bytes[0]!==255||bytes[1]!==216)throw Error()
 if(bytes[2]===255&&bytes[3]===224&&String.fromCharCode(...bytes.slice(6,10))==='JFIF'){
   const view=new DataView(bytes.buffer)
   view.setUint8(13,1);view.setUint16(14,dpi);view.setUint16(16,dpi)
   return new Blob([bytes,blob.slice(18)],{type:'image/jpeg'})
 }
 const head=Uint8Array.of(255,216,255,224,0,16,74,70,73,70,0,1,2,1,dpi>>8,dpi&255,dpi>>8,dpi&255,0,0)
 return new Blob([head,blob.slice(2)],{type:'image/jpeg'})
}
