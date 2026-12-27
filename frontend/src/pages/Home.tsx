import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownIcon } from '@phosphor-icons/react/dist/csr/ArrowDown'
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/csr/ArrowUpRight'
import { featuredProjects, projectDescriptions } from '../data/homeProjects'
import { groups } from '../components/PortfolioNav'
import { labProjects } from '../data/playground'
import { LabCover } from '../components/lab/LabCover'
import { useLanguage } from '../i18n/LanguageContext'
import { getAboutContent } from '../content/about'
import { HeroArt } from '../components/HeroArt'

const index = groups.flatMap(group => group.projects.map(project => ({project, label: group.label.zh})))
const number = (i:number) => String(i+1).padStart(2,'0')

function WorkIndex() {
  const [filter, setFilter] = useState('')
  return <section id="work" className="folio-section">
    <div className="folio-heading">
      <h2>全部项目</h2>
      <div className="folio-filters" aria-label="项目分类" role="group">
        {[{id:'',label:{zh:'全部'}},...groups].map(g=>
          <button key={g.id} aria-pressed={filter===g.id} onClick={()=>setFilter(g.id)}>{g.label.zh}</button>)}
      </div>
    </div>
    {index.map(({project:p,label},i) => (!filter||filter===p.category) &&
      <Link className="folio-row" key={p.slug} to={'/project/'+p.slug} onPointerMove={e=>{
        const row=e.currentTarget
        row.style.setProperty('--pointer', Math.min(row.clientWidth-180,Math.max(180,e.clientX-row.getBoundingClientRect().left))+'px')
      }}>
        <small>{number(i)}</small>
        <img loading="lazy" src={p.image} alt=""/>
        <strong>{p.navigationTitle?.zh??p.title}</strong>
        <span>{label}</span>
        <ArrowUpRightIcon/>
      </Link>)}
  </section>
}

export function Home() {
  const {m,locale} = useLanguage()
  const about = getAboutContent(locale)
  useEffect(()=>{document.title=m.home.title},[m])
  useEffect(()=>{
    const panels=Array.from(document.querySelectorAll<HTMLElement>('.folio-home > section'))
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    let lockedUntil=0, lastWheel=0, distance=0
    // Native snapping alone sends small mouse wheel steps back to the same slide.
    const turn=(event:WheelEvent)=>{
      if (motion.matches || event.ctrlKey || event.shiftKey || !event.cancelable ||
          Math.abs(event.deltaY)<=Math.abs(event.deltaX) ||
          document.querySelector('dialog[open], .contact-overlay')) return
      const now=performance.now()
      const idle=now-lastWheel
      lastWheel=now
      if (now<lockedUntil){
        event.preventDefault()
        lockedUntil=Math.max(lockedUntil,now+110)
        return
      }
      const down=event.deltaY>0
      const i=panels.findIndex(panel=>{
        const rect=panel.getBoundingClientRect()
        return Math.abs(down ? rect.bottom-window.innerHeight : rect.top)<3
      })
      if(i<0) return
      const next=panels[i+(down?1:-1)]
      if(!next) return
      event.preventDefault()
      if(idle>150 || distance*event.deltaY<0) distance=0
      distance+=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?window.innerHeight:1)
      if(Math.abs(distance)<22) return
      distance=0
      lockedUntil=now+660
      next.scrollIntoView({behavior:'smooth',block:down?'start':'end'})
    }
    window.addEventListener('wheel',turn,{passive:false})
    return ()=>window.removeEventListener('wheel',turn)
  },[])
  return <main className="folio-home">
    <section className="folio-hero" id="top">
      <div className="folio-intro">
        <h1><span>{m.header.name}</span><br/><span>{m.header.role}</span><em>.</em></h1>
        <p>{m.home.description.replace(/^产品设计师，/,'')}</p>
        <div><Link to="/#selected">查看项目</Link>
          <Link to="/about">关于我</Link></div>
      </div>
      <HeroArt/>
    </section>
    <section className="folio-section" id="selected">
      <div className="folio-heading"><h2>精选项目<sup>{String(featuredProjects.length).padStart(2,"0")}</sup></h2><Link to="/#work">全部项目 <ArrowDownIcon/></Link></div>
      <div className="folio-features">
        {featuredProjects.map(({project:p},i)=>
          <Link key={p.slug} to={'/project/'+p.slug}>
            <div className="folio-caption"><small>{number(i)}</small><div><strong>{p.navigationTitle?.zh??p.title}</strong>
              <p>{projectDescriptions[p.slug]}</p></div><ArrowUpRightIcon/></div>
            <div className="folio-plate"><img src={p.image} loading="lazy" alt=""/></div>
          </Link>)}
      </div>
    </section>
    <WorkIndex/>
    <section className="folio-section folio-lab" id="lab">
      <div className="folio-heading"><h2>AI Lab</h2><Link to="/playground">进入 AI Lab <ArrowUpRightIcon/></Link></div>
      <div className="folio-experiments">{labProjects.slice(0,3).map(p=>
        <Link key={p.id} to={'/playground#'+p.id}><LabCover id={p.id}/><span>{p.title} <ArrowUpRightIcon/></span></Link>)}</div>
    </section>
    <section className="folio-section folio-about" id="about">
      <div className="folio-heading"><h2>{about.heading}</h2><Link to="/about">完整经历 <ArrowUpRightIcon/></Link></div>
      <div>{about.introParagraphs.map(text=><p key={text}>{text}</p>)}</div>
    </section>
  </main>
}
