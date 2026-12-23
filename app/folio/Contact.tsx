'use client'
import {useState} from 'react'
import {Copy,Check,Mail} from 'lucide-react'
import {profile} from './profile'

export function Contact(){
 const [subject,setSubject]=useState(''),[error,setError]=useState(''),[draft,setDraft]=useState(''),[copied,setCopied]=useState('')
 async function copy(text:string){
  try{await navigator.clipboard.writeText(text);setCopied(text);setTimeout(()=>setCopied(''),2200)}
  catch{setError('Select the text to copy it manually.')}
 }
 return <section id="contact" className="last chapter" aria-labelledby="contact-title"><div className="frame">
 <div className="contactGrid">
  <div data-reveal><p className="kicker">Contact</p><h2 id="contact-title">Let’s <em>talk.</em></h2>
   <p>Open to software development roles, internships and research collaborations.</p>
   <div className="address"><a href={'mailto:'+profile.email}>{profile.email}</a><button className="round" onClick={()=>copy(profile.email)} aria-label={copied===profile.email?'Email copied':'Copy email'}>{copied===profile.email?<Check/>:<Copy/>}</button></div>
   <div className="rowlinks">
    <a className="edge-link" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a className="edge-link" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
   </div>
  </div>
  <form className="letter" data-reveal onChange={()=>{setDraft('');setError('');setSubject('')}} onSubmit={event=>{
    event.preventDefault()
    const data=new FormData(event.currentTarget)
    const [name,email,msg]=['name','email','message'].map(key=>String(data.get(key)||'').trim())
    if(!name||!msg){setError('Please add your name and message.');return}
    const body=msg+'\n\n'+name+'\n'+email
    setDraft(body);setSubject('Portfolio enquiry from '+name)
    requestAnimationFrame(()=>document.getElementById('draft-preview')?.focus({preventScroll:false}))
   }}>
   <label>Your name<input name="name" autoComplete="name" required maxLength={70}/></label>
   <label>Email address<input name="email" autoComplete="email" type="email" required maxLength={160}/></label>
   <label>Message<textarea name="message" rows={4} maxLength={1200} required/></label>
   <div className="formBar"><button data-magnet className="glassBtn primary" type="submit"><Mail/>Prepare message</button><span>Review before sending.</span></div>
   <div aria-live="polite">{error&&<p>{error}</p>}{draft&&<div className="fallback" id="draft-preview" tabIndex={-1}>
    <strong>{subject}</strong><pre>{draft}</pre>
    <div className="rowlinks">
     <a href={'mailto:'+profile.email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(draft)}>Open email app</a>
     <a href={'https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(profile.email)+'&su='+encodeURIComponent(subject)+'&body='+encodeURIComponent(draft)} rel="noreferrer" target="_blank">Open Gmail</a>
     <button type="button" onClick={()=>copy(draft)}>{copied===draft?'Copied':'Copy message'}</button>
    </div>
   </div>}</div>
  </form>
 </div>
 <div className="outro"><a className="footerName" href="#home">Manoj N<em>.</em></a><a href="#home" className="edge-link">Back to top</a></div></div>
 </section>
}
