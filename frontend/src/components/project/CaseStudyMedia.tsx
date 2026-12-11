import { createContext, lazy, Suspense, useContext, type ReactNode } from 'react'
import type { ProjectGalleryItem } from '../../data/projectDetails'
import { ProjectGallery } from './ProjectGallery'

const MeshGradientBackground = lazy(() => import('./MeshGradientBackground').then(module => ({ default: module.MeshGradientBackground })))

const HeroPaletteContext = createContext<string | undefined>(undefined)

export function CaseStudyHeroPalette({ slug, children }: { slug: string; children: ReactNode }) {
  return <HeroPaletteContext.Provider value={slug}>{children}</HeroPaletteContext.Provider>
}

/** Shared exhibition frame; the original image remains available in the lightbox. */
export function CaseStudyMediaFrame({ children, index = 0, item, animated = false, mesh, speed }: { children: ReactNode; index?: number; item?: ProjectGalleryItem; animated?: boolean; mesh?: boolean; speed?: number }) {
  const heroPalette = useContext(HeroPaletteContext)
  const palette = item ? Array.from(item.src).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 4 : index % 4
  const showMesh = mesh ?? Boolean(heroPalette || animated)
  return <div className={`case-study-media case-study-media--${palette}${heroPalette || animated ? " project-hero-gradient" : ""}`} data-hero-palette={heroPalette}>{showMesh && <Suspense fallback={null}><MeshGradientBackground speed={speed} /></Suspense>}{children}</div>
}

export function CaseStudyGallery({ items, lightboxItems }: { items: ProjectGalleryItem[]; lightboxItems?: ProjectGalleryItem[] }) {
  return <ProjectGallery items={items} lightboxItems={lightboxItems} layout="stacked" imageFrame={CaseStudyMediaFrame} />
}

export function CaseStudyPlaceholder({ title }: { title: string }) {
  return <CaseStudyMediaFrame><div className="case-study-placeholder" role="img" aria-label={`${title} · 配图待补`}><span>{title}</span><small>配图待补</small></div></CaseStudyMediaFrame>
}
