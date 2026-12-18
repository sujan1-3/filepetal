import qrcode from 'qrcode-generator'
import type {Local} from './catalog'

// Render locally. The content comes only from the catalog and numeric settings.
export async function drawCard(canvas:HTMLCanvasElement,url:string,title:string,detail:string,t:Local){
 const logo=new Image()
 logo.src='/petal.svg'
 await Promise.all([logo.decode(),document.fonts.ready])
 const qr=qrcode(0,'M')
 qr.addData(url,'Byte')
 qr.make()
 const count=qr.getModuleCount()
 canvas.width=1080
 canvas.height=1350
 const g=canvas.getContext('2d')!
 const paint=g.createLinearGradient(0,0,780,1380)
 paint.addColorStop(0,'#f4f1ff')
 paint.addColorStop(.62,'#e5deff')
 paint.addColorStop(1,'#c9eeff')
 g.fillStyle=paint
 g.fillRect(0,0,1080,1350)
 const ink='#201939',violet='#5632c8'
 function label(text:string,y:number,px:number,color=ink,weight=700,x=540,width=956){
   g.font=weight+' '+px+'px "DM Sans Variable","Noto Sans Devanagari Variable",sans-serif'
   g.textAlign='center'
   g.fillStyle=color
   g.fillText(text,x,y,width)
 }
 function bloom(x:number,y:number,r:number,rotate:number){
   g.save()
   g.translate(x,y)
   g.rotate(rotate)
   g.globalAlpha=.085
   g.drawImage(logo,-r,-r,r*2,r*2)
   g.restore()
 }
 bloom(42,370,280,.32)
 bloom(1050,937,310,-.27)
 g.drawImage(logo,389,71,62,62)
 label('FilePetal',121,53,ink,800,582)
 label(title,249,title.length>30?52:71,ink,800)
 label(detail||t('Free tools  ·  No sign-up','मुफ़्त टूल  ·  बिना साइन अप'),326,43,violet,650)
 g.fillStyle='white'
 g.beginPath()
 g.roundRect(166,379,748,748,68)
 g.fill()
 const side=Math.floor(712/(count+8))
 const startX=Math.round(540-side*count/2),startY=Math.round(753-side*count/2)
 g.fillStyle='#1e163a'
 for(let row=0;row<count;row++){
   for(let col=0;col<count;col++)if(qr.isDark(row,col))g.fillRect(startX+col*side,startY+row*side,side,side)
 }
 label(new URL(url).hostname,1228,57,ink,800)
 label(t('Scan to open  ·  Files stay on your device','स्कैन करके खोलें  ·  फ़ाइलें आपके डिवाइस पर रहती हैं'),1290,33,'#433a68',550)
}
