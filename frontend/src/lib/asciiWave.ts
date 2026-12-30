export type AsciiFrame = { time: number; dt: number; reduced: boolean; onPaper: boolean }

// Share the hero's clock, but only redraw canvases that are on screen.
export function animateAscii(
  canvas: HTMLCanvasElement,
  resize: () => void,
  draw: (frame: AsciiFrame) => void,
  related: Element[] = [],
) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0, active = false, last = 0, time = 0
  const render = (dt: number, reduced: boolean) => {
    time += dt * .43
    draw({ time, dt, reduced, onPaper: document.documentElement.dataset.theme === 'light' })
  }
  const tick = (now: number) => {
    if (!active || document.hidden) return
    if (motion.matches) return render(0, true)
    if (now - last > 32) {
      render(Math.min(60, now - last) / 1000, false)
      last = now
    }
    frame = requestAnimationFrame(tick)
  }
  const sync = () => {
    cancelAnimationFrame(frame)
    if (!active || document.hidden) return
    resize()
    render(0, motion.matches)
    if (!motion.matches) frame = requestAnimationFrame(tick)
  }
  const view = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting
    sync()
  })
  const size = new ResizeObserver(sync)
  const theme = new MutationObserver(sync)
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  view.observe(canvas)
  size.observe(canvas)
  related.forEach(node => size.observe(node))
  motion.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
  return () => {
    // A renderer can stop from inside its first draw if its context is unavailable.
    active = false
    cancelAnimationFrame(frame)
    size.disconnect()
    view.disconnect()
    theme.disconnect()
    motion.removeEventListener('change', sync)
    document.removeEventListener('visibilitychange', sync)
  }
}

export function drawAsciiWave(
  ink: CanvasRenderingContext2D, width: number, height: number,
  time: number, onPaper: boolean, rightEdge = 0,
) {
  ink.fillStyle = onPaper ? '#55aaf2' : '#70adff'
  ink.font = '10px monospace'
  ink.textAlign = 'center'
  ink.textBaseline = 'middle'
  for (let x = 5; x < width; x += 10) {
    const u = x / width
    const phase = u * 8 - time * 1.6
    const ridge = .55 + .16 * Math.sin(phase) + .08 * Math.sin(phase * 1.6 + time)
    const fade = (1 - u * u) ** 2
    for (let y = 6; y < height; y += 11) {
      const d = (y / height - ridge) * 5
      const seed = (x * 17 + y * 31 + x * y) % 127
      const alpha = fade * Math.exp(-d * d) * (.23 + .32 * seed / 127)
      if (alpha < .035) continue
      ink.globalAlpha = alpha
      const chars = Math.abs(d) > .8 ? '..:+' : '.:+*4x+'
      const glyph = chars[(seed + Math.floor(time * 2 - u * 4 + 4)) % chars.length]
      ink.fillText(glyph, rightEdge ? rightEdge - x : x, y)
    }
  }
}
