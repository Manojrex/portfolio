'use client'
import { useRef, useState } from 'react'
import { Download, Upload, RotateCcw } from 'lucide-react'
import {parseCSV, sampleCSV, makeCSV, summarize, type Order} from './sales'
import { Intro } from './shared'

const rupees=(n:number)=>'₹'+(n/100).toLocaleString('en-IN',{maximumFractionDigits:2})
function download(text:string,name:string){
 const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
const original=parseCSV(sampleCSV)
export default function SalesView(){
 const [data,setData]=useState(original),[name,setName]=useState('Sample data'),[error,setError]=useState('')
 const [category,setCategory]=useState(''),[year,setYear]=useState(''),[page,setPage]=useState(0)
 const input=useRef<HTMLInputElement>(null)
 function change(rows:Order[],label:string){setData(rows);setName(label);setError('');setYear('');setCategory('');setPage(0)}
 async function read(file:File){
  try{if(file.size>1000000)throw Error('Use a CSV under 1 MB.');change(parseCSV(await file.text()),file.name)}
  catch(e){setError(e instanceof Error?e.message:'Unable to read that file.')}
 }
 const rows=data.filter(r=>(!category||r.category===category)&&r.date.startsWith(year)).sort((a,b)=>b.date.localeCompare(a.date))
 const {total,avg,months}=summarize(rows)
 const peak=Math.max(1,...months.map(m=>m[1]))
 return <main className="shell project"><Intro slug="ledger"/>
 <div className="notice"><div><b>{name}</b><p>One row per order. Your CSV stays in this tab. Use dates in YYYY-MM-DD format and amounts in INR.</p></div>
 <div className="actions"><button onClick={()=>download(sampleCSV,'sample-orders.csv')}><Download/>Sample CSV</button>
 <button className="primary" onClick={()=>input.current?.click()}><Upload/>Import CSV</button>
 <input hidden ref={input} type="file" accept=".csv,text/csv" onChange={e=>{const f=e.target.files?.[0];if(f)read(f);e.target.value=''}}/></div></div>
 {error&&<p className="error" role="alert">{error}</p>}
 <div className="bar"><div className="actions"><select aria-label="Category" value={category} onChange={e=>{setCategory(e.target.value);setPage(0)}}><option value="">All categories</option>{Array.from(new Set(data.map(r=>r.category))).sort().map(x=><option key={x}>{x}</option>)}</select>
 <select aria-label="Year" value={year} onChange={e=>{setYear(e.target.value);setPage(0)}}><option value="">All years</option>{Array.from(new Set(data.map(r=>r.date.slice(0,4)))).sort().map(x=><option key={x}>{x}</option>)}</select></div>
 <button onClick={()=>change(original,'Sample data')}><RotateCcw/>Reset sample</button></div>
 <div className="metrics">{[['Revenue',rupees(total)],['Orders',rows.length],['Average order',rupees(avg)]].map(([k,v])=><div key={k}>{k}<strong>{v}</strong></div>)}</div>
 <section className="box"><h2>Monthly revenue</h2><p className="sub">Only months with orders appear. Each bar shows revenue in rupees.</p>
 {months.length?<div className="chartscroll"><div className="chart">{months.map(([m,v])=><div className="column" key={m}><span className="chartval">{rupees(v)}</span><i style={{height:(v/peak*155+1)+'px'}}/><span>{new Date(m+'-01T00:00:00Z').toLocaleDateString('en-GB',{month:'short',year:'2-digit',timeZone:'UTC'})}</span></div>)}</div></div>:<p>No matching orders.</p>}</section>
 <section className="box"><div className="bar flush"><h2>Orders</h2><button onClick={()=>download(makeCSV(rows),'orders.csv')} disabled={!rows.length}><Download/>Export results</button></div>
 <div className="chartscroll"><table><thead><tr><th>Order</th><th>Date</th><th>Category</th><th>Amount</th></tr></thead>
 <tbody>{rows.slice(page*8,page*8+8).map(r=><tr key={r.id}><td>{r.id}</td><td>{r.date}</td><td>{r.category}</td><td>{rupees(r.amount)}</td></tr>)}</tbody></table></div>
 <div className="bar bottom"><span>{rows.length?'Page '+(page+1)+' of '+Math.ceil(rows.length/8):'No orders'}</span><div className="actions"><button disabled={page===0} onClick={()=>setPage(page-1)}>Previous</button><button disabled={(page+1)*8>=rows.length} onClick={()=>setPage(page+1)}>Next</button></div></div></section></main>
}
