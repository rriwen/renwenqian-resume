import type { PointerEvent } from 'react'

export function trackButtonGlow(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === 'touch') return
  const button = event.currentTarget
  const { left, top } = button.getBoundingClientRect()
  button.style.setProperty('--glow-point', (event.clientX - left) + 'px ' + (event.clientY - top) + 'px')
}
