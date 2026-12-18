import {PDFDocument} from 'pdf-lib'
import {type Job,type Options,type Point,addCanvas,step,pdf,paper,photo} from './labCore'
import {type Local,type Output,stem} from './catalog'
import {encode,pen,box,openImage,fail} from './engine'

export function flatten(input:HTMLCanvasElement,o:Options,t:Local){
 const pts=o.points.map(p=>({x:p.x*(input.width-1),y:p.y*(input.height-1)}))
 const [a,b,c,d]=pts,dist=(p:Point,q:Point)=>Math.hypot(p.x-q.x,p.y-q.y)
 for(let i=0;i<4;i++){
  const p=pts[i],q=pts[(i+1)%4],r=pts[(i+2)%4]
  if((q.x-p.x)*(r.y-q.y)-(q.y-p.y)*(r.x-q.x)<5)fail(t('Place the corners clockwise without crossing.','कोने घड़ी की दिशा में रखें। रेखाएँ आपस में न काटें।'))
 }
 const w=Math.max(2,Math.round(Math.max(dist(a,b),dist(c,d)))+1),h=Math.max(2,Math.round(Math.max(dist(a,d),dist(b,c)))+1)
 const out=box(w,h,t),p=pen(out),image=p.createImageData(w,h),pixels=image.data
 const src=pen(input).getImageData(0,0,input.width,input.height).data
 // Map a unit square onto the four source corners, then sample bilinearly.
 const x1=b.x-c.x,x2=d.x-c.x,x3=a.x-b.x+c.x-d.x,y1=b.y-c.y,y2=d.y-c.y,y3=a.y-b.y+c.y-d.y
 const den=x1*y2-x2*y1,g=(x3*y2-x2*y3)/den,k=(x1*y3-x3*y1)/den,stride=input.width*4
 for(let row=0;row<h;row++){
  const v=row/(h-1)
  for(let col=0;col<w;col++){
   const u=col/(w-1),z=1+g*u+k*v
   const x=Math.max(0,Math.min(input.width-1.00001,(a.x+((1+g)*b.x-a.x)*u+((1+k)*d.x-a.x)*v)/z))
   const y=Math.max(0,Math.min(input.height-1.00001,(a.y+((1+g)*b.y-a.y)*u+((1+k)*d.y-a.y)*v)/z))
   const at=4*(row*w+col),base=Math.floor(y)*stride+Math.floor(x)*4,fx=x%1,fy=y%1
   for(let ch=0;ch<3;ch++){
    const q=base+ch
    pixels[at+ch]=(1-fy)*((1-fx)*src[q]+fx*src[q+4])+fy*((1-fx)*src[q+stride]+fx*src[q+stride+4])
   }
   pixels[at+3]=255
  }
 }
 p.putImageData(image,0,0)
 if(o.tone==='color')return out
 const bg=box(32,32,t),ctx=pen(bg)
 ctx.drawImage(out,0,0,32,32)
 p.filter='blur('+Math.max(1,w/45)+'px)';p.drawImage(bg,0,0,w,h);p.filter='none'
 const light=p.getImageData(0,0,w,h).data
 for(let i=0;i<pixels.length;i+=4){
  const gray=.299*pixels[i]+.587*pixels[i+1]+.114*pixels[i+2]
  const ref=Math.max(80,.299*light[i]+.587*light[i+1]+.114*light[i+2])
  const value=(gray*248/ref-170)*1.24+170
  pixels[i]=pixels[i+1]=pixels[i+2]=o.tone==='bw'?value<o.threshold?0:255:o.tone==='gray'?gray:value
 }
 p.putImageData(image,0,0)
 return out
}
export async function scan(j:Job){
 const {files,t,o}=j,src=await photo(files[0],t,3000,true),c=flatten(src,o,t)
 src.width=0
 const d=await PDFDocument.create(),[w,h]=paper(o),k=Math.min((w-20)/c.width,(h-20)/c.height)
 const blob=await encode(c,'jpeg',.96),image=await d.embedJpg(await blob.arrayBuffer())
 d.addPage([w,h]).drawImage(image,{x:(w-k*c.width)/2,y:(h-k*c.height)/2,width:k*c.width,height:k*c.height})
 return [await pdf(d,'scan',t),{blob,name:'scan.jpg',info:c.width+' × '+c.height}]
}
export async function contacts(j:Job){
 const {o,t,files}=j,d=await PDFDocument.create(),[w,h]=paper(o)
 const cols=o.cols,rows=o.rows,per=cols*rows
 if(!Number.isInteger(cols)||!Number.isInteger(rows)||cols<1||cols>6||rows<1||rows>8)fail(t('Choose 1–6 columns and 1–8 rows.','1–6 कॉलम और 1–8 पंक्तियाँ चुनें।'))
 for(let start=0;start<files.length;start+=per){
  const c=box(Math.round(w*3),Math.round(h*3),t),g=pen(c)
  g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='#28243a'
  const top=o.title?174:76,cw=(c.width-120)/cols,ch=(c.height-top-96)/rows
  g.font='bold 46px sans-serif';g.fillText(o.title,78,100,c.width-160)
  g.textAlign='center';g.font='26px sans-serif'
  for(let i=0;i<per&&i+start<files.length;i++){
   const n=i+start,f=files[n],img=await openImage(f,t)
   step(j,n+1,files.length)
   const x=60+(i%cols+.5)*cw,y=top+Math.floor(i/cols)*ch
   const height=ch-(o.labels==='none'?24:70),k=Math.min((cw-36)/img.width,height/img.height)
   g.drawImage(img,x-img.width*k/2,y+(height-img.height*k)/2,k*img.width,k*img.height);img.close()
   if(o.labels!=='none')g.fillText(o.labels==='index'?String(n+1).padStart(2,'0'):f.name,x,y+height+35,cw-30)
  }
  g.fillText(String(d.getPageCount()+1),c.width/2,c.height-46)
  await addCanvas(d,c,w,h)
 }
 return [await pdf(d,'contact-sheet',t)]
}
async function tags(blob:Blob,t:Local){
 try{
  const exifr=await import('exifr'),data=await exifr.parse(blob,{tiff:true,exif:true,gps:true,xmp:true,iptc:true,icc:false})
  const fields=[data&&(data.latitude!=null||data.GPSLatitude!=null||data.GPSLongitude!=null)?'GPS':'',data&&(data.Make||data.Model||data.LensModel)?t('camera','कैमरा'):'',data&&(data.DateTimeOriginal||data.CreateDate)?t('date','तारीख'):'']
  return fields.filter(Boolean).join(', ')||(data&&Object.keys(data).length?t('other tags','अन्य टैग'):t('no EXIF detected','EXIF नहीं मिला'))
 }catch{return t('scan unavailable','जाँच उपलब्ध नहीं')}
}
export async function photos(j:Job){
 const {files,t,o,id}=j,results:Output[]=[]
 for(const [i,file] of files.entries()){
  step(j,i+1,files.length)
  const heic=id==='heic-to-jpg',ext=o.out==='jpeg'?'jpg':o.out
  const name=(!heic&&o.anon?'photo-'+String(i+1).padStart(2,'0'):stem(file.name)+(heic?'':'-clean'))+'.'+ext
  if(heic){
   const {heicTo}=await import('heic-to/csp')
   const blob=await heicTo({blob:file,type:('image/'+o.out) as 'image/jpeg',quality:o.quality/100})
   if(!blob||blob.type!=='image/'+o.out)fail(t('The browser could not convert this photo.','ब्राउज़र यह फ़ोटो नहीं बदल पाया।'))
   results.push({name,blob});continue
  }
  const before=await tags(file,t),img=await openImage(file,t)
  try{
   const c=box(img.width,img.height,t),g=pen(c)
   if(o.out==='jpeg'){g.fillStyle='white';g.fillRect(0,0,c.width,c.height)}
   g.drawImage(img,0,0)
   const blob=await encode(c,o.out,o.quality/100),after=await tags(blob,t)
   results.push({name,blob,info:t('Before · ','पहले · ')+before,notice:t('After · ','बाद में · ')+after})
   c.width=0
  }finally{img.close()}
 }
 return results
}
