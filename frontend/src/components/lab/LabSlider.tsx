import { useRef } from 'react'
import './labSlider.css'

type Props = {
  label: string
  value: number
  min: number
  max: number
  step?: number
  valueText?: string
  disabled?: boolean
  className?: string
  onChange: (value: number) => void
}

export function LabSlider({ label, value, min, max, step = 1, valueText, disabled, className = '', onChange }: Props) {
  const track = useRef<HTMLDivElement>(null)
  const offset = useRef(0)
  const fraction = (value - min) / (max - min)

  function update(next: number) {
    const snapped = min + Math.round((next - min) / step) * step
    const result = Math.max(min, Math.min(max, snapped))
    if (result !== value) onChange(result)
  }

  function move(x: number) {
    const { left, width } = track.current!.getBoundingClientRect()
    if (width) update(min + (x - offset.current - left) / width * (max - min))
  }

  return <div className={`lab-slider ${className}`} role="slider" tabIndex={disabled ? -1 : 0}
    aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}
    aria-valuetext={valueText} aria-disabled={disabled}
    onPointerDown={event => {
      if (disabled || !event.isPrimary || event.button !== 0) return
      event.currentTarget.focus({ preventScroll: true })
      event.currentTarget.setPointerCapture(event.pointerId)
      // Grabbing the edge of the thumb should not move the value until it is dragged.
      const rect = track.current!.getBoundingClientRect()
      const distance = event.clientX - (rect.left + fraction * rect.width)
      offset.current = (event.target as Element).classList.contains('lab-slider-thumb') ? distance : 0
      move(event.clientX)
    }}
    onPointerMove={event => {
      if (!disabled && event.isPrimary && event.currentTarget.hasPointerCapture(event.pointerId)) move(event.clientX)
    }}
    onKeyDown={event => {
      if (disabled || event.altKey || event.metaKey || event.ctrlKey) return
      const page = Math.max(step, Math.round((max - min) / step / 10) * step)
      const values: Record<string, number> = {
        Home: min, End: max, PageUp: value + page, PageDown: value - page,
        ArrowRight: value + step, ArrowUp: value + step, ArrowLeft: value - step, ArrowDown: value - step,
      }
      if (!(event.key in values)) return
      event.preventDefault()
      update(values[event.key])
    }}>
    <div className="lab-slider-track" ref={track}>
      <span className="lab-slider-fill" style={{ width: fraction * 100 + '%' }} />
      <span className="lab-slider-thumb" style={{ left: fraction * 100 + '%' }} />
    </div>
  </div>
}
