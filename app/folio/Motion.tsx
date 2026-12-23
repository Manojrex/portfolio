'use client'
import {useEffect,useRef} from 'react'

// Progressively enhance a server-rendered page. Nothing is hidden without JS.
export function useMotion(playing:boolean){
 useEffect(()=>{
  const root=document.querySelector<HTMLElement>('.folio')
  if(!root)return
  const elements=root.querySelectorAll<HTMLElement>('[data-reveal]')
  if(!playing||!('IntersectionObserver' in window)){
   elements.forEach(el=>el.classList.remove('waiting'));return
  }
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){e.target.classList.remove('waiting');io.unobserve(e.target)}
  }),{rootMargin:'0px 0px 0px 0px',threshold:.025})
  elements.forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('waiting');io.observe(el)}})
  const cursor=root.querySelector<HTMLElement>('.cursor')!
  let current:HTMLElement|null=null,frame=0
  function release(){
   cursor.style.opacity='0'
   if(current){current.style.removeProperty('--mx');current.style.removeProperty('--my');current=null}
  }
  function move(e:PointerEvent){
   if(e.pointerType!=='mouse')return
   const el=(e.target as HTMLElement).closest<HTMLElement>('button,a,summary')
   cursor.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)'
   if(el!==current)release()
   if(!el)return
   cursor.style.opacity='1';current=el
   if(!el.hasAttribute('data-magnet'))return
   const box=el.getBoundingClientRect()
   el.style.setProperty('--mx',((e.clientX-box.left-box.width/2)*.095)+'px')
   el.style.setProperty('--my',((e.clientY-box.top-box.height/2)*.17)+'px')
  }
  function scrolled(){
   if(frame)return
   frame=requestAnimationFrame(()=>{
    root!.style.setProperty('--shift',Math.max(0,Math.min(window.scrollY,innerHeight))*.14+'px')
    root!.style.setProperty('--track',(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)).toFixed(4));frame=0
   })
  }
  scrolled()
  root.addEventListener('pointermove',move);root.addEventListener('pointerleave',release)
  window.addEventListener('scroll',scrolled,{passive:true})
  return ()=>{
   io.disconnect();release();cancelAnimationFrame(frame)
   elements.forEach(el=>el.classList.remove('waiting'))
   root.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',release)
   window.removeEventListener('scroll',scrolled)
  }
 },[playing])
}

// Light reflected by a travelling undulating surface, drawn only while on screen.
export function Liquid({playing}:{playing:boolean}){
 const surface=useRef<HTMLCanvasElement>(null)
 const clock=useRef(0)
 useEffect(()=>{
  const canvas=surface.current!,ctx=canvas.getContext('2d')
  if(!ctx)return
  const parent=canvas.closest<HTMLElement>('.stage')!
  let w=0,h=0,visible=true,anim=0,last=0,px=.5,py=.5,fx=.5,fy=.5
  const {sin,cos,PI,pow}=Math
  type Wave={x:number,y:number,t:number}
  let waves:Wave[]=[]
  function pointer(e:PointerEvent){
   const r=parent.getBoundingClientRect()
   px=(e.clientX-r.left)/w;py=(e.clientY-r.top)/h
   if(playing){parent.style.setProperty('--lightx',px*100+'%');parent.style.setProperty('--lighty',py*100+'%')}
  }
  function splash(e:PointerEvent){
   if(!playing||(e.target as HTMLElement).closest('button,a'))return
   pointer(e);waves=[...waves.slice(-3),{x:px*w,y:py*h,t:clock.current}]
  }
  function draw(){
   const c=ctx!,t=clock.current
   const scale=Math.min(1,w/1050)
   c.clearRect(0,0,w,h)
   fx+=(px-fx)*.03;fy+=(py-fy)*.03
   // Two specular crests at the edges of the portrait.
   for(let side=0;side<2;side++){
    c.save()
    if(side){c.translate(w,0);c.scale(-1,1)}
    const len=w*(w<700?.52:.405),phase=.34*t+side*1.62
    const y0=h*(w<700?.47:.53)+(fy-.5)*24
    const amp=Math.min(94,w*.065)
    const cols=Math.min(168,Math.ceil(len/3))
    const grad=c.createLinearGradient(0,0,len,0)
    grad.addColorStop(0,'rgba(149,183,204,.3)');grad.addColorStop(.32,'rgba(213,232,242,.89)');grad.addColorStop(.65,'rgba(134,172,210,.6)');grad.addColorStop(1,'rgba(105,143,189,0)')
    c.strokeStyle=grad
    for(let j=0;j<40;j++){
     const v=j/39
     c.beginPath()
     for(let i=0;i<=cols;i++){
      const u=i/cols
      const y=y0+amp*(sin(5.1*u+phase*.74+v*1.28)*.42+.28*cos(7.2*u-.21*t+side*.8)+.13*sin(11.3*u+t*.25+1.8*v)+u*.64)+amp*(v-.5)*(.55+sin(5*u+t*.35+side)*.48)
      if(i===0)c.moveTo(0,y);else c.lineTo(u*len,y)
     }
     c.globalAlpha=.013+.18*pow(Math.max(0,cos(v*11+phase*.42)),20)+.24*pow(v,18)
     c.lineWidth=.75+scale*1.1;c.stroke()
    }
    c.restore()
   }
   for(let i=1;i<55;i++){
    const x=(.5+.49*sin(i*11.124))*w+(fx-.5)*i*.5
    const y=h*(.09+.57*((i*.61803)%1))+cos(i*1.4+t*.26)*16
    if(Math.abs(x-w/2)<Math.min(w*.205,h*.23))continue
    c.globalAlpha=.22+.19*sin(i*1.4+t*.89)
    c.fillStyle='#d4ecff';c.beginPath();c.arc(x,y,Math.max(.39,i%7*.15),0,PI*2);c.fill()
   }
   c.globalAlpha=1
   // Sphere positions use a perspective projection. Highlights follow the light.
   for(const [i,cx,cy,rad] of [[0,.163,.34,13],[1,.824,.427,21],[2,.907,.345,5],[3,.212,.407,4]]){
    const z=110*sin(t*.23+i*1.2),k=720/(720-z),r=rad*k*Math.max(.48,scale)
    const x=w*cx+(fx-.5)*(22+i*7)+sin(t*.38+i)*10
    const y=h*cy+(fy-.5)*14+cos(t*.41+i)*12
    const g=c.createRadialGradient(x+r*(fx-.5)*.56,y-r*.18,0,x,y,r)
    g.addColorStop(0,'#15233411');g.addColorStop(.55,'#16233233');g.addColorStop(.8,'#99b6ce33');g.addColorStop(.92,'#95adc956');g.addColorStop(1,'#bed1e192')
    c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
    c.beginPath();c.ellipse(x-r*.27,y-r*.65,r*.37,r*.1,-.45,0,PI*2);c.fillStyle='#edf6ffca';c.fill()
    c.beginPath();c.arc(x,y,r*.86,.18,1.49);c.strokeStyle='#dceffd8e';c.lineWidth=.95;c.stroke()
   }
   waves=waves.filter(s=>t-s.t<1.7)
   for(const drop of waves){
    for(let i=0;i<3;i++){
     const age=t-drop.t-i*.135
     if(age<0)continue
     c.lineWidth=1.6-age*.78;c.strokeStyle='rgba(200,232,255,'+(.58*pow(1-age/1.7,2))+')'
     c.beginPath();c.ellipse(drop.x,drop.y,8+age*128,4+age*60,-.05,0,PI*2);c.stroke()
    }
   }
  }
  function resize(){
   w=parent.clientWidth;h=parent.clientHeight
   const d=Math.min(1.5,devicePixelRatio,1900/Math.max(1,w))
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
   ctx!.setTransform(d,0,0,d,0,0);draw()
  }
  function tick(now:number){
   anim=0
   if(!visible||document.hidden||!playing)return
   if(now-last>30){clock.current+=Math.min(.06,(now-last)*.001);last=now;draw()}
   anim=requestAnimationFrame(tick)
  }
  function run(){if(visible&&!anim&&!document.hidden&&playing){last=performance.now();anim=requestAnimationFrame(tick)}}
  const ro=new ResizeObserver(resize);ro.observe(parent)
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()});io.observe(parent)
  parent.addEventListener('pointermove',pointer);parent.addEventListener('pointerdown',splash)
  document.addEventListener('visibilitychange',run);resize();run()
  return ()=>{cancelAnimationFrame(anim);ro.disconnect();io.disconnect();parent.removeEventListener('pointermove',pointer);parent.removeEventListener('pointerdown',splash);document.removeEventListener('visibilitychange',run)}
 },[playing])
 return <canvas ref={surface} aria-hidden="true" className="water"/>
}

