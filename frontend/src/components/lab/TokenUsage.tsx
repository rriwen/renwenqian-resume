import { useEffect, useMemo, useState, type CSSProperties, type KeyboardEvent } from 'react'

type Usage = { days: Partial<Record<string, { total: number }>> }
// Match the bands in TokenHub's full 2D view.
const limits = [10e6, 50e6, 100e6, 300e6, Infinity]
const pad = (n: number) => String(n).padStart(2, '0')
const amount = (n: number) => n > 0 && n < 10000 ? '<0.01' : (n / 1e6).toLocaleString('en-US', { maximumFractionDigits:2 })

function calendar({ days }: Usage) {
  const recorded = Object.keys(days).sort()
  const latest = recorded[recorded.length - 1]
  const year = Number(latest.slice(0, 4))
  const first = recorded.find(date => date.startsWith(year + '-'))!
  const firstMonth = Number(first.slice(5, 7)) - 1
  const rows = 12 - firstMonth
  const dates = Array.from({ length:rows }, (_, index) => {
    const month = firstMonth + index
    return Array.from({ length:new Date(year, month + 1, 0).getDate() }, (_, i) => {
      const date = [year, pad(month + 1), pad(i + 1)].join('-')
      const total = days[date]?.total
      const band = total == null ? -1 : limits.findIndex(limit => total < limit)
      const label = date + ' ' + (total == null ? '无记录' : total.toLocaleString('en-US') + ' tokens')
      return { date, month, row:index+1, day:i+1, total, band, label }
    })
  }).flat()
  return { year, rows, dates, last:dates.findIndex(d => d.date === latest) }
}

export function TokenCalendar({ usage }: { usage: Usage }) {
  const { year, rows, dates, last } = useMemo(() => calendar(usage), [usage])
  const [hover, setHover] = useState<number | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const current = hover ?? selected
  const active = current == null ? null : dates[current]
  // Shift the label by the same fraction of its own width to keep it inside the grid.
  const anchor = active ? (active.day - 1) / 30 * 100 : 0

  function moveDate(event: KeyboardEvent<HTMLButtonElement>, i: number) {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    const { month, day } = dates[i]
    let next = i
    if (event.key === 'ArrowLeft') next--
    else if (event.key === 'ArrowRight') next++
    else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      const target = month + (event.key === 'ArrowUp' ? -1 : 1)
      const end = new Date(year, target + 1, 0).getDate()
      next = dates.findIndex(d => d.month === target && d.day === Math.min(day, end))
    } else if (event.key === 'Escape') {
      setHover(null)
      setSelected(null)
    } else return
    event.preventDefault()
    if (!dates[next] || next === i) return
    setHover(null)
    setSelected(next)
    event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[data-date="${dates[next].date}"]`)?.focus({ preventScroll:true })
  }

  return (
    <div className="token-days" role="group" aria-label={year + ' 年每日 Token 用量'}
      style={{ '--month-count':rows } as CSSProperties} onPointerLeave={() => setHover(null)}>
      {dates.map(({ date, day, row, band, label }, i) =>
        <button type="button" key={date} data-date={date} data-band={band} data-active={current === i}
          style={{ gridColumn:day, gridRow:row }}
          tabIndex={(selected ?? last) === i ? 0 : -1} aria-pressed={selected === i}
          aria-label={label}
          onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setHover(i) }}
          onBlur={() => setHover(null)}
          onPointerEnter={e => { if (e.pointerType !== 'touch') setHover(i) }}
          onClick={() => setSelected(selected === i ? null : i)} onKeyDown={e => moveDate(e, i)}/>)}
      {active && <span className="token-tooltip" aria-hidden="true" data-below={active.row <= rows / 2}
        style={{ gridRow:`${active.row} / span 1`, left:`${anchor}%`, translate:`-${anchor}% 0` }}>
        {active.date} · {active.total == null ? '无记录' : amount(active.total) + ' M'}
      </span>}
    </div>
  )
}

export function TokenUsage() {
  const [usage, setUsage] = useState<Usage>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    fetch('/tokenhub/usage.json', { signal:controller.signal })
      .then(response => {
        if (!response.ok) throw Error('Unable to load usage')
        return response.json()
      })
      .then((data: Usage) => {
        if (!Object.keys(data.days).length) throw Error('No usage records')
        setUsage(data)
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [])
  return <div className="lab-art-clip token-usage">
    {usage ? <TokenCalendar usage={usage}/> : <span role="status">{failed ? '暂无用量数据' : '加载中…'}</span>}
  </div>
}
