// Render all public routes to a directory suitable for static hosting.
import {build,transform} from 'esbuild'
import {mkdir,cp,readFile,writeFile,rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const out=resolve('work/netlify')
await rm(out,{recursive:true,force:true})
await mkdir(out,{recursive:true})
const root=resolve('work/portfolio-renderer.mjs')
const define={'process.env.NEXT_PUBLIC_PORTABLE':'"1"','process.env.NODE_ENV':'"production"'}
const base={bundle:true,jsx:'automatic',format:'esm',define,logLevel:'warning'}
const entry=(contents)=>({contents,resolveDir:process.cwd(),loader:'tsx'})
const home="import Home from './app/page'"
const lab=`import Lab from './app/lab/page'
import Workspace from './app/Workspace'
import SalesView from './app/SalesView'
import {Header,Footer,featured} from './app/shared'
import {Utility} from './app/Utility'
import {tools} from './app/tools'
function Project({slug}){
  if(slug==='lab')return <Lab/>
  return <><Header/>{slug==='pipeline'||slug==='triage'?<Workspace app={slug}/>:slug==='ledger'?<SalesView/>:<Utility slug={slug}/>}<Footer/></>
}`
const render=home+'\n'+lab+`
import {renderToString} from 'react-dom/server'
export const pages=[
 ['','Manoj N — Full-Stack Software Developer, Bengaluru','Explore Manoj N’s projects in full-stack software, cybersecurity and machine learning, plus research and contact information.'],
 ['lab','Project lab · Manoj N','Explore interactive applications and 42 browser tools.'],
 ...featured.map(p=>[p.slug,p.title+' · Manoj N',p.desc]),
 ...tools.map(t=>[t.slug,t.name+' · Manoj N',t.help])
]
export function html(slug){return renderToString(slug?<Project slug={slug}/>:<Home/>)}
`
await build({...base,stdin:entry(render),platform:'node',packages:'external',outfile:root})
const {html,pages}=await import(pathToFileURL(root).href)
for(const kind of ['portfolio','lab']){
 const ui=kind==='portfolio'?home:lab
 const component=kind==='portfolio'?'<Home/>':'<Project slug={document.body.dataset.slug}/>'
 await build({...base,stdin:entry(ui+"\nimport {hydrateRoot} from 'react-dom/client'\nhydrateRoot(document.getElementById('app'),"+component+")"),platform:'browser',target:['es2020'],minify:true,legalComments:'linked',outfile:out+'/'+kind+'.js'})
}
const css=await Promise.all(['globals','folio'].map(f=>readFile('app/'+f+'.css','utf8')))
await writeFile(out+'/site.css',(await transform(css.join('\n'),{loader:'css',minify:true})).code)
for(const name of ['fonts','media','code','manoj-n.webp','favicon.svg'])await cp('public/'+name,out+'/'+name,{recursive:true})
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
for(const [slug,title,description] of pages){
 const dir=resolve(out,slug)
 await mkdir(dir,{recursive:true})
 const head='<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:type" content="website"><meta property="og:image" content="/media/manoj-studio.webp"><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/site.css">'+(!slug?'<link rel="preload" href="/fonts/inter.woff" as="font" type="font/woff" crossorigin>':'')+'</head>'
 const body='<body data-slug="'+slug+'"><div id="app">'+html(slug)+'</div><script type="module" src="/'+(slug?'lab':'portfolio')+'.js"></script></body></html>'
 await writeFile(dir+'/index.html','<!doctype html>'+head+body)
}
await writeFile(out+'/404.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page unavailable · Manoj N</title><link rel="stylesheet" href="/site.css"><main class="shell labIntro"><h1>Page unavailable</h1><a class="back" href="/">Return to Manoj N’s portfolio</a></main></html>')
await writeFile(out+'/_headers','/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/fonts/*\n  Cache-Control: public, max-age=604800\n/media/*\n  Cache-Control: public, max-age=86400\n')
console.log(pages.length+' portfolio and lab pages exported.')

