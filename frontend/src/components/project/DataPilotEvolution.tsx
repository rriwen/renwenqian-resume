import { useId, useRef, useState } from 'react'
import { PrototypePreview } from './PrototypePreview'
import { ProjectLightbox } from './ProjectLightbox'
import { CaretDown } from '@phosphor-icons/react'
import type { DataPilotSection } from '../../data/projects/dataPilot'
import { CaseStudyGallery, CaseStudyMediaFrame, CaseStudyPlaceholder } from './CaseStudyMedia'

/** Readers manually choose the explanation and corresponding image. */
export function DataPilotEvolution({ section }: { section: DataPilotSection }) {
  const instanceId = useId()
  const media = section.evolutionMedia ?? []
  const lightboxItems = media.filter(item => item.src).map(item => ({ src: item.src!, caption: item.caption }))
  const [selected, setSelected] = useState(0)
  const [previewOpen, setPreviewOpen] = useState(false)
  const previewTrigger = useRef<HTMLButtonElement>(null)
  const demoPreview = <PrototypePreview url="/prototype/dataagent/index.html?embed=1" title="多栏工作台静态预览" viewportWidth={1440} viewportHeight={900} interactive={false} />
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const preloaded = useRef(new Map<string, HTMLImageElement>())
  const preload = (index: number) => {
    const src = media[index]?.previewSrc ?? media[index]?.src
    if (!src || preloaded.current.has(src)) return
    const image = new Image()
    image.decoding = 'async'
    image.src = src
    preloaded.current.set(src, image)
  }
  if (section.id === 'narrative-clarification') {
    const item = media[selected]
    const description = section.bullets?.[selected] ?? item?.caption ?? ''
    const summary = description.slice(description.search(/[：:]/) + 1).trim()
    return <div className="datapilot-trust-tabs">
      <div className="qa-capability-tabs" role="tablist" aria-label="分析可信设计点">
        {media.map((entry, index) => <button key={entry.title} type="button" role="tab"
          id={`${instanceId}-tab-${index}`} aria-controls={`${instanceId}-panel`}
          aria-selected={selected === index} tabIndex={selected === index ? 0 : -1}
          ref={node => { buttons.current[index] = node }} onClick={() => setSelected(index)}
          onPointerEnter={() => preload(index)} onFocus={() => preload(index)}
          onKeyDown={event => {
            const next = event.key === 'ArrowRight' ? (index + 1) % media.length
              : event.key === 'ArrowLeft' ? (index + media.length - 1) % media.length
              : event.key === 'Home' ? 0 : event.key === 'End' ? media.length - 1 : null
            if (next === null) return
            event.preventDefault()
            setSelected(next)
            buttons.current[next]?.focus()
          }}>{entry.title}</button>)}
      </div>
      <div className="datapilot-trust-panel" role="tabpanel" id={`${instanceId}-panel`}
        aria-labelledby={`${instanceId}-tab-${selected}`} tabIndex={0}>
        <div className="datapilot-trust-copy">{summary.split('\n').filter(Boolean).map(point => <p key={point}>{point.replace(/^- /, '').replace(/；$/, '。')}</p>)}</div>
        <div className="datapilot-trust-media">{item?.src
          ? <CaseStudyGallery lightboxItems={lightboxItems} items={[{ src: item.src, previewSrc: item.previewSrc, caption: item.caption, hideCaption: true }]} />
          : <CaseStudyPlaceholder title={item?.caption} />}</div>
      </div>
    </div>
  }
  return <div className="datapilot-evolution">
    <div role="tablist" aria-label={section.title} aria-orientation="vertical">
      {media.map((item, index) => {
        const description = section.bullets?.[index] ?? item.caption
        const separator = description.search(/[：:]/)
        const title = item.title ?? (separator >= 0 ? description.slice(0, separator) : description)
        const summary = item.description ?? description.slice(separator + 1).trim()
        const summaryItems = summary.startsWith('- ') ? summary.split('\n').map(line => line.replace(/^- /, '')) : null
        const stageTitle = title.match(/^(早期|探索|当前)\s*·\s*(.+)$/)
        return <button key={item.caption} type="button" role="tab" style={{ order: index * 2 }}
          id={`${instanceId}-tab-${index}`} aria-controls={`${instanceId}-panel`} aria-selected={selected === index}
          tabIndex={selected === index ? 0 : -1} ref={node => { buttons.current[index] = node }}
          onPointerEnter={() => preload(index)} onFocus={() => preload(index)}
          onClick={() => setSelected(index)} onKeyDown={event => {
            const next = event.key === 'ArrowDown' ? (index + 1) % media.length
              : event.key === 'ArrowUp' ? (index + media.length - 1) % media.length
              : event.key === 'Home' ? 0 : event.key === 'End' ? media.length - 1 : null
            if (next === null) return
            event.preventDefault()
            setSelected(next)
            buttons.current[next]?.focus()
          }}>
          <span className="datapilot-evolution-name"><span className="datapilot-evolution-label">{stageTitle && <span className="datapilot-evolution-stage">{stageTitle[1]}</span>}<span>{stageTitle?.[2] ?? title}</span></span><CaretDown size={16} aria-hidden="true" /></span>
          {selected === index && <span className="datapilot-evolution-description" onClick={event => event.stopPropagation()}>
            {summaryItems ? <span className="datapilot-evolution-summary datapilot-evolution-summary-list" role="list">
              {summaryItems.map(point => <span role="listitem" key={point}>{point}</span>)}
            </span> : <span className="datapilot-evolution-summary">{summary}</span>}
            <span className="datapilot-evolution-tradeoffs" role="list" aria-label="优势与问题">
              {item.tradeoffs?.map(point => <span role="listitem" key={point.text}>
                <span className="datapilot-evolution-mark" data-kind={point.kind} role="img" aria-label={point.kind === 'advantage' ? '优势' : '问题'}>{point.kind === 'advantage' ? '✓' : '✕'}</span>
                <span>{point.text}</span>
              </span>)}
            </span>
          </span>}
        </button>
      })}
    </div>
    <div id={`${instanceId}-panel`} style={{ order: selected * 2 + 1 }} data-stage={media[selected]?.title?.startsWith('当前') ? 2 : media[selected]?.title?.startsWith('探索') ? 1 : 0} role="tabpanel" aria-labelledby={`${instanceId}-tab-${selected}`} tabIndex={0}>
      {section.id === 'narrative-workspace' && media[selected]?.title?.startsWith('当前')
        ? <CaseStudyMediaFrame><button ref={previewTrigger} type="button" className="datapilot-demo-preview-trigger" aria-label="放大查看多栏工作台" onClick={() => setPreviewOpen(true)}>{demoPreview}</button></CaseStudyMediaFrame>
        : media[selected]?.src
        ? <CaseStudyGallery lightboxItems={lightboxItems} items={[{ src: media[selected].src!, previewSrc: media[selected].previewSrc, caption: media[selected].caption, hideCaption: true }]} />
        : <CaseStudyPlaceholder title={section.designPlaceholder ?? media[selected]?.caption} />}
    </div>
    {previewOpen && <ProjectLightbox items={[{ src: '/prototype/dataagent/index.html?embed=1', caption: '多栏工作台 · 静态 Demo 展示' }]} index={0} onChange={() => {}} onClose={() => setPreviewOpen(false)} returnFocusTo={previewTrigger.current} preview={<div className="datapilot-demo-lightbox">{demoPreview}</div>} />}
  </div>
}
