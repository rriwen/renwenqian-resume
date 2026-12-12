import { useId, useState, type ReactNode } from 'react'
import { CaseStudyMediaFrame } from './CaseStudyMedia'
import '../../styles/components/sql-interaction-demo.css'

export function SqlInteractionDemo({ stage, title, descriptions, children }: { stage: string; title: string; descriptions: ReactNode[]; children: ReactNode }) {
  const id = useId()
  const [selected, setSelected] = useState(0)
  const after = selected === 0
  const [beforeDescription, afterDescription] = descriptions
  return (
    <div className="sql-versions">
      <div className="sql-versions-switch" role="tablist" aria-label={title + '方案对比'}>
        {['After', 'Before'].map((label, index) => (
          <button key={label} type="button" role="tab" id={id + index} aria-controls={id}
            aria-selected={selected === index} tabIndex={selected === index ? 0 : -1}
            onClick={() => setSelected(index)}
            onKeyDown={event => {
              const next = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 }[event.key]
              if (next === undefined) return
              event.preventDefault()
              setSelected(next)
              document.getElementById(id + next)?.focus({ preventScroll: true })
            }}>{label}</button>
        ))}
      </div>
      <div id={id} role="tabpanel" aria-labelledby={id + selected} className="project-detail-subsection-body project-detail-subsection-body--text-image">
        <div className="project-detail-subsection-text">{after ? afterDescription : beforeDescription}</div>
        <div className="sql-versions-view" key={selected}>
          {after ? children : (
            <CaseStudyMediaFrame index={2}>
              <div className="sql-original">
                <div>查询.sql <span>原方案示意</span></div>
                <ol>
                  {stage === 'before'
                    ? <li className="sql-input-hint">输入 -- 描述问题</li>
                    : <li className="sql-comment">-- 查询已付款的订单</li>}
                  {stage === 'during' && <li className="sql-hint">正在生成…</li>}
                  {stage === 'after' && <>
                    <li><b>SELECT</b> * <b>FROM</b> orders</li>
                    <li><b>WHERE</b> status = 'paid';</li>
                  </>}
                  <li><b>SELECT</b> * <b>FROM</b> orders;</li>
                </ol>
              </div>
            </CaseStudyMediaFrame>
          )}
        </div>
      </div>
    </div>
  )
}
