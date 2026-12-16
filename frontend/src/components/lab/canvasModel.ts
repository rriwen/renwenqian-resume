export type Point = { x: number; y: number }
export type View = Point & { scale: number }
export type Idea = Point & {
  id: number
  parents: number[]
  prompt: string
  text: string
  source: '示例' | '笔记' | 'AI'
}
export const width = 244
export const height = 118
const columnStep = width + 90
const rowStep = 196

export const example: Idea[] = [
  { id: 1, x: 0, y: rowStep / 2, parents: [], prompt: '如何帮人重拾阅读习惯？', text: '面向通勤的读者，设计一款即使每天只有五分钟也能用的阅读应用。', source: '示例' },
  { id: 2, x: columnStep, y: 0, parents: [1], prompt: '从第一次打开入手', text: '首页只给一个短篇，标明读完所需的分钟数。无需注册，点一下就能读。', source: '示例' },
  { id: 3, x: columnStep, y: rowStep, parents: [1], prompt: '从第二次回来入手', text: '把上次画线的句子放在首页。点进句子回到原文，从上次停下来的地方继续。', source: '示例' },
]

export function removeIdea(items: Idea[], id: number): Idea[] {
  return items.filter(item => item.id !== id).map(item =>
    item.parents.includes(id) ? { ...item, parents: item.parents.filter(parent => parent !== id) } : item,
  )
}

export function layoutIdeas(items: Idea[]): Idea[] {
  const byId = new Map(items.map(item => [item.id, item]))
  const depths = new Map<number, number>()
  function depth(item: Idea): number {
    const known = depths.get(item.id)
    if (known !== undefined) return known
    let level = 0
    for (const id of item.parents) {
      const parent = byId.get(id)
      if (parent) level = Math.max(level, depth(parent) + 1)
    }
    depths.set(item.id, level)
    return level
  }

  const columns: Idea[][] = []
  for (const item of items) (columns[depth(item)] ??= []).push(item)
  const rows = Math.max(0, ...columns.map(column => column.length))
  const positions = new Map<number, Point>()
  columns.forEach((column, index) => {
    // Keep branches in their parents' vertical order, placing merges between their inputs.
    const center = (item: Idea) => item.parents.reduce((sum, id) => sum + (positions.get(id)?.y ?? 0), 0) / (item.parents.length || 1)
    column.sort((a, b) => center(a) - center(b))
    const top = (rows - column.length) * rowStep / 2
    column.forEach((item, row) => positions.set(item.id, { x: index * columnStep, y: top + row * rowStep }))
  })
  return items.map(item => ({ ...item, ...positions.get(item.id) }))
}

export function fitView(items: Idea[], w: number, h: number): View {
  if (!items.length) return { scale: 1, x: 0, y: 0 }
  const padX = 32
  const padTop = 64
  const padBottom = 76
  const left = Math.min(...items.map(n => n.x))
  const top = Math.min(...items.map(n => n.y))
  const bw = Math.max(...items.map(n => n.x)) - left + width
  const bh = Math.max(...items.map(n => n.y)) - top + height
  const scale = Math.max(0.1, Math.min(1, (w - 2 * padX) / bw, (h - padTop - padBottom) / bh))
  return { scale, x: (w - bw * scale) / 2 - left * scale, y: (h + padTop - padBottom - bh * scale) / 2 - top * scale }
}

export function zoomView(view: View, center: Point, factor: number): View {
  const scale = Math.max(0.1, Math.min(2, view.scale * factor))
  return { scale, x: center.x + (view.x - center.x) * scale / view.scale, y: center.y + (view.y - center.y) * scale / view.scale }
}

export function relatedIdeas(items: Idea[], ids: number[]) {
  const included = new Set(ids)
  // New nodes only point at existing ones. Walking backwards visits each ancestor once.
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i]
    if (included.has(item.id)) item.parents.forEach(id => included.add(id))
  }
  return items.filter(item => included.has(item.id))
}

export function nextIdea(items: Idea[], parents: Idea[]): Point {
  const x = parents.length ? Math.max(...parents.map(n => n.x)) + columnStep : 0
  let y = parents.length ? parents.reduce((sum, item) => sum + item.y, 0) / parents.length : 0
  const nearby = items.filter(node => Math.abs(node.x - x) < width + 18).sort((a, b) => a.y - b.y)
  for (const node of nearby) {
    if (Math.abs(node.y - y) < height + 18) y = node.y + rowStep
  }
  return { x, y }
}

export function canvasPrompt(items: Idea[], ids: number[], prompt: string) {
  const context = relatedIdeas(items, ids).map(item => ({
    id: item.id, parents: item.parents, question: item.prompt, answer: item.text.slice(0, 1500),
  }))
  return JSON.stringify({ context, selected: ids, task: prompt }, null, 1)
}

export function wire(a: Point, b: Point) {
  const start = a.x + width
  const dx = Math.max(32, (b.x - start) * 0.5)
  const y = a.y + height / 2
  const end = b.y + height / 2
  if (b.x < start) {
    const via = Math.abs(y - end) > height + 32 ? (y + end) / 2 : Math.min(a.y, b.y) - 24
    return `M${start} ${y} C${start + dx} ${y},${start + dx} ${via},${start} ${via} H${b.x} C${b.x - dx} ${via},${b.x - dx} ${end},${b.x} ${end}`
  }
  return `M${start} ${y} C${start + dx} ${y},${b.x - dx} ${end},${b.x} ${end}`
}
