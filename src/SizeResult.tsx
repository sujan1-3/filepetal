import {ArrowRight,CheckCircle2,XCircle} from 'lucide-react'
import {size,type Local} from './catalog'

// Size limits are inclusive. Some exam presets use a more conservative lower bound.
export type SizeLimit={max:number,min?:number,minUnit?:1000|1024,unit?:1000|1024}
export function sizeVerdict(bytes:number,{max,min=0,unit=1000,minUnit=unit}:SizeLimit,t:Local){
 const high=max*unit,low=min*minUnit
 const passed=bytes>=low&&bytes<=high
 const text=bytes>high?t('Over '+max+' KB',max+' KB से ज़्यादा'):
  bytes<low?t('Below the '+min+' KB minimum',min+' KB की न्यूनतम सीमा से कम'):
  low===high?t('Exactly '+max+' KB','ठीक '+max+' KB'):
  min?t('Within '+min+'–'+max+' KB',min+'–'+max+' KB की सीमा में'):
  bytes===high?t('At the '+max+' KB limit',max+' KB की सीमा पर'):t('Under '+max+' KB',max+' KB से कम')
 return {passed,text}
}

export function SizeResult({before,after,limit,t,total=false,attempt=false,inspection=false}:{
 before:number,after:number,limit?:SizeLimit,t:Local,total?:boolean,attempt?:boolean,inspection?:boolean
}){
 const verdict=limit&&sizeVerdict(after,limit,t)
 const fmt=(n:number)=>n.toLocaleString('en-US')+t(' bytes',' बाइट')
 const metric=(label:string,bytes:number)=><div className="size-metric">
  <span>{label}</span><strong>{limit?.unit===1024?Number((bytes/1024).toFixed(2))+' KB':size(bytes)}</strong><small>{fmt(bytes)}{limit?.unit===1024?' · 1,024 B/KB':''}</small>
 </div>
 return <div className="size-result" data-result={verdict?verdict.passed?'pass':'fail':'ready'} role="status">
  <div className="size-change">
   {inspection?metric(t('File size','फ़ाइल का साइज़'),before):<>
   {metric(total?t('Before · total','पहले · कुल'):t('Before','पहले'),before)}<ArrowRight aria-hidden="true"/>
   {metric(attempt?t('Attempt','प्रयास'):total?t('After · total','बाद में · कुल'):t('After','बाद में'),after)}</>}
  </div>
  {verdict&&<div className="size-verdict">
   {verdict.passed?<CheckCircle2 aria-hidden="true"/>:<XCircle aria-hidden="true"/>}{verdict.text}
  </div>}
 </div>
}
