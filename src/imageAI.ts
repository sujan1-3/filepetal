import {type Local,stem} from './catalog'
import {pen,encode,fail} from './engine'
import {each,type RunContext} from './JobDesk'

function surface(w:number,h:number,t:Local){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 const g=c.getContext('2d')
 if(!g||c.width!==w||c.height!==h)return fail(t('This image exceeds the canvas size supported by this browser.','इस ब्राउज़र में इतनी बड़ी इमेज नहीं बन सकती।'))
 // Some browsers silently return a zero-filled canvas beyond their bitmap limit.
 g.fillStyle='#fff';g.fillRect(w-1,h-1,1,1)
 if(g.getImageData(w-1,h-1,1,1).data[3]!==255)return fail(t('Choose a smaller image or a lower scale.','छोटी इमेज या कम स्केल चुनें।'))
 g.clearRect(w-1,h-1,1,1)
 return c
}
type Background='white'|'blue'|'transparent'
export async function removeBackground(files:File[],bg:Background,ctx:RunContext,object=false){
 const {t,signal,status}=ctx
 status(object?t('Loading object model…','ऑब्जेक्ट मॉडल खुल रहा है…'):t('Loading portrait model…','पोर्ट्रेट मॉडल खुल रहा है…'))
 const ort=await import('onnxruntime-web/wasm')
 ort.env.wasm.wasmPaths=location.origin+'/models/'
 ort.env.wasm.numThreads=1
 const session=await ort.InferenceSession.create(object?'/models/u2netp.onnx':'/models/modnet-int8.onnx',{executionProviders:['wasm']})
 try{
  return await each(files,ctx,async f=>{
   const img=await createImageBitmap(f)
   try{
    const {width:W,height:H}=img
    const k=512/Math.max(W,H),w=object?320:Math.max(32,Math.round(W*k/32)*32),h=object?320:Math.max(32,Math.round(H*k/32)*32)
    const small=surface(w,h,t),g=pen(small)
    g.fillStyle='#fff';g.fillRect(0,0,w,h)
    g.imageSmoothingQuality='high';g.drawImage(img,0,0,w,h)
    const pixels=g.getImageData(0,0,w,h),rgb=pixels.data,n=w*h
    const input=new Float32Array(n*3)
    const mean=[.485,.456,.406],std=[.229,.224,.225]
    let peak=1
    if(object)for(let j=0;j<rgb.length;j+=4)peak=Math.max(peak,rgb[j],rgb[j+1],rgb[j+2])
    for(let i=0;i<n;i++)for(let ch=0;ch<3;ch++)input[i+n*ch]=object?(rgb[i*4+ch]/peak-mean[ch])/std[ch]:rgb[i*4+ch]/127.5-1
    signal.throwIfAborted()
    const tensor=new ort.Tensor('float32',input,[1,3,h,w])
    try{
     const result=await session.run({[session.inputNames[0]]:tensor})
     try{
      const mask=result[session.outputNames[0]].data as Float32Array
      if(mask.length!==n)return fail(t('The portrait mask could not be read.','पोर्ट्रेट मास्क पढ़ा नहीं जा सका।'))
      let count=0,lo=0,hi=1
      if(object){
       lo=1;hi=0
       for(const v of mask){lo=Math.min(lo,v);hi=Math.max(hi,v)}
       if(hi-lo<.03)return fail(t('Try a picture with a clearer foreground.','साफ़ किनारों वाली दूसरी फ़ोटो लें।'))
      }
      for(let i=0;i<n;i++){
       const alpha=(mask[i]-lo)/(hi-lo)
       if(alpha>.45)count++
       rgb[i*4+3]=alpha<.025?0:alpha>.975?255:Math.round(alpha*255)
      }
      if(!count)return fail(t('No clear subject found. Try a closer picture or change the subject setting.','मुख्य आकृति नहीं मिली। पास से ली हुई फ़ोटो या दूसरी सेटिंग चुनें।'))
     }finally{for(const v of Object.values(result))v.dispose()}
    }finally{tensor.dispose()}
    signal.throwIfAborted()
    g.putImageData(pixels,0,0)
    const c=surface(W,H,t),out=pen(c)
    out.drawImage(img,0,0)
    out.globalCompositeOperation='destination-in'
    out.imageSmoothingQuality='high'
    out.drawImage(small,0,0,W,H);small.width=0
    if(bg!=='transparent'){
     out.globalCompositeOperation='destination-over'
     out.fillStyle=bg==='white'?'#fff':'#c0dff6'
     out.fillRect(0,0,W,H)
    }
    out.globalCompositeOperation='source-over'
    const blob=await encode(c,bg==='transparent'?'png':'jpeg',.97)
    c.width=0
    return {name:stem(f.name)+'-'+bg+(bg==='transparent'?'.png':'.jpg'),blob,info:W+' × '+H+' px'}
   }finally{img.close()}
  })
 }finally{await session.release()}
}
export async function upscale(files:File[],scale:number,ctx:RunContext){
 const {signal,status,t}=ctx
 status(t('Preparing upscaling model…','स्केल मॉडल तैयार हो रहा है…'))
 const tf=await import('@tensorflow/tfjs')
 const wasm=await import('@tensorflow/tfjs-backend-wasm')
 if(tf.getBackend()!=='wasm'){
  wasm.setWasmPaths('/models/')
  await tf.setBackend('wasm').catch(()=>tf.setBackend('cpu'))
 }
 await tf.ready()
 const model=await tf.loadLayersModel('/models/x'+scale+'/model.json')
 try{
  return await each(files,ctx,async(f,index)=>{
   const img=await createImageBitmap(f)
   try{
    const W=img.width,H=img.height
    if(W*H*scale*scale>64000000||Math.max(W,H)*scale>16384)fail(t('This output would exceed 64 MP or 16,384 px on one side. Try 2× or crop first.','आउटपुट 64 MP या 16,384 px से बड़ा होगा। 2× चुनें या पहले क्रॉप करें।'))
    const result=surface(W*scale,H*scale,t),g=pen(result)
    // Each tile has context from its neighbours. Keep only the central prediction.
    const side=96,border=14,total=Math.ceil(W/side)*Math.ceil(H/side)
    let i=0
    for(let y=0;y<H;y+=side)for(let x=0;x<W;x+=side){
     signal.throwIfAborted()
     status((index+1)+' / '+files.length+' · '+Math.round(i++*100/total)+'% · '+f.name)
     const x0=Math.max(0,x-border),y0=Math.max(0,y-border),w=Math.min(W-x,side),h=Math.min(H-y,side)
     const tw=Math.min(W,x+w+border)-x0,th=Math.min(H,y+h+border)-y0
     const tile=surface(tw,th,t),source=pen(tile)
     source.fillStyle='#fff';source.fillRect(0,0,tw,th);source.drawImage(img,-x0,-y0)
     const output=tf.tidy(()=>{
      const input=tf.browser.fromPixels(tile).toFloat().div(255).expandDims(0)
      const prediction=model.predict(input) as import('@tensorflow/tfjs').Tensor4D
      return prediction.slice([0,(y-y0)*scale,(x-x0)*scale,0],[1,h*scale,w*scale,3]).clipByValue(0,1).mul(255)
     })
     tile.width=0
     try{
      const rgb=await output.data(),image=g.createImageData(w*scale,h*scale)
      for(let p=0,j=0;p<rgb.length;p+=3,j+=4){
       image.data[j]=rgb[p];image.data[j+1]=rgb[p+1];image.data[j+2]=rgb[p+2];image.data[j+3]=255
      }
      g.putImageData(image,x*scale,y*scale)
     }finally{output.dispose()}
     if(i<total)await new Promise(resolve=>setTimeout(resolve,0))
    }
    const blob=await encode(result,'png')
    result.width=0
    return {name:stem(f.name)+'-'+scale+'x.png',blob,info:W+' × '+H+' → '+W*scale+' × '+H*scale+' px'}
   }finally{img.close()}
  })
 }finally{model.dispose()}
}
