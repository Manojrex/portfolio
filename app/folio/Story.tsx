'use client'
import {useRef,useState,useEffect} from 'react'
import {CodeXml,PanelsTopLeft,Database,Server,Orbit,Plus,GraduationCap,Trophy,BookOpen,Award} from 'lucide-react'
import {profile,skills,chapters,certificates} from './profile'

function NumberStat({end,places=0,label}:{end:number,places?:number,label:string}){
 const element=useRef<HTMLElement>(null)
 useEffect(()=>{
  const el=element.current!
  if(!('IntersectionObserver' in window))return
  let id=0
  const ob=new IntersectionObserver(([e])=>{
   if(!e.isIntersecting)return
   ob.disconnect()
   const begin=performance.now()
   function update(now:number){
    const pct=el.closest('[data-still=true]')?1:Math.min(1,(now-begin)/890)
    el.textContent=(end*(1-Math.pow(1-pct,4))).toFixed(places)
    if(pct<1)id=requestAnimationFrame(update)
   }
   id=requestAnimationFrame(update)
  })
  ob.observe(el)
  return ()=>{ob.disconnect();cancelAnimationFrame(id)}
 },[end,places])
 return <div aria-label={end+' '+label}><strong ref={element} aria-hidden="true">{end.toFixed(places)}</strong><span>{label}</span></div>
}
export function Story(){
 const [selected,set]=useState(0)
 return <>
 <section className="chapter frame split" id="about" aria-labelledby="about-title">
  <div data-reveal><h2 className="kicker" id="about-title">About me</h2><div className="portraitStamp"><img width="95" height="95" src="/manoj-n.webp" alt="Manoj N" loading="lazy"/><span>Manoj N<br/><small>{profile.location}</small></span></div></div>
  <div data-reveal>
   <p className="declaration">I’m a developer studying Information Science in Bengaluru. <em>My focus is making complex systems easier to understand.</em></p>
   <p className="bodycopy">I study at {profile.college}. My work spans full-stack applications and security research. I start with the decision someone needs to make, like which alert needs attention or which order is waiting for payment, then design the software around it.</p>
   <div className="figures"><NumberStat end={profile.cgpa} places={2} label="CGPA / 10 · Sem VII"/><NumberStat end={7} label="Academic & software projects"/><NumberStat end={42} label="Browser tools"/></div>
  </div>
 </section>
 <section id="skills" className="frame chapter split skills" aria-labelledby="skills-title">
  <div data-reveal><h2 id="skills-title">Technical <em>skills.</em></h2><p>Tools I use and subjects I’m exploring.</p></div>
  <div className="skillList" data-reveal>{skills.map(({title,example,items},i)=>{
   const Icon=[CodeXml,PanelsTopLeft,Server,Database,Orbit][i],expanded=selected===i
   return <div key={title} className={'skill '+(expanded?'shown':'')}>
    <button aria-expanded={expanded} aria-controls={'skills-'+i} onClick={()=>set(expanded?-1:i)}>
     <Icon/><span>{title}</span><Plus className="plus"/>
    </button><div id={'skills-'+i} className="fold" aria-hidden={!expanded}><div><div className="words">{items.map(x=><span key={x}>{x}</span>)}</div><p>{example}</p></div></div></div>
  })}</div>
 </section>
 </>
}

export function History(){
 const [filter,set]=useState('All')
 return <section className="chapter frame" id="experience" aria-labelledby="history-title">
 <div className="chapterHead" data-reveal><h2 id="history-title">Experience <em>&amp; recognition.</em></h2></div>
 <div className="timelineHead" aria-label="Filter experience">{['All','Education','Research','Hackathons','Certifications'].map(x=><button key={x} aria-pressed={x===filter} onClick={()=>set(x)}>{x}</button>)}</div>
 <div className="chronology" key={filter} aria-live="polite">
 {chapters.filter(row=>filter==='All'||filter===row.group).map(row=>{
  const Icon=row.group==='Education'?GraduationCap:row.group==='Research'?BookOpen:Trophy
  return <article className="entry" key={row.name} data-reveal><span className="micro">{row.date}</span>
   <div className="moment"><Icon/> {row.group}</div><div><h3>{row.name}</h3><p>{row.text}</p></div></article>
 })}
 {(filter==='All'||filter==='Certifications')&&<article className="entry" data-reveal><span className="micro">Credentials</span><div className="moment"><Award/> Certifications</div>
 <div className="awards">{certificates.map(([a,b])=><div key={a}><b>{a}</b><p>{b}</p></div>)}</div></article>}
 </div>
 </section>
}
