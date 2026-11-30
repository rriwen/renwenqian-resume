import type { Prompt } from './prompts'

export type PromptSort = 'popular' | 'newest' | 'az' | 'za'
export type CopyCounts = Record<string, number>
export const COPY_COUNTS_KEY = 'prompt-studio-copy-counts-v1'
const collator = new Intl.Collator('zh-CN-u-co-pinyin', { sensitivity: 'base', numeric: true })

export function parseCopyCounts(raw: string | null): CopyCounts {
  try {
    const value: unknown = JSON.parse(raw || '{}')
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
    return Object.fromEntries(Object.entries(value).filter(([, count]) => Number.isSafeInteger(count) && (count as number) >= 0))
  } catch { return {} }
}

export function sortPrompts(items: Prompt[], sort: PromptSort, counts: CopyCounts): Prompt[] {
  // The catalog is append-only: later entries were added more recently.
  if (sort === 'newest') return [...items].reverse()
  return [...items].sort((a, b) => sort === 'popular'
    ? (counts[b.id] || 0) - (counts[a.id] || 0)
    : collator.compare(a.title, b.title) * (sort === 'za' ? -1 : 1))
}

export function loadCopyCounts(): CopyCounts {
  try { return parseCopyCounts(localStorage.getItem(COPY_COUNTS_KEY)) } catch { return {} }
}
