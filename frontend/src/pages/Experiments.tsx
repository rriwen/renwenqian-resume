import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { labProjects, type LabProject } from '../data/playground'
import { ReadingPageHeader } from '../components/ReadingPageHeader'
import { LabCover } from '../components/lab/LabCover'
import { LabDialog } from '../components/lab/LabDialog'
import { TokenHubOverlay } from '../components/TokenHubOverlay'
import { useLanguage } from '../i18n/LanguageContext'
import '../styles/components/playground.css'

const Editor = lazy(() => import('../components/ai-editor/AIEditorOverlay').then(module => ({ default: module.AIEditorOverlay })))
const Trace = lazy(() => import('../components/TraceWaterfallOverlay').then(module => ({ default: module.TraceWaterfallOverlay })))
const Prompts = lazy(() => import('../components/PromptStudioOverlay').then(module => ({ default: module.PromptStudioOverlay })))
const Replay = lazy(() => import('../components/agent-replay/AgentReplayOverlay').then(module => ({ default: module.AgentReplayOverlay })))

function ActiveProject({ project, close }: { project: LabProject; close: () => void }) {
  const props = { title: project.title, close }
  switch (project.id) {
    case 'token': return <TokenHubOverlay {...props} />
    case 'editor': return <Editor {...props} />
    case 'trace': return <Trace {...props} />
    case 'replay': return <Replay {...props} />
    case 'prompts': return <Prompts {...props} />
    default: return <LabDialog id={project.id} {...props} />
  }
}

export function Experiments() {
  const { m } = useLanguage()
  const title = m.experiments.title
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [active, setActive] = useState<LabProject | null>(null)
  const { hash, pathname } = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    setActive(labProjects.find(project => hash === '#' + project.id) ?? null)
  }, [hash])
  const close = useCallback(() => {
    setActive(null)
    if (hash) navigate(pathname, {replace:true})
  }, [hash, navigate, pathname])

  useEffect(() => {
    document.title = `${title} | ${m.header.name}`
  }, [title, m.header.name])

  return <>
    <ReadingPageHeader title={title} titleRef={titleRef} />
    <main className="page-shell">
      <h1 ref={titleRef} className="page-title playground-title">{title}</h1>
      <p className="playground-intro">{m.experiments.description}</p>
      <div className="playground-grid">
        {labProjects.map(project => (
          <button key={project.id} type="button" className="playground-card playground-card--interactive"
            aria-haspopup="dialog" aria-label={`打开 ${project.title}`}
            onClick={event => { event.currentTarget.focus(); setActive(project) }}>
            <LabCover id={project.id} />
            <h2>{project.title}</h2>
            <p>{project.description}</p>
          </button>
        ))}
        <div className="playground-card playground-card--placeholder">
          <p>🚧 To Be Continue...</p>
        </div>
      </div>
      {active && <Suspense fallback={<p role="status">正在加载…</p>}><ActiveProject project={active} close={close} /></Suspense>}
    </main>
  </>
}
