import {Header,Footer,featured} from '../shared'
import {Library} from '../Utility'
export const metadata={title:'Project lab · Manoj N'}
export default function Lab(){
 return <div className="lab"><Header/><main className="shell">
  <section className="labIntro" id="demos">
   <a href="/#projects" className="back">Portfolio</a>
   <h1>Project lab</h1><p>Try three sample apps and 42 small tools. No account required.</p>
   <div className="cards">{featured.map(p=><a className="card" href={'/'+p.slug} key={p.slug}><div className="cardbody"><p.icon/><h3>{p.title}</h3><p>{p.desc}</p><b className="open">Open app</b></div></a>)}</div>
  </section><Library/>
 </main><Footer/></div>
}
