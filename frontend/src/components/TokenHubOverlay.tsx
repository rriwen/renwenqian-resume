import { useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { IconClose } from './Icons'

export function TokenHubOverlay({ close }: { close: () => void }) {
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
        <h2 id="tokenhub-title"><svg className="tokenhub-title-mark" width="28" height="28" viewBox="0 0 28 28" fill="currentColor" aria-hidden="true"><rect x="1" y="1" width="8" height="8" rx="1.2" /><rect x="10" y="1" width="8" height="8" rx="1.2" /><rect x="19" y="1" width="8" height="8" rx="1.2" /><rect x="10" y="10" width="8" height="8" rx="1.2" /><rect x="10" y="19" width="8" height="8" rx="1.2" /><rect x="19" y="19" width="8" height="8" rx="1.2" fill="#4196f5" /></svg>TokenHub</h2>
        <button type="button" onClick={close} aria-label="关闭 TokenHub"><IconClose /></button>
      </div>
      <iframe ref={frame} title="TokenHub 交互图表" src={`/tokenhub/index.html?theme=${document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'}`} onLoad={sendTheme} />
    </dialog>, document.body,
  )
}
