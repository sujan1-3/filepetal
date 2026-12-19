import {FFmpeg} from '@ffmpeg/ffmpeg'
import {stem,type Output} from './catalog'
import {fail,InputError} from './engine'
import {each,type RunContext} from './JobDesk'
export type ClipOptions={mb:number,edge:number,mute:boolean,seconds:number,start:number,rate:number,width:number}
export async function clips(id:string,files:File[],o:ClipOptions,ctx:RunContext):Promise<Output[]>{
 const {t,signal,status}=ctx
 const gif=id==='mp4-to-gif',targeted=id==='compress-video-for-whatsapp'
 const ff=new FFmpeg(),root=location.origin+'/media/'
 status(t('Loading the local video engine (32 MB)…','वीडियो इंजन लोड हो रहा है (32 MB)…'))
 const stop=()=>ff.terminate()
 signal.addEventListener('abort',stop,{once:true})
 const invalid=t('Could not convert the video. Try a shorter, unprotected clip with a common video codec.','वीडियो नहीं बदला। सामान्य कोडेक वाली छोटी क्लिप चुनें जिस पर कॉपी सुरक्षा न हो।')
 try{
  await ff.load({coreURL:root+'ffmpeg-core.js',wasmURL:root+'ffmpeg-core.wasm'},{signal})
  return await each(files,ctx,async(f,i)=>{
   if(!/\.(mp4|mov|m4v|webm)$/i.test(f.name))return fail(t('Choose MP4, MOV, M4V or WebM.','MP4, MOV, M4V या WebM चुनें।'))
   if(f.size>=1900000000)return fail(t('This video exceeds the in-memory video engine. Trim it first.','वीडियो बहुत बड़ा है। पहले इसे छोटा करें।'))
   const input='input.'+f.name.split('.').at(-1)!.toLowerCase(),out=gif?'clip.gif':'clip.mp4'
   const busy=(percent:number)=>status((i+1)+' / '+files.length+' · '+Math.min(99,Math.max(0,Math.round(percent)))+'% · '+f.name)
   let duration=0
   const log=({time}:{time:number})=>{if(duration>0&&Number.isFinite(time))busy(time/10000/duration)}
   ff.on('progress',log)
   try{
    await ff.writeFile(input,new Uint8Array(await f.arrayBuffer()),{signal})
    const rc=await ff.ffprobe(['-v','error','-show_entries','format=duration:stream=codec_type,width,height,duration','-of','json',input,'-o','info.json'],-1,{signal})
    // Core 0.12.10 may leave ret at -1 after a successful ffprobe.
    // Always validate the JSON and streams before using any media metadata.
    if(rc>0)return fail(invalid)
    const probe=JSON.parse(await ff.readFile('info.json','utf8') as string)
    const video=probe.streams?.find((s:{codec_type:string})=>s.codec_type==='video')
    if(!video)return fail(t('No video track found.','वीडियो ट्रैक नहीं मिला।'))
    const sound=!o.mute&&probe.streams.some((s:{codec_type:string})=>s.codec_type==='audio')
    duration=Number(probe.format?.duration)||Number(video.duration)
    if(!(duration>0&&Number.isFinite(duration)))return fail(t('No readable duration. Re-export this clip and try again.','वीडियो की अवधि नहीं मिली। क्लिप फिर से सेव करके कोशिश करें।'))
    const exec=async(args:string[],type:string)=>{
     signal.throwIfAborted()
     busy(0)
     const code=await ff.exec(['-hide_banner','-loglevel','error','-threads','1',...args,out],-1,{signal})
     if(code!==0)return fail(invalid)
     const data=await ff.readFile(out,'binary',{signal})
     if(!(data instanceof Uint8Array)||data.length<42)return fail(invalid)
     const header=new TextDecoder().decode(data.slice(0,12))
     if(gif?!header.startsWith('GIF'):!header.includes('ftyp'))return fail(invalid)
     await ff.deleteFile(out)
     return new Blob([new Uint8Array(data)],{type})
    }
    if(gif){
     if(o.start>=duration)return fail(t('Start time is past the end of this clip.','आरंभ का समय क्लिप के बाद है।'))
     duration=Math.min(o.seconds,duration-o.start)
     const filter='fps='+o.rate+',scale='+o.width+':-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer'
     const blob=await exec(['-ss',String(o.start),'-t',String(duration),'-i',input,'-an','-filter_complex',filter,'-loop','0'],'image/gif')
     return {blob,name:stem(f.name)+'.gif',info:o.width+' px · '+o.rate+' fps · '+Number(duration.toFixed(2))+' s'}
    }
    const budget=Math.floor(o.mb*1000000)
    const audio=sound?Math.min(96,Math.max(32,Math.floor(budget*.001/duration))):0
    const avg=budget*.008/duration-audio
    const targetError=t('This size is too small for the video. Increase MB, remove audio or trim the clip.','इस वीडियो के लिए साइज़ बहुत छोटा है। MB बढ़ाएँ, ऑडियो हटाएँ या क्लिप काटें।')
    if(targeted&&avg<30)return fail(targetError)
    let bitrate=Math.min(Math.floor(avg*.88),6500)
    for(let pass=0;pass<(targeted?4:1);pass++){
     const edge=targeted?Math.min(o.edge,bitrate<200?480:bitrate<450?640:bitrate<1000?960:o.edge):o.edge
     const ratio=Math.min(1,edge/Math.max(video.width,video.height))
     const vf='scale=trunc(iw*'+ratio+'/2)*2:trunc(ih*'+ratio+'/2)*2:flags=bicubic,setsar=1'
     const codec=targeted?['-b:v',bitrate+'k','-maxrate',bitrate+'k','-bufsize',bitrate*2+'k','-crf','24']:['-crf','21']
     const blob=await exec(['-i',input,'-map','0:v:0',...(sound?['-map','0:a:0?','-c:a','aac','-b:a',audio+'k']:['-an']),'-map_metadata','-1','-c:v','libx264','-threads','1','-preset','ultrafast','-pix_fmt','yuv420p','-vf',vf,...codec,'-movflags','+faststart'],'video/mp4')
     if(!targeted||blob.size<budget){
      if(targeted&&blob.size>=f.size&&f.size<budget&&/\.mp4$/i.test(f.name)&&!o.mute&&Math.max(video.width,video.height)<=o.edge){
       return {blob:f,name:stem(f.name)+'-original.mp4',info:t('Original already fits. Re-encoding was larger.','मूल फ़ाइल सीमा में है। दोबारा बनाने पर बड़ी थी।')}
      }
      return {blob,name:stem(f.name)+(targeted?'-compressed':'-converted')+'.mp4',info:(targeted?'✓ < '+o.mb+' MB · ':'')+'H.264'+(sound?' + AAC':'')}
     }
     bitrate=Math.floor(bitrate*budget/blob.size*.76)
     if(bitrate<25)break
    }
    return fail(targetError)
   }catch(e){
    if(e instanceof InputError)throw e
    return fail(invalid)
   }finally{
    ff.off('progress',log)
    if(ff.loaded)for(const p of [input,'info.json',out])await ff.deleteFile(p).catch(()=>{})
   }
  })
 }finally{
  signal.removeEventListener('abort',stop)
  ff.terminate()
 }
}
