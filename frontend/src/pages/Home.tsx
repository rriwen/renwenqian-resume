import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AboutExperience } from '../components/about/AboutDetails'
import { AboutBackdrop } from '../components/about/AboutBackdrop'
import { AsciiPattern } from '../components/AsciiField'
import { ProjectShowcase } from '../components/ProjectShowcase'
import { LabBooks } from '../components/lab/LabBooks'
import { LabHorizon } from '../components/lab/LabHorizon'
import { useSlideNavigation } from '../hooks/useSlideNavigation'
import { useSectionEntrances } from '../hooks/useSectionEntrances'
import { useLanguage } from '../i18n/LanguageContext'
import { getAboutContent } from '../content/about'
import { ContactSection } from '../components/ContactSection'
import { HeroArt } from '../components/HeroArt'

// Browsers insert line breaks around inline SVGs when copying the heading.
function copyTitle(event: React.ClipboardEvent<HTMLHeadingElement>) {
  const selection = window.getSelection()
  if (!selection?.rangeCount || selection.isCollapsed) return
  const range = selection.getRangeAt(0)
  if (!event.currentTarget.contains(range.commonAncestorContainer)) return
  const fragment = range.cloneContents()
  fragment.querySelectorAll('[aria-hidden]').forEach(node => node.remove())
  fragment.querySelectorAll('br').forEach(node => node.replaceWith('\n'))
  event.clipboardData.setData('text/plain', fragment.textContent ?? '')
  event.preventDefault()
}

// Each slot draws one symbol at each of the two opposite corners.
const glyphSlots = Array.from({length:6}, (_,slot) =>
  <span key={slot} className="glyph-ascii" style={{'--slot':slot} as React.CSSProperties}/>
)

function TitleLine({text}: {text:string}) {
  return <span>{Array.from(text).map((char,index,line)=>
    <i key={index} className="title-glyph">
      <b className="glyph-origin" aria-hidden="true">
        <svg width="1" height="1">
          <text y="1">{char}</text>
        </svg>
      </b>
      <span className="glyph-ink" style={{
        '--line-size': line.length * 100 + '%',
        '--glyph-position': index * 100 / Math.max(1, line.length - 1) + '%',
      } as React.CSSProperties}>{char}</span>
      <span aria-hidden="true" className="glyph-symbols">{glyphSlots}</span>
    </i>
  )}</span>
}

export function Home() {
  const {m,locale} = useLanguage()
  const about = getAboutContent(locale)
  const description = m.home.description.replace(/^产品设计师，/,'')
  useSlideNavigation()
  const sections = useSectionEntrances()
  useEffect(()=>{document.title=m.home.title},[m])
  return <main className="folio-home">
    <section className="folio-hero" id="top">
      <div className="folio-intro">
        <h1 onCopy={copyTitle} aria-label={m.header.name+' '+m.header.role}><TitleLine text={m.header.name}/><br/><TitleLine text={m.header.role}/><em aria-hidden="true"/></h1>
        <p>{description}</p>
      </div>
      <HeroArt/>
      <Link className="folio-explore" to="/#selected" aria-label="查看项目">
        <svg width="22" height="32" viewBox="0 0 22 32" fill="none" stroke="currentColor" aria-hidden="true">
          <rect x="1" y="1" width="20" height="30" rx="10" strokeWidth="1.6"/>
          <path className="folio-wheel" d="M11 7.5v4.5" strokeWidth="2.8" strokeLinecap="round"/>
        </svg>
      </Link>
    </section>
    <div className="folio-sections" ref={sections}>
      <AsciiPattern/>
      <ProjectShowcase/>
      <section className="folio-section folio-about" id="about" aria-labelledby="about-title">
        <LabHorizon />
        <div className="folio-heading"><h2 id="about-title">{about.heading}</h2></div>
        <AboutExperience about={about} showProjects={false} />
      </section>
      <section className="folio-section folio-lab" id="lab" aria-labelledby="lab-title">
        <AboutBackdrop />
        <div className="lab-stage">
          <div className="folio-heading"><h2 id="lab-title">AI - Lab</h2></div>
          <LabBooks />
        </div>
      </section>
      <ContactSection items={about.contact.items}/>
    </div>
  </main>
}
