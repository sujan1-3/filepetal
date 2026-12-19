import createModule from '@neslinesli93/qpdf-wasm'
import wasmUrl from '@neslinesli93/qpdf-wasm/dist/qpdf.wasm?url'

type Work={data:ArrayBuffer,op:'protect'|'unlock'|'repair'|'optimize',password:string}
self.onmessage=async(e:MessageEvent<Work>)=>{
 const {op,password,data}=e.data
 try{
  const options={locateFile:()=>wasmUrl,noInitialRun:true,print:()=>{},printErr:()=>{}}
  const mod=await createModule(options)
  const fs=mod.FS as typeof mod.FS&{writeFile(path:string,data:Uint8Array):void}
  fs.writeFile('/in.pdf',new Uint8Array(data))
  // A fresh worker owns the memory filesystem for one operation. No shell, disk or logs.
  const owner=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')
  const args=op==='protect'?['--encrypt',password,owner,'256','--']:
   op==='unlock'?['--password='+password,'--decrypt']:
   op==='optimize'?['--object-streams=generate','--recompress-flate','--compression-level=9']:
   ['--object-streams=generate','--stream-data=preserve']
  const status=mod.callMain([...args,'/in.pdf','/out.pdf'])
  if(status!==0&&status!==3)throw Error()
  const bytes=new Uint8Array(fs.readFile('/out.pdf'))
  if(bytes.length<8)throw Error()
  self.postMessage({output:bytes.buffer,warning:status===3},{transfer:[bytes.buffer]})
 }catch{self.postMessage({error:true})}
}
