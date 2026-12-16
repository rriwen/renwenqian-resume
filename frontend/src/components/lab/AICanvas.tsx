import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { CornersOutIcon } from '@phosphor-icons/react/dist/csr/CornersOut'
import { MinusIcon } from '@phosphor-icons/react/dist/csr/Minus'
import { PlusIcon } from '@phosphor-icons/react/dist/csr/Plus'
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check'
import { GitBranchIcon } from '@phosphor-icons/react/dist/csr/GitBranch'
import { ArrowsMergeIcon } from '@phosphor-icons/react/dist/csr/ArrowsMerge'
import { CaretRightIcon } from '@phosphor-icons/react/dist/csr/CaretRight'
import { FlagPennantIcon } from '@phosphor-icons/react/dist/csr/FlagPennant'
import { SelectionAllIcon } from '@phosphor-icons/react/dist/csr/SelectionAll'
import { SparkleIcon } from '@phosphor-icons/react/dist/csr/Sparkle'
import { TreeStructureIcon } from '@phosphor-icons/react/dist/csr/TreeStructure'
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash'
import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react/dist/csr/ArrowCounterClockwise'
import { XIcon } from '@phosphor-icons/react/dist/csr/X'
import { requestLabText } from './labAI'
import { canvasPrompt, example, fitView, height, layoutIdeas, nextIdea, removeIdea, width, wire, zoomView, type Idea, type Point, type View } from './canvasModel'
import './canvas.css'

type Drag = {
  pointer: number
  card?: Idea
  start: Point
  origin: Point
  position?: Point
}

const numberLabel = (id: number) => String(id).padStart(2, '0')
const translation = (n: Point) => `translate(${n.x}px, ${n.y}px)`
const initialTask = '把两条思路合成一个完整的首页方案'
const system = '你是中文头脑风暴搭档。根据 JSON 中的 context 理解上下文，延续 selected 指向的分支。选中多个分支时综合它们的具体观点，回应 task。用 160 字内有行动细节的纯文本，不要 Markdown。'

type Panel = null | { mode: 'new' } | { mode: 'detail'; id: number } | { mode: 'merge'; ids: number[] }

function nodeKind(item: Idea) {
  if (!item.parents.length) return { label: '话题', icon: FlagPennantIcon, color: 'blue' }
  if (item.parents.length > 1) return { label: '合并', icon: ArrowsMergeIcon, color: 'green' }
  return { label: '分支', icon: GitBranchIcon, color: 'purple' }
}

function NodeIcon({ item }: { item: Idea }) {
  const { color, icon: Icon } = nodeKind(item)
  return <span className="ac-icon" data-color={color} aria-hidden="true"><Icon weight="bold" /></span>
}

function NodeDetails({ item, items, inspect }: { item: Idea; items: Idea[]; inspect: (id: number) => void }) {
  const groups = [
    { label: '上游节点', nodes: items.filter(n => item.parents.includes(n.id)) },
    { label: '下游节点', nodes: items.filter(n => n.parents.includes(item.id)) },
  ]
  return <>
    <div className="ac-meta">
      <NodeIcon item={item} />{nodeKind(item).label} {numberLabel(item.id)} · {item.source}
    </div>
    {item.prompt !== item.text && <h4>{item.prompt}</h4>}
    <p className="ac-body">{item.text}</p>
    {groups.map(({ label, nodes }) => nodes.length > 0 && (
      <section className="ac-relations" key={label}>
        <h5>{label}</h5>
        {nodes.map(n => <button type="button" key={n.id} onClick={() => inspect(n.id)}>
          <NodeIcon item={n} /><span>{n.prompt}</span><CaretRightIcon />
        </button>)}
      </section>
    ))}
  </>
}

export default function AICanvas() {
  const [items, setItems] = useState(example)
  const [panel, setPanel] = useState<Panel>(null)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [deleted, setDeleted] = useState<{ items: Idea[]; id: number; draft: string }>()
  const nextId = useRef(example.length + 1)
  const [zoom, setZoom] = useState(100)
  const compact = zoom < 68
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const graph = useRef<HTMLDivElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const latest = useRef(items)
  const input = useRef<HTMLTextAreaElement>(null)
  const focusInput = useRef(false)
  const autoFit = useRef(true)
  const moved = useRef(false)
  const drag = useRef<Drag>()
  const view = useRef<View>({ scale: 1, x: 0, y: 0 })
  const request = useRef<AbortController>()
  const byId = new Map(items.map(item => [item.id, item]))
  const merging = panel?.mode === 'merge'
  const selected = merging ? panel.ids : panel?.mode === 'detail' ? [panel.id] : []
  const parents = selected.map(id => byId.get(id)!)
  const current = panel?.mode === 'detail' ? byId.get(panel.id) : undefined
  const title = merging ? '合并分支' : current ? '节点详情' : '新建话题'
  const key = merging ? 'merge' : current ? String(current.id) : 'new'
  const originalPair = merging && selected.length === 2 && selected.includes(2) && selected.includes(3)
  const draft = drafts[key] ?? (originalPair ? initialTask : '')
  const ready = merging ? selected.length > 1 : Boolean(draft.trim())

  function paint(next: View) {
    view.current = next
    world.current!.style.transform = `translate(${next.x}px, ${next.y}px) scale(${next.scale})`
    const board = graph.current!.parentElement!
    board.style.backgroundPosition = `${next.x}px ${next.y}px`
    board.style.backgroundSize = `${Math.max(10, next.scale * 20)}px ${Math.max(10, next.scale * 20)}px`
    setZoom(Math.round(next.scale * 100))
  }

  function fit(list = latest.current) {
    autoFit.current = true
    const { clientWidth: w, clientHeight: h } = graph.current!
    if (w && h) paint(fitView(list, w, h))
  }

  function reveal(item: Idea) {
    const { clientWidth: w, clientHeight: h } = graph.current!
    const { x, y, scale } = view.current
    const left = x + item.x * scale
    const top = y + item.y * scale
    if (left >= 16 && left + width * scale <= w - 16 && top >= 60 && top + height * scale <= h - 68) return
    const next = Math.min(scale, (w - 32) / width, (h - 132) / height)
    paint({ scale: next, x: w / 2 - (item.x + width / 2) * next, y: (h - 12) / 2 - (item.y + height / 2) * next })
  }

  function zoomBy(factor: number) {
    autoFit.current = false
    const board = graph.current!
    paint(zoomView(view.current, { x: board.clientWidth / 2, y: (board.clientHeight - 12) / 2 }, factor))
  }

  useLayoutEffect(() => { latest.current = items }, [items])

  useLayoutEffect(() => {
    const board = graph.current!
    const wheel = (event: WheelEvent) => {
      event.preventDefault()
      autoFit.current = false
      const rect = board.getBoundingClientRect()
      paint(zoomView(view.current, { x: event.clientX - rect.x, y: event.clientY - rect.y }, Math.exp(-event.deltaY / 420)))
    }
    const observer = new ResizeObserver(() => { if (autoFit.current) fit() })
    observer.observe(board)
    board.addEventListener('wheel', wheel, { passive: false })
    return () => {
      board.removeEventListener('wheel', wheel)
      observer.disconnect()
    }
  }, [])
  useLayoutEffect(() => {
    if (autoFit.current) fit()
  }, [items.length])
  useLayoutEffect(() => {
    if (focusInput.current) {
      input.current?.focus()
      focusInput.current = false
    }
    if (current) reveal(current)
  }, [panel])
  useEffect(() => {
    if (!panel) return
    // A related-node button can unmount while it has focus. Escape still dismisses the inspector first.
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.isComposing) return
      event.preventDefault()
      event.stopPropagation()
      dismiss()
    }
    document.addEventListener('keydown', escape, true)
    return () => document.removeEventListener('keydown', escape, true)
  }, [panel])
  useEffect(() => () => request.current?.abort(), [])

  function begin(event: PointerEvent<HTMLDivElement>) {
    moved.current = false
    if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest('[data-fixed]')) return
    const cardId = (event.target as Element).closest<HTMLElement>('[data-node]')?.dataset.node
    const card = byId.get(Number(cardId))
    drag.current = { pointer: event.pointerId, card, origin: card ?? view.current, start: { x: event.clientX, y: event.clientY } }
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const change = drag.current
    if (!change || event.pointerId !== change.pointer) return
    const dx = event.clientX - change.start.x
    const dy = event.clientY - change.start.y
    if (!change.position && Math.hypot(dx, dy) < 4) return
    moved.current = true
    event.currentTarget.setPointerCapture(event.pointerId)
    const { card, origin } = change
    const factor = card ? view.current.scale : 1
    const position = { x: origin.x + dx / factor, y: origin.y + dy / factor }
    change.position = position
    if (!card) {
      autoFit.current = false
      paint({ ...view.current, ...position })
      return
    }
    // Only update the active card and the wires attached to it while dragging.
    const container = world.current!
    container.querySelector<HTMLElement>(`[data-node="${card.id}"]`)!.style.transform = translation(position)
    container.querySelectorAll<SVGPathElement>(`[data-from="${card.id}"],[data-to="${card.id}"]`).forEach(path => {
      const point = (id: number) => card.id === id ? position : byId.get(id)!
      path.setAttribute('d', wire(point(Number(path.dataset.from)), point(Number(path.dataset.to))))
    })
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const change = drag.current
    if (change?.pointer !== event.pointerId) return
    if (change.card && change.position) {
      setDeleted(undefined)
      setItems(old => old.map(n => n.id === change.card?.id ? { ...n, ...change.position } : n))
    }
    drag.current = undefined
  }

  function open(next: Panel, focus = false) {
    if (next) setDeleted(undefined)
    if (request.current) {
      request.current?.abort()
      request.current = undefined
      setLoading(false)
    }
    focusInput.current = focus
    setPanel(next)
    setError('')
  }

  function inspect(id: number, focus = false) {
    open({ mode: 'detail', id }, focus)
  }

  function dismiss() {
    const trigger = current ? world.current?.querySelector<HTMLButtonElement>(`[data-node="${current.id}"] .ac-read`)
      : graph.current?.querySelector<HTMLButtonElement>(merging ? '.ac-multi' : '.ac-new')
    open(null)
    trigger?.focus({ preventScroll: true })
  }

  function toggle(id: number) {
    open({ mode: 'merge', ids: selected.includes(id) ? selected.filter(value => value !== id) : [...selected, id] })
  }

  function clearDraft() {
    setDrafts(old => {
      const next = { ...old }
      delete next[key]
      return next
    })
  }

  function deleteNode() {
    if (!current) return
    open(null)
    setDeleted({ items, id: current.id, draft })
    setItems(removeIdea(items, current.id))
    clearDraft()
    graph.current?.querySelector<HTMLButtonElement>('.ac-new')?.focus({ preventScroll: true })
  }

  function undoDelete() {
    if (!deleted) return
    setItems(deleted.items)
    if (deleted.draft) setDrafts(old => ({ ...old, [deleted.id]: deleted.draft }))
    inspect(deleted.id)
  }

  function add(text: string, source: Idea['source']) {
    const item: Idea = {
      ...nextIdea(latest.current, latest.current.filter(n => selected.includes(n.id))),
      id: nextId.current++, parents: selected, prompt: draft.trim() || title, text, source,
    }
    setItems(old => old.concat(item))
    clearDraft()
    setPanel({ mode: 'detail', id: item.id })
    setError('')
  }

  function local() {
    if (merging) {
      const original = originalPair && draft === initialTask
      const summary = original ? '第一次打开，首页推荐一篇五分钟读完的短文。第二次回来，首页优先显示上次画线的句子，点开继续读。'
        : parents.map(n => `· ${n.text.length > 1000 ? n.text.slice(0, 1000) + '…' : n.text}`).join('\n')
      add(summary, original ? '示例' : '笔记')
    } else add(draft.trim(), '笔记')
  }

  async function generate() {
    const controller = new AbortController()
    request.current = controller
    setError('')
    setLoading(true)
    try {
      const text = await requestLabText({ system, prompt: canvasPrompt(items, selected, draft.trim() || title), signal: controller.signal })
      if (!controller.signal.aborted) add(text, 'AI')
    } catch {
      if (!controller.signal.aborted) setError('生成未完成。可重试，或用本地笔记继续。')
    } finally {
      if (request.current === controller) {
        request.current = undefined
        setLoading(false)
      }
    }
  }

  function arrange() {
    setDeleted(undefined)
    const organized = layoutIdeas(items)
    setItems(organized)
    fit(organized)
  }

  return (
    <div className="ac-lab" data-open={Boolean(panel)}>
      <div className="ac-board" ref={graph} role="group" aria-label="分支画布"
        onPointerDown={begin} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish}
        onPointerLeave={event => { if (!event.currentTarget.hasPointerCapture(event.pointerId)) finish(event) }}
        onClick={event => {
          if (event.target === event.currentTarget && !moved.current && panel) open(null)
        }}>
        <div className="ac-tools ac-actions" data-fixed="" role="group" aria-label="节点操作">
          <button type="button" className="ac-new" onClick={() => open({ mode: 'new' }, true)}>
            <PlusIcon weight="bold" />新建话题
          </button>
          <button type="button" className="ac-multi" aria-pressed={Boolean(merging)} title="多选节点合并，也可以按住 Shift 单击"
            onClick={() => open(merging ? null : { mode: 'merge', ids: selected })}>
            <SelectionAllIcon />多选
          </button>
          {deleted && <button type="button" onClick={undoDelete} aria-label="撤销删除" title="撤销删除">
            <ArrowCounterClockwiseIcon aria-hidden="true" />
          </button>}
        </div>
        <div ref={world} className="ac-world" data-compact={compact}>
          <svg aria-hidden="true" width="1" height="1" overflow="visible">
            {items.flatMap(node => node.parents.map(id =>
              <path key={`${id}-${node.id}`} data-from={id} data-to={node.id}
                className={selected.includes(node.id) || selected.includes(id) ? 'is-lit' : ''}
                d={wire(byId.get(id)!, node)} />
            ))}
          </svg>
          {items.map(item => {
            const active = selected.includes(item.id)
            return (
              <div className="ac-node" data-node={item.id} data-selected={active} key={item.id}
                style={{ width, height, transform: translation(item) }}>
                {item.parents.length > 0 && <span className="ac-inlet" />}
                <button type="button" className="ac-read" aria-pressed={active}
                  aria-label={`${merging ? '选择' : '查看'}节点 ${item.id}，${item.prompt}`}
                  onFocus={e => { if (e.target.matches(':focus-visible')) reveal(item) }}
                  onClick={event => {
                    if (event.detail && moved.current) return
                    if (merging || event.shiftKey || event.ctrlKey || event.metaKey) toggle(item.id)
                    else inspect(item.id)
                  }}>
                  <span className="ac-node-title">
                    <NodeIcon item={item} />
                    <strong>{item.prompt === item.text && !compact ? '笔记' : item.prompt}</strong>
                    {merging && <span className="ac-check">{active && <CheckIcon weight="bold" />}</span>}
                  </span>
                  <span className="ac-summary">{item.text}</span>
                </button>
                {merging ? <span className="ac-outlet" /> :
                  <button type="button" className="ac-outlet" data-fixed="" title="添加分支"
                    aria-label={`从节点 ${item.id} 添加分支`}
                    onFocus={e => { if (e.target.matches(':focus-visible')) reveal(item) }}
                    onClick={() => inspect(item.id, true)}>
                    <PlusIcon weight="bold" />
                  </button>}
              </div>
            )
          })}
        </div>
        <div className="ac-tools ac-zoom" data-fixed="" role="group" aria-label="画布视图">
          <button type="button" aria-label="缩小" title="缩小" disabled={zoom <= 10} onClick={() => zoomBy(.8)}><MinusIcon /></button>
          <button type="button" className="ac-ratio" title="恢复至 100%" onClick={() => zoomBy(1 / view.current.scale)}>{zoom}%</button>
          <button type="button" aria-label="放大" title="放大" disabled={zoom >= 200} onClick={() => zoomBy(1.25)}><PlusIcon /></button>
          <span className="ac-divider" />
          <button type="button" aria-label="适应画布" title="适应画布" onClick={() => fit()}><CornersOutIcon /></button>
          <button type="button" aria-label="自动整理" title="自动整理" onClick={arrange}><TreeStructureIcon /></button>
        </div>
      </div>
      {panel && (
        <aside className="ac-detail" key={key} aria-label={title} data-mode={panel.mode}>
          <header>
            <h3 className="lab-heading">{title}</h3>
            {current && <button type="button" className="icon-button ac-delete" aria-label="删除节点" title="删除节点" onClick={deleteNode}>
              <TrashIcon size={17} aria-hidden="true" />
            </button>}
            <button type="button" className="icon-button" aria-label={`关闭${title}`} onClick={dismiss}><XIcon size={17} /></button>
          </header>
          <div className="ac-content">
            {current && <NodeDetails item={current} items={items} inspect={inspect} />}
            {panel.mode === 'new' && <p className="lab-muted">从一个问题或想法开始，新话题独立于已有分支。</p>}
            {merging && <>
              <p className="lab-muted">已选 {selected.length} 个节点，至少选择两个节点即可合并。</p>
              <div className="ac-options">
                {items.map(item => {
                  const active = selected.includes(item.id)
                  return <button type="button" key={item.id} aria-pressed={active} onClick={() => toggle(item.id)}>
                    <span className="ac-check">{active && <CheckIcon weight="bold" />}</span>
                    <span><strong>{item.prompt}</strong>{item.prompt !== item.text && <span>{item.text}</span>}</span>
                  </button>
                })}
              </div>
            </>}
          </div>
          <div className="ac-compose">
            <textarea ref={input} maxLength={1000} rows={2} disabled={loading} value={draft}
              placeholder={merging ? '补充合并要求（选填）' : current ? '沿此分支追问或添加想法…' : '写下问题或想法…'}
              aria-label="问题或想法" onChange={event => setDrafts({ ...drafts, [key]: event.target.value })} />
            <div className="lab-row">
              <button type="button" className="lab-button" onClick={local} disabled={loading || !ready}>{merging ? '本地合并' : '添加笔记'}</button>
              {loading ? <button type="button" className="lab-button" onClick={() => request.current?.abort()}>停止生成</button> :
                <button type="button" disabled={!ready} className="lab-button is-primary" onClick={generate}>
                  <SparkleIcon size={15} />{merging ? 'AI 综合' : 'AI 生成'}
                </button>}
            </div>
          </div>
          <p className="lab-kicker ac-status" role="status">{loading ? '正在生成新节点…' : panel.mode === 'new' ? 'AI 仅接收当前输入。' : 'AI 会读取所选节点、上游分支和当前输入。'}</p>
          {error && <p className="lab-error ac-status" role="alert">{error}</p>}
        </aside>
      )}
    </div>
  )
}
