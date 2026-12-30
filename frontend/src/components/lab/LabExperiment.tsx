import { lazy, useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { labPath, type LabProject } from '../../data/playground'
import { TokenHubOverlay } from '../TokenHubOverlay'
import { LabDialog } from './LabDialog'
import '../../styles/components/lab-overlay.css'

const Editor = lazy(() => import('../ai-editor/AIEditorOverlay').then(module => ({ default: module.AIEditorOverlay })))
const Trace = lazy(() => import('../TraceWaterfallOverlay').then(module => ({ default: module.TraceWaterfallOverlay })))
const Prompts = lazy(() => import('../PromptStudioOverlay').then(module => ({ default: module.PromptStudioOverlay })))
const Replay = lazy(() => import('../agent-replay/AgentReplayOverlay').then(module => ({ default: module.AgentReplayOverlay })))

export default function LabExperiment({ project }: { project: LabProject }) {
  const { state } = useLocation()
  const navigate = useNavigate()
  const close = useCallback(() => {
    if (state?.labFrom) navigate(-1)
    else navigate(labPath(), { replace:true })
  }, [state, navigate])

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
