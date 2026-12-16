import { useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { IconClose } from './Icons'
import { LabTitle } from './lab/LabTitle'

export function TokenHubOverlay({ title, close }: { title: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const sendTheme = useCallback(() => {
    const root = document.documentElement
    const styles = getComputedStyle(root)
    const tokens = Object.fromEntries(['--page-bg', '--surface', '--text', '--muted', '--rule', '--control-border', '--hover-bg'].map(name => [name, styles.getPropertyValue(name).trim()]))
    frame.current?.contentWindow?.postMessage({ type: 'tokenhub-theme', dark: root.dataset.theme === 'dark', tokens }, location.origin)
  }, [])
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    dialog.current?.showModal()
    document.body.style.overflow = 'hidden'
    const observer = new MutationObserver(sendTheme)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    const receive = (event: MessageEvent) => {
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow) return
      if (event.data?.type === 'tokenhub-ready') sendTheme()
      if (event.data?.type === 'tokenhub-close') close()
    }
    window.addEventListener('message', receive)
    return () => {
      observer.disconnect()
      window.removeEventListener('message', receive)
      document.body.style.overflow = overflow
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [close, sendTheme])
  return createPortal(
    <dialog ref={dialog} className="tokenhub-dialog" aria-labelledby="tokenhub-title" onCancel={event => { event.preventDefault(); close() }} onClick={event => {
      if (event.target !== event.currentTarget) return
      const bounds = event.currentTarget.getBoundingClientRect()
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close()
    }}>
      <div className="tokenhub-dialog-heading">
        <LabTitle id="tokenhub-title" project="token">{title}</LabTitle>
        <button type="button" onClick={close} aria-label={`关闭 ${title}`}><IconClose /></button>
      </div>
      <iframe ref={frame} title={title} src={`/tokenhub/index.html?theme=${document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'}`} onLoad={sendTheme} />
    </dialog>, document.body,
  )
}
