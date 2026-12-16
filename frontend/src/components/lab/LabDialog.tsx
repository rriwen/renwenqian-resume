import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { InfoIcon } from '@phosphor-icons/react/dist/csr/Info'
import { generativeHelp, type ExperimentId } from '../../data/playground'
import { IconClose } from '../Icons'
import { LabTitle } from './LabTitle'
import './lab.css'

const experiments = {
  generative: lazy(() => import('./GenerativeUI')),
  context: lazy(() => import('./ContextLens')),
  dna: lazy(() => import('./DesignDNA')),
  arena: lazy(() => import('./ModelArena')),
  inspector: lazy(() => import('./DesignInspector')),
  canvas: lazy(() => import('./AICanvas')),
  personality: lazy(() => import('./AIPersonality')),
  agents: lazy(() => import('./AgentPlayground')),
} satisfies Record<ExperimentId, unknown>

function GenerativeHelp() {
  const tooltipId = useId()
  const root = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<'preview' | 'pinned' | null>(null)
  const open = mode !== null
  useEffect(() => {
    if (!open) return
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setMode(null)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      setMode(null)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape, true)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape, true)
    }
  }, [open])
  return <div ref={root} className="lab-help"
    onPointerEnter={event => { if (event.pointerType === 'mouse') setMode(current => current ?? 'preview') }}
    onPointerLeave={() => setMode(current => current === 'preview' ? null : current)}>
    <button type="button" aria-label="了解生成式 UI" aria-describedby={open ? tooltipId : undefined}
      onFocus={() => setMode(current => current ?? 'preview')} onBlur={() => setMode(null)}
      onClick={() => setMode(current => current === 'pinned' ? null : 'pinned')}>
      <InfoIcon size={20} aria-hidden="true" />
    </button>
    {open && <div id={tooltipId} role="tooltip" className="lab-help-panel">
      {generativeHelp.map(({title, text}) => <div key={title}><strong>{title}</strong>{text}</div>)}
    </div>}
  </div>
}

export function LabDialog({ id, title, close }: { id: ExperimentId; title: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const View = experiments[id]
  useEffect(() => {
    const element = dialog.current!
    const previous = document.activeElement
    const overflow = document.body.style.overflow
    // Keep the dialog's initial focus off the help trigger.
    if (closeButton.current) closeButton.current.autofocus = true
    element.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = overflow
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])
  return createPortal(
    <dialog ref={dialog} className="tokenhub-dialog lab-dialog" aria-labelledby="lab-heading"
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => {
        if (event.target !== event.currentTarget) return
        const { left, top, right, bottom } = event.currentTarget.getBoundingClientRect()
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) close()
      }}>
      <div className="tokenhub-dialog-heading">
        <LabTitle id="lab-heading" project={id}>{title}</LabTitle>
        <div className="lab-dialog-actions">
          {id === 'generative' && <GenerativeHelp />}
          <button ref={closeButton} type="button" onClick={close} aria-label={`关闭 ${title}`}><IconClose /></button>
        </div>
      </div>
      <div className="lab-body">
        <Suspense fallback={<p className="lab-status" role="status">正在加载…</p>}><View /></Suspense>
      </div>
    </dialog>, document.body,
  )
}
