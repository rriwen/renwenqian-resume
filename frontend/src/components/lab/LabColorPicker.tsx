import { useState, type CSSProperties } from 'react'
import { LabPopover } from './LabPopover'
import { LabSlider } from './LabSlider'
import './labColorPicker.css'

type ColorProps = {
  label: string
  value: string
  onChange: (color: string) => void
}

const channels = [['R', '红色'], ['G', '绿色'], ['B', '蓝色']] as const

function ColorPanel({ label, value, onChange, close }: ColorProps & { close: () => void }) {
  const [draft, setDraft] = useState<string>()
  const hex = (draft ?? value).replace(/^#/, '')
  const valid = /^[0-9A-F]{3}([0-9A-F]{3})?$/.test(hex)
  function finish() {
    if (!valid) return
    if (hex.length === 3) onChange('#' + hex.replace(/./g, '$&$&'))
    close()
  }
  return <>
    {channels.map(([symbol, channel], i) => {
      const start = 1 + 2 * i
      const color = (level: number) => value.slice(0, start) + level.toString(16).padStart(2, '0').toUpperCase() + value.slice(start + 2)
      const level = parseInt(value.slice(start, start + 2), 16)
      return <div key={symbol} className="lab-color-channel"
        style={{ '--channel-gradient': `linear-gradient(90deg, ${color(0)}, ${color(255)})` } as CSSProperties}>
        <span>{symbol}</span>
        <LabSlider label={channel + '通道'} min={0} max={255} value={level} onChange={next => {
          setDraft(undefined)
          onChange(color(next))
        }} />
        <span>{level}</span>
      </div>
    })}
    <div className="lab-color-entry">
      <span className="lab-color-chip" style={{ backgroundColor: value }} />
      <input className="lab-input" aria-label={label + '十六进制色值'} aria-invalid={!valid}
        value={draft ?? value} maxLength={7} spellCheck={false} autoComplete="off"
        onFocus={event => event.currentTarget.select()}
        onChange={event => {
          const next = event.target.value.trim().toUpperCase()
          setDraft(next)
          if (/^#?[0-9A-F]{6}$/.test(next)) onChange('#' + next.slice(-6))
        }}
        onKeyDown={event => { if (event.key === 'Enter') finish() }} />
      <button type="button" className="lab-button" disabled={!valid} onClick={finish}>完成</button>
    </div>
  </>
}

export function LabColorPicker({ showHex, ...props }: ColorProps & { showHex?: boolean }) {
  const { label, value } = props
  return <LabPopover label={label + ' ' + value} className="lab-color" panelClassName="lab-color-panel"
    trigger={<>
      {showHex && <span className="lab-color-name">{label}</span>}
      <span className="lab-color-chip" style={{ backgroundColor: value }} />
      {showHex ? <code>{value}</code> : label}
    </>}>
    {close => <ColorPanel {...props} close={close} />}
  </LabPopover>
}
