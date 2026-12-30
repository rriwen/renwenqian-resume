import { lazy, Suspense, useState, type RefObject } from 'react'

const Lanyard = lazy(() => import('./Lanyard/Lanyard'))

export function ContactBadge({ dark, panelRef }: { dark: boolean; panelRef?: RefObject<HTMLDivElement> }) {
  const [badgeReady, setBadgeReady] = useState(false)
  const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches
  return <div className="contact-lanyard" aria-hidden="true">
    {!badgeReady && <div className="contact-badge-placeholder">
      <div className="contact-badge-clip" />
      <div className="contact-badge-card"><img src={`/images/lanyard/front${dark ? '-dark' : ''}.svg`} alt="" /></div>
    </div>}
    {animate && <Suspense fallback={null}>
      <Lanyard
        onReady={() => setBadgeReady(true)}
        renderContainerRef={panelRef}
        frontImage={`/images/lanyard/front${dark ? '-dark' : ''}.svg`}
        backImage={`/images/lanyard/back${dark ? '-dark' : ''}.svg`}
        orientation="landscape"
        cardColor={dark ? '#191b1e' : '#f4f4f5'}
        finish="matte"
        size={panelRef ? 0.88 : 0.65}
        strapColor={panelRef ? undefined : '#194eea'}
        strapLength={panelRef ? 0.12 : 0.56}
        strapWidth={0.5}
        breeze={0.25}
        damping={0.65}
        interactive
        intro={false}
      />
    </Suspense>}
  </div>
}
