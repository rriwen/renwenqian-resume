import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { ProjectGalleryItem } from '../../data/projectDetails'
import { useLanguage } from '../../i18n/LanguageContext'
import { isGifSrc } from '../../lib/isGifSrc'

type Props = {
  items: ProjectGalleryItem[]
  index: number
  onChange: (index: number) => void
  onClose: () => void
  returnFocusTo: HTMLElement | null
  preview?: ReactNode
  captionAction?: ReactNode
}

export function ProjectLightbox({ items, index, onChange, onClose, returnFocusTo, preview, captionAction }: Props) {
  const { m } = useLanguage()
  const galleryLen = items.length
  const region = items[index].sourceRegion
  const canZoom = items[index].zoomable && !region && !preview
  const [zoomed, setZoomed] = useState(false)
  const zoomArea = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const [lightboxIntrinsic, setLightboxIntrinsic] = useState<{ w: number; h: number } | null>(null)

  useEffect(() => {
    // Capture the outside focus before either effect moves it into the dialog.
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.querySelector('button')?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      const target = returnFocusTo?.isConnected ? returnFocusTo : previousFocus
      if (target?.isConnected) target.focus()
    }
  }, [returnFocusTo])

  useEffect(() => {
    setZoomed(false)
    setLightboxIntrinsic(null)
    if (!dialogRef.current?.contains(document.activeElement)) dialogRef.current?.querySelector('button')?.focus()
  }, [index])

  useEffect(() => {
    if (zoomed) zoomArea.current?.focus({ preventScroll: true })
  }, [zoomed])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.target !== zoomArea.current && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventDefault()
        if (event.key === 'ArrowLeft' && index > 0) onChange(index - 1)
        if (event.key === 'ArrowRight' && index < galleryLen - 1) onChange(index + 1)
      }
      if (event.key === 'Tab') {
        const controls = dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], iframe[tabindex="0"]')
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
    return () => window.removeEventListener('keydown', onKey)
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
      onClick={() => onClose()}
    >
      <button
        type="button"
        aria-label={m.contact.closeAria}
        onClick={() => onClose()}
        style={{
          position: 'absolute',
          top: '10px',
          right: 'max(10px, env(safe-area-inset-right))',
          width: 44,
          height: 44,
          border: 'none',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--hover-bg)',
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
            left: 'max(10px, env(safe-area-inset-left))',
            top: '50%',
            transform: 'translateY(-50%)',
            width: 44,
            height: 44,
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--hover-bg)',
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
            right: 'max(10px, env(safe-area-inset-right))',
            top: '50%',
            transform: 'translateY(-50%)',
            width: 44,
            height: 44,
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--hover-bg)',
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
        onClick={(e) => e.stopPropagation()}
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
        {canZoom && zoomed ? (
          <div ref={zoomArea} tabIndex={0} role="region" aria-label="放大图片，使用方向键或滑动查看"
            className="project-lightbox-zoom-area">
            <img src={items[index].src} alt={items[index].caption} />
          </div>
        ) : preview ?? (region ? (
          <div style={{ position: 'relative', overflow: 'hidden', flexShrink: 0, width: `min(calc(100vw - 3rem), calc((100dvh - 9rem) * ${region.width / region.height}))`, aspectRatio: `${region.width} / ${region.height}`, borderRadius: 'var(--radius-sm)', background: '#fff' }}>
            <img src={items[index].src} alt={items[index].caption} style={{ position: 'absolute', display: 'block', maxWidth: 'none', width: `${100 * region.sourceWidth / region.width}%`, height: 'auto', left: `${-100 * region.x / region.width}%`, top: `${-100 * region.y / region.height}%` }} />
          </div>
        ) : <img
          key={index}
          src={items[index].src}
          alt={items[index].caption}
          loading={isGifSrc(items[index].src) ? 'eager' : undefined}
          decoding="async"
          onLoad={(e) => {
            const { naturalWidth, naturalHeight } = e.currentTarget
            if (naturalWidth > 0 && naturalHeight > 0) {
              setLightboxIntrinsic({ w: naturalWidth, h: naturalHeight })
            }
          }}
          style={{
            maxWidth: lightboxIntrinsic ? `min(100%, ${lightboxIntrinsic.w}px)` : '100%',
            maxHeight: lightboxIntrinsic
              ? `min(min(calc(100dvh - 8.5rem), 85dvh), ${lightboxIntrinsic.h}px)`
              : 'min(calc(100dvh - 8.5rem), 85dvh)',
            width: 'auto',
            height: 'auto',
            objectFit: 'contain',
            objectPosition: 'center',
            display: 'block',
            borderRadius: 'var(--radius-sm)',
            boxShadow: items[index].transparentBackground ? 'none' : 'var(--shadow-overlay)',
            ...(isGifSrc(items[index].src)
              ? {
                  imageRendering: 'smooth',
                }
              : {}),
          }}
        />)}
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
          {items[index].caption}
        </p>
        {canZoom && (
          <button type="button" className="ui-button" aria-pressed={zoomed}
            onClick={() => setZoomed(value => !value)}>
            {zoomed ? '适应屏幕' : '放大查看'}
          </button>
        )}
        {captionAction}
      </div>
    </div>,
    document.body,
  )
}
