import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { tokenHub, promptSquare } from '../data/playground'
import { PromptStudioLogo } from '../components/PromptStudioLogo'
import { TokenHubOverlay } from '../components/TokenHubOverlay'
import { useLanguage } from '../i18n/LanguageContext'
import '../styles/components/playground.css'

const AIEditorOverlay = lazy(() => import('../components/ai-editor/AIEditorOverlay').then(module => ({ default: module.AIEditorOverlay })))

const TraceWaterfallOverlay = lazy(() => import('../components/TraceWaterfallOverlay').then(module => ({ default: module.TraceWaterfallOverlay })))

const PromptStudioOverlay = lazy(() => import('../components/PromptStudioOverlay').then(module => ({ default: module.PromptStudioOverlay })))

const AgentReplayOverlay = lazy(() => import('../components/agent-replay/AgentReplayOverlay').then(module => ({ default: module.AgentReplayOverlay })))

export function Experiments() {
  const { locale, m } = useLanguage()
  const [replayOpen, setReplayOpen] = useState(false)
  const closeReplay = useCallback(() => setReplayOpen(false), [])
  const [editorOpen, setEditorOpen] = useState(false)
  const closeEditor = useCallback(() => setEditorOpen(false), [])
  const [traceOpen, setTraceOpen] = useState(false)
  const closeTrace = useCallback(() => setTraceOpen(false), [])
  const [tokenHubOpen, setTokenHubOpen] = useState(false)
  const [promptStudioOpen, setPromptStudioOpen] = useState(false)
  const closePromptStudio = useCallback(() => setPromptStudioOpen(false), [])
  const closeTokenHub = useCallback(() => setTokenHubOpen(false), [])

  useEffect(() => {
    document.title = `${m.experiments.title} | ${'泗澄'}`
  }, [locale, m.experiments.title])

  return (
    <main className="page-shell">
      <h1 className="page-title">{m.experiments.title}</h1>
      <div className="playground-grid">
        <button type="button" className="playground-card playground-card--interactive playground-card--prompts" onClick={event => { event.currentTarget.focus(); setPromptStudioOpen(true) }} aria-haspopup="dialog" aria-label={`打开 ${promptSquare.title}`}>
          <div className="playground-card-image prompt-studio-logo-cover">
            <PromptStudioLogo />
          </div>
          <h2>{promptSquare.title}</h2>
          <p>{promptSquare.description}</p>
        </button>
        <button type="button" className="playground-card playground-card--interactive" onClick={() => setTokenHubOpen(true)} aria-haspopup="dialog" aria-label="打开 TokenHub 交互图表">
          <div className="playground-card-image">
            <img src="/images/tokenhub-preview.png" alt="TokenHub 的 AI Token 消耗统计与年度热力图" />
          </div>
          <h2>{tokenHub.title}</h2>
          <p>{tokenHub.description}</p>
        </button>
        <button type="button" className="playground-card playground-card--interactive" onClick={event=>{event.currentTarget.focus();setEditorOpen(true)}} aria-haspopup="dialog" aria-label="打开 AI Editor">
          <div className="playground-card-image ai-editor-cover" aria-hidden="true"><div><span className="ae-cover-toolbar">✦ <b>B</b> <i>I</i> <u>U</u> ↗</span><span className="ae-cover-line"/><span className="ae-cover-line selected"/><span className="ae-cover-line short"/></div></div>
          <h2>AI Editor</h2><p>选中一段文字，整理表达，让 AI 与你一起编辑</p>
        </button>
        <button type="button" className="playground-card playground-card--interactive" onClick={event => { event.currentTarget.focus(); setTraceOpen(true) }} aria-haspopup="dialog" aria-label="打开 Trace Waterfall">
          <div className="playground-card-image trace-cover"><img src="/images/trace-waterfall-dark-preview.jpg" alt="Trace Waterfall 暗黑模式完整执行界面：统计概览、步骤树与执行时间轴" /></div>
          <h2>Trace Waterfall</h2><p>沿着时间线，看看 AI 的每一步执行、耗时与结果</p>
        </button>
        <button type="button" className="playground-card playground-card--interactive" onClick={event => { event.currentTarget.focus(); setReplayOpen(true) }} aria-haspopup="dialog" aria-label="打开智能体回放">
          <div className="playground-card-image replay-cover"><img src="/images/agent-replay-cover.png" alt="智能体回放暗色界面：执行步骤、分层数据关系与工具调用结果" loading="lazy" /></div>
          <h2>智能体回放</h2><p>回看多轮对话，沿着数据关系核对每一步的依据</p>
        </button>
        <div className="playground-card playground-card--placeholder">
          <p>🚧 To Be Continue...</p>
        </div>
      </div>
      {replayOpen && <Suspense fallback={null}><AgentReplayOverlay close={closeReplay} /></Suspense>}
      {promptStudioOpen && <Suspense fallback={null}><PromptStudioOverlay close={closePromptStudio} /></Suspense>}
      {editorOpen && <Suspense fallback={null}><AIEditorOverlay close={closeEditor}/></Suspense>}
      {traceOpen && <Suspense fallback={null}><TraceWaterfallOverlay close={closeTrace} /></Suspense>}
      {tokenHubOpen && <TokenHubOverlay close={closeTokenHub} />}
    </main>
  )
}
