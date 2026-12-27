import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ListIcon } from '@phosphor-icons/react/dist/csr/List'
import { XIcon } from '@phosphor-icons/react/dist/csr/X'
import { getProjectNavigationGroups } from '../data/projectViews'

export const groups = getProjectNavigationGroups().map(group => ({
  ...group, projects: group.projects.filter(p => !p.hiddenFromNavigation &&
    (group.id !== 'design-systems' || p.slug === 'aidesignsystem'))
}))

export function PortfolioNav({dark, toggle, contact}: {dark:boolean; toggle:()=>void; contact:()=>void}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const location = useLocation()
  useEffect(() => { dialog.current?.close() }, [location.key])
  const [section,setSection]=useState('top')
  useEffect(()=>{
    if(location.pathname!=='/') return
    const panels=document.querySelectorAll<HTMLElement>('.folio-home > section')
    // Track the panel crossing the middle of the viewport, including long mobile panels.
    const update=()=>{
      const middle=window.innerHeight/2
      const current=Array.from(panels).find(panel=>{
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
    location.pathname==='/about' ? 'about' :
    ['/playground','/experiments'].includes(location.pathname) ? 'lab' : ''
  const links = <>
    <Link to="/#selected" aria-current={['selected','work'].includes(current)?'location':undefined}>产品</Link>
    <Link to="/#lab" aria-current={current==='lab'?'location':undefined}>AI-Lab</Link>
    <Link to="/#about" aria-current={current==='about'?'location':undefined}>关于</Link>
  </>
  return <header className="folio-bar" data-panel={current}>
    <div className="folio-nav">
      <Link className="signature" to="/" onClick={() => window.scrollTo(0,0)}>DESIGN<span>.</span>4x</Link>
      <nav aria-label="主导航">{links}</nav>
      <div className="nav-actions">
        <button aria-label={dark?'切换浅色模式':'切换深色模式'} onClick={toggle}><i /></button>
        <button className="folio-contact" onClick={contact} aria-haspopup="dialog">联系我</button>
        <button className="folio-menu" aria-label="打开菜单" onClick={() => dialog.current?.showModal()}><ListIcon size={24}/></button>
      </div>
    </div>
    <dialog ref={dialog} aria-label="移动导航" className="folio-drawer">
      <button aria-label="关闭菜单" onClick={()=>dialog.current?.close()}><XIcon size={30}/></button>
      <nav onClick={e=>{if ((e.target as Element).closest('a')) dialog.current?.close()}}>{links}
        {groups.flatMap(g=>g.projects).map(p=><Link key={p.slug} to={'/project/'+p.slug}>{p.navigationTitle?.zh ?? p.title}</Link>)}
      </nav>
    </dialog>
  </header>
}
