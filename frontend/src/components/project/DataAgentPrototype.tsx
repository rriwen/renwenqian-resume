import { useEffect, useRef, useState } from 'react'
import { PrototypePreview } from './PrototypePreview'

export function DataAgentPrototype({ workspace = false }: { workspace?: boolean }) {
  const demoUrl = '/prototype/datapilot/DataPilot.html' + (workspace ? '#workspace' : '#report')
  const title = workspace ? '整车需求与装配产能分析' : 'Data Agent'
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    const hot = import.meta.hot
    if (!hot) return
    const refresh = () => setRevision(value => value + 1)
    hot.on('datapilot:updated', refresh)
    return () => hot.off('datapilot:updated', refresh)
  }, [])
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
      if (doc.querySelector('.pop, [role="dialog"], .appview.zoom, .complete')) {
        event.preventDefault()
        return
      }
      dialog.current?.close()
    }, true)
  }
  return <>
    <div className="case-study-prototype">
      <PrototypePreview key={revision} url={demoUrl} title={`${title} 界面预览`}
        viewportWidth={workspace ? 1520 : 1333} viewportHeight={workspace ? 860 : 700} interactive={false} eager={!workspace} />
      <button type="button" aria-label={`放大体验 ${title}`} aria-haspopup="dialog" onClick={show}/>
    </div>
    <dialog className="agent-dialog" ref={dialog} aria-label={`${title} 交互原型`}
      onClose={()=>setOpen(false)} onLoadCapture={event=>bindEscape(event.target)}
      onClick={event=>{if (event.target === event.currentTarget) event.currentTarget.close()}}>
      <div><span>{title}</span><button type="button" onClick={()=>dialog.current?.close()}>退出交互</button></div>
      {open && <PrototypePreview key={revision} url={demoUrl} title={`${title} 交互原型`} interactive="always" fitHeight eager/>}
    </dialog>
  </>
}
