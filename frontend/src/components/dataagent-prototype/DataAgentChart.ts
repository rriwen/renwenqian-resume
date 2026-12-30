import type { EChartsType } from 'echarts/core'

type ChartType = 'bar' | 'line'
type ChartProps = {
  name: string
  labels?: string[]
  values: number[]
  colorToken: string
  max: number
  unit: string
  type: ChartType
  target?: number
  min?: number
  signed?: boolean
}

/** Shared chart lifecycle for the standalone HTML workspace. */
export class DataAgentChart {
  private static active = new Set<DataAgentChart>()
  private instance?: EChartsType
  private observer: ResizeObserver
  private visibility?: IntersectionObserver
  private inView = typeof IntersectionObserver === 'undefined'
  private loading = false
  private showTip = false
  private motion = matchMedia('(prefers-reduced-motion: reduce)')
  private selected = 0
  private status: HTMLSpanElement

  constructor(private host: HTMLElement, private props: ChartProps) {
    host.tabIndex = 0
    host.setAttribute('role', 'group')
    host.setAttribute('aria-label', `${props.name}图表，方向键查看各项数据`)
    this.status = document.createElement('span')
    this.status.className = 'chart-screen-reader'
    this.status.setAttribute('aria-live', 'polite')
    host.after(this.status)
    DataAgentChart.active.add(this)
    // Hidden dashboard panels share the chat-only previews' DOM.
    if (!this.inView) {
      this.visibility = new IntersectionObserver(entries => {
        this.inView = entries[entries.length - 1].isIntersecting
        if (this.inView) void this.mount()
      })
      this.visibility.observe(host)
    }
    this.observer = new ResizeObserver(() => {
      if (!this.instance) void this.mount()
      else if (host.clientWidth && host.clientHeight) this.instance.resize()
    })
    this.observer.observe(host)
    host.addEventListener('keydown', this.onKey)
    host.addEventListener('blur', this.onBlur)
    this.motion.addEventListener('change', this.render)
  }

  private canMount() {
    return DataAgentChart.active.has(this) && this.inView && this.host.isConnected
      && this.host.clientWidth > 0 && this.host.clientHeight > 0
  }

  private async mount() {
    if (this.instance || this.loading || !this.canMount()) return
    this.loading = true
    try {
      const { createChart } = await import('./chartRenderer')
      // The user may have switched tabs, changed the data or closed the report.
      if (!this.canMount()) return
      this.instance = createChart(this.host)
      this.visibility?.disconnect()
      this.render()
      if (this.showTip) this.showSelectedTip()
    } catch (error) {
      if (!this.canMount()) return
      this.status.textContent = '图表加载失败'
      console.error('图表加载失败', error)
    } finally {
      this.loading = false
    }
  }

  updateData(values: number[], labels: string[], max: number) {
    this.props = { ...this.props, values, labels, max }
    this.selected = 0
    this.status.textContent = ''
    this.onBlur()
    this.render()
  }

  /** Positive and negative bars around zero. Other charts keep a zero baseline. */
  showSignedBars(name: string, values: number[], labels: string[], max: number) {
    this.props = { ...this.props, name, values, labels, max, min: -max, signed: true, target: undefined, type: 'bar', unit: '台' }
    this.selected = 0
    this.status.textContent = ''
    this.onBlur()
    this.render()
  }

  setType(type: ChartType) {
    this.props.type = type
    this.render()
  }

  private onKey = (event: KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Escape'].includes(event.key)) return
    event.preventDefault()
    if (event.key === 'Escape') { this.onBlur(); return }
    const count = this.props.values.length
    if (!count) return
    this.selected = event.key === 'Home' ? 0 : event.key === 'End' ? count - 1
      : (this.selected + (event.key === 'ArrowRight' ? 1 : -1) + count) % count
    this.showTip = true
    this.showSelectedTip()
    this.status.textContent = `${this.props.labels?.[this.selected] ?? `${this.selected + 1}月`}，${this.props.name}：${this.props.values[this.selected].toLocaleString()}${this.props.unit}`
  }

  private showSelectedTip() {
    this.instance?.dispatchAction({ type: 'showTip', seriesIndex: 0, dataIndex: this.selected })
  }

  private onBlur = () => {
    this.showTip = false
    this.instance?.dispatchAction({ type: 'hideTip' })
  }

  private render = () => {
    if (!this.instance) return
    const { name, values, type, colorToken, unit, max, target, signed } = this.props
    const styles = getComputedStyle(this.host)
    const color = styles.getPropertyValue(colorToken).trim()
    const warning = styles.getPropertyValue('--chart-warning').trim()
    const signedText = (value: number) => value > 0 ? `+${value.toLocaleString()}` : value < 0 ? `−${Math.abs(value).toLocaleString()}` : '0'
    const grid = styles.getPropertyValue('--chart-grid').trim()
    const axis = styles.getPropertyValue('--chart-axis').trim()
    const labelColor = styles.getPropertyValue('--chart-label').trim() || axis
    const fontSize = Number(styles.getPropertyValue('--chart-font-size').trim()) || 10
    this.instance.setOption({
      animation: !this.motion.matches,
      animationDuration: 250,
      animationDurationUpdate: 180,
      textStyle: { fontFamily: styles.fontFamily },
      aria: { enabled: true },
      grid: { left: 44, right: 12, top: 18, bottom: 28 },
      tooltip: {
        trigger: 'axis', confine: true,
        backgroundColor: styles.getPropertyValue('--surface').trim() || '#fff',
        borderColor: styles.getPropertyValue('--line').trim() || '#eaeaea', borderWidth: 1,
        textStyle: { color: styles.getPropertyValue('--ink').trim() || '#252525', fontSize: 12 },
        extraCssText: 'border-radius:8px;box-shadow:0 4px 18px #00000012;',
        valueFormatter: (value: unknown) => `${signed ? signedText(Number(value)) : Number(value).toLocaleString()}${unit}`,
        axisPointer: { type: type === 'bar' ? 'shadow' : 'line', shadowStyle: { color: '#00000005' }, lineStyle: { color: '#a3a3a3', type: 'dashed' } },
      },
      xAxis: {
        type: 'category', data: this.props.labels ?? values.map((_, index) => `${index + 1}月`),
        boundaryGap: type === 'bar',
        axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { color: axis, fontSize, hideOverlap: true, margin: 12 },
      },
      yAxis: {
        type: 'value', min: this.props.min ?? 0, max, splitNumber: 4,
        axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { color: axis, fontSize, formatter: (value: number) => unit === '%' ? `${value}%` : value >= 1e6 ? `${(value / 1e6).toFixed(1)}M` : value.toLocaleString() },
        splitLine: { lineStyle: { color: grid, type: 'dashed' } },
      },
      series: [{
        name, type, data: values.map(value => ({ value, itemStyle: { color: signed ? (value < 0 ? warning : color) : target !== undefined && value < target ? warning : color, borderRadius: type !== 'bar' ? undefined : signed && value < 0 ? [0, 0, 2, 2] : [2, 2, 0, 0] } })), color,
        barMaxWidth: 32, barWidth: '42%',
        label: { show: Boolean(signed), position: signed ? ({ value }: { value: number }) => value < 0 ? 'bottom' : 'top' : 'top', color: labelColor, fontSize, formatter: ({ value }: { value: number }) => signed ? signedText(value) : `${value.toLocaleString()}${unit === '%' ? '%' : ''}` },
        markLine: signed ? { silent: true, symbol: 'none', label: { show: false }, lineStyle: { color: '#8e9eb0', width: 1 }, data: [{ yAxis: 0 }] } : target === undefined ? undefined : { silent: true, symbol: 'none', label: { position: 'insideEndBottom', formatter: `目标 ${target}%`, color: axis, fontSize }, lineStyle: { color: '#8e9eb0', type: 'dashed', width: 1 }, data: [{ yAxis: target }] },
        symbol: 'circle', symbolSize: 5, showSymbol: true,
        lineStyle: { width: 2, color },
        itemStyle: { color, borderRadius: type === 'bar' ? [2, 2, 0, 0] : undefined },
        emphasis: { itemStyle: { opacity: .8 }, scale: 1.5 },
      }],
    }, { notMerge: true })
    this.host.setAttribute('aria-label', `${name}${type === 'bar' ? '柱状图' : '折线图'}，方向键查看各项数据`)
    this.host.dataset.chartType = type
  }

  static refreshColors() {
    for (const chart of DataAgentChart.active) chart.render()
  }

  /** A tab switch keeps its DOM alive. Closing the tab releases its charts. */
  static disposeAll(roots?: readonly Node[]) {
    for (const chart of DataAgentChart.active) {
      if (!roots || roots.some(root => root.contains(chart.host))) chart.dispose()
    }
  }

  dispose() {
    if (!DataAgentChart.active.delete(this)) return
    this.visibility?.disconnect()
    this.observer.disconnect()
    this.motion.removeEventListener('change', this.render)
    this.host.removeEventListener('keydown', this.onKey)
    this.host.removeEventListener('blur', this.onBlur)
    this.status.remove()
    this.instance?.dispose()
    this.instance = undefined
  }
}
