import { type ComponentType, type ReactNode, useCallback, useRef, useState } from 'react'
import type { ProjectGalleryItem } from '../../data/projectDetails'
import { useLanguage } from '../../i18n/LanguageContext'
import { isGifSrc } from '../../lib/isGifSrc'
import { ProjectLightbox } from './ProjectLightbox'
import { LoadingImage } from './LoadingImage'

type ImageFrameProps = { children: ReactNode; item: ProjectGalleryItem; index: number }
const PlainImageFrame = ({ children }: ImageFrameProps) => <>{children}</>
type Props = { items: ProjectGalleryItem[]; lightboxItems?: ProjectGalleryItem[]; layout?: 'grid' | 'stacked'; imageFrame?: ComponentType<ImageFrameProps> }

export function ProjectGallery({ items, lightboxItems = items, layout = 'grid', imageFrame: ImageFrame = PlainImageFrame }: Props) {
  const { m } = useLanguage()
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const closeLightbox = useCallback(() => setLightboxIndex(null), [])

  return (
    <>
      <section
        aria-label={m.workDetail.galleryAria}
        className={`project-detail-gallery${layout === 'stacked' ? ' project-detail-gallery--stacked' : ''}`}
      >
        <div className="project-detail-gallery-grid">
          {items.map((item, idx) => (
            <figure
              key={`${item.src}-${idx}`}
              style={{
                margin: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.45rem',
              }}
            >
              <ImageFrame item={item} index={idx}>
              <button
                type="button"
                aria-label={`${m.workDetail.galleryOpenFullscreenAria}: ${item.caption}`}
                onClick={(event) => {
                  // Safari does not necessarily focus a button when it is clicked.
                  triggerRef.current = event.currentTarget
                  setLightboxIndex(lightboxItems.findIndex(candidate => candidate.src === item.src && candidate.caption === item.caption))
                }}
                style={{
                  display: 'block',
                  width: '100%',
                  margin: 0,
                  padding: 0,
                  border: item.transparentBackground ? '1px solid transparent' : '1px solid var(--rule)',
                  borderRadius: 'var(--radius-sm)',
                  boxSizing: 'border-box',
                  overflow: 'hidden',
                  cursor: 'zoom-in',
                  background: item.transparentBackground ? 'transparent' : 'var(--subtle)',
                  aspectRatio: item.sourceRegion ? `${item.sourceRegion.width} / ${item.sourceRegion.height}` : layout === 'stacked' ? undefined : '16 / 9',
                  position: 'relative',
                }}
              >
                <LoadingImage
                  src={item.previewSrc ?? item.src}
                  alt=""
                  loading={isGifSrc(item.src) ? 'eager' : undefined}
                  decoding="async"
                  style={{
                    position: item.sourceRegion ? 'absolute' : undefined,
                    maxWidth: item.sourceRegion ? 'none' : undefined,
                    left: item.sourceRegion ? `${-100 * item.sourceRegion.x / item.sourceRegion.width}%` : undefined,
                    top: item.sourceRegion ? `${-100 * item.sourceRegion.y / item.sourceRegion.height}%` : undefined,
                    width: item.sourceRegion ? `${100 * item.sourceRegion.sourceWidth / item.sourceRegion.width}%` : '100%',
                    height: item.sourceRegion ? 'auto' : layout === 'stacked' ? 'auto' : '100%',
                    aspectRatio: layout === 'stacked' ? item.previewCrop?.aspectRatio : undefined,
                    objectFit: layout === 'stacked' && !item.previewCrop ? 'contain' : 'cover',
                    objectPosition: item.previewCrop?.objectPosition,
                    display: 'block',
                    pointerEvents: 'none',
                  }}
                />
              </button>
              </ImageFrame>
              {!item.hideCaption && (
                <figcaption
                  style={{
                    fontSize: 'var(--text-xs)',
                    lineHeight: 'var(--leading-ui)',
                    color: 'var(--muted)',
                    letterSpacing: '0.01em',
                  }}
                >
                  {item.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </section>

      {lightboxIndex !== null && lightboxItems[lightboxIndex] ? (
        <ProjectLightbox items={lightboxItems} index={lightboxIndex} onChange={setLightboxIndex} onClose={closeLightbox} returnFocusTo={triggerRef.current} />
      ) : null}
    </>
  )
}
