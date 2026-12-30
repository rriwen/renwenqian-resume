import { lockBodyScroll } from '../lib/bodyScrollLock'
import { useEffect, useRef } from 'react'
import { ContactMethod } from './ContactMethod'
import { getAboutContent } from '../content/about'
import { useLanguage } from '../i18n/LanguageContext'
import { ContactBadge } from './ContactBadge'

export function ContactOverlay({ dark, open, close }: { dark: boolean; open: boolean; close: () => void }) {
  const { m, locale } = useLanguage()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const panel = panelRef.current
    if (!panel) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const background = Array.from(document.querySelectorAll<HTMLElement>('#site-main, #site-sidebar, .folio-bar, .page-toolbar, .lanyard-viewport'))
    const previousInert = background.map((element) => element.inert)
    background.forEach((element) => { element.inert = true })
    const releaseScroll = lockBodyScroll()
    closeRef.current?.focus()
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        close()
        return
      }
      if (event.key !== 'Tab') return
      const elements = Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
      const first = elements[0]
      const last = elements[elements.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    document.addEventListener('keydown', trapFocus)
    return () => {
      document.removeEventListener('keydown', trapFocus)
      background.forEach((element, index) => { element.inert = previousInert[index] })
      releaseScroll()
      if (previousFocus?.isConnected && previousFocus.getClientRects().length) previousFocus.focus({ preventScroll: true })
      else Array.from(document.querySelectorAll<HTMLElement>('.sidebar-contact-button, .mobile-menu-button'))
        .find((element) => element.getClientRects().length && !element.closest('[inert]'))?.focus({ preventScroll: true })
    }
  }, [open, close])

  if (!open) return null

  return (
    <div role="dialog" aria-modal="true" aria-label={m.contact.dialogAria} className="contact-overlay" onClick={close}>
      <div ref={panelRef} className="contact-panel" onClick={(event) => event.stopPropagation()}>
        <div className="contact-copy">
          <h2>{m.contact.title}</h2>
          <div className="contact-details" data-clarity-mask="true">
            {getAboutContent(locale).contact.items.map(item => <ContactMethod key={item.label} {...item}/>)}
          </div>
          <button ref={closeRef} type="button" className="ui-button contact-dismiss" onClick={close}>{m.contact.dismiss}</button>
        </div>
        <ContactBadge dark={dark} panelRef={panelRef}/>
      </div>
    </div>
  )
}
