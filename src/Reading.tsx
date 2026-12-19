import type {ReactNode} from 'react'
import {pathFor,type Local,type Language} from './catalog'
export type LessonCopy=[heading:string,first:string,second:string,third:string,example:string,q1:string,a1:string,q2:string,a2:string]
type Pair=[string,string]
export function Answers({items}:{items:Pair[]}){
 return <div className="answers">{items.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
}
export function Reading({copy,t,lang,links,extra,children}:{copy:LessonCopy,t:Local,lang:Language,links?:Pair[],extra?:Pair,children?:ReactNode}){
 const [title,a,b,c,example,q1,a1,q2,a2]=copy
 const questions:Pair[]=[[q1,a1],[q2,a2]]
 if(extra)questions.push(extra)
 return <section className="tool-guide reading">
   <h2>{title}</h2>
   <ol>{[a,b,c].map(step=><li key={step}>{step}</li>)}</ol>
   <aside><strong>{t('Worked example','उदाहरण')}</strong><p>{example}</p></aside>
   {children}
   <h2>{t('Frequently asked questions','अक्सर पूछे जाने वाले सवाल')}</h2>
   <Answers items={questions}/>
   {links&&<nav className="guide-links" aria-label={t('More help','अधिक मदद')}>{links.map(([slug,label])=><a key={slug} href={pathFor(lang,slug)}>{label}</a>)}</nav>}
 </section>
}
