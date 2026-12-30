import { useEffect, useRef } from 'react'
import { animateAscii } from '../../lib/asciiWave'

// The three axes meet beyond the lower-left corner of the 1000-unit viewBox.
const source = { x: -250, y: 1090 }
const beams = [
  { slope: -1.44, spread: 940, opacity: .54 },
  { slope: -.87, spread: 2070, opacity: .64 },
  { slope: -.44, spread: 780, opacity: .49 },
]

const glyphs = '.:+14x*#'
const night = ['#618eff', '#4fabff', '#8bbcff', '#b2c9ff', '#e2f3ff']
const day = ['#2355a0', '#3487dc', '#1175bb', '#5da9f6']

function BeamAscii() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')
    if (!ctx) return
    const step = 10
    let elapsed = 0
    const resize = () => {
      const ratio = Math.min(devicePixelRatio, 2)
      el.width = Math.round(el.clientWidth * ratio)
      el.height = Math.round(el.clientHeight * ratio)
      ctx.scale(ratio, ratio)
      ctx.font = '10px monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
    }
    return animateAscii(el, resize, ({ dt, onPaper }) => {
      elapsed += dt
      if (dt && elapsed < .18) return
      elapsed = 0
      const colors = onPaper ? day : night
      const { clientWidth, clientHeight } = el
      for (let y = 0; y < clientHeight; y += step) {
        for (let x = 0; x < clientWidth; x += step) {
          // Fill the field once, then refresh scattered cells without flashing the whole layer.
          if (dt && Math.random() > .08) continue
          ctx.clearRect(x, y, step, step)
          ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)]
          ctx.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], x + step/2, y + step/2)
        }
      }
    })
  }, [])
  return <canvas className="about-ascii" ref={canvas} />
}

export function AboutBackdrop() {
  return <div className="about-backdrop" aria-hidden="true">
    <svg className="about-beams" viewBox="0 0 1000 1000" preserveAspectRatio="none" focusable="false">
      <defs>
        <linearGradient id="about-beam" x2="0" y2="1">
          <stop stopColor="var(--star-blue)" stopOpacity="0" />
          <stop offset=".16" stopColor="var(--star-blue)" stopOpacity=".03" />
          <stop offset=".32" stopColor="var(--star-blue)" stopOpacity=".15" />
          <stop offset=".43" stopColor="var(--beam-ink)" stopOpacity=".48" />
          <stop offset=".49" stopColor="var(--beam-core)" stopOpacity=".97" />
          <stop offset=".5" stopColor="var(--beam-core)" />
          <stop offset=".51" stopColor="var(--beam-core)" stopOpacity=".97" />
          <stop offset=".57" stopColor="var(--beam-ink)" stopOpacity=".48" />
          <stop offset=".68" stopColor="var(--star-blue)" stopOpacity=".15" />
          <stop offset=".84" stopColor="var(--star-blue)" stopOpacity=".03" />
          <stop offset="1" stopColor="var(--star-blue)" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="about-glint">
          <stop stopColor="#e5f6ff" />
          <stop offset=".24" stopColor="#93cbff" stopOpacity=".55" />
          <stop offset="1" stopColor="var(--beam-ink)" stopOpacity="0" />
        </radialGradient>
      </defs>
      {beams.map(({ slope, spread, opacity }, index) =>
        <g key={slope} opacity={opacity} transform={`matrix(1 ${slope} 0 1 0 ${source.y - slope * source.x})`}>
          <rect width="1000" y={-spread/2} height={spread} fill="url(#about-beam)" />
          <ellipse className="beam-glint" rx="340" ry={spread * .16} fill="url(#about-glint)" opacity=".19"
            style={{ animationDelay: `${-index * 3}s` }} />
        </g>
      )}
    </svg>
    <BeamAscii />
  </div>
}
