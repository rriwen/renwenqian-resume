export type Point = { x: number; y: number }
export type View = Point & { scale: number }
export type Idea = Point & {
  id: number
  parents: number[]
  prompt: string
  text: string
  source: '示例' | '笔记' | 'AI'
}
export const width = 238
export const height = 146

export const example: Idea[] = [
  { id: 1, x: 0, y: 100, parents: [], prompt: '如何帮人重拾阅读习惯？', text: '面向通勤的读者，设计一款即使每天只有五分钟也能用的阅读应用。', source: '示例' },
  { id: 2, x: 312, y: 0, parents: [1], prompt: '从第一次打开入手', text: '首页只给一个短篇，标明读完所需的分钟数。无需注册，点一下就能读。', source: '示例' },
  { id: 3, x: 312, y: 200, parents: [1], prompt: '从第二次回来入手', text: '把上次画线的句子放在首页。点进句子回到原文，从上次停下来的地方继续。', source: '示例' },
]

export function fitView(items: Idea[], w: number, h: number): View {
  const left = Math.min(...items.map(n => n.x))
  const top = Math.min(...items.map(n => n.y))
  const bw = Math.max(...items.map(n => n.x)) - left + width
  const bh = Math.max(...items.map(n => n.y)) - top + height
  const scale = Math.max(0.1, Math.min(1.1, (w - 42) / bw, (h - 80) / bh))
  return { scale, x: (w - bw * scale) / 2 - left * scale, y: (h - 44 - bh * scale) / 2 - top * scale }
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
  const x = parents.length ? Math.max(...parents.map(n => n.x)) + width + 74 : 0
  let y = parents.length ? parents.reduce((sum, item) => sum + item.y, 0) / parents.length : 0
  while (items.some(node => Math.abs(node.x - x) < width + 18 && Math.abs(node.y - y) < height + 18)) y += height + 44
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
  return `M${start} ${y} C${start + dx} ${y},${b.x - dx} ${end},${b.x} ${end}`
}
