import { lineIds, productionDates } from './productionReport'

export type UIItem = { label: string; value: string; detail: string }
export type ItemDocument = { kind: 'trip' | 'spending' | 'compare' | 'meeting' | 'list'; title: string; items: UIItem[] }
export const productionViews = ['chart', 'line', 'table'] as const
export type ProductionDocument = { kind: 'production'; date: string; line: string; view: typeof productionViews[number] }
export type UIDocument = ItemDocument | ProductionDocument
const latest = productionDates[productionDates.length - 1]

export const samples = [
  {
    prompt: '12 月 3 日冰箱工厂的产量达标了吗？按产线对比，找出没达到 98% 目标的产线。',
    doc: { kind: 'production', date: latest, line: 'all', view: 'chart' },
  },
  { prompt: '帮我安排一次杭州三日游，节奏轻松一点', doc: {
    kind: 'trip', title: '杭州三日漫游', items: [
      { label: '第一天', value: '西湖与北山街', detail: '从断桥步行至白堤，在孤山喝茶，傍晚沿北山街看日落。' },
      { label: '第二天', value: '灵隐与龙井村', detail: '上午逛飞来峰，午后去龙井村，在茶园边吃一顿农家菜。' },
      { label: '第三天', value: '运河边的旧时光', detail: '从拱宸桥出发，散步到小河直街，留出两小时返程。' },
    ],
  } },
  { prompt: '分析我最近一周的消费，按类别展示', doc: {
    kind: 'spending', title: '本周支出', items: [
      { label: '餐饮', value: '486', detail: '' }, { label: '购物', value: '328', detail: '' },
      { label: '交通', value: '184', detail: '' }, { label: '休闲', value: '142', detail: '' },
      { label: '其他', value: '108', detail: '' },
    ],
  } },
  { prompt: '帮我选择一台适合做设计的笔记本电脑', doc: {
    kind: 'compare', title: '设计师的电脑怎么选', items: [
      { label: '轻薄款', value: '¥ 6,999', detail: '13 英寸 · 16 GB · 512 GB，适合外出访谈与轻量原型。' },
      { label: '全能款', value: '¥ 9,999', detail: '14 英寸 · 32 GB · 1 TB，适合复杂设计稿和多应用协作。' },
      { label: '性能款', value: '¥ 13,999', detail: '16 英寸 · 64 GB · 1 TB，适合三维渲染与视频剪辑。' },
    ],
  } },
  { prompt: '预约一次 30 分钟的设计评审会', doc: {
    kind: 'meeting', title: '设计方案评审', items: [
      { label: '上午', value: '10:00', detail: '30' }, { label: '下午', value: '14:00', detail: '30' },
      { label: '下午', value: '16:30', detail: '30' },
    ],
  } },
] satisfies { prompt: string; doc: UIDocument }[]

export const uiSystem = `你是一个生成可编辑界面的工具。根据用户的任务输出单个 JSON 对象，不要 Markdown 或代码。
格式 {"kind":"trip","title":"简短标题","items":[{"label":"第一天","value":"行程主题","detail":"简短安排"}]}。
kind 只能为：
trip 行程或日程，label 为日期或阶段，value 为主题，detail 为安排。
spending 消费或预算，label 为类别，value 为人民币非负数字，detail 为空。
compare 选购或比较，label 为选项，value 为价格或核心差异，detail 为优缺点。
meeting 会议或预约，label 为时段，value 为 24 小时 HH:mm，detail 为分钟数字，提供三个备选时间。
list 其他需求，生成可执行的办事清单，label 为任务，value 为简短建议，detail 为空。
以上类型的 items 为 1 到 12 项。所有字段都是纯文本字符串，标题、标签、值和详情分别不超过 36、24、80、130 个字。使用中文，无真实数据的金额只能作为示例。不要声称已执行操作。
production 用于 Data Agent 的冰箱工厂生产问数、产量达成率和产线缺口分析。此类型只返回筛选参数，例如 {"kind":"production","date":"${latest}","line":"all","view":"chart"}。不输出数据或结论。日期范围 ${productionDates[0]} 至 ${latest}，未指定时用 ${latest}。line 为 all 或 A 到 G 的单个大写字母。view 按用户指定的展示方式选择，柱状图用 chart，折线图用 line，表格或明细用 table，未指定时用 chart。`

function text(value: unknown, max: number) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim().slice(0, max) : ''
}

/** Only the closed set of renderers below may interpret a response. No generated HTML, links or scripts. */
export function parseUIDocument(source: string): UIDocument {
  const raw = JSON.parse(source.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''))
  const invalid = new Error('无法生成这个界面，请换一种说法。')
  if (raw?.kind === 'production') {
    const { date, line, view } = raw
    if (!productionDates.includes(date) || !lineIds.includes(line) || !productionViews.includes(view)) throw invalid
    return { kind: 'production', date, line, view }
  }
  if (!raw || !['trip','spending','compare','meeting','list'].includes(raw.kind) ||
    !text(raw.title, 36) || !Array.isArray(raw.items) || !raw.items.length || raw.items.length > 12) throw invalid
  const items = raw.items.map((row: Partial<UIItem>) => {
    const label = text(row?.label, 24)
    const value = text(row?.value, 80)
    const detail = text(row?.detail, 130)
    if (!label || (!value && raw.kind !== 'list')) throw invalid
    if (raw.kind === 'spending' && !/^\d{1,9}(\.\d{1,2})?$/.test(value)) throw invalid
    if (raw.kind === 'meeting' && (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value) || !/^\d{1,3}$/.test(detail) || !Number(detail))) throw invalid
    return { label, value, detail }
  })
  return { title: text(raw.title, 36), kind: raw.kind, items }
}

export function calendarFile(title: string, date: string, time: string, duration: number) {
  const start = new Date(date + 'T' + time)
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const name = title.replace(/([\\,;])/g, '\\$1').replace(/[\r\n]+/g, ' ')
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DESIGN.4x//AI Lab//ZH', 'BEGIN:VEVENT',
    'UID:' + crypto.randomUUID() + '@design.4x', 'DTSTAMP:' + stamp(new Date()),
    'DTSTART:' + stamp(start), 'DTEND:' + stamp(new Date(start.getTime() + duration * 60_000)),
    'SUMMARY:' + name, 'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n')
}
