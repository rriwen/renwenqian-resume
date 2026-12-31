import { type ComponentType, type ReactNode, useRef } from 'react'
import type { ProjectGalleryItem } from '../../data/projectDetails'
import { useLanguage } from '../../i18n/LanguageContext'
import { useNearViewport } from '../../hooks/useNearViewport'
import { useGalleryOverlay } from '../../hooks/useProjectOverlay'
import { ProjectLightbox } from './ProjectLightbox'
import { LoadingImage } from './LoadingImage'

type ImageFrameProps = { children: ReactNode; item: ProjectGalleryItem; index: number }
const PlainImageFrame = ({ children }: ImageFrameProps) => <>{children}</>

/** Keep the original source for frame colors and labels, but decode only the displayed region. */
function galleryImage(item: ProjectGalleryItem): ProjectGalleryItem {
  const region = item.sourceRegion
  if (!region?.tile) return item
  return { ...item, src: region.tile, sourceRegion: undefined, previewSize: [region.width, region.height] }
}

type Props = {
  items: ProjectGalleryItem[]
  lightboxItems?: ProjectGalleryItem[]
  layout?: 'grid' | 'stacked'
  imageFrame?: ComponentType<ImageFrameProps>
  priority?: boolean
}

/** Reserve layout before assigning a URL. Native lazy loading can fetch images several screens ahead. */
function DeferredImage({ ratio, children }: { ratio: string; children: ReactNode }) {
  const placeholder = useRef<HTMLSpanElement>(null)
  const near = useNearViewport(placeholder, { rootMargin: '640px 0px', once: true })
  return near ? children : <span ref={placeholder} aria-hidden="true" style={{ display: 'block', aspectRatio: ratio }} />
}

function GalleryPreview({ item, stacked, priority }: { item: ProjectGalleryItem; stacked: boolean; priority: boolean }) {
  const { sourceRegion: region, previewSize, previewCrop } = item
  const src = item.previewSrc ?? item.src
  if (region) {
    // Measure the visible crop, not the oversized sheet positioned behind it.
    return <DeferredImage ratio={region.width + ' / ' + region.height}>
      <LoadingImage src={src} alt="" decoding="async" style={{
        position: 'absolute',
        maxWidth: 'none',
        left: -100 * region.x / region.width + '%',
        top: -100 * region.y / region.height + '%',
        width: 100 * region.sourceWidth / region.width + '%',
        height: 'auto',
        display: 'block',
        pointerEvents: 'none',
      }} />
    </DeferredImage>
  }

  const image = <LoadingImage
    src={src}
    width={previewSize?.[0]}
    height={previewSize?.[1]}
    alt=""
    loading={priority || previewSize ? 'eager' : 'lazy'}
    decoding="async"
    style={{
      width: '100%',
      height: stacked ? 'auto' : '100%',
      aspectRatio: stacked ? previewCrop?.aspectRatio : undefined,
      objectFit: stacked && !previewCrop ? 'contain' : 'cover',
      objectPosition: previewCrop?.objectPosition,
      display: 'block',
      pointerEvents: 'none',
    }}
  />
  if (priority || !previewSize) return image
  const ratio = stacked ? String(previewCrop?.aspectRatio ?? previewSize.join(' / ')) : '16 / 9'
  return <DeferredImage ratio={ratio}>{image}</DeferredImage>
}

export function ProjectGallery({ items, lightboxItems = items, layout = 'grid', imageFrame: ImageFrame = PlainImageFrame, priority = false }: Props) {
  const { m } = useLanguage()
  const [lightboxIndex, setLightboxIndex] = useGalleryOverlay(`gallery:${items[0]?.src}:${items[0]?.caption}`)
  const triggerRef = useRef<HTMLButtonElement | null>(null)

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
                  <GalleryPreview item={galleryImage(item)} stacked={layout === 'stacked'} priority={priority && idx === 0} />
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
        <ProjectLightbox items={lightboxItems.map(galleryImage)} index={lightboxIndex} onChange={setLightboxIndex} onClose={() => setLightboxIndex(null)} returnFocusTo={triggerRef.current} />
      ) : null}
    </>
  )
}
