import initialPrompts from '../../public/data/prompts.json'

export type Prompt = { id: string; title: string; content: string; tags: string[] }

export function parsePrompts(value: unknown): Prompt[] {
  if (!Array.isArray(value)) throw new Error('提示词数据格式不正确')
  const ids = new Set<string>()
  for (const item of value) {
    if (!item || typeof item.id !== 'string' || !item.id.trim() || ids.has(item.id)
      || typeof item.title !== 'string' || !item.title.trim() || typeof item.content !== 'string' || !item.content.trim()
      || !Array.isArray(item.tags) || !item.tags.every((tag: unknown) => typeof tag === 'string' && tag.trim())) {
      throw new Error('提示词数据格式不正确')
    }
    ids.add(item.id)
  }
  return value
}

export const prompts = parsePrompts(initialPrompts)

export function filterPrompts(items: Prompt[], query: string, tags: string[]) {
  const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
  return items.filter(item => (tags.length === 0 || tags.some(tag => item.tags.includes(tag)))
    && words.every(word => `${item.title} ${item.content} ${item.tags.join(' ')}`.toLocaleLowerCase().includes(word)))
}
