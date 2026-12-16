import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowsLeftRightIcon } from '@phosphor-icons/react/dist/csr/ArrowsLeftRight'
import { analyzePixels, defaultDesignSizes, type Analysis } from './pixelAnalysis'
import './designTools.css'

type Source = {
  image: ImageData
  analysis: Analysis
  name: string
  width: number
  height: number
  id: number
  sample: boolean
}

function sampleScreen(ctx: CanvasRenderingContext2D) {
  function box(x: number, y: number, w: number, h: number, r: number, color: string) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fill()
  }
  function text(str: string, x: number, y: number, size: number, color = '#182139', bold = false) {
    ctx.font = (bold ? '600 ' : '400 ') + size + 'px system-ui, sans-serif'
    ctx.fillStyle = color
    ctx.fillText(str, x, y)
  }
  text('访问趋势', 48, 64, 26, undefined, true)
  text('最近 7 天的访问量', 48, 98, 18, '#A3ACBE')
  box(720, 40, 132, 48, 10, '#3667E8')
  text('导出报告', 750, 71, 18, '#FFFFFF', true)
  box(48, 130, 804, 248, 16, '#F2F6FF')
  text('14,936', 76, 191, 40, undefined, true)
  text('较上周 +21%', 224, 187, 18, '#107D66')
  const values = [58, 42, 54, 73, 62, 56, 68, 80, 67, 84, 68, 89, 112, 91, 77, 84, 93, 106, 110, 101, 119, 125, 98, 119]
  values.forEach((h, i) => box(76 + i * 31.5, 344 - h, 20, h, 5, i === 21 ? '#3667E8' : '#B3C9FC'))
  text('主要来源', 48, 439, 20, undefined, true)
  text('按访问次数排序', 48, 462, 14, '#778297')
  text('站内推荐', 640, 450, 18)
  text('8,520', 784, 450, 20, undefined, true)
}

async function recognize(file: File | undefined, id: number): Promise<Source> {
  const canvas = document.createElement('canvas')
  let width = 900, height = 510
  let photo: HTMLImageElement | undefined
  if (file) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('请选择 PNG、JPG 或 WebP 图片。')
    if (file.size > 12 * 1024 * 1024) throw new Error('图片超过 12 MB，请压缩后再试。')
    const src = URL.createObjectURL(file)
    try {
      photo = new Image()
      photo.src = src
      await photo.decode()
      width = photo.naturalWidth
      height = photo.naturalHeight
      if (!width || !height || width * height > 40_000_000) throw new Error()
    } catch { throw new Error('图片过大或无法读取，请尝试尺寸更小的截图。') }
    finally { URL.revokeObjectURL(src) }
  }
  const scale = Math.min(1, 1280 / Math.max(width, height))
  canvas.width = Math.max(1, Math.round(width * scale))
  canvas.height = Math.max(1, Math.round(height * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('当前浏览器无法读取像素。')
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  if (photo) ctx.drawImage(photo, 0, 0, canvas.width, canvas.height)
  else sampleScreen(ctx)
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const analysis = analyzePixels(image)
  if (!file) analysis.tokens = { ...analysis.tokens, ...defaultDesignSizes }
  return { image, analysis, name: file?.name ?? '示例 · 访问趋势', width, height, id, sample: !file }
}

export function DesignSource({ children, mode = 'inspect' }: {
  children: (source: Source, chooseFile: () => void, toolbar: HTMLDivElement | null) => ReactNode
  mode?: 'dna' | 'inspect'
}) {
  const [source, setSource] = useState<Source>()
  const [toolbar, setToolbar] = useState<HTMLDivElement | null>(null)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [drag, setDrag] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const revision = useRef(0)
  const chooseFile = () => input.current?.click()
  const sampleLabel = mode === 'dna' ? '示例图片' : '试用项目截图'

  async function load(input?: File | 'project') {
    const id = ++revision.current
    setError('')
    setBusy(true)
    try {
      let file: File | undefined
      if (input === 'project') {
        const response = await fetch('/images/home-previews/dataagent.jpg')
        if (!response.ok) throw new Error('项目截图暂时无法读取。')
        const blob = await response.blob()
        file = new File([blob], 'Data Agent.jpg', { type: blob.type })
      } else file = input
      if (revision.current !== id) return
      const next = await recognize(file, id)
      if (revision.current === id) setSource(next)
    } catch (e) {
      if (revision.current === id) setError(e instanceof Error ? e.message : '图片解析失败，请重试。')
    } finally {
      if (revision.current === id) setBusy(false)
    }
  }
  useEffect(() => {
    void load()
    return () => { revision.current++ }
  }, [])

  return <div className="lab-stack design-source" data-mode={mode} data-drag={drag}
    onDragOver={event => { event.preventDefault(); setDrag(true) }}
    onDragLeave={event => { if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) setDrag(false) }}
    onDrop={event => {
      event.preventDefault()
      setDrag(false)
      const file = event.dataTransfer.files[0]
      if (file) void load(file)
    }}>
    <div className="lab-row design-upload">
      <button type="button" className="lab-button" onClick={chooseFile}>{mode === 'dna' ? '上传截图' : '选择截图'}</button>
      <input hidden ref={input} type="file" accept="image/png,image/jpeg,image/webp" onChange={event => {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (file) void load(file)
      }} />
      {source && <button className="lab-button" disabled={busy} onClick={() => void load(source.sample ? 'project' : undefined)}>
        {source.sample ? sampleLabel : '恢复示例'}
      </button>}
      <span className="lab-muted">也可拖入 PNG、JPG 或 WebP，图片仅在本机处理</span>
      <span className="lab-status" role="status">{busy ? '正在分析像素…' : ''}</span>
      {mode === 'dna' && <div className="lab-row design-download" ref={setToolbar} />}
    </div>
    {error && <div className="lab-error" role="alert">{error}</div>}
    {source && <div className="design-columns" key={mode === 'inspect' ? source.id : undefined}>
      {children(source, chooseFile, toolbar)}
    </div>}
  </div>
}

export function DesignPicture({ source, mark, showCaption = true, onReplace }: {
  source: Source
  mark?: { x: number; y: number; width: number; height: number }
  showCaption?: boolean
  onReplace?: () => void
}) {
  const { image, width, height, name } = source
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => { canvas.current?.getContext('2d')?.putImageData(image, 0, 0) }, [image])
  return <div className="design-image">
    <div className="design-stage">
      <div className="design-sheet" style={{ width: `min(100%, calc(var(--design-preview-height, 46dvh) * ${image.width / image.height}))` }}>
        <canvas ref={canvas} width={image.width} height={image.height} role="img" aria-label={name} />
        {mark && <span className="design-marker" style={{
          left: mark.x * 100 / image.width + '%', top: mark.y * 100 / image.height + '%',
          width: mark.width * 100 / image.width + '%', height: mark.height * 100 / image.height + '%',
        }} />}
        {onReplace && <div className="design-replace">
          <button type="button" className="lab-button" onClick={onReplace}>
            <ArrowsLeftRightIcon size={16} aria-hidden="true" />替换
          </button>
        </div>}
      </div>
    </div>
    {showCaption && <div className="lab-row lab-kicker design-measure">
      <span>{name}</span>
      <span>{width} × {height}{image.width !== width || image.height !== height ? ' · 按 ' + image.width + ' × ' + image.height + ' 分析' : ''}</span>
    </div>}
  </div>
}
