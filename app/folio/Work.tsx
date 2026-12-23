'use client'
import {useRef,useState} from 'react'
import {X,Plus,Layers,BookOpen,Globe} from 'lucide-react'
import {work,other,profile} from './profile'

export function Work(){
 const modal=useRef<HTMLDialogElement>(null)
 const [index,select]=useState(0)
 const current=work[index]
 function open(i:number){select(i);modal.current?.showModal();if(modal.current)modal.current.scrollTop=0}
 return <section className="frame chapter" id="projects" aria-labelledby="work-heading">
  <div className="chapterHead" data-reveal><h2 id="work-heading">Selected <em>work.</em></h2><a href="/lab" className="edge-link"><Layers/> Explore all 45 demos &amp; tools</a></div>
  <div className="works">
  {work.map((w,i)=><article className={'piece '+w.key} key={w.key} data-reveal>
   <button className="poster" aria-label={'View '+w.name+' details'} onClick={()=>open(i)}>
    <img loading="lazy" width="1000" height={i===0?520:700} alt={w.name+' concept preview'} src={'/media/'+w.key+'.svg'}/>
    <span className="workGlass"><Plus/>Project details</span>
   </button>
   <div className="caption"><div><span className="micro">{w.discipline}</span><h3>{w.name}</h3></div>
    <div><p>{w.short}</p><p className="featureline">{w.features.join('  ·  ')}</p></div>
    <div className="workLinks"><span>{w.tech.join(' / ')}</span>
     <div><a target="_blank" rel="noreferrer" href={i===0?profile.github:w.repo}>{i===0?'GitHub profile':'GitHub'}</a>
     {w.demo&&<a href={w.demo} target="_blank" rel="noreferrer">Live demo</a>}</div>
    </div></div>
  </article>)}
  </div>
  <div className="moreWork" data-reveal><h3>More projects</h3>
   {other.map(([name,tech,desc])=><details key={name}><summary><b>{name}</b><span>{tech}</span><Plus/></summary><p>{desc}</p></details>)}
  </div>
  <dialog ref={modal} className="projectDetail" aria-labelledby="case-title" onClick={e=>{if(e.target===e.currentTarget)modal.current?.close()}}>
   <div className="case">
    <button type="button" className="round caseClose" aria-label="Close project" onClick={()=>modal.current?.close()}><X/></button>
    <img alt={current.name+' concept preview'} loading="lazy" src={'/media/'+current.key+'.svg'}/>
    <div className="caseText">
     <small className="micro">{current.discipline} · Concept preview</small>
     <h2 id="case-title">{current.title}</h2><p>{current.story}</p>
     <ul>{current.features.map(item=><li key={item}>{item}</li>)}</ul>
     <p className="featureline">{current.tech.join(' / ')}</p>
     {index===0&&<p className="caseNote">The Sentinel-AI repository currently documents the Windows project. This Linux project is described separately here.</p>}
     <div className="rowlinks">
      <a className="glassBtn" href={current.repo} target="_blank" rel="noreferrer"><BookOpen/>GitHub repository</a>
      {current.demo&&<a className="glassBtn" href={current.demo} target="_blank" rel="noreferrer"><Globe/>Live demo</a>}
      <button className="quiet" onClick={()=>open((index+1)%work.length)}>Next project</button>
     </div>
    </div>
   </div>
  </dialog>
 </section>
}
