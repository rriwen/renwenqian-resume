import { useRef, useState } from 'react'
import { dataAgentDemoUrl, DataAgentPreview, PrototypePreview } from './PrototypePreview'

const demoUrl = dataAgentDemoUrl + '#embed=1&theme=auto'

export function DataAgentPrototype() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const show = () => {
    dialog.current?.showModal()
    setOpen(true)
  }
  // Once focus enters the same-origin demo, key events stay in that document.
  const bindEscape = (frame: EventTarget) => {
    if (!(frame instanceof HTMLIFrameElement)) return
    const doc = frame.contentDocument
    doc?.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented) return
      if (doc.querySelector(':popover-open, dialog[open], .chart-type-dropdown[open]')) return
      dialog.current?.close()
    }, true)
  }
  return <>
    <div className="case-study-prototype">
      <DataAgentPreview eager/>
      <button type="button" aria-label="放大体验 Data Agent" aria-haspopup="dialog" onClick={show}/>
    </div>
    <dialog className="agent-dialog" ref={dialog} aria-label="Data Agent 交互原型"
      onClose={()=>setOpen(false)} onLoadCapture={event=>bindEscape(event.target)}
      onClick={event=>{if (event.target === event.currentTarget) event.currentTarget.close()}}>
      <div><span>Data Agent</span><button type="button" onClick={()=>dialog.current?.close()}>退出交互</button></div>
      {open && <PrototypePreview url={demoUrl} title="Data Agent 交互原型" interactive="always" fitHeight eager/>}
    </dialog>
  </>
}
