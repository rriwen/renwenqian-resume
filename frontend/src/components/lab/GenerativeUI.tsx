import { useEffect, useRef, useState } from 'react'
import { AirplaneTiltIcon } from '@phosphor-icons/react/dist/csr/AirplaneTilt'
import { ChartBarIcon } from '@phosphor-icons/react/dist/csr/ChartBar'
import { LaptopIcon } from '@phosphor-icons/react/dist/csr/Laptop'
import { CalendarBlankIcon } from '@phosphor-icons/react/dist/csr/CalendarBlank'
import { CaretDownIcon } from '@phosphor-icons/react/dist/csr/CaretDown'
import { DatabaseIcon } from '@phosphor-icons/react/dist/csr/Database'
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash'
import { ArrowUpIcon } from '@phosphor-icons/react/dist/csr/ArrowUp'
import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react/dist/csr/ArrowCounterClockwise'
import { StopIcon } from '@phosphor-icons/react/dist/csr/Stop'
import { PlusIcon } from '@phosphor-icons/react/dist/csr/Plus'
import { calendarFile, parseUIDocument, samples, uiSystem, type ItemDocument, type UIDocument, type UIItem } from './generativeModel'
import { PreviewHeading } from './PreviewHeading'
import { ProductionPreview } from './ProductionPreview'
import { requestLabText } from './labAI'
import { LabChoice } from './LabChoice'
import { LabProgress } from './LabProgress'
import { MeetingField, tomorrow } from './MeetingFields'
import './generative.css'

const examples = {
  production: ['智能问数', DatabaseIcon],
  trip: ['旅行计划', AirplaneTiltIcon],
  spending: ['消费分析', ChartBarIcon],
  compare: ['选购对比', LaptopIcon],
  meeting: ['会议预约', CalendarBlankIcon],
} as const

function Meeting({ doc }: { doc: ItemDocument }) {
  const [index, setIndex] = useState(0)
  const [time, setTime] = useState(doc.items[0].value)
  const [minutes, setMinutes] = useState(doc.items[0].detail)
  const [date, setDate] = useState(tomorrow)
  const [saved, setSaved] = useState(false)
  return <form className="lab-stack" onChange={() => setSaved(false)} onSubmit={event => {
    event.preventDefault()
    const file = new Blob([calendarFile(doc.title, date, time, Number(minutes))], { type: 'text/calendar;charset=utf-8' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = 'meeting.ics'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    setSaved(true)
  }}>
    <MeetingField type="date" value={date} onChange={next => { setDate(next); setSaved(false) }} />
    <div className="lab-row">{doc.items.map((item, i) =>
      <button className="lab-button" key={i} type="button" aria-pressed={index===i} onClick={() => {
        setIndex(i); setTime(item.value); setMinutes(item.detail); setSaved(false)
      }}>{item.value}</button>
    )}</div>
    <div className="gen-fields">
      <MeetingField type="time" value={time} onChange={next => { setTime(next); setIndex(-1); setSaved(false) }} />
      <label>时长（分钟）<input className="lab-input" type="number" required min="1" max="999" value={minutes} onChange={e => setMinutes(e.target.value)} /></label>
    </div>
    <div className="lab-row">
      <button className="lab-button is-primary">下载日历文件</button>
      <span className="lab-status" role="status">{saved ? '已生成日历文件，导入后生效。' : '使用本地时间，未发送邀请。'}</span>
    </div>
  </form>
}

function AmountInput({ label, value, onChange }: { label: string; value: string; onChange: (next: string) => void }) {
  const [original, setOriginal] = useState<string | null>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const max = 999_999_999.99
  const amount = Number(value)
  if (original === null) {
    const display = amount.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
    return <button ref={trigger} type="button" className="gen-money-value"
      aria-label={`编辑${label}金额，当前 ${display} 元`} onClick={() => setOriginal(value)}>
      ¥ {display}
    </button>
  }
  const adjust = (step: number) => {
    const next = Math.min(max, Math.max(0, amount + step))
    onChange(String(Number(next.toFixed(2))))
  }
  return <div className="gen-money"
    onMouseDown={event => {
      if (!(event.target instanceof HTMLInputElement)) event.preventDefault()
    }}
    onBlur={event => {
      if (event.currentTarget.contains(event.relatedTarget)) return
      if (!value) onChange('0')
      setOriginal(null)
    }}
    onKeyDown={event => {
      if (event.nativeEvent.isComposing) return
      if (event.key !== 'Escape' && !(event.key === 'Enter' && event.target instanceof HTMLInputElement)) return
      event.preventDefault()
      if (event.key === 'Escape') onChange(original)
      else if (!value) onChange('0')
      setOriginal(null)
      requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }))
    }}>
    <span aria-hidden="true">¥</span>
    <input autoFocus onFocus={event => event.currentTarget.select()}
      type="number" inputMode="decimal" min={0} max={max} step="0.01" value={value}
      aria-label={label + '金额'} placeholder="0"
      onChange={event => {
        const next = event.currentTarget.value
        if (/^\d{0,9}(\.\d{0,2})?$/.test(next)) onChange(next)
      }}
      onKeyDown={event => {
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          event.preventDefault()
          adjust(event.key === 'ArrowUp' ? 1 : -1)
        }
      }} />
    <div className="gen-money-steps">
      <button type="button" aria-label={label + '增加一元'} disabled={amount >= max} onClick={() => adjust(1)}>
        <CaretDownIcon size={12} weight="bold" aria-hidden="true" />
      </button>
      <button type="button" aria-label={label + '减少一元'} disabled={amount <= 0} onClick={() => adjust(-1)}>
        <CaretDownIcon size={12} weight="bold" aria-hidden="true" />
      </button>
    </div>
  </div>
}

function EditablePreview({ initial, copyTarget }: { initial: ItemDocument; copyTarget: HTMLSpanElement | null }) {
  const { kind } = initial
  const [items, setItems] = useState(initial.items)
  const [selected, setSelected] = useState<number[]>([])
  const totalCents = kind === 'spending' ? items.reduce((sum, item) => sum + Math.round(Number(item.value) * 100), 0) : 0
  const total = totalCents / 100
  const modify = (i: number, patch: Partial<UIItem>) => {
    setItems(rows => rows.map((row, index) => index === i ? { ...row, ...patch } : row))
  }
  function copyText() {
    const lines = items.map((item, i) => {
      const mark = selected.includes(i) ? '✓ ' : ''
      return mark + [item.label, item.value, item.detail].filter(Boolean).join(' · ')
    })
    if (kind === 'spending') lines.push('合计 ¥ ' + total.toFixed(2))
    return lines.join('\n')
  }
  return <div className="gen-sheet">
    <PreviewHeading title={initial.title} copyTarget={copyTarget} copyText={kind === 'meeting' ? undefined : copyText()} />
    {kind === 'spending' && <div className="gen-total">¥ {total.toLocaleString('zh-CN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>}
    {kind === 'meeting' ? <Meeting doc={initial} /> : <>
      <div className={`gen-items gen-${kind}`} role={kind === 'compare' ? 'radiogroup' : 'group'} aria-label={initial.title}>
        {items.map((item, i) => {
          const chosen = selected.includes(i)
          const percent = totalCents ? 100 * Math.round(Number(item.value) * 100) / totalCents : 0
          return <div key={i} className="gen-item">
            {kind === 'trip' && <span className="gen-number">{String(i+1).padStart(2,'0')}</span>}
            {(kind === 'compare' || kind === 'list') && <LabChoice type={kind === 'compare' ? 'radio' : 'checkbox'} checked={chosen}
              tabIndex={kind === 'compare' && (selected[0] ?? 0) !== i ? -1 : 0}
              label={'选择' + (item.label || `第${i+1}项`)} onChange={() => {
                setSelected(kind==='compare' ? [i] : chosen ? selected.filter(n => n !== i) : [...selected, i])
              }} />}
            <div className="gen-content">
              <div className="gen-inline">
                <input className="gen-label" aria-label={`第${i+1}项名称`} value={item.label} maxLength={32}
                  onChange={e => modify(i, { label: e.target.value })} placeholder="名称"/>
                {kind === 'spending' ? <AmountInput label={item.label || `第${i+1}项`} value={item.value}
                  onChange={value => modify(i, { value })} />
                : <input className="gen-value" aria-label={`第${i+1}项内容`} value={item.value} maxLength={100}
                  onChange={e => modify(i,{ value: e.target.value })} placeholder={kind==='compare'?'核心差异':'输入内容'}/>}
              </div>
              {kind === 'spending'
                ? <div className="gen-share">
                    <LabProgress label={(item.label || `第${i+1}项`) + '支出占比'} value={percent} />
                    {Math.round(percent)}%
                  </div>
                : kind !== 'list' && <textarea rows={2} aria-label={`第${i+1}项说明`} value={item.detail}
                    onChange={e => modify(i, { detail: e.target.value })} placeholder="添加说明"/>}
            </div>
            <button className="gen-delete" disabled={items.length === 1} aria-label={'删除'+item.label} onClick={() => {
              setItems(items.filter((_, n) => n !== i))
              setSelected(selected.filter(n => n !== i).map(n => n > i ? n-1 : n))
            }}><TrashIcon size={17}/></button>
          </div>
        })}
      </div>
      <div className="lab-row">
        <button className="lab-button" disabled={items.length >= 20} onClick={() => {
          setItems([...items, {label: kind==='trip'? `第${items.length+1}天` : '', value: kind==='spending'?'0':'', detail:''}])
        }}><PlusIcon size={15}/>添加一项</button>
        <span className="lab-muted" role="status">{kind === 'compare' && selected.length ? '已选择 '+items[selected[0]].label
          : kind === 'list' ? `已完成 ${selected.length} / ${items.length}` : '点击文字可直接修改'}</span>
      </div>
    </>}
  </div>
}

export default function GenerativeUI() {
  const [prompt, setPrompt] = useState(samples[0].prompt)
  const [copyTarget, setCopyTarget] = useState<HTMLSpanElement | null>(null)
  const [preview, setPreview] = useState<{ doc: UIDocument; example: number; version: number }>({
    doc: samples[0].doc, example: 0, version: 0,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const request = useRef<AbortController>()
  useEffect(() => () => request.current?.abort(), [])
  function stop() {
    request.current?.abort()
    setBusy(false)
  }
  async function generate() {
    if (busy || !prompt.trim()) return
    const controller = new AbortController()
    request.current = controller
    setBusy(true)
    setError('')
    try {
      const answer = await requestLabText({ system: uiSystem, prompt: prompt.trim(), signal: controller.signal })
      const doc = parseUIDocument(answer)
      if (!controller.signal.aborted) setPreview(prev => ({ doc, example: -1, version: prev.version+1 }))
    } catch (err) {
      if (!controller.signal.aborted) setError(err instanceof SyntaxError ? '返回的界面格式不完整，请再试一次。' : '生成失败，请稍后重试或选择本地示例。')
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }
  return <div className="gen-layout">
    <div className="lab-stack gen-tools">
      <label className="lab-heading" htmlFor="gen-request">你想做什么？</label>
      <div className="gen-composer">
        <textarea id="gen-request" rows={4} value={prompt} maxLength={1200} disabled={busy} placeholder="描述一个任务，生成可编辑的界面"
          onChange={e => setPrompt(e.target.value)}
          onKeyDown={e => { if (!e.nativeEvent.isComposing && e.key==='Enter' && !e.shiftKey) { e.preventDefault(); void generate() } }}/>
        <div className="lab-row">
          <span className="gen-provider lab-muted" role="status">
            <img src="/images/deepseek-logo.svg" width="19" height="14" alt="" />
            {busy ? 'DeepSeek 生成中…' : 'DeepSeek'}
          </span>
          <button type="button" className="lab-button gen-icon-button is-primary"
            aria-label={busy ? '停止生成' : 'AI 生成'} title={busy ? '停止生成' : 'AI 生成'}
            disabled={!busy && !prompt.trim()} onClick={busy ? stop : generate}>
            {busy ? <StopIcon size={16} weight="fill" aria-hidden="true" />
              : <ArrowUpIcon size={18} weight="bold" aria-hidden="true" />}
          </button>
        </div>
      </div>
      {error && <p className="lab-error" role="alert">{error}</p>}
      <div className="gen-examples">
        <p className="lab-muted">试试示例</p>
        {samples.map((sample, i) => {
          const [label, Mark] = examples[sample.doc.kind]
          return <button key={sample.prompt} aria-pressed={preview.example===i} onClick={() => {
            stop(); setError(''); setPrompt(sample.prompt)
            setPreview(prev => ({doc:sample.doc,example:i,version:prev.version+1}))
          }}><Mark size={19}/>{label}</button>
        })}
      </div>
    </div>
    <div className="gen-output" aria-busy={busy}>
      <div className="lab-row gen-output-header">
        <span className="lab-muted">{preview.example >= 0 ? '本地示例' : 'AI 生成'}</span>
        <span className="gen-copy-slot" ref={setCopyTarget} />
        <button type="button" className="lab-button gen-icon-button" aria-label="重置编辑" title="重置编辑"
          onClick={() => setPreview(prev => ({ ...prev, version: prev.version + 1 }))}>
          <ArrowCounterClockwiseIcon size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="gen-preview" key={preview.version}>
        {preview.doc.kind === 'production'
          ? <ProductionPreview initial={preview.doc} copyTarget={copyTarget} />
          : <EditablePreview initial={preview.doc} copyTarget={copyTarget} />}
      </div>
    </div>
  </div>
}
