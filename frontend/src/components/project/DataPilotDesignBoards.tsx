import { ProjectLightbox } from './ProjectLightbox'
import { PrototypePreview } from './PrototypePreview'
import { useId, useRef, useState } from 'react'
import type { DataPilotSection } from '../../data/projects/dataPilot'

type Board = NonNullable<DataPilotSection['designBoards']>[number]
const escape = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[char]!))

/** Explicit image placeholders, not product screenshots or shipped feature evidence. */
function boardImage(board: Board, mobile = false, palette?: readonly string[]) {
  const width = mobile ? 600 : 1200
  const height = mobile ? 780 : 640
  const x = mobile ? 40 : 64
  const y = mobile ? 84 : 170
  const artX = mobile ? 40 : 590
  const artY = mobile ? 390 : 64
  const artW = mobile ? 520 : 546
  const artH = mobile ? 350 : 512
  const lines = (value: string, length: number) => Array.from(value).reduce<string[]>((result, char, index) => {
    if (index % length === 0) result.push('')
    result[result.length - 1] += char
    return result
  }, [])
  const text = (value: string, top: number, size: number, color: string, length = 19) =>
    `<text x="${x}" y="${top}" font-size="${size}" fill="${color}">${lines(value, length).map((line, index) => `<tspan x="${x}" dy="${index ? 36 : 0}">${escape(line)}</tspan>`).join('')}</text>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    ${palette ? `<defs><linearGradient id="board-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${palette[0]}"/><stop offset=".5" stop-color="${palette[1]}"/><stop offset="1" stop-color="${palette[2]}"/></linearGradient></defs>` : ''}
    <rect width="${width}" height="${height}" rx="24" fill="${palette ? 'url(#board-bg)' : '#f3f5f7'}"/>
    <g font-family="PingFang SC, Microsoft YaHei, sans-serif">
      ${text(board.title, y, 34, '#202831')}
      ${text(board.summary, y + 64, 23, '#525e6b')}
      ${text('规则设计', y + 160, 19, '#657284')}
      ${text(board.rule, y + 202, 22, '#384656')}
      <rect x="${artX}" y="${artY}" width="${artW}" height="${artH}" rx="16" fill="${palette ? '#ffffff' : '#e8eef4'}" fill-opacity="${palette ? .6 : 1}"/>
      <rect x="${artX + 24}" y="${artY + 24}" width="${artW - 48}" height="${artH - 48}" rx="8" fill="none" stroke="#aebcc9" stroke-dasharray="6 7"/>
      <text x="${artX + artW / 2}" y="${artY + artH / 2 - 20}" text-anchor="middle" font-size="26" fill="#4d6074">设计配图占位</text>
      <text x="${artX + artW / 2}" y="${artY + artH / 2 + 24}" text-anchor="middle" font-size="20" fill="#617184">${escape(board.visual)}</text>
      <text x="${artX + artW / 2}" y="${artY + artH - 52}" text-anchor="middle" font-size="17" fill="#617184">待补界面、交互状态或流程示意</text>
    </g>
  </svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function BoardScreenshot({ src, alt }: { src: string; alt: string }) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  return <>
    <button type="button" ref={trigger} className="datapilot-board-portrait datapilot-board-portrait--image" aria-label={`查看原图：${alt}`} onClick={() => setOpen(true)}>
      <img src={src} alt={alt} loading="lazy" />
    </button>
    {open && <ProjectLightbox items={[{ src, caption: alt }]} index={0} onChange={() => {}} onClose={() => setOpen(false)} returnFocusTo={trigger.current} />}
  </>
}

export function DataPilotDesignBoards({ section }: { section: DataPilotSection }) {
  const id = useId()
  const [selected, setSelected] = useState(0)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const boards = section.designBoards ?? []
  const board = boards[selected]
  if (!board) return null
  if (section.designBoardsLayout === 'stacked') {
    const palettes = [
      ['#cce5ff', '#e0ddff', '#f4d8ed'],
      ['#f8d9ca', '#f4dbea', '#ddd9ff'],
      ['#c9eee7', '#d6eaff', '#e4defb'],
    ]
    return <div className="datapilot-design-boards datapilot-design-boards--stacked">
      {boards.map((item, index) => <section className="datapilot-board-section" data-board-title={item.title} key={item.title} aria-labelledby={`${id}-heading-${index}`}>
        <p className="datapilot-board-description"><strong id={`${id}-heading-${index}`}>{item.title}：</strong>{item.description}</p>
        {item.followingParagraphs?.map(paragraph => <p className="datapilot-board-description" key={paragraph.title}><strong>{paragraph.title}：</strong>{paragraph.body}</p>)}
        {item.verificationPaths ? <div className="datapilot-verification-board" style={{ background: `linear-gradient(135deg, ${palettes[index % palettes.length].join(', ')})` }}>
          {item.dimension && <div className="datapilot-board-intent-scale">
            <span>{item.dimension.start}</span><span className="datapilot-board-intent-line" aria-hidden="true" /><span>{item.dimension.label}</span><span className="datapilot-board-intent-line" aria-hidden="true" /><span>{item.dimension.end}</span>
          </div>}
          {item.verificationPaths.map(path => {
            const captions = path.captions ?? (path.label && path.path ? [{ label: path.label, path: path.path }] : [])
            return <div className={`datapilot-verification-path${path.title === 'After' ? ' is-after' : path.title === 'Before' ? ' is-before' : ''}`} key={path.title}>
            <h4>{path.title}</h4>
            <div className={`datapilot-verification-demos datapilot-verification-demos--shared-caption${path.title === 'Before' ? ' datapilot-verification-demos--before' : ''}`}>
              {path.demos.map(demo => {
                const isReason = demo.url.includes('verification-reason')
                const isNumber = demo.url.includes('verification-number')
                return <figure key={demo.url} className={captions.length ? 'datapilot-verification-figure--bubbles' : undefined}>
                  <PrototypePreview url={demo.url} title={demo.title} viewportWidth={isReason ? 380 : isNumber ? 960 : 540} viewportHeight={820} fitHeight interactive={false} />
                  {captions.map((caption, captionIndex) => <span
                    key={caption.label}
                    className="datapilot-board-callout datapilot-verification-callout is-right"
                    style={{ top: `${32 + captionIndex * 50}%` }}
                  >
                    <span className="datapilot-board-callout-number">{captionIndex + 1}</span>
                    <span className="datapilot-verification-callout-copy">
                      <span className="datapilot-verification-callout-label">{caption.label}</span>
                      <span>{caption.path}</span>
                    </span>
                  </span>)}
                </figure>
              })}
            </div>
          </div>
          })}
        </div> : item.screenshotColumns ? (() => {
          const featuredColumn = item.screenshotColumns.find(column => column.featured)
            const thumbColumns = featuredColumn ? item.screenshotColumns.filter(column => !column.featured && column.solutionDemos?.[0] && /clarification-(chart|missing)|report-(followup|impact)/.test(column.solutionDemos[0].url)) : null
            if (featuredColumn?.solutionDemos?.[0] && thumbColumns?.length) {
            return <div className="datapilot-board-feature-demo" style={{ background: `linear-gradient(135deg, ${palettes[index % palettes.length].join(', ')})` }} aria-label={`${featuredColumn.solutions[0]}演示区`}>
              <div className="datapilot-board-feature-demo-layout">
              {(item.featureTitle || item.featureDescription) && <div className="datapilot-board-feature-demo-intro">
                {item.featureTitle && <h4>{item.featureTitle}</h4>}
                {item.featureDescription && <p>{item.featureDescription}</p>}
              </div>}
              <div className="datapilot-board-feature-demo-main">
                {featuredColumn.callouts?.map((callout, calloutIndex) => <span key={callout.text} className="datapilot-board-callout is-left" style={{ top: `${callout.top}%` }}>{!callout.hideNumber && <span className="datapilot-board-callout-number">{calloutIndex + 1}</span>}{callout.detail ? <span className="datapilot-verification-callout-copy"><span className="datapilot-verification-callout-label">{callout.text}</span><span>{callout.detail}</span></span> : callout.text}</span>)}
                <div className="datapilot-board-portrait datapilot-board-portrait--demo">
                  <PrototypePreview url={featuredColumn.solutionDemos[0].url} title={featuredColumn.solutionDemos[0].title} viewportWidth={featuredColumn.solutionDemos[0].viewportWidth ?? 480} viewportHeight={featuredColumn.solutionDemos[0].viewportHeight ?? 780} interactive={false} fitHeight />
                </div>
              </div>
              <div className="datapilot-board-feature-demo-thumbs">
                {thumbColumns.map(column => {
                  const demo = column.solutionDemos?.[0]
                  const processOnly = Boolean(demo && demo.url.includes('clarification-chart'))
                  const compact = Boolean(demo && /clarification-missing|report-(followup|impact)/.test(demo.url))
                  const reportImpact = Boolean(demo?.url.includes('report-impact'))
                  const reportFollowup = Boolean(demo?.url.includes('report-followup'))
                  const viewportHeight = processOnly ? 660 : reportImpact ? 210 : reportFollowup ? 650 : 460
                  return <div className={`datapilot-board-feature-demo-thumb${processOnly ? ' is-process-only' : ''}${compact ? ' is-compact' : ''}${reportImpact ? ' is-input-only' : ''}`} key={column.title || column.solutions[0]}>
                  {column.callouts?.map(callout => <span key={callout.text} className="datapilot-board-callout is-right" style={{ top: `${callout.top}%` }}>{!reportImpact && !reportFollowup && <span className="datapilot-board-callout-number">{processOnly ? 3 : 4}</span>}{callout.text}</span>)}
                  {demo ? <div className="datapilot-board-portrait datapilot-board-portrait--demo">
                    <PrototypePreview url={demo.url} title={demo.title} viewportWidth={540} viewportHeight={viewportHeight} interactive={false} fitHeight />
                  </div> : column.solutionImages?.[0] ? <BoardScreenshot src={column.solutionImages[0].src} alt={column.solutionImages[0].alt} /> : <div className="datapilot-board-portrait" role="img" aria-label={`${column.solutions[0]}：截图占位`}><span>截图占位</span><small>3:4</small></div>}
                </div>
                })}
              </div>
              </div>
            </div>
          }
          return <div className={`datapilot-board-columns${item.screenshotColumns.reduce((count, column) => count + column.solutions.length, 0) === 3 ? ' datapilot-board-columns--three' : item.screenshotColumns.reduce((count, column) => count + column.solutions.length, 0) === 2 ? ' datapilot-board-columns--two' : ''}${item.sharedDemo ? ' datapilot-board-columns--shared' : ''}`} style={{ background: `linear-gradient(135deg, ${palettes[index % palettes.length].join(', ')})` }}>
          {item.dimension && <div className="datapilot-board-intent-scale">
            <span>{item.dimension.start}</span><span className="datapilot-board-intent-line" aria-hidden="true" /><span>{item.dimension.label}</span><span className="datapilot-board-intent-line" aria-hidden="true" /><span>{item.dimension.end}</span>
          </div>}
          {item.screenshotColumns.map(({ title, solutions, solutionQuestions, solutionDescriptions, solutionImages, solutionDemos, combinedDemo }, columnIndex) => {
            const showLabels = item.showSolutionLabels || Boolean(solutionDescriptions?.length)
            const showColumnTitle = showLabels && Boolean(title)
            return <div className={`datapilot-board-column${showLabels ? '' : ' is-demo-only'}`} key={title || solutions.join('-') || columnIndex} style={{ gridColumn: `span ${solutions.length}` }}>
            {showColumnTitle && <p className="datapilot-board-column-label">{title}</p>}
            {showColumnTitle && (solutions.length > 1 ? <svg className="datapilot-board-column-branches" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
              <path d="M100 0 C100 20 47 20 47 40" />
              <path d="M100 0 C100 20 153 20 153 40" />
            </svg> : <span className="datapilot-board-column-arrow" aria-hidden="true" />)}
            {solutionQuestions?.map(question => <p key={question} className="datapilot-board-column-question">{question}</p>)}
            {showLabels && solutions.map((solution, solutionIndex) => <p key={solution} className={`datapilot-board-column-solution${solutionDescriptions ? " has-description" : ""}`}>
              {solutionDescriptions ? <><strong>{solution}</strong><span>{solutionDescriptions[solutionIndex]}</span></> : <strong>{solution}</strong>}
            </p>)}
            {combinedDemo && <div className="datapilot-board-portrait datapilot-board-portrait--demo datapilot-board-portrait--combined">
              <PrototypePreview {...combinedDemo} interactive={false} fitHeight />
            </div>}
            {!item.sharedDemo && !combinedDemo && solutions.map((solution, solutionIndex) => solutionDemos?.[solutionIndex] ? <div key={solution} className="datapilot-board-portrait datapilot-board-portrait--demo">
              <PrototypePreview url={solutionDemos[solutionIndex].url} title={solutionDemos[solutionIndex].title} viewportWidth={solutionDemos[solutionIndex].viewportWidth ?? 540} viewportHeight={solutionDemos[solutionIndex].viewportHeight ?? 720} interactive={false} fitHeight={(section.id === 'narrative-clarification' && index <= 1) || solutionDemos[solutionIndex].url.includes('view=report-')} />
            </div> : solutionImages?.[solutionIndex] ? <BoardScreenshot key={solution} src={solutionImages[solutionIndex].src} alt={solutionImages[solutionIndex].alt} /> : <div key={solution} className="datapilot-board-portrait" role="img" aria-label={`${solution}：3:4 截图占位，待补截图`}>
              <span>截图占位</span><small>3:4</small>
            </div>)}
          </div>
          })}
          {item.sideBands?.length && item.screenshotColumns.length === 0 ? <ol className="datapilot-report-steps">
            {item.sideBands.flatMap((band, index) => [
              index > 0 ? <li key={`${band.label}-link`} className="datapilot-report-step-link" aria-hidden="true" /> : null,
              <li key={band.label}>{band.label}</li>,
            ])}
          </ol> : null}
          {item.sharedDemo && <div className={`datapilot-board-shared-demo${item.callouts?.length ? ' datapilot-board-shared-demo--bubbles' : ''}${item.sideBands?.length && item.screenshotColumns.length ? ' datapilot-board-shared-demo--bands' : ''}`}>
            {item.sideBands?.length && item.screenshotColumns.length ? <div className="datapilot-board-side-bands" aria-hidden="true">
              {item.sideBands.map(band => <span key={band.label} className={`datapilot-board-side-band is-${band.tone ?? 'blue'}`}>{band.label}</span>)}
            </div> : null}
            {item.callouts?.map(callout => <span
              key={callout.text}
              className={`datapilot-board-callout datapilot-verification-callout is-${callout.side ?? 'left'}`}
              style={{ top: `${callout.top}%` }}
            >
              {callout.detail ? <span className="datapilot-verification-callout-copy">
                <span className="datapilot-verification-callout-label">{callout.text}</span>
                <span>{callout.detail}</span>
              </span> : callout.text}
            </span>)}
            <PrototypePreview {...item.sharedDemo} interactive={false} fitHeight />
          </div>}
        </div>
        })() : <picture>
          <source media="(max-width: 700px)" srcSet={boardImage(item, true, palettes[index % palettes.length])} />
          <img src={boardImage(item, false, palettes[index % palettes.length])} width={1200} height={640}
            alt={`${item.title}设计展板占位：${item.summary}。规则设计：${item.rule}。待补配图：${item.visual}。`} />
        </picture>}
      </section>)}
    </div>
  }
  return <div className="datapilot-design-boards">
    <div className="qa-capability-tabs" role="tablist" aria-label={`${section.title}设计方案`}>
      {boards.map((item, index) => <button key={item.title} type="button" role="tab"
        id={`${id}-tab-${index}`} aria-controls={`${id}-panel`} aria-selected={index === selected}
        tabIndex={index === selected ? 0 : -1} ref={node => { buttons.current[index] = node }}
        onClick={() => setSelected(index)} onKeyDown={event => {
          const next = event.key === 'ArrowRight' ? (index + 1) % boards.length
            : event.key === 'ArrowLeft' ? (index + boards.length - 1) % boards.length
            : event.key === 'Home' ? 0 : event.key === 'End' ? boards.length - 1 : null
          if (next === null) return
          event.preventDefault()
          setSelected(next)
          buttons.current[next]?.focus({ preventScroll: true })
          buttons.current[next]?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
        }}>{item.title}</button>)}
    </div>
    <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${selected}`} tabIndex={0}>
      {!section.hideDesignBoardContext && <dl className="datapilot-board-context">
        <div><dt>用户问题</dt><dd>{board.problem}</dd></div>
        <div><dt>设计规则</dt><dd>{board.designRule}</dd></div>
      </dl>}
      <picture>
        <source media="(max-width: 700px)" srcSet={boardImage(board, true)} />
        <img src={boardImage(board)} width={1200} height={640}
          alt={`${board.title}设计展板占位：${board.summary}。规则设计：${board.rule}。待补配图：${board.visual}。`} />
      </picture>
    </div>
  </div>
}
