import type {Local,ID} from './catalog'
export const defaults={range:'',mode:'editable',gap:14,separate:true,recognize:true,paper:'A4',landscape:true,header:true,sheet:'',quality:1800}
export type Settings=typeof defaults
export type Job={id:ID,t:Local,file:File,o:Settings,progress:(s:string)=>void,signal:AbortSignal}
export function step(j:Job,n:number,total:number){j.signal.throwIfAborted();j.progress(n+' / '+total)}
export const mimes:Record<string,string>={
 docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
 pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',
 xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
}
export const bytes=(b:Uint8Array|ArrayBuffer)=>new Uint8Array(b)
export const fileOf=(data:Uint8Array|ArrayBuffer|Blob,name:string,ext:string)=>new File([data instanceof Blob?data:bytes(data)],name+'.'+ext,{type:mimes[ext]})
