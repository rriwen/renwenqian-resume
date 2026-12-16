import { getProductionDay, productionDates } from '../../../prototype/dataagent/production-data.js'

export { productionDates }
export const lineIds = ['all', 'A', 'B', 'C', 'D', 'E', 'F', 'G']
export const productionTarget = 98

function targetUnits(planned: number) {
  return Math.ceil(planned * productionTarget / 100)
}

export function getProductionReport(date: string, line: string) {
  const day = getProductionDay(date)
  if (!day || !lineIds.includes(line)) throw new RangeError('请选择示例中的生产日期和产线。')
  const rows = day.lines
    .filter(row => line === 'all' || row.name === `${line} 产线`)
    .map(({ name, planned, qualified, rate }) => ({
      name, planned, qualified, rate, gap: Math.max(0, targetUnits(planned) - qualified),
    }))
  // Compute the factory gap after aggregation so overproduction offsets shortfalls.
  const { planned, qualified, rate, gap } = line === 'all' ? day : rows[0]
  let insight: string
  if (line === 'all') {
    const below = rows.filter(row => row.gap > 0)
    const lowest = rows.reduce((a, b) => a.rate < b.rate ? a : b)
    const status = below.length ? below.map(row => row.name[0]).join('、') + ' 产线未达标' : '全部产线均已达标'
    insight = `${status}，${lowest.name}达成率最低（${lowest.rate.toFixed(1)}%）。`
  } else {
    const delta = qualified - targetUnits(planned)
    const status = gap ? `还差 ${gap} 台` : delta ? `超出 ${delta} 台` : '刚好达标'
    insight = `${line} 产线对照 ${productionTarget}% 目标，${status}。`
  }
  return { planned, qualified, rate, gap, rows, insight }
}
