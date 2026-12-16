import { estimateMessagesTokens, estimateTextTokens } from '../../lib/chat/context'

export type Memory = {
  id: string
  type: '长期记忆' | '历史对话' | '工具结果'
  text: string
  summary?: string
  locked?: boolean
  compact?: boolean
}

export const demoQuestion = '给我安排一个杭州周六的下午吧。'
export const demoMemories: Memory[] = [
  { id: 'hobby', type: '长期记忆', text: '我喜欢拍建筑和逛独立书店，旅行时想多留点时间慢慢看。', summary: '爱拍建筑、逛书店。' },
  { id: 'route', type: '历史对话', text: '我在杭州东站下车，约 14 点出发，傍晚 18 点前回到东站坐车。', summary: '杭州东站往返，14–18 点。' },
  { id: 'cost', type: '历史对话', text: '这半天的交通和餐饮一共不超过 100 元，尽量坐地铁。', summary: '预算 100 元，优先地铁。' },
  { id: 'weather', type: '工具结果', text: '示例天气预报显示，周六杭州下午有阵雨，户外活动可能受影响。', summary: '周六下午有雨（示例）。' },
]

export function memoryContent(item: Memory) {
  if (!item.compact) return item.text
  return item.summary ?? Array.from(item.text).slice(0, 48).join('') + '…'
}

export function memoryLine(item: Memory) {
  return '【' + item.type + '】' + memoryContent(item) + '\n'
}

// Keep notes in the user message (never elevate user material to a system instruction).
export function makeWindow(items: Memory[], question: string, limit: number, continueDemo = false) {
  const system = '简洁回答当前问题。仅参考给出的记录，勿猜测缺失的个人信息。工具数据为示例。'
  const suffix = '当前问题：' + question.trim()
  const measure = (prompt: string) => estimateMessagesTokens([{ role: 'system', content: system }, { role: 'user', content: prompt }])
  const included = new Set(items.filter(item => item.locked).map(item => item.id))
  const compile = () => items.filter(item => included.has(item.id)).map(memoryLine).join('') + suffix
  for (const item of [...items].reverse()) {
    if (item.locked) continue
    included.add(item.id)
    if (measure(compile()) > limit) included.delete(item.id)
  }
  const groups = { '系统指令': estimateTextTokens(system) + 9, '长期记忆': 0, '历史对话': 0, '工具结果': 0, '当前输入': estimateTextTokens(suffix) + 6 }
  let prefix = ''
  for (const item of items) {
    if (!included.has(item.id)) continue
    const prev = estimateTextTokens(prefix + suffix)
    prefix += memoryLine(item)
    groups[item.type] += estimateTextTokens(prefix + suffix) - prev
  }
  let prompt = prefix + suffix
  let total = measure(prompt)
  // Only spend space left after selecting records, and summarize the same itinerary the user sees.
  if (continueDemo && demoMemories.some(item => included.has(item.id))) {
    const candidate = prefix + '上轮问：' + demoQuestion + '\n答：' + demoItinerary(included, true) + '\n' + suffix
    const next = measure(candidate)
    if (next <= limit) {
      groups['历史对话'] += next - total
      prompt = candidate
      total = next
    }
  }
  return { prompt, system, included, total, over: total > limit, groups }
}

export function demoItinerary(included: Set<string>, brief = false) {
  const wet = included.has('weather')
  const books = included.has('hobby')
  const describe = (full: string, summary: string) => brief ? summary : full
  return [
    included.has('route')
      ? describe('14 点从杭州东站出发，17 点前动身返程，给 18 点的车留足余量。', '17 点前返程。')
      : describe('下午可以从西湖东岸开始，按体力决定逛多久。', '西湖东岸出发。'),
    wet ? describe('预报有雨，带好折伞。', '带折伞。') : '',
    books
      ? wet ? describe('在湖滨一带找间书店读书，等雨停后沿街拍建筑。', '湖滨书店，雨停拍建筑。')
        : describe('沿北山街拍老建筑，再去书店翻翻新书。', '北山街拍建筑、逛书店。')
      : wet ? describe('把主要时间留给室内展览，出门前确认开放时间。', '室内展览。')
        : describe('沿湖散步，经过长椅时坐下来看看湖景。', '沿湖散步。'),
    included.has('cost') ? describe('优先坐地铁，交通预留 20 元，餐饮控制在 80 元内。', '交通 20 元，餐饮 80 元内。') : '',
  ].join('')
}

export type Voice = { warmth: number; imagination: number; detail: number; precision: number }
export const voices: Record<string, Voice> = {
  '灵感搭子': { warmth: 80, imagination: 95, detail: 40, precision: 35 },
  '冷静分析师': { warmth: 20, imagination: 25, detail: 90, precision: 95 },
  '温和教练': { warmth: 95, imagination: 45, detail: 65, precision: 70 },
  '直接主编': { warmth: 10, imagination: 15, detail: 15, precision: 75 },
}

export const voiceQuestion = '只有十分钟，怎么开始写一篇文章？'
const level = (n: number) => n < 34 ? 0 : n < 67 ? 1 : 2

export function voicePreview({ warmth, imagination, detail, precision }: Voice) {
  return [
    ['先动笔。', '可以试试这个办法。', '别担心，十分钟足够写出一个开头了。'][level(warmth)],
    ['用一句话写下你的核心观点。', '想一个读者最关心的问题，把答案当作第一句。', '假装老朋友坐在对面。你最想告诉他哪件事？把这句话写下来。'][level(imagination)],
    detail > 33 && '给自己两分钟想主题，六分钟写下一个具体场景，最后两分钟读一遍。',
    detail > 66 && '比如写通勤，可以从“早上八点，那趟车又没挤上去”开始。',
    ['暂时不改。', '删掉一句套话，保留最清楚的细节。', '核对时间和数字，拿不准的地方先标记待查。'][level(precision)],
  ].filter(Boolean).join('')
}

export function voiceInstruction(voice: Voice) {
  return [
    '请用中文直接回答，不要复述设置。各维度取值为 0 到 100。',
    '仅用 history 理解上下文和指代，按当前参数回答 question。',
    '语气从直接到温暖为 ' + voice.warmth,
    '表达从平实到富有联想为 ' + voice.imagination,
    '篇幅从精炼到详细为 ' + voice.detail + '，约 ' + (40 + 3 * voice.detail) + ' 字。',
    '论证从直观解释到严谨分析为 ' + voice.precision + '。始终尊重事实，不确定时说明限制。',
  ].join('\n')
}

export type Exchange = { question: string; text: string; stopped?: boolean }

export function voicePrompt(turns: readonly Exchange[], question: string): string {
  const history: { question: string; answer: string }[] = []
  // Reserve space for the current voice instruction within the lab's 12,000-token limit.
  let remaining = 11_000 - estimateTextTokens(JSON.stringify({ history, question }))
  for (let i = turns.length - 1; i >= 0; i--) {
    const turn = turns[i]
    if (turn.stopped || !turn.question.trim() || !turn.text.trim()) continue
    const exchange = { question: turn.question, answer: turn.text }
    remaining -= estimateTextTokens(JSON.stringify(exchange) + (history.length ? ',' : ''))
    if (remaining < 0) break
    history.push(exchange)
  }
  return JSON.stringify({ history: history.reverse(), question })
}

export function arenaOrder(draw: number) {
  return draw < 0.5 ? ['chat', 'reasoner'] as const : ['reasoner', 'chat'] as const
}
