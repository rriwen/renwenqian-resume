import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { CornersOutIcon } from '@phosphor-icons/react/dist/csr/CornersOut'
import { MinusIcon } from '@phosphor-icons/react/dist/csr/Minus'
import { PlusIcon } from '@phosphor-icons/react/dist/csr/Plus'
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check'
import { GitBranchIcon } from '@phosphor-icons/react/dist/csr/GitBranch'
import { ArrowsMergeIcon } from '@phosphor-icons/react/dist/csr/ArrowsMerge'
import { requestLabText } from './labAI'
import { canvasPrompt, example, fitView, height, nextIdea, width, wire, zoomView, type Idea, type Point, type View } from './canvasModel'
import './canvas.css'

type Drag = {
  pointer: number
  card?: Idea
  start: Point
  origin: Point
  position?: Point
}

const numberLabel = (id: number) => String(id).padStart(2, '0')
const initialTask = '把两条思路合成一个完整的首页方案'
const system = '你是中文头脑风暴搭档。根据 JSON 中的 context 理解上下文，延续 selected 指向的分支。选中多个分支时综合它们的具体观点，回应 task。用 160 字内有行动细节的纯文本，不要 Markdown。'

export default function AICanvas() {
  const [items, setItems] = useState(example)
  const [selected, setSelected] = useState([2, 3])
  const [draft, setDraft] = useState(initialTask)
  const [zoom, setZoom] = useState(100)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const graph = useRef<HTMLDivElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag>()
  const view = useRef<View>({ scale: 1, x: 0, y: 0 })
  const request = useRef<AbortController>()
  const byId = new Map(items.map(item => [item.id, item]))
  const parents = selected.map(id => byId.get(id)!)
  const merging = parents.length > 1
  const title = merging ? '合并分支' : parents.length ? '沿此分支追问' : '创建独立节点'

  function paint(next: View) {
    view.current = next
    world.current!.style.transform = `translate(${next.x}px, ${next.y}px) scale(${next.scale})`
    const board = graph.current!
    board.style.backgroundPosition = `${next.x}px ${next.y}px`
    board.style.backgroundSize = `${Math.max(10, next.scale * 20)}px ${Math.max(10, next.scale * 20)}px`
    setZoom(Math.round(next.scale * 100))
  }

  function fit(list = items) {
    const { clientWidth: w, clientHeight: h } = graph.current!
    if (w && h) paint(fitView(list, w, h))
  }

  function center(item: Idea) {
    const { clientWidth: w, clientHeight: h } = graph.current!
    const scale = Math.min(Math.max(view.current.scale, .8), (w - 30) / width, (h - 70) / height)
    paint({ scale, x: w / 2 - (item.x + width / 2) * scale, y: (h - 44) / 2 - (item.y + height / 2) * scale })
  }

  function zoomBy(factor: number) {
    const board = graph.current!
    paint(zoomView(view.current, { x: board.clientWidth / 2, y: (board.clientHeight - 44) / 2 }, factor))
  }

  useLayoutEffect(() => {
    const board = graph.current!
    fit()
    const wheel = (event: WheelEvent) => {
      event.preventDefault()
      const rect = board.getBoundingClientRect()
      paint(zoomView(view.current, { x: event.clientX - rect.x, y: event.clientY - rect.y }, Math.exp(-event.deltaY / 420)))
    }
    const observer = new ResizeObserver(() => fit())
    observer.observe(board)
    board.addEventListener('wheel', wheel, { passive: false })
    return () => {
      board.removeEventListener('wheel', wheel)
      observer.disconnect()
    }
  }, [items.length])
  useEffect(() => () => request.current?.abort(), [])

  function begin(event: PointerEvent<HTMLDivElement>) {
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
    event.currentTarget.setPointerCapture(event.pointerId)
    const { card, origin } = change
    const factor = card ? view.current.scale : 1
    const position = { x: origin.x + dx / factor, y: origin.y + dy / factor }
    change.position = position
    if (!card) {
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
      setItems(old => old.map(n => n.id === change.card?.id ? { ...n, ...change.position } : n))
    }
    drag.current = undefined
  }

  function choose(ids: number[]) {
    setSelected(ids)
    setError('')
    if (!draft.trim() || draft === initialTask) setDraft(ids.length > 1 ? initialTask : '')
  }

  function toggle(id: number) {
    choose(selected.includes(id) ? selected.filter(value => value !== id) : [...selected, id])
  }

  function add(text: string, source: Idea['source']) {
    const item: Idea = {
      ...nextIdea(items, parents),
      id: items.length + 1, parents: selected, prompt: draft.trim() || title, text, source,
    }
    setItems(old => old.concat(item))
    setDraft('')
    setSelected([item.id])
    setError('')
  }

  function local() {
    if (merging) {
      const original = selected.length === 2 && selected.includes(2) && selected.includes(3) && draft === initialTask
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

  const translation = (n: Point) => `translate(${n.x}px, ${n.y}px)`
  return (
    <div className="ac-lab">
      <div className="ac-board" ref={graph} role="group" aria-label="分支画布"
        onPointerDown={begin} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish}
        onPointerLeave={event => { if (!event.currentTarget.hasPointerCapture(event.pointerId)) finish(event) }}>
        <div ref={world} className="ac-world">
          <svg aria-hidden="true" width="1" height="1" overflow="visible">
            {items.flatMap(node => node.parents.map(id =>
              <path key={`${id}-${node.id}`} data-from={id} data-to={node.id} className={selected.includes(node.id) ? 'is-lit' : ''}
                d={wire(byId.get(id)!, node)} />
            ))}
          </svg>
          {items.map(item => {
            const active = selected.includes(item.id)
            const Mark = item.parents.length > 1 ? ArrowsMergeIcon : GitBranchIcon
            return (
              <div className="ac-node" data-node={item.id} data-selected={active} key={item.id}
                style={{ width, height, transform: translation(item) }}>
                <button type="button" className="ac-read" aria-pressed={active} aria-label={`查看节点 ${item.id}，${item.prompt}`}
                  onFocus={e => { if (e.target.matches(':focus-visible')) center(item) }}
                  onClick={() => { if (!loading) choose([item.id]) }}>
                  <span><Mark size={15} /> {numberLabel(item.id)} · {item.source}</span>
                  <strong>{item.prompt}</strong>
                  <span>{item.text}</span>
                </button>
                <button type="button" className="ac-toggle" data-fixed="" aria-pressed={active}
                  onFocus={e => { if (e.target.matches(':focus-visible')) center(item) }}
                  aria-label={`${active ? '取消选择' : '加选'}节点 ${item.id}`} disabled={loading}
                  onClick={() => toggle(item.id)}>
                  {active ? <CheckIcon weight="bold" /> : <PlusIcon />}
                </button>
              </div>
            )
          })}
        </div>
        <div className="ac-tools" data-fixed="">
          <button type="button" aria-label="缩小" onClick={() => zoomBy(.8)}><MinusIcon /></button>
          <span>{zoom}%</span>
          <button type="button" aria-label="放大" onClick={() => zoomBy(1.25)}><PlusIcon /></button>
          <button type="button" aria-label="适应画布" onClick={() => fit()}><CornersOutIcon /></button>
        </div>
      </div>
      <aside className="ac-detail">
        <div className="lab-row">
          <h3 className="lab-heading">{title}</h3>
          <button type="button" className="ac-new" onClick={() => choose([])} disabled={loading || !selected.length}>新建话题</button>
        </div>
        <p className="lab-muted">拖动卡片整理思路，点击右上角加选分支。选中多个节点可合并。</p>
        <div className="ac-choices" role="group" aria-label="按编号选择分支">
          {items.map(item => <button type="button" key={item.id} aria-pressed={selected.includes(item.id)}
            aria-label={`切换节点 ${item.id}`} disabled={loading}
            onClick={() => toggle(item.id)}>
            {numberLabel(item.id)}
          </button>)}
        </div>
        <div className="ac-sources" aria-live="polite">
          {!parents.length && <p className="lab-muted">新话题不带入已有内容。</p>}
          {parents.map(n => (
            <article key={n.id}>
              <button type="button" onClick={() => center(n)} aria-label={`定位节点 ${n.id}`}><span>{numberLabel(n.id)}</span>{n.prompt}</button>
              {n.text !== n.prompt && <p>{n.text}</p>}
            </article>
          ))}
        </div>
        <div className="ac-compose">
          <textarea className="lab-input" maxLength={1000} rows={3} disabled={loading} value={draft}
            placeholder={merging ? '可以补充合并要求' : '写下问题或想法…'} aria-label="问题或想法" onChange={e => setDraft(e.target.value)} />
          <div className="lab-row">
            <button type="button" className="lab-button" onClick={local} disabled={loading || (!draft.trim() && !merging)}>{merging ? '本地合并' : '添加笔记'}</button>
            {loading ? <button type="button" className="lab-button" onClick={() => request.current?.abort()}>停止生成</button> :
              <button type="button" disabled={!draft.trim() && !merging} className="lab-button is-primary" onClick={generate}>{merging ? 'AI 综合' : 'AI 生成'}</button>}
          </div>
          <p className="lab-kicker" role="status">{loading ? '正在生成新节点…' : '本地操作仅整理笔记。AI 会读取所选节点、上游分支和当前输入。'}</p>
          {error && <p className="lab-error" role="alert">{error}</p>}
        </div>
      </aside>
    </div>
  )
}
