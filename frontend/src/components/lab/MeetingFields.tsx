import { useLayoutEffect, useRef, useState } from 'react'
import { CalendarBlankIcon } from '@phosphor-icons/react/dist/csr/CalendarBlank'
import { CaretLeftIcon } from '@phosphor-icons/react/dist/csr/CaretLeft'
import { CaretRightIcon } from '@phosphor-icons/react/dist/csr/CaretRight'
import { ClockIcon } from '@phosphor-icons/react/dist/csr/Clock'
import { LabPopover } from './LabPopover'
import './meetingFields.css'

type FieldProps = { value: string; onChange: (value: string) => void }
const pad = (n: number) => String(n).padStart(2, '0')
const localDay = (d: Date) => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')

export function tomorrow() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return localDay(date)
}

function Calendar({ value, onChange }: FieldProps) {
  const [cursor, setCursor] = useState(() => new Date(value + 'T12:00'))
  const active = useRef<HTMLButtonElement>(null)
  const year = cursor.getFullYear(), month = cursor.getMonth(), day = cursor.getDate()
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const today = localDay(new Date())
  const changeMonth = (by: number) => {
    const last = new Date(year, month + by + 1, 0).getDate()
    setCursor(new Date(year, month + by, Math.min(day, last)))
  }
  useLayoutEffect(() => { active.current?.focus({ preventScroll: true }) }, [cursor])

  return <div className="meeting-calendar">
    <div className="meeting-month">
      <button type="button" aria-label="上个月" onClick={() => changeMonth(-1)}><CaretLeftIcon size={16} /></button>
      <strong aria-live="polite">{year} 年 {month + 1} 月</strong>
      <button type="button" aria-label="下个月" onClick={() => changeMonth(1)}><CaretRightIcon size={16} /></button>
    </div>
    <div className="meeting-days" onKeyDown={event => {
      const shift: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
      if (event.key in shift) setCursor(new Date(year, month, day + shift[event.key]))
      else if (event.key === 'PageUp' || event.key === 'PageDown') changeMonth(event.key === 'PageUp' ? -1 : 1)
      else return
      event.preventDefault()
    }}>
      {Array.from('一二三四五六日', weekday => <span key={weekday}>{weekday}</span>)}
      {Array.from({ length: 42 }, (_, i) => {
        const date = new Date(year, month, i + 1 - offset)
        const key = localDay(date)
        const focused = i + 1 - offset === day
        return <button type="button" key={i} ref={focused ? active : undefined} tabIndex={focused ? 0 : -1}
          data-autofocus={focused || undefined} data-outside={date.getMonth() !== month}
          aria-label={key} aria-current={key === today ? 'date' : undefined} aria-pressed={key === value}
          onClick={() => onChange(key)}>{date.getDate()}</button>
      })}
    </div>
  </div>
}

function TimeColumn({ label, count, value, onChange }: FieldProps & { label: string; count: number }) {
  const list = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = list.current!
    const item = el.children[Number(value)] as HTMLElement
    el.scrollTop = item.offsetTop - (el.clientHeight - item.offsetHeight) / 2
    if (el.contains(document.activeElement)) item.focus({ preventScroll: true })
  }, [value])
  return <div>
    <span>{label}</span>
    <div ref={list} role="listbox" aria-label={label} onKeyDown={event => {
      const next: Record<string, number> = { ArrowDown: Number(value) + 1, ArrowUp: Number(value) - 1, Home: 0, End: count - 1 }
      if (!(event.key in next)) return
      event.preventDefault()
      onChange(pad(Math.max(0, Math.min(count - 1, next[event.key]))))
    }}>
      {Array.from({ length: count }, (_, i) =>
        <button key={i} type="button" role="option" aria-selected={pad(i) === value} tabIndex={pad(i) === value ? 0 : -1}
          data-autofocus={pad(i) === value || undefined} onClick={() => onChange(pad(i))}>{pad(i)}</button>)}
    </div>
  </div>
}

function Clock({ value, onChange }: FieldProps) {
  const [hour, setHour] = useState(value.slice(0, 2))
  const [minute, setMinute] = useState(value.slice(3))
  const commit = () => onChange(hour + ':' + minute)
  return <div className="meeting-clock" onKeyDown={event => {
    if (event.key === 'Enter') { event.preventDefault(); commit() }
  }}>
    <TimeColumn label="时" count={24} value={hour} onChange={setHour} />
    <TimeColumn label="分" count={60} value={minute} onChange={setMinute} />
    <button className="lab-button is-primary" type="button" onClick={commit}>确定</button>
  </div>
}

export function MeetingField({ type, value, onChange }: FieldProps & { type: 'date' | 'time' }) {
  const isDate = type === 'date'
  const label = isDate ? '会议日期' : '开始时间'
  const Panel = isDate ? Calendar : Clock
  const Icon = isDate ? CalendarBlankIcon : ClockIcon
  return <div>{label}
    <LabPopover className="meeting-field" label={label} description={value} trigger={<>
      {value.replace(/-/g, '/')}<Icon size={17} aria-hidden="true" />
    </>}>
      {close => <Panel value={value} onChange={next => { onChange(next); close() }} />}
    </LabPopover>
  </div>
}
