import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import ReactMarkdown from 'react-markdown'
import { IconClose } from './Icons'
import { LabTitle } from './lab/LabTitle'
import { PromptMarkdown } from './PromptMarkdown'
import { PromptTags } from './PromptTags'
import { DropdownMenu } from './DropdownMenu'
import { PromptTagFilter } from './PromptTagFilter'
import { prompts, filterPrompts, parsePrompts } from '../data/prompts'
import { COPY_COUNTS_KEY, loadCopyCounts, parseCopyCounts, sortPrompts, type PromptSort } from '../data/promptSorting'
import '../styles/components/prompt-studio.css'

export function PromptStudioOverlay({ title, close }: { title: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [layout, setLayout] = useState<'cards' | 'list'>('cards')
  const [items, setItems] = useState(prompts)
  const [query, setQuery] = useState('')
  const [tag, setTag] = useState<string[]>([])
  const [refreshing, setRefreshing] = useState(false)
  const refreshController = useRef<AbortController | null>(null)
  const [sort, setSort] = useState<PromptSort>('popular')
  // Freeze ranking for this opening; successful copies still update persistent counts.
  const [openingCopyCounts] = useState(loadCopyCounts)
  const countsRef = useRef(openingCopyCounts)
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== COPY_COUNTS_KEY && event.key !== null) return
      const next = parseCopyCounts(event.newValue)
      countsRef.current = next
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  const visibleItems = sortPrompts(filterPrompts(items, query, tag), sort, openingCopyCounts)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = items.find(item => item.id === selectedId)
  const itemsElement = useRef<HTMLDivElement>(null)
  const selectionAnchor = useRef<{ element: HTMLElement; top: number } | null>(null)

  function selectPrompt(id: string | null) {
    if (id === selectedId) return
    const container = itemsElement.current
    const anchor = container?.querySelector<HTMLElement>(`[data-prompt-id="${id ?? selectedId}"]`)
    if (anchor) selectionAnchor.current = { element: anchor, top: anchor.getBoundingClientRect().top }
    setSelectedId(id)
  }

  // Keep the clicked card at the same viewport height when the detail pane reflows the grid.
  useLayoutEffect(() => {
    const anchor = selectionAnchor.current
    const container = itemsElement.current
    if (anchor && container) {
      container.scrollTop += anchor.element.getBoundingClientRect().top - anchor.top
    }
    selectionAnchor.current = null
  }, [selectedId])
  const [copied, setCopied] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const active = useRef(true)
  const copyRequest = useRef(0)

  useEffect(() => {
    active.current = true
    const previous = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    const element = dialog.current
    element?.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      active.current = false
      refreshController.current?.abort()
      clearTimeout(timer.current)
      element?.close()
      document.body.style.overflow = overflow
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])

  async function copyPrompt(id: string, content: string) {
    const request = ++copyRequest.current
    try {
      await navigator.clipboard.writeText(content)
      const stored = loadCopyCounts()
      const next = { ...countsRef.current, ...stored, [id]: Math.min(Number.MAX_SAFE_INTEGER, Math.max(stored[id] || 0, countsRef.current[id] || 0) + 1) }
      countsRef.current = next
      try { localStorage.setItem(COPY_COUNTS_KEY, JSON.stringify(next)) } catch { /* Keep session counts if storage is unavailable. */ }
      if (!active.current || request !== copyRequest.current) return
      clearTimeout(timer.current)
      setCopied(id)
      timer.current = setTimeout(() => { setCopied(null) }, 2000)
    } catch {
      if (!active.current || request !== copyRequest.current) return
      clearTimeout(timer.current)
      setCopied(null)
    }
  }

  async function refreshPrompts() {
    if (refreshController.current) return
    const controller = new AbortController()
    refreshController.current = controller
    setRefreshing(true)
    clearTimeout(timer.current)
    const timeout = setTimeout(() => controller.abort(), 15000)
    try {
      const response = await fetch('/data/prompts.json', { cache: 'no-store', signal: controller.signal })
      if (!response.ok) throw new Error('刷新失败')
      const next = parsePrompts(await response.json())
      if (!active.current) return
      setItems(next)
      setTag(current => current.filter(tag => next.some(item => item.tags.includes(tag))))
    } catch {
      // Retain the current prompts when refresh fails.
    } finally {
      clearTimeout(timeout)
      refreshController.current = null
      if (active.current) setRefreshing(false)
    }
  }

  return createPortal(
    <dialog ref={dialog} className="prompt-studio-dialog" aria-labelledby="prompt-studio-title"
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => {
        if (event.target !== event.currentTarget) return
        const bounds = event.currentTarget.getBoundingClientRect()
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close()
      }}>
      <header className="prompt-studio-header">
        <LabTitle id="prompt-studio-title" project="prompts">{title}</LabTitle>
        <button type="button" className="prompt-studio-close" onClick={close} aria-label={`关闭 ${title}`}><IconClose /></button>
      </header>
      <div className="prompt-studio-toolbar">
        <div className="prompt-studio-tools">
          <div className="prompt-studio-search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
            <input type="search" aria-label="搜索提示词" placeholder="搜索关键词" value={query} onChange={event => setQuery(event.target.value)} />
          </div>
          <PromptTagFilter items={items} value={tag} onChange={setTag} />
        </div>
        <div className="prompt-studio-view-actions">

        <div className="prompt-studio-layout" role="group" aria-label="展示布局">
          <button type="button" aria-pressed={layout === 'cards'} onClick={() => setLayout('cards')} aria-label="卡片视图" title="卡片视图"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></svg></button>
          <button type="button" aria-pressed={layout === 'list'} onClick={() => setLayout('list')} aria-label="列表视图" title="列表视图"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1"/></svg></button>
        </div>
          <DropdownMenu label="提示词排序" value={sort} onSelect={setSort} align="end" triggerClassName="prompt-studio-sort"
            options={[{value:'az',label:'字母 A–Z'},{value:'za',label:'字母 Z–A'},{value:'newest',label:'最新'},{value:'popular',label:'常用'}]}
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 20V4m-4 4 4-4 4 4M16 4v16m-4-4 4 4 4-4"/></svg>} />
          <button type="button" className="prompt-studio-refresh" aria-label="刷新提示词" title="刷新提示词" disabled={refreshing} aria-busy={refreshing} onClick={() => void refreshPrompts()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 4v6h-6M4 20v-6h6"/><path d="M4.9 9a7.5 7.5 0 0 1 12.4-3L20 10M4 14l2.7 4A7.5 7.5 0 0 0 19.1 15"/></svg>
          </button>
        </div>
      </div>
      <div className={`prompt-studio-body${selected ? ' prompt-studio-body--detail' : ''}`}>
      <div ref={itemsElement} className={`prompt-studio-items prompt-studio-items--${layout}`}>
        {visibleItems.map(prompt => (
          <article className={`prompt-studio-item${selectedId === prompt.id ? ' is-selected' : ''}`} key={prompt.id} data-prompt-id={prompt.id} onClick={event => { if (!(event.target as Element).closest('button')) selectPrompt(prompt.id) }}>
            <div className="prompt-studio-item-heading">
              <h3><button type="button" className="prompt-studio-open" onMouseDown={event => { event.preventDefault(); event.currentTarget.focus({ preventScroll: true }) }} aria-expanded={selectedId === prompt.id} onClick={() => selectPrompt(prompt.id)}>{prompt.title}</button></h3>
              <button type="button" className="prompt-studio-copy" title={copied === prompt.id ? '已复制' : '复制提示词'} aria-label={`复制提示词：${prompt.title}`} onClick={() => void copyPrompt(prompt.id, prompt.content)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{copied === prompt.id ? <path d="m5 12 4 4L19 6" /> : <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>}</svg></button>
            </div>
            <div className="prompt-studio-content"><ReactMarkdown skipHtml>{prompt.content}</ReactMarkdown></div>
            <PromptTags tags={prompt.tags} />
          </article>
        ))}
        {visibleItems.length === 0 && <div className="prompt-studio-empty"><p>没有找到匹配的提示词</p><button type="button" onClick={() => { setQuery(''); setTag([]) }}>清除筛选</button></div>}
      </div>
      {selected && <aside className="prompt-studio-detail" aria-label="提示词详情">
        <div className="prompt-studio-detail-heading">
          <h3>{selected.title}</h3>
          <div className="prompt-studio-detail-actions">
            <button type="button" className="prompt-studio-detail-copy" title={copied === selected.id ? '已复制' : '复制提示词'} aria-label={copied === selected.id ? '已复制' : '复制提示词'} onClick={() => void copyPrompt(selected.id, selected.content)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{copied === selected.id ? <path d="m5 12 4 4L19 6" /> : <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>}</svg>
            </button>
            <button type="button" className="prompt-studio-close" aria-label="关闭详情" title="关闭详情" onClick={() => selectPrompt(null)}><IconClose /></button>
          </div>
        </div>
        <PromptMarkdown content={selected.content} />
        <PromptTags tags={selected.tags} />
      </aside>}
      </div>
    </dialog>, document.body,
  )
}
