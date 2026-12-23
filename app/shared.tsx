import { CodeXml, BriefcaseBusiness, ChartColumn, Headphones } from 'lucide-react'
export const portable=process.env.NEXT_PUBLIC_PORTABLE==='1'
export const contact='https://www.linkedin.com/in/manoj-n-manu'
export const featured=[
 {slug:'pipeline',title:'Pipeline',desc:'Track job applications from saved roles to offers. Keep notes and plan follow-ups.',label:'Job tracker',icon:BriefcaseBusiness,stack:portable?'React · TypeScript · Web Storage':'React · TypeScript · D1',detail:'The board groups records by stage. Each row has a stable ID so a stage change preserves notes and follow-up dates. The public demo uses temporary state. A revision number helps prevent a stale browser tab from overwriting a newer edit.'+(portable?' The local workspace saves data in this browser.':' Private mode loads your own records through a server API.')},
 {slug:'ledger',title:'Ledger',desc:'Explore sales trends, filter orders and export a clean report from a CSV file.',label:'Sales dashboard',icon:ChartColumn,stack:'React · TypeScript · CSV',detail:'A local parser handles quoted commas, verifies headers and rejects duplicate order IDs. Monetary amounts are stored as integer paise during aggregation. Filters feed the chart, the order table and the export from the same set of records. Files stay in the browser.'},
 {slug:'triage',title:'Triage',desc:'Sort support requests by impact and urgency, then move each issue to resolution.',label:'Support desk',icon:Headphones,stack:portable?'React · TypeScript · Web Storage':'React · TypeScript · D1',detail:'The priority score adds impact (0 to 2) and twice the urgency (0 to 2). Scores 0–1 yield P4, 2–3 yield P3, 4–5 yield P2 and 6 yields P1. Open issues sort by priority.'+(portable?' Updates are checked and stored in this browser when using the local workspace.':' In private mode, the server validates each update and scopes database queries to the signed-in user.')}
]
export function Header(){
 return <header><div className="shell nav"><a className="wordmark" href="/"><span className="sign"><svg aria-hidden="true" viewBox="0 0 44 32" fill="none"><path d="M3 28V4L14 17 25 4V28M25 4L41 28V4" stroke="currentColor" strokeWidth="4.5" strokeLinejoin="round"/></svg></span>Manoj N</a><nav aria-label="Main"><a href="/#projects">Projects</a><a href="/lab#tools">Tools</a><a href="/#about">About</a><a aria-label="LinkedIn" className="social" href={contact} target="_blank" rel="noreferrer"><span aria-hidden="true" className="in">in</span>LinkedIn</a></nav></div></header>
}
export function Footer(){
 return <footer><div className="shell"><a href="/" className="wordmark"><span className="sign"><svg aria-hidden="true" viewBox="0 0 44 32" fill="none"><path d="M3 28V4L14 17 25 4V28M25 4L41 28V4" stroke="currentColor" strokeWidth="4.5" strokeLinejoin="round"/></svg></span>Manoj N</a><a href={contact} target="_blank" rel="noreferrer">Connect on LinkedIn</a></div></footer>
}
export function Intro({slug}:{slug:string}){
 const p=featured.find(item=>item.slug===slug)!
 return <><a className="back" href="/lab#demos">All demos</a>
 <div className="intro"><div className={'badge '+p.slug}><p.icon/></div><div><h1>{p.title}</h1><p>{p.desc}</p></div></div>
 <details className="details"><summary><CodeXml/>How it works</summary><p>{p.detail}</p><p><b>{p.stack}</b></p><a href={'/code/'+(slug==='ledger'?'sales.ts':'model.ts')+'.txt'} target="_blank" rel="noreferrer">Read the core logic</a></details></>
}
