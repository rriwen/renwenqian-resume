import { useEffect, useRef, useState } from 'react'
import type { Prompt } from '../data/prompts'

const tagCollator = new Intl.Collator('zh-CN-u-co-pinyin', { sensitivity: 'base', numeric: true })

export function PromptTagFilter({ items, value, onChange }: { items: Prompt[]; value: string[]; onChange: (value: string[]) => void }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const tags = [...new Set(items.flatMap(item => item.tags))].sort(tagCollator.compare).filter(tag => tag.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()))
  function dismiss(restore = false) {
    setOpen(false)
    if (restore) trigger.current?.focus()
  }
  useEffect(() => {
    if (!open) return
    input.current?.focus()
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])
  function choose(tag: string | null) {
    onChange(tag === null ? [] : value.includes(tag) ? value.filter(item => item !== tag) : [...value, tag])
  }
  return <div className="prompt-tag-filter" ref={root} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) dismiss()
  }} onKeyDown={event => {
    if (!open) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      dismiss(true)
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const options = Array.from(root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemcheckbox"]') ?? [])
      const current = options.indexOf(document.activeElement as HTMLButtonElement)
      const next = event.key === 'ArrowDown' ? (current + 1) % options.length : (current <= 0 ? options.length - 1 : current - 1)
      options[next]?.focus()
    }
  }}>
    <button ref={trigger} type="button" className="prompt-filter-trigger" aria-label={value.length ? `筛选标签：${value.join("、")}` : '筛选标签'} aria-expanded={open} aria-haspopup="menu" aria-controls="prompt-tag-menu" onClick={() => { setSearch(''); setOpen(!open) }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4" /></svg>
      {value.length > 0 && <span className="prompt-filter-selected">{value.length === 1 ? value[0] : `已选 ${value.length}`}</span>}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="m8 10 4 4 4-4" /></svg>
    </button>
    {open && <div className="prompt-filter-popover">
      <input ref={input} type="search" placeholder="搜索标签…" aria-label="搜索标签" value={search} onChange={event => setSearch(event.target.value)} />
      <div id="prompt-tag-menu" role="menu" aria-label="标签" className="prompt-filter-options">
        <button type="button" role="menuitemcheckbox" aria-checked={value.length === 0} onClick={() => choose(null)}><span className="prompt-filter-check">{value.length === 0 ? '✓' : ''}</span><span>全部标签</span><small>{items.length}</small></button>
        {tags.map(tag => <button key={tag} type="button" role="menuitemcheckbox" aria-checked={value.includes(tag)} onClick={() => choose(tag)}><span className="prompt-filter-check">{value.includes(tag) ? '✓' : ''}</span><span>{tag}</span><small>{items.filter(item => item.tags.includes(tag)).length}</small></button>)}
        {tags.length === 0 && <p className="prompt-filter-no-results">没有匹配的标签</p>}
      </div>
      {value.length > 0 && <button type="button" className="prompt-filter-clear" onClick={() => choose(null)}>清除筛选</button>}
    </div>}
  </div>
}
