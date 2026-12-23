'use client'
import {useState,useEffect,useRef} from 'react'
import {Check, Plus, Pencil, Search, RotateCcw, X, Trash2, UserRound, Calendar} from 'lucide-react'
import {updateSchema,jobStages,ticketStages,priority,urgency,severity,empty,samples,type Project,type Entry} from './model'
import {Intro} from './shared'

const status=(s:string)=>s.toLowerCase().replaceAll(' ','-')
export default function Workspace({app}:{app:Project}){
 const jobs=app==='pipeline'
 const stages:readonly string[]=jobs?jobStages:ticketStages
 const noun=jobs?'application':'ticket'
 const [entries,setEntries]=useState(()=>samples(app)),[query,setQuery]=useState(''),[filter,setFilter]=useState(''),[tag,setTag]=useState('')
 const [rev,setRev]=useState(0),[mode,setMode]=useState<'demo'|'private'>('demo')
 const [draft,setDraft]=useState<Entry|null>(null),[removing,setRemoving]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 const dialog=useRef<HTMLDialogElement>(null)
 function clear(){setQuery('');setFilter('');setTag('')}
 function open(entry:Entry){setMessage('');setRemoving(false);setDraft(entry)}
 function close(){setDraft(null);setRemoving(false);setMessage('')}
 useEffect(()=>{if(draft&&!dialog.current?.open)dialog.current?.showModal();if(!draft)dialog.current?.close()},[draft])
 const key='manoj-lab-'+app
 function saved(){
  const json=localStorage.getItem(key)
  const data=updateSchema.parse(json?JSON.parse(json):{app,entries:[],revision:0})
  if(data.app!==app)throw Error()
  return data
 }
 async function personal(){
  setBusy(true);setMessage('')
  try{
       const data=saved()
    setEntries(data.entries);setRev(data.revision);setMode('private');clear()
  }catch{setMessage('Could not load your workspace. Please try again.')}
  finally{setBusy(false)}
 }
 useEffect(()=>{if(new URLSearchParams(location.search).get('workspace')==='mine')void personal()},[])
 function demo(){setEntries(samples(app));setMode('demo');clear();setMessage('');window.history.replaceState(null,'','/'+app)}
 async function save(next:Entry[]){
  if(busy)return
  if(next.length>300){setMessage('This workspace holds up to 300 records.');return}
  if(mode==='private'){
   setBusy(true)
   try{
         if(saved().revision!==rev){setMessage('A newer edit exists in this browser. Reopen the workspace to refresh.');return}
     const data=updateSchema.parse({app,entries:next,revision:rev+1})
     localStorage.setItem(key,JSON.stringify(data))
     setRev(data.revision)
   }catch{setMessage('The save failed. Reload to check the current version.');return}
   finally{setBusy(false)}
  }
  setEntries(next);close()
 }
 const pr=(e:Entry)=>priority(e.impact,e.speed)
 const filtered=entries.filter(e=>(!filter||e.stage===filter)&&(!tag||pr(e)===tag)&&[e.title,e.who,e.note].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
 if(!jobs)filtered.sort((a,b)=>Number(a.stage==='Resolved')-Number(b.stage==='Resolved')||pr(a).localeCompare(pr(b)))
 const count=(stage:string)=>entries.filter(x=>x.stage===stage).length
 const metrics=jobs?[['Applications',entries.length],['Interviews',count('Interview')],['Offers',count('Offer')]]:[['Unresolved',entries.length-count('Resolved')],['Unresolved P1',entries.filter(x=>pr(x)==='P1'&&x.stage!=='Resolved').length],['Resolved',count('Resolved')]]
 function field(key:'title'|'who'|'date'|'note',label:string,len:number){
  const p={value:draft![key],maxLength:len,onChange:(e:{target:{value:string}})=>setDraft({...draft!,[key]:e.target.value})}
  return <label>{label}{key==='note'?<textarea rows={3} {...p}/>:<input type={key==='date'?'date':'text'} {...p} required={key!=='date'} />}</label>
 }
 function row(e:Entry){
  return <article key={e.id} className={'record '+(jobs?'job':'issue')}>
   {!jobs&&<span className={'pill '+pr(e)}>{pr(e)}</span>}
   <div className="recordtext"><h3>{e.title}</h3><span>{e.who}</span>
   {e.date&&<span className="date"><Calendar/>{e.date}</span>}</div>
   <div className="actions">
   <select aria-label={'Stage for '+e.title+' at '+e.who} className={e.stage==="Open"?"openstage":status(e.stage)} disabled={busy} value={e.stage} onChange={ev=>void save(entries.map(x=>x.id===e.id?{...x,stage:ev.target.value}:x))}>{stages.map(s=><option key={s}>{s}</option>)}</select>
   <button className="icon" disabled={busy} aria-label={'Edit '+e.title+' at '+e.who} onClick={()=>open(e)}><Pencil/></button>
   </div>
  </article>
 }
 return <main className="shell project"><Intro slug={app}/>
 <div className="notice"><div><b>{mode==='private'?('Local workspace'):'Interactive demo'}</b><p>{mode==='private'?('Saved in this browser only. Anyone using this browser profile can see these records.'):'Try the sample records. Demo edits reset when you leave.'}</p></div>
 <div className="actions">
 {mode!=='private'&&(<button disabled={busy} onClick={personal}><UserRound/>{'Local workspace'}</button>)}
 <button disabled={busy} onClick={demo}><RotateCcw/>{mode==='private'?'Return to demo':'Reset demo'}</button></div></div>
 <div className="metrics">{metrics.map(([k,v])=><div key={k}>{k}<strong>{v}</strong></div>)}</div>
 <div className="bar"><div className="actions"><div className="search"><Search/><input aria-label={'Search '+noun+'s'} placeholder={'Search '+noun+'s'} value={query} onChange={e=>setQuery(e.target.value)}/></div>
 <select value={filter} aria-label="Stage filter" onChange={e=>setFilter(e.target.value)}><option value="">All stages</option>{stages.map(s=><option key={s}>{s}</option>)}</select>
 {!jobs&&<select value={tag} aria-label="Priority filter" onChange={e=>setTag(e.target.value)}><option value="">All priorities</option>{['P1','P2','P3','P4'].map(s=><option key={s}>{s}</option>)}</select>}</div>
 <button className="primary" disabled={busy} onClick={()=>open({...empty,stage:filter||stages[0]})}><Plus/>Add {noun}</button></div>
 {!draft&&message&&<p className="error" role="alert">{message}</p>}
 {!filtered.length?<div className="box">No matching {noun}s. {(query||filter||tag)&&<button onClick={clear}>Clear filters</button>}</div>:
 jobs?<div className="board">{stages.filter(s=>!filter||filter===s).map(s=><section key={s} className="lane"><h2>{s} <span>{filtered.filter(e=>e.stage===s).length}</span></h2>{filtered.filter(x=>x.stage===s).map(row)}</section>)}</div>:
 <section className="box ticketlist"><h2>Support queue</h2><p className="sub">P1 is the highest priority. Resolved tickets appear last.</p>{filtered.map(row)}</section>}
 <dialog ref={dialog} onCancel={ev=>{ev.preventDefault();if(!busy)close()}}>
 {draft&&<form onSubmit={ev=>{
  ev.preventDefault()
  if(removing){void save(entries.filter(x=>x.id!==draft.id));return}
  if(!draft.title.trim()||!draft.who.trim()){setMessage('Complete both required fields.');return}
  const e={...draft,title:draft.title.trim(),who:draft.who.trim()}
  if(!e.id)clear()
  void save(e.id?entries.map(x=>x.id===e.id?e:x):[{...e,id:crypto.randomUUID()},...entries])
 }}>
 <div className="bar flush"><h2>{(removing?'Delete ':draft.id?'Edit ':'Add ')+noun}</h2><button disabled={busy} type="button" className="icon" aria-label="Close" onClick={close}><X/></button></div>
 {removing?<p>Delete “{draft.title}” from this workspace? This cannot be undone.</p>:<>
 {field('title',jobs?'Role':'Issue',95)}{field('who',jobs?'Company':'Team',65)}
 <label>Stage<select value={draft.stage} onChange={e=>setDraft({...draft,stage:e.target.value})}>{stages.map(s=><option key={s}>{s}</option>)}</select></label>
 {!jobs&&<><label>Impact<select value={draft.impact} onChange={e=>setDraft({...draft,impact:+e.target.value})}>{severity.map((s,i)=><option key={s} value={i}>{s}</option>)}</select></label>
 <label>Urgency<select value={draft.speed} onChange={e=>setDraft({...draft,speed:+e.target.value})}>{urgency.map((s,i)=><option key={s} value={i}>{s}</option>)}</select></label><div>Calculated priority <b className={'pill '+pr(draft)}>{pr(draft)}</b></div></>}
 {field('date',jobs?'Follow-up date (optional)':'Due date (optional)',10)}{field('note','Notes (optional)',500)}</>}
 {message&&<p className="error" role="alert">{message}</p>}
 <div className="bar bottom">{removing?<button type="button" onClick={()=>setRemoving(false)}>Cancel</button>:draft.id?<button type="button" className="danger" disabled={busy} onClick={ev=>{ev.preventDefault();setRemoving(true)}}><Trash2/>Delete</button>:<span/>}
 <button className={removing?'destructive':'primary'} type="submit" disabled={busy}><Check/>{removing?'Confirm delete':'Save '+noun}</button></div></form>}
 </dialog></main>
}
