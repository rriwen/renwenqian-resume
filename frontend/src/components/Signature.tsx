import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

function SantaHat() {
  return <g className="computer-hat" transform="translate(1.44 .6) scale(.88)">
    <path d="M2 3C6-5 13-12 20-11.5Q28-11 30 .5L22-3 20 6Z" fill="url(#festive-red)"/>
    <path d="M21-1Q21-7 25-7Q22-5 29 0L22-3Z" fill="#ba1632"/>
    <path d="M8-2q5-6 10-7" stroke="#ff9980" strokeWidth="1.2" strokeLinecap="round"/>
    <g fill="url(#signature-shell)" stroke="#a6c0ee" strokeWidth=".6">
      <path d="M.4 2.8Q.6 1 2.7 1L21 3.3Q23 3.6 22.6 6Q22.3 8.3 20.4 8L1.8 5.8Q-.2 5.5.4 2.8Z"/>
      <circle className="hat-pom" cx="29.6" cy=".7" r="3.6"/>
    </g>
  </g>
}

function Firecrackers() {
  return <g className="computer-firecrackers" transform="translate(3 1.08) scale(.88)">
    <path d="M25 9Q30-9 36 2V27" stroke="#f49b30" strokeWidth="1.4"/>
    <circle cx="25.3" cy="9" r="2.6" fill="url(#signature-shell)" stroke="#829eda" strokeWidth=".6"/>
    <path d="m36-4 4 4-4 4-4-4Z" fill="url(#festive-red)" stroke="#ffce59"/>
    <circle cx="36" r="1.2" fill="#ffe38f"/>
    {[0,1,2,3,4,5].map(i=>
      <g key={i} transform={`translate(36 ${4 + i*3.4}) rotate(${i%2 ? -39 : 39})`}>
        <rect x="-2.45" width="4.9" height="9.2" rx="1" fill="url(#festive-red)" stroke="#c81e2c" strokeWidth=".4"/>
        <path d="M-2.45 1.3h4.9m-4.9 6.5h4.9" stroke="#ffda66" strokeWidth="1.3"/>
      </g>
    )}
    <g className="firecracker-spark">
      <path d="m36 24 1.3 4.2L42 27l-3.6 3.1 3 3.6-4.3-1.7L36 36.5 34.8 32l-4.4 1.7 3.1-3.6L30 27l4.6 1.2Z" fill="#ffab22"/>
      <circle cx="36" cy="30" r="1.6" fill="#fff1aa"/>
    </g>
  </g>
}

const holidays = [<SantaHat/>, <Firecrackers/>]

function MiniComputer({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="signature-shell" x1=".2" x2=".65" y2="1">
        <stop stopColor="#fff"/>
        <stop offset=".7" stopColor="#d6e7ff"/>
        <stop offset="1" stopColor="#99baff"/>
      </linearGradient>
      <linearGradient id="signature-side" x1=".2" x2=".6" y2="1">
        <stop stopColor="#96bbff"/>
        <stop offset=".5" stopColor="#497def"/>
        <stop offset="1" stopColor="#1b419e"/>
      </linearGradient>
      <linearGradient id="signature-screen" x1=".35" x2=".6" y2="1">
        <stop stopColor="#264884"/>
        <stop offset=".48" stopColor="#040e27"/>
        <stop offset="1" stopColor="#122d65"/>
      </linearGradient>
      <linearGradient id="festive-red" x1=".3" x2=".65" y2="1">
        <stop stopColor="#ff6541"/>
        <stop offset=".5" stopColor="#f42d3c"/>
        <stop offset="1" stopColor="#bf0e2e"/>
      </linearGradient>
    </defs>
    <path d="M3 22v2.5q0 1 .9 1.1l13.4 1.3q1 .1 1.8-.4l6.3-3.6v-3z" fill="#3658a2"/>
    <path d="M2.6 4.5 8.5 1.4Q9.3 1 10.4 1.1l14.4 1.4q2 .2 2 2.2v14.7q0 1.7-1.4 2.5l-6.6 3.6L3 22Z"
      fill="url(#signature-side)" stroke="#789fec" strokeWidth=".6"/>
    <path d="M2.6 4.5 8.5 1.4Q9.3 1 10.4 1.1l14.4 1.4q.8.1 1.3.6l-6.9 3.8Z" fill="#c4dcff"/>
    <path d="M22 15v5m1.6-5.9v5m1.6-5.9v5" stroke="#173b8a" strokeWidth=".9" strokeLinecap="round"/>
    <g transform="matrix(1 .1 0 1 1.4 4.2)">
      <rect width="18.8" height="19.5" rx="2.3" fill="url(#signature-shell)" stroke="#88aeef" strokeWidth=".55"/>
      <rect x="2" y="2" width="14.8" height="12.1" rx="2.6" fill="url(#signature-screen)" stroke="#8ea9d2" strokeWidth=".65"/>
      <g className="computer-face" fill="#a5f4ff">
        <rect x="4.6" y="4.5" width="2" height="7" rx="1"/>
        <rect className="computer-right-eye" x="11.6" y="4.5" width="2" height="7" rx="1"/>
        <rect className="computer-cross" x="11.6" y="4.5" width="2" height="7" rx="1" opacity="0"/>
      </g>
      <circle cx="3.5" cy="16.8" r=".95" fill="#175de6"/>
      <path d="M10 16.8h5.5" stroke="#304c88" strokeWidth="1.3" strokeLinecap="round"/>
    </g>
    {children}
  </svg>
}

export function Signature() {
  const [holiday, setHoliday] = useState(-1)
  const advance = () => setHoliday(i => (i + 1) % holidays.length)
  return <Link className="signature" aria-label="DESIGN.4x" to="/" onClick={()=>window.scrollTo(0,0)}
    onPointerEnter={e => { if (!e.currentTarget.matches(':focus-visible')) advance() }}
    onFocus={e => { if (!e.currentTarget.matches(':hover')) advance() }}>
    DESIGN<span className="signature-diamond" aria-hidden="true"/>
    <span className="signature-end" aria-hidden="true">
      <span>4x</span>
      <MiniComputer>
        <g className="computer-holiday" onAnimationIteration={advance}>{holidays[holiday]}</g>
      </MiniComputer>
    </span>
  </Link>
}
