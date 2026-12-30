import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { EnvelopeSimpleIcon } from '@phosphor-icons/react/dist/csr/EnvelopeSimple'
import { CaretDownIcon } from '@phosphor-icons/react/dist/csr/CaretDown'
import { ListIcon } from '@phosphor-icons/react/dist/csr/List'
import { XIcon } from '@phosphor-icons/react/dist/csr/X'
import { ChartBarIcon } from '@phosphor-icons/react/dist/csr/ChartBar'
import { CubeIcon } from '@phosphor-icons/react/dist/csr/Cube'
import { ChatCenteredTextIcon } from '@phosphor-icons/react/dist/csr/ChatCenteredText'
import { SquaresFourIcon } from '@phosphor-icons/react/dist/csr/SquaresFour'
import { DatabaseIcon } from '@phosphor-icons/react/dist/csr/Database'
import { TerminalWindowIcon } from '@phosphor-icons/react/dist/csr/TerminalWindow'
import { portfolioGroups, projectDescriptions } from '../data/homeProjects'
import { Signature } from './Signature'

const projectIcons: Record<string, typeof ChartBarIcon> = {
  dataagent: ChartBarIcon,
  maas: CubeIcon,
  text2sql: ChatCenteredTextIcon,
  aidesignsystem: SquaresFourIcon,
  databaseops: DatabaseIcon,
  datadevelop: TerminalWindowIcon,
}

function ProjectLinks({ compact = false }: { compact?: boolean }) {
  return portfolioGroups.map(group => {
    const label = !compact && group.id === 'design-systems' ? '设计系统' : group.label.zh
    return <div key={group.id} className="project-link-group" role="group" aria-label={label}>
      <span className="project-group-label">{label}</span>
      {group.projects.map(p => {
        const name = p.navigationTitle?.zh ?? p.title
        const Icon = projectIcons[p.slug] ?? CubeIcon
        return <Link key={p.slug} to={'/project/'+p.slug} aria-label={name}>
          {!compact && <span className="project-link-icon">
            <Icon size={22} weight="fill" fill="url(#project-icon-ink) currentColor" aria-hidden="true"/>
          </span>}
          <span>{name}{!compact && <small>{projectDescriptions[p.slug]}</small>}</span>
        </Link>
      })}
    </div>
  })
}

function ProjectMenu({current}: {current:boolean}) {
  const container = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const closeTimer = useRef<number>()
  const [open,setOpen] = useState<'hover'|'press'|null>(null)
  const location = useLocation()
  useEffect(()=>setOpen(null),[location.key])
  useEffect(()=>{
    if(!open) return
    const outside=(e:PointerEvent)=>{
      if(!container.current?.contains(e.target as Node)) setOpen(null)
    }
    const escape=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){
        setOpen(null)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown',outside)
    document.addEventListener('keydown',escape)
    return ()=>{
      window.clearTimeout(closeTimer.current)
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('keydown',escape)
    }
  },[open])
  return <div ref={container} className="project-menu"
    onPointerEnter={e=>{
      window.clearTimeout(closeTimer.current)
      if(e.pointerType==='mouse' && !open) setOpen('hover')
    }}
    onPointerLeave={()=>{
      // Allow diagonal pointer travel from the trigger to the far columns.
      if(open==='hover') closeTimer.current = window.setTimeout(()=>{
        if(!container.current?.contains(document.activeElement)) setOpen(null)
      }, 200)
    }}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)) setOpen(null)}}>
    <button ref={trigger} type="button" aria-current={current?'location':undefined}
      aria-expanded={!!open} aria-controls="folio-projects"
      onClick={()=>setOpen(open==='press'?null:'press')}>项目 <CaretDownIcon size={14} aria-hidden="true"/></button>
    <div id="folio-projects" className="project-popover" hidden={!open}
      onWheel={e=>e.stopPropagation()}
      onKeyDown={e=>{if(['PageUp','PageDown','ArrowUp','ArrowDown'].includes(e.key)) e.stopPropagation()}}
      onClick={e=>{if((e.target as Element).closest('a')) setOpen(null)}}>
      <svg width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="project-icon-ink" x1=".3" y1="0" x2=".65" y2="1">
            <stop stopColor="#fff"/>
            <stop offset=".45" stopColor="#dedede"/>
            <stop offset="1" stopColor="#969696"/>
          </linearGradient>
        </defs>
      </svg>
      <div className="project-panel">
        <div className="project-directory"><ProjectLinks/></div>
      </div>
    </div>
  </div>
}

export function PortfolioNav({dark, toggle}: {dark:boolean; toggle:()=>void}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const location = useLocation()
  useEffect(() => { dialog.current?.close() }, [location.key])
  const [section,setSection]=useState('top')
  const [atTop,setAtTop]=useState(true)
  useEffect(()=>{
    if(location.pathname!=='/') return
    let panels: HTMLElement[] = []
    const update=()=>{
      // A link can be followed while the previous route is still loading.
      if (!panels.length) panels=Array.from(document.querySelectorAll<HTMLElement>('.folio-home > section, .folio-sections > section'))
      setAtTop(window.scrollY<=0)
      const middle=window.innerHeight/2
      const atEnd=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-1
      const current=atEnd ? panels[panels.length-1] : panels.find(panel=>{
        const rect=panel.getBoundingClientRect()
        return rect.top<=middle && rect.bottom>middle
      })
      if(current) setSection(current.id)
    }
    update()
    window.addEventListener('scroll',update,{passive:true})
    window.addEventListener('resize',update)
    return ()=>{
      window.removeEventListener('scroll',update)
      window.removeEventListener('resize',update)
    }
  },[location.pathname])
  const current=location.pathname==='/' ? section :
    location.pathname.startsWith('/project/') ? 'selected' :
    location.pathname==='/about' ? 'about' : ''
  const links = <>
    <Link to="/#about" aria-current={current==='about'?'location':undefined}>关于</Link>
    <Link to="/#lab" aria-current={current==='lab'?'location':undefined}>AI-Lab</Link>
  </>
  return <header className="folio-bar" data-panel={current} data-at-top={location.pathname==='/' && atTop ? '' : undefined}>
    <div className="folio-nav">
      <Signature/>
      <nav aria-label="主导航">
        <ProjectMenu current={['selected','work'].includes(current)}/>
        {links}
      </nav>
      <div className="nav-actions">
        <Link to="/#contact" className="folio-contact" aria-label="联系我" title="联系我" aria-current={current==='contact'?'location':undefined}>
          <EnvelopeSimpleIcon size={24} aria-hidden="true"/>
        </Link>
        <button aria-label={dark?'切换浅色模式':'切换深色模式'} onClick={toggle}><i /></button>
        <button className="folio-menu" aria-label="打开菜单" onClick={() => dialog.current?.showModal()}><ListIcon size={24}/></button>
      </div>
    </div>
    <dialog ref={dialog} aria-label="移动导航" className="folio-drawer">
      <button aria-label="关闭菜单" onClick={()=>dialog.current?.close()}><XIcon size={30}/></button>
      <nav onClick={e=>{if ((e.target as Element).closest('a')) dialog.current?.close()}}>
        <details><summary>项目</summary><ProjectLinks compact/></details>
        {links}
      </nav>
    </dialog>
  </header>
}
