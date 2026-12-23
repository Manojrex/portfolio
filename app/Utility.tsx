'use client'
import {useState,useEffect,useRef} from 'react'
import {Search, Copy, RotateCcw, CodeXml, Type, Paintbrush, Clock, Calculator, Database, Braces} from 'lucide-react'
import {groups,tools} from './tools'

const icons=[Type,Database,Braces,Paintbrush,Calculator,Clock]
export function Library(){
 const [group,pick]=useState('All'),[query,setQuery]=useState('')
 const search=useRef<HTMLInputElement>(null)
 useEffect(()=>{if(search.current?.value)setQuery(search.current.value)},[])
 const results=tools.filter(t=>(group==='All'||group===t.group)&&[t.name,t.help,t.group].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 return <section className="section" id="tools"><div className="bar flush"><h2>Tool library <span>{tools.length}</span></h2>
 <div className="search"><Search/><input ref={search} type="search" placeholder="Search tools" aria-label="Search tools" value={query} onChange={e=>setQuery(e.target.value)}/></div></div>
 <div className="filters">{['All',...groups].map(s=><button key={s} aria-pressed={group===s} onClick={()=>pick(s)}>{s}</button>)}</div>
 <div className="toolgrid">{results.map(t=>{const i=groups.indexOf(t.group),Icon=icons[i];return <a className="tool" key={t.slug} href={'/'+t.slug}><span className={'ticon bg'+i}><Icon/></span><div><b>{t.name}</b><span>{t.group}</span></div></a>})}</div>
 {!results.length&&<div className="box">No matching tools. <button onClick={()=>{pick('All');setQuery('')}}>Clear filters</button></div>}</section>
}
export function Utility({slug}:{slug:string}){
 const t=tools.find(x=>x.slug===slug)!
 const [input,setInput]=useState(t.example),[copy,setCopy]=useState('')
 let output='',error=''
 try{output=t.run(input)}catch(e){error=e instanceof Error?e.message:'Check the input.'}
 const colors=output.split('\n').filter(x=>/^#[\dA-F]{6}$/.test(x)||/^rgb\([\d, ]+\)$/.test(x))
 function change(v:string){setCopy('');setInput(v)}
 return <main className="shell project"><a href="/lab#tools" className="back">All tools</a><div className="intro"><div><p className="eyebrow">{t.group}</p><h1>{t.name}</h1><p>{t.help}</p></div></div>
 <div className="pair"><div className="box"><div className="bar flush"><h2><label htmlFor="tooldata">Input</label></h2><div className="actions"><button onClick={()=>change('')}>Clear</button><button onClick={()=>change(t.example)}><RotateCcw/>Example</button></div></div>
 <textarea className="code" id="tooldata" rows={9} maxLength={30000} spellCheck={false} value={input} onChange={e=>change(e.target.value)}/></div>
 <div className="box"><div className="bar flush"><h2>Result</h2><button disabled={!!error} onClick={async()=>{try{await navigator.clipboard.writeText(output);setCopy('Copied')}catch{setCopy('Select the text to copy')}}}><Copy/>{copy||'Copy'}</button></div>
 <div aria-live="polite">{error?<p className="error">{error}</p>:<><pre>{output}</pre>{colors.length>0&&colors.length<12&&<div className="swatches">{colors.map((c,i)=><div key={i} style={{backgroundColor:c}} title={c}/>)}</div>}</>}</div></div></div>
 <p className="sub">Results update as you type. Input is processed in this tab.</p>
 <a className="back" target="_blank" rel="noreferrer" href="/code/tools.ts.txt"><CodeXml/>View tool logic</a>
 <h2 className="also">More {t.group.toLowerCase()} tools</h2><div className="actions">{tools.filter(x=>x.group===t.group&&x!==t).map(x=><a className="btn" key={x.slug} href={'/'+x.slug}>{x.name}</a>)}</div></main>
}
