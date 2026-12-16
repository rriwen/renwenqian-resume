import { useState } from 'react'
import { ChartBarIcon } from '@phosphor-icons/react/dist/csr/ChartBar'
import { ChartLineIcon } from '@phosphor-icons/react/dist/csr/ChartLine'
import { TableIcon } from '@phosphor-icons/react/dist/csr/Table'
import { DropdownMenu } from '../DropdownMenu'
import { PreviewHeading } from './PreviewHeading'
import { productionViews, type ProductionDocument } from './generativeModel'
import { getProductionReport, lineIds, productionDates, productionTarget } from './productionReport'
import './productionPreview.css'

const dateOptions = productionDates.slice().reverse().map(value => ({ value, label: value.replace(/-/g, '/') }))
const lineName = (line: string) => line === 'all' ? '全部产线' : line + ' 产线'
const lineOptions = lineIds.map(value => ({ value, label: lineName(value) }))
const viewLabels = { chart: '柱状图', line: '折线图', table: '表格' }
const viewIcons = { chart: ChartBarIcon, line: ChartLineIcon, table: TableIcon }
const viewOptions = productionViews.map(value => {
  const Icon = viewIcons[value]
  return { value, label: viewLabels[value], icon: <Icon size={18} aria-hidden="true" /> }
})
const count = (n: number) => n.toLocaleString('zh-CN')
const percent = (n: number) => n.toFixed(1) + '%'

type ChartRow = { id: string; label: string; rate: number }

function ProductionChart({ rows, view, title, date, onSelect }: {
  rows: ChartRow[]
  view: Exclude<ProductionDocument['view'], 'table'>
  title: string
  date?: string
  onSelect: (id: string) => void
}) {
  const isLine = view === 'line'
  // Bars start at zero. Keep the line scale consistent when switching between production lines.
  const rates = rows.map(row => row.rate)
  const min = isLine ? Math.floor(Math.min(85, ...rates) / 5) * 5 : 0
  const max = Math.ceil(Math.max(110, ...rates) / 5) * 5
  const height = (rate: number) => (rate - min) / (max - min) * 100
  const action = date ? '查看当日数据' : '查看七日趋势'
  return <div className="prod-chart" data-view={view} role="group" aria-label={title + viewLabels[view]}>
    {isLine && <>
      {[max, min].map(rate => <span className="prod-tick" key={rate} aria-hidden="true"
        style={{ top: `calc(var(--plot-height) * ${1 - height(rate) / 100})` }}>{rate}%</span>)}
      <svg className="prod-line" viewBox={`0 0 ${rows.length} 100`} preserveAspectRatio="none" aria-hidden="true">
        <polyline points={rows.map((row, index) => `${index + 0.5},${100 - height(row.rate)}`).join(' ')}
          fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </>}
    <div className="prod-target" style={{ top: `calc(var(--plot-height) * ${1 - height(productionTarget) / 100})` }} />
    {rows.map(row => <button key={row.id} type="button" data-below={row.rate < productionTarget}
      aria-current={row.id === date ? 'date' : undefined}
      aria-label={row.label + ' ' + percent(row.rate) + '，' + action}
      onClick={() => onSelect(row.id)}>
      <span className="prod-plot" aria-hidden="true">
        {isLine
          ? <span className="prod-dot" style={{ bottom: height(row.rate) + '%' }} />
          : <span className="prod-bar" style={{ height: height(row.rate) + '%' }} />}
      </span>
      <span>{row.label}</span>
      <strong>{percent(row.rate)}</strong>
    </button>)}
  </div>
}

export function ProductionPreview({ initial, copyTarget }: { initial: ProductionDocument; copyTarget: HTMLSpanElement | null }) {
  const [date, setDate] = useState(initial.date)
  const [line, setLine] = useState(initial.line)
  const [view, setView] = useState(initial.view)
  const report = getProductionReport(date, line)
  const all = line === 'all'
  const title = all ? '各产线达成率' : lineName(line) + ' · 7 日达成率'
  const rows = all
    ? report.rows.map(row => ({ ...row, id: row.name[0], label: row.name[0] + ' 线' }))
    : productionDates.map(day => ({
        ...getProductionReport(day, line).rows[0], id: day, label: day.slice(5).replace('-', '/'),
      }))
  const select = all ? setLine : setDate
  const copyText = [
    date + ' · ' + lineName(line) + ' · 模拟数据',
    '达成率 ' + percent(report.rate) + '，合格 ' + count(report.qualified) + ' 台，计划 ' + count(report.planned) + ' 台',
    report.gap ? '距 ' + productionTarget + '% 目标还差 ' + report.gap + ' 台' : '已达到 ' + productionTarget + '% 目标',
    report.insight,
    ...rows.map(row => row.label + ' · ' + row.qualified + ' / ' + row.planned + ' 台 · ' + percent(row.rate)),
  ].join('\n')

  return <section className="gen-sheet gen-production">
    <PreviewHeading title="冰箱工厂生产日报" copyTarget={copyTarget} copyText={copyText} />
    <div className="lab-row prod-controls">
      <DropdownMenu floating label="生产日期" value={date} options={dateOptions} onSelect={setDate} />
      <DropdownMenu floating label="产线范围" value={line} options={lineOptions} onSelect={setLine} />
      <DropdownMenu floating align="end" label="图表类型" value={view} options={viewOptions} onSelect={setView} />
    </div>
    <dl className="prod-metrics" aria-live="polite">
      <div><dt>计划达成率</dt><dd data-below={report.gap > 0}>{percent(report.rate)}</dd></div>
      <div><dt>合格产量（台）</dt><dd>{count(report.qualified)}</dd></div>
      <div><dt>目标缺口（台）</dt><dd>{count(report.gap)}</dd></div>
    </dl>
    <div className="lab-row prod-caption"><strong>{title}</strong><span>目标 {productionTarget}%</span></div>
    {view !== 'table'
      ? <ProductionChart rows={rows} view={view} title={title} date={all ? undefined : date} onSelect={select} />
      : <table className="prod-table" aria-label={title + '明细（台）'}>
          <thead><tr><th>{all ? '产线' : '日期'}</th><th>计划</th><th>合格</th><th>达成率</th><th>缺口</th></tr></thead>
          <tbody>{rows.map(row => <tr key={row.id} aria-current={row.id === date ? 'date' : undefined}>
            <th scope="row"><button type="button" onClick={() => select(row.id)}>{row.label}</button></th>
            <td>{count(row.planned)}</td><td>{count(row.qualified)}</td>
            <td data-below={row.gap > 0}>{percent(row.rate)}</td><td>{row.gap}</td>
          </tr>)}</tbody>
        </table>}
    <p className="prod-insight" role="status">{report.insight}</p>
  </section>
}
