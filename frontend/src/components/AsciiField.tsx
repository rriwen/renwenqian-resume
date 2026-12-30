import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { animateAscii, drawAsciiWave } from '../lib/asciiWave'

// Sample the hero's alphabet on a square grid. Keep the SVG in CSS pixels so
// scaling an illustration (e.g. either project cover) never scales its type.
const alphabet = '.:+14x*#'
const cell = 10
const side = 16
const positions = Array.from({length:side}, (_, i) => cell * (i + .5))
const rows = positions.map((y, j) => positions.map((x, i) => {
  const seed = (x * 73 + y * 29 + x * y * 3) % 127
  return alphabet[(seed + Math.floor((i + j) / 8)) % alphabet.length]
}).join(''))

export function useAsciiHover() {
  const [hovered, setHovered] = useState(false)
  return [hovered, {
    onPointerEnter: (event: PointerEvent<HTMLElement>) => setHovered(event.pointerType !== 'touch'),
    onPointerLeave: () => setHovered(false),
    onPointerCancel: () => setHovered(false),
  }] as const
}

type AsciiPatternProps = {
  id?: string
  shuffle?: boolean | 'ambient'
  spacing?: number
}

export function AsciiPattern({ id = 'folio-symbols', shuffle = false, spacing = cell }: AsciiPatternProps) {
  const pattern = useRef<SVGPatternElement>(null)
  useEffect(() => {
    if (!shuffle) return
    const ambient = shuffle === 'ambient'
    const motion = matchMedia(ambient ? '(prefers-reduced-motion:no-preference)'
      : '(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
    const lines = pattern.current!.querySelectorAll('text')
    let timer: number | undefined
    // Keep the grid fixed and change fewer cells during continuous playback.
    const fraction = ambient ? .12 : .2
    const tick = () => lines.forEach(line => {
      line.textContent = line.textContent!.replace(/./g, glyph =>
        Math.random() < fraction ? alphabet[Math.floor(Math.random() * alphabet.length)] : glyph)
    })
    const sync = () => {
      window.clearInterval(timer)
      if (motion.matches && !document.hidden) timer = window.setInterval(tick, ambient ? 180 : 130)
    }
    sync()
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      window.clearInterval(timer)
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [shuffle])
  useLayoutEffect(() => {
    const tile = pattern.current!
    const star = tile.closest('.folio-home')?.querySelector('.folio-art')
    if (!star) return
    const sync = () => {
      // Mirror HeroArt's 640-unit drawing surface and its small-canvas breakpoint.
      const width = star.clientWidth
      const step = width * (width < 700 ? 10 : 6) / 640
      tile.setAttribute('patternTransform', `scale(${step / cell})`)
    }
    const observer = new ResizeObserver(sync)
    observer.observe(star)
    sync()
    return () => observer.disconnect()
  }, [])
  return <svg className="ascii-pattern" width="0" height="0" aria-hidden="true" focusable="false">
    <defs>
      <pattern ref={pattern} id={id} width={cell * side} height={cell * side}
        patternTransform={`scale(${spacing / cell})`}
        patternUnits="userSpaceOnUse" fill="currentColor" fontFamily="monospace"
        fontSize={cell * .96} fontWeight="500" textAnchor="middle" dominantBaseline="central">
        {rows.map((line, i) =>
          <text key={i} x={positions.join(' ')} y={positions[i]}>{line}</text>)}
      </pattern>
    </defs>
  </svg>
}

export function AsciiField({ className, patternId = 'folio-symbols' }: { className: string; patternId?: string }) {
  return <svg className={`ascii-field ${className}`} aria-hidden="true" focusable="false">
    <rect width="110%" height="110%" fill={`url(#${patternId})`}/>
  </svg>
}

export function ProjectAscii() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current!
    const ink = el.getContext('2d')
    if (!ink) return
    let width = 0, height = 0
    const resize = () => {
      const ratio = Math.min(devicePixelRatio, 2)
      width = el.clientWidth
      height = el.clientHeight
      el.width = Math.round(width * ratio)
      el.height = Math.round(height * ratio)
      ink.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    return animateAscii(el, resize, ({time, onPaper}) => {
      ink.clearRect(0, 0, width, height)
      const span = Math.min(width * .32, 520)
      drawAsciiWave(ink, span, height, time, onPaper)
      drawAsciiWave(ink, span, height, time + 2.4, onPaper, width)
    })
  }, [])
  return <canvas ref={canvas} className="ascii-field project-ascii" aria-hidden="true"/>
}

export function ContactAscii() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current!
    const ink = el.getContext('2d')
    if (!ink) return
    const section = el.parentElement!
    const form = section.querySelector('form')
    const streaks: { phase:number; speed:number }[] = []
    let width = 0, height = 0, step = 0
    const resize = () => {
      // Leave space for validation messages and a manually resized textarea.
      const gap = form ? section.clientHeight - form.offsetTop - form.offsetHeight : el.clientHeight
      height = Math.max(0, Math.min(el.clientHeight, gap))
      width = el.clientWidth
      step = width < 700 ? 10 : 12
      while (streaks.length < width / step) {
        streaks.push({ phase:Math.random(), speed:7 + Math.random() * 7 })
      }
      const ratio = Math.min(devicePixelRatio, 2)
      el.width = Math.round(width * ratio)
      el.height = Math.round(el.clientHeight * ratio)
      ink.setTransform(ratio, 0, 0, ratio, 0, (el.clientHeight - height) * ratio)
      ink.font = `${step}px monospace`
      ink.textAlign = 'center'
      ink.textBaseline = 'middle'
    }
    return animateAscii(el, resize, ({time, onPaper}) => {
      ink.clearRect(0, 0, width, height)
      const rows = height / step
      const columns = Math.floor(width / step)
      // Keep the type on a fixed grid. Only the light travels up each column.
      for (let i = 0; i < columns; i++) {
        const x = (width + (2 * i + 1 - columns) * step) / 2
        const { phase, speed } = streaks[i]
        const head = (phase * (rows + 9) + time * speed) % (rows + 9) - 2
        for (let j = 0; j + .5 < rows; j++) {
          const seed = (i * 53 + j * 37 + i * j * 7) % 127
          const fade = 1 - (j + .5) / rows
          const d = head - j
          const pulse = Math.exp(-Math.abs(d) * (d < 0 ? 2 : .48))
          const alpha = fade * (.1 + .32 * seed / 127 + .6 * pulse)
          if (alpha < .035) continue
          ink.globalAlpha = onPaper ? alpha * .85 : alpha
          ink.fillStyle = onPaper ? '#147bdf' : pulse > .65 ? '#e0f6ff' : '#92d1ff'
          const glyph = (seed + Math.floor(time * 2 + seed / 11)) % alphabet.length
          ink.fillText(alphabet[glyph], x, height - (j + .5) * step)
        }
      }
    }, form ? [form] : [])
  }, [])
  return <canvas ref={canvas} className="ascii-field contact-ascii" aria-hidden="true"/>
}
