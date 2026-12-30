import { AsciiField } from './AsciiField'
import { getProductionDay, productionDates, productionHours } from '../../prototype/dataagent/production-data.js'

// Draw a summary of the same day the interactive workspace opens on.
const report = getProductionDay(productionDates[productionDates.length - 1])!
const peak = Math.max(...report.hourly)
const floor = Math.min(...report.hourly)
const step = 330 / (report.hourly.length - 1)
const points = report.hourly.map((value, i) => ({
  x: 15 + i * step,
  y: 54 + 86 * (peak - value) / Math.max(1, peak - floor),
  label: productionHours[i],
}))
const high = points[report.hourly.indexOf(peak)]
const curve = points.map(({x, y}, i) => i === 0 ? `M${x} ${y}` :
  `C${x - step * .55} ${points[i - 1].y} ${x - step * .45} ${y} ${x} ${y}`).join(' ')

function ProductionChart() {
  return <svg className="agent-chart" viewBox="0 0 360 192" fill="none">
    <defs>
      <linearGradient id="pilot-area" x2="0" y2="1">
        <stop stopColor="#238aff" stopOpacity=".72"/>
        <stop offset="1" stopColor="#1061ff" stopOpacity="0"/>
      </linearGradient>
      <linearGradient id="pilot-stroke">
        <stop stopColor="var(--plot)"/>
        <stop offset=".6" stopColor="var(--peak)"/>
        <stop offset="1" stopColor="var(--plot)"/>
      </linearGradient>
    </defs>
    <path d="M15 54H345M15 90H345M15 126H345M15 162H345" stroke="var(--rule-blue)" strokeDasharray="3 4"/>
    <path d={curve + ' V163 H15Z'} fill="url(#pilot-area)"/>
    <path d={curve} stroke="url(#pilot-stroke)" strokeWidth="3" strokeLinecap="round" className="agent-curve"/>
    <path d={curve} stroke="var(--peak)" strokeWidth="3.5" pathLength="1" className="agent-trace"/>
    <g transform={`translate(${high.x} ${high.y})`}>
      <path d="M0 0V108" stroke="var(--peak)" opacity=".7" strokeDasharray="3 3"/>
      <circle r="12" fill="#338bff" opacity=".28"/>
      <circle r="6" stroke="white" strokeWidth="2.5" fill="#2583ff"/>
      <g className="agent-peak">
        <rect x="-37" y="-51" width="74" height="32" rx="9" fill="var(--popup)" stroke="var(--rim)"/>
        <text y="-29" textAnchor="middle" fontSize="17" fontWeight="550" fill="var(--ink)">{peak.toLocaleString('en-US')}</text>
      </g>
    </g>
    {points.map(({x, label}, i) => {
      const major = i === 0 || i === points.length - 1 || label === high.label
      return <text key={label} className={major ? 'agent-tick' : 'agent-tick-minor'}
        x={x} y="186" fontSize="13" textAnchor="middle"
        fill={label === high.label ? 'var(--ink)' : 'var(--secondary)'}>{label}</text>
    })}
  </svg>
}

function DataBackdrop() {
  return <svg className="cover-grid" viewBox="0 0 800 450" preserveAspectRatio="none" fill="none">
    <defs>
      <path id="pilot-star" d="M0 -10Q1 -1 10 0Q1 1 0 10Q-1 1 -10 0Q-1 -1 0 -10" fill="currentColor"/>
    </defs>
    <path d="M56 0V450M240 0V450M560 0V450M744 0V450M0 86H800M0 356H800" stroke="currentColor" opacity=".22"/>
    <use href="#pilot-star" x="56" y="356"/>
    <use href="#pilot-star" x="744" y="86"/>
  </svg>
}

export function DataAgentCover() {
  return <div className="project-cover" aria-hidden="true">
    <DataBackdrop/>
    <AsciiField className="cover-dust"/>
    <div className="cover-visual">
      <div className="cover-panel">
        <div className="agent-stats">
          <div className="agent-total">
            实际产量
            <div><b>{report.output.toLocaleString('en-US')}</b> 台</div>
            <span>产品合格率 <b>{report.yield.toFixed(1)}%</b></span>
          </div>
          <ProductionChart/>
        </div>
      </div>
      <div className="agent-question">
        <svg viewBox="0 0 32 32" fill="currentColor" className="agent-spark">
          <path d="M15 0C16 11 20 15 31 16C20 17 16 21 15 32C14 21 10 17 0 16C10 15 14 11 15 0"/>
        </svg>
        帮我生成昨天的生产日报
        <svg className="agent-send" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="20" r="20" fill="var(--ink)"/>
          <path d="M20 29V11M12 19L20 11L28 19" stroke="var(--panel)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    </div>
  </div>
}
