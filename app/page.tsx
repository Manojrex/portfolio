'use client'
import {useEffect,useRef,useState} from 'react'
import {Pause,Play,Sun,Moon,Mail,Menu,X} from 'lucide-react'
import {sections,profile} from './folio/profile'
import {Liquid,useMotion} from './folio/Motion'
import {Story,History} from './folio/Story'
import {Work} from './folio/Work'
import {Contact} from './folio/Contact'

function Monogram(){
 return <svg className="mark" viewBox="0 0 52 30" fill="none" aria-hidden="true"><path d="M2 28 7 2l9 20L30 2l-5 26M30 2l14 26 5-26" stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round"/></svg>
}

function Navigation({light,theme}:{light:boolean,theme:()=>void}){
 const [active,set]=useState('home'),[expanded,toggle]=useState(false),[top,setTop]=useState(true)
 const mobile=useRef<HTMLButtonElement>(null)
 useEffect(()=>{
  const list=sections.map(s=>document.getElementById(s.toLowerCase())!)
  function update(){
   const current=list.filter(el=>el.getBoundingClientRect().top<=innerHeight*.36).at(-1)
   const end=Math.ceil(scrollY+innerHeight)>=document.documentElement.scrollHeight-3
   set(end?'contact':current?.id||'home')
   setTop(scrollY<20)
  }
  let f=0;function scroll(){if(!f)f=requestAnimationFrame(()=>{f=0;update()})}
  function key(e:KeyboardEvent){if(e.key==='Escape'&&expanded){toggle(false);mobile.current?.focus()}}
  function close(e:PointerEvent){if(!(e.target as Element).closest('.mast'))toggle(false)}
  function locate(){if(location.hash==='#tools')location.replace('/lab#tools')}
  update();locate()
  window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',scroll)
  window.addEventListener('hashchange',locate);document.addEventListener('keydown',key);document.addEventListener('pointerdown',close)
  return ()=>{cancelAnimationFrame(f);window.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll);document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',close);window.removeEventListener('hashchange',locate)}
 },[expanded])
 return <div className={'mast '+(expanded?'expanded ':'')+(top?'':'scrolled')}>
  <a href="#home" className="monogram" aria-label="Manoj N, home" onClick={()=>toggle(false)}><Monogram/></a>
  <button ref={mobile} className="round navToggle" aria-expanded={expanded} aria-label={expanded?'Close navigation':'Open navigation'} aria-controls="siteNav" onClick={()=>toggle(!expanded)}>{expanded?<X/>:<Menu/>}</button>
  <nav id="siteNav" aria-label="Portfolio">{sections.map(s=><a key={s} aria-current={s.toLowerCase()===active?'location':undefined} href={'#'+s.toLowerCase()} onClick={()=>toggle(false)}>{s}</a>)}</nav>
  <button type="button" className="round skin" aria-label={light?'Use dark theme':'Use light theme'} title={light?'Dark theme':'Light theme'} onClick={theme}>{light?<Moon/>:<Sun/>}</button>
 </div>
}

export default function Home(){
 const [light,setLight]=useState(false),[playing,play]=useState(true)
 useMotion(playing)
 useEffect(()=>{
  const m=matchMedia('(prefers-reduced-motion: reduce)')
  function sync(){play(!m.matches)}
  sync();m.addEventListener('change',sync)
  try{setLight(localStorage.getItem('manoj-theme')==='light')}catch{}
  return ()=>m.removeEventListener('change',sync)
 },[])
 function theme(){setLight(!light);try{localStorage.setItem('manoj-theme',light?'dark':'light')}catch{}}
 return <div className={'folio'+(light?' sunlight':'')} data-still={!playing}>
 <a className="skip" href="#projects">Skip to work</a>
 <div aria-hidden="true" className="splash"><Monogram/><i/></div>
 <div className="readline" aria-hidden="true"/><span className="cursor" aria-hidden="true"/>
 <Navigation light={light} theme={theme}/>
 <main>
  <section className="stage" id="home" aria-labelledby="name">
   <div className="aura"/>
   <div className="portraitArt"><img width="1254" height="1254" src="/media/manoj-studio.webp" fetchPriority="high" alt="Black and white studio portrait of Manoj N"/></div>
   <Liquid playing={playing}/>
   <div className="shade"/>
   <div className="frame introGrid">
    <div className="nameblock">
     <div className="status"><i/>Available for work</div>
     <h1 id="name" aria-label={profile.name}>{Array.from(profile.name).map((char,i)=><span key={i} aria-hidden="true" style={{animationDelay:(.34+i*.046)+'s'}}>{char===' '?'\u00A0':char}</span>)}</h1>
     <p className="occupation">Full-stack <em>developer.</em></p>
    </div>
    <div className="preface"><p>I build secure, intelligent software that helps teams spot threats, track orders and manage payments.</p>
     <div className="rowlinks"><a data-magnet className="glassBtn primary" href="#projects">View My Work</a>
     <a data-magnet className="glassBtn" href="#contact"><Mail/>Contact Me</a></div>
    </div>
   </div>
   <div className="frame stageBottom"><span className="city"><span className="compass"/>Bengaluru, IN</span><a className="scrollCue" href="#about"><span></span>Scroll to explore</a>
    <button className="round" aria-label={playing?'Pause motion':'Play motion'} title={playing?'Pause motion':'Play motion'} onClick={()=>play(!playing)}>{playing?<Pause/>:<Play/>}</button>
   </div>
  </section>
  <Story/><Work/><History/><Contact/>
 </main>
 </div>
}
