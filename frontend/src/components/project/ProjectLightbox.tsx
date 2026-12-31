import { lockBodyScroll } from '../../lib/bodyScrollLock'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { ProjectGalleryItem } from '../../data/projectDetails'
import { useLanguage } from '../../i18n/LanguageContext'
import { isGifSrc } from '../../lib/isGifSrc'
import '../../styles/components/project-lightbox.css'

type Props = {
  items: ProjectGalleryItem[]
  index: number
  onChange: (index: number) => void
  onClose: () => void
  returnFocusTo: HTMLElement | null
  preview?: ReactNode
  detail?: { label: string; content: ReactNode }
  captionAction?: ReactNode
}

function LightboxImage({ item }: { item: ProjectGalleryItem }) {
  const region = item.sourceRegion
  if (region) {
    return <div className="project-lightbox-crop" style={{
      width: `min(calc(100vw - var(--space-12)), calc((100dvh - 12rem) * ${region.width / region.height}))`,
      aspectRatio: `${region.width} / ${region.height}`,
    }}>
      <img src={item.src} alt={item.caption} style={{
        width: `${100 * region.sourceWidth / region.width}%`,
        left: `${-100 * region.x / region.width}%`,
        top: `${-100 * region.y / region.height}%`,
      }} />
    </div>
  }
  return <img className="project-lightbox-image" src={item.src} alt={item.caption}
    loading={isGifSrc(item.src) ? 'eager' : undefined} decoding="async"
    style={{ boxShadow: item.transparentBackground ? 'none' : 'var(--shadow-overlay)' }} />
}

export function ProjectLightbox({ items, index, onChange, onClose, returnFocusTo, preview, detail, captionAction }: Props) {
  const { m } = useLanguage()
  const galleryLen = items.length
  const item = items[index]
  const canZoom = item.zoomable ?? !preview
  const [mode, setMode] = useState<'fit' | 'zoom' | 'detail'>('fit')
  const zoomArea = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const media = preview ?? <LightboxImage key={index} item={item} />

  useEffect(() => {
    // Capture the outside focus before either effect moves it into the dialog.
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const releaseScroll = lockBodyScroll()
    dialogRef.current?.querySelector('button')?.focus({ preventScroll: true })
    return () => {
      releaseScroll()
      const target = returnFocusTo?.isConnected ? returnFocusTo : previousFocus
      if (target?.isConnected) target.focus({ preventScroll: true })
    }
  }, [returnFocusTo])

  useEffect(() => {
    setMode('fit')
    if (!dialogRef.current?.contains(document.activeElement)) dialogRef.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [index])

  useEffect(() => {
    zoomArea.current?.focus({ preventScroll: true })
  }, [mode])

  useEffect(() => {
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented || event.repeat) return
      event.preventDefault()
      onClose()
    }
    // A focused demo receives its own key events. Let its controls consume Escape first.
    const frame = dialogRef.current?.querySelector('iframe')
    let frameDocument: Document | null = null
    const bindFrame = () => {
      frameDocument?.removeEventListener('keydown', onEscape)
      frameDocument = frame?.contentDocument ?? null
      frameDocument?.addEventListener('keydown', onEscape)
    }
    bindFrame()
    frame?.addEventListener('load', bindFrame)
    const onKey = (event: KeyboardEvent) => {
      onEscape(event)
      if (event.target !== zoomArea.current && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventDefault()
        if (event.key === 'ArrowLeft' && index > 0) onChange(index - 1)
        if (event.key === 'ArrowRight' && index < galleryLen - 1) onChange(index + 1)
      }
      if (event.key === 'Tab') {
        const controls = dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], [tabindex="0"]')
        if (!controls?.length) return
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      frame?.removeEventListener('load', bindFrame)
      frameDocument?.removeEventListener('keydown', onEscape)
      window.removeEventListener('keydown', onKey)
    }
  }, [index, galleryLen, onChange, onClose])

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={m.workDetail.galleryLightboxAria}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 220,
        background: 'var(--lightbox-bg)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-6)',
        paddingTop: 'max(var(--space-3), env(safe-area-inset-top))',
        paddingBottom: 'max(var(--space-3), env(safe-area-inset-bottom))',
      }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
    >
      <button
        type="button"
        aria-label={m.contact.closeAria}
        onClick={() => onClose()}
        style={{
          position: 'absolute',
          zIndex: 1,
          top: '10px',
          right: 'max(10px, env(safe-area-inset-right))',
          width: 44,
          height: 44,
          border: 'none',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--neutral-fill)',
          color: 'var(--text)',
          fontSize: 'var(--text-xl)',
          lineHeight: 1,
          cursor: 'pointer',
        }}
      >
        ×
      </button>
      {galleryLen > 1 && index > 0 ? (
        <button
          type="button"
          aria-label={m.workDetail.galleryPrevAria}
          onClick={(e) => {
            e.stopPropagation()
            onChange(index - 1)
          }}
          style={{
            position: 'absolute',
            zIndex: 1,
            left: 'max(10px, env(safe-area-inset-left))',
            top: '50%',
            transform: 'translateY(-50%)',
            width: 44,
            height: 44,
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--neutral-fill)',
            color: 'var(--text)',
            fontSize: 'var(--text-xl)',
            lineHeight: 1,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          ‹
        </button>
      ) : null}
      {galleryLen > 1 && index < galleryLen - 1 ? (
        <button
          type="button"
          aria-label={m.workDetail.galleryNextAria}
          onClick={(e) => {
            e.stopPropagation()
            onChange(index + 1)
          }}
          style={{
            position: 'absolute',
            zIndex: 1,
            right: 'max(10px, env(safe-area-inset-right))',
            top: '50%',
            transform: 'translateY(-50%)',
            width: 44,
            height: 44,
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--neutral-fill)',
            color: 'var(--text)',
            fontSize: 'var(--text-xl)',
            lineHeight: 1,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          ›
        </button>
      ) : null}
      <div
        className="project-lightbox-content"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.85rem',
          maxWidth: 'min(100%, calc(100vw - var(--space-12)))',
          maxHeight: 'min(calc(100dvh - 5.5rem), 100%)',
          minHeight: 0,
        }}
      >
        {mode === 'fit' ? media : (
          <div key={mode} ref={zoomArea} tabIndex={0} role="region"
            aria-label={mode === 'detail' ? detail?.label : '放大图片，使用方向键或滑动查看'}
            className={mode === 'detail' ? 'project-lightbox-detail' : 'project-lightbox-zoom-area'}
            onPointerDown={event => {
              if (mode !== 'zoom' || event.pointerType !== 'mouse' || event.button !== 0) return
              event.preventDefault()
              event.currentTarget.setPointerCapture(event.pointerId)
            }}
            onPointerMove={event => {
              const area = event.currentTarget
              if (event.pointerType === 'mouse' && area.hasPointerCapture(event.pointerId)) {
                area.scrollBy(-event.movementX, -event.movementY)
              }
            }}>
            {mode === 'detail' ? detail?.content : media}
          </div>
        )}
        <p
          style={{
            margin: 0,
            maxWidth: '42rem',
            textAlign: 'center',
            fontSize: 'var(--text-sm)',
            lineHeight: 'var(--leading-ui)',
            color: 'var(--muted)',
            letterSpacing: '0.01em',
          }}
        >
          {item.caption}
        </p>
        {canZoom && <div className="project-lightbox-actions">
          <button type="button" className="ui-button" aria-pressed={mode === 'zoom'}
            onClick={() => setMode(mode === 'zoom' ? 'fit' : 'zoom')}>
            {mode === 'zoom' ? '适应屏幕' : '放大查看'}
          </button>
          {detail && <button type="button" className="ui-button" aria-pressed={mode === 'detail'}
            onClick={() => setMode(mode === 'detail' ? 'fit' : 'detail')}>
            {mode === 'detail' ? '返回预览' : detail.label}
          </button>}
        </div>}
        {captionAction}
      </div>
    </div>,
    document.body,
  )
}
