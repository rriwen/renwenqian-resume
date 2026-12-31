import { createContext, useContext, useRef, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { ArrowsOut, ArrowUpRight } from '@phosphor-icons/react'
import type { ProjectGalleryItem } from '../../data/projectDetails'
import { useProjectOverlay } from '../../hooks/useProjectOverlay'
import { MeshGradientBackground } from './MeshGradientBackground'
import { ProjectGallery } from './ProjectGallery'
import { ProjectLightbox } from './ProjectLightbox'
import { PrototypePreview } from './PrototypePreview'

const HeroPaletteContext = createContext<string | undefined>(undefined)

export function CaseStudyHeroPalette({ slug, children }: { slug: string; children: ReactNode }) {
  return <HeroPaletteContext.Provider value={slug}>{children}</HeroPaletteContext.Provider>
}

function CoverBrowser({ children }: { children: ReactNode }) {
  return <div className="cover-browser">
    <div className="cover-browser-bar" aria-hidden="true">
      <span className="cover-browser-lights" />
    </div>
    {children}
  </div>
}

/** Shared exhibition frame; the original image remains available in the lightbox. */
export function CaseStudyMediaFrame({ children, index = 0, item, animated = false, speed }: { children: ReactNode; index?: number; item?: ProjectGalleryItem; animated?: boolean; speed?: number }) {
  const heroPalette = useContext(HeroPaletteContext)
  const palette = item ? Array.from(item.src).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 4 : index % 4
  const showMesh = Boolean(heroPalette || animated)
  return <div className={`case-study-media case-study-media--${palette}${showMesh ? " project-hero-gradient" : ""}`} data-hero-palette={heroPalette}>
    {showMesh && <MeshGradientBackground speed={speed} />}
    {heroPalette ? <CoverBrowser>{children}</CoverBrowser> : children}
  </div>
}

export function CaseStudyGallery({ items, lightboxItems }: { items: ProjectGalleryItem[]; lightboxItems?: ProjectGalleryItem[] }) {
  const isCover = Boolean(useContext(HeroPaletteContext))
  return <ProjectGallery priority={isCover} items={items} lightboxItems={lightboxItems} layout="stacked" imageFrame={CaseStudyMediaFrame} />
}

type PrototypeIllustrationProps = {
  url: string
  title: string
  viewportWidth: number
  viewportHeight: number
  fitHeight?: boolean
}

export function PrototypeIllustration({ fitHeight, ...demo }: PrototypeIllustrationProps) {
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useProjectOverlay(demo.url)
  const style = {
    '--prototype-ratio': demo.viewportWidth / demo.viewportHeight,
    '--prototype-width': `${demo.viewportWidth}px`,
  } as CSSProperties
  return <div className="case-study-prototype" style={fitHeight ? { height: '100%' } : undefined}>
    <PrototypePreview {...demo} fitHeight={fitHeight} interactive={false} />
    <button ref={trigger} type="button" aria-haspopup="dialog" aria-label={`放大查看${demo.title}`} onClick={() => setOpen(true)}>
      <ArrowsOut size={16} aria-hidden="true" />
    </button>
    {open && <ProjectLightbox items={[{ src: demo.url, caption: demo.title, zoomable: true }]}
      index={0} onChange={() => {}} onClose={() => setOpen(false)} returnFocusTo={trigger.current}
      preview={<div className="case-study-prototype-expanded" style={style}>
        <PrototypePreview {...demo} interactive={false} eager />
      </div>} />}
  </div>
}

export function CaseStudyPrototype({ viewportHeight, previewUrl, showOpenLink = true, children, ...props }: ComponentProps<typeof PrototypePreview> & { previewUrl?: string; showOpenLink?: boolean; children?: ReactNode }) {
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useProjectOverlay(props.url)
  const item = { src: props.poster ?? props.url, caption: props.title }
  // Enlarge an embedded frame at its original ratio. A custom diagram opens a separate page.
  const expandedHeight = children == null ? viewportHeight : undefined
  const expandedStyle = props.viewportWidth && expandedHeight
    ? { '--prototype-ratio': props.viewportWidth / expandedHeight } as CSSProperties
    : undefined
  return <CaseStudyMediaFrame item={item}>
    <div className="case-study-prototype">
      {children ?? <PrototypePreview {...props} url={previewUrl ?? props.url} viewportHeight={viewportHeight} interactive={false} />}
      <button ref={trigger} type="button" aria-label={`放大查看${props.title}`} onClick={() => setOpen(true)} />
    </div>
    {open && <ProjectLightbox items={[item]} index={0} onChange={() => {}} onClose={() => setOpen(false)}
      returnFocusTo={trigger.current}
      preview={<div className="case-study-prototype-expanded" style={expandedStyle}>
        <PrototypePreview {...props} viewportHeight={expandedHeight} eager interactive="always" />
      </div>}
      captionAction={showOpenLink &&
        <a className="ui-button case-study-demo" href={props.url} target="_blank" rel="noopener noreferrer">
          在新窗口打开<ArrowUpRight size={16} aria-hidden="true" />
        </a>
      } />}
  </CaseStudyMediaFrame>
}

export function CaseStudyPlaceholder({ title }: { title: string }) {
  return <CaseStudyMediaFrame><div className="case-study-placeholder" role="img" aria-label={`${title} · 配图待补`}><span>{title}</span><small>配图待补</small></div></CaseStudyMediaFrame>
}
