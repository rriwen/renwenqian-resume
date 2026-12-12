import type { ProjectDetailTable } from '../../data/projectDetails'
import { CaseStudyMediaFrame } from './CaseStudyMedia'
import { ProjectGallery } from './ProjectGallery'

export function WorkflowLayoutComparison({ table }: { table: ProjectDetailTable }) {
  const row = (id: string) => table.rows.find(item => item.id === id)
  const text = (id: string, index: number) => {
    const cell = row(id)?.cells[index]
    return typeof cell === 'string' ? cell : cell?.text
  }
  const decision = (id: string) => {
    const selected = row(id)?.decision === 'selected'
    return <span className={`workflow-layout-decision ${selected ? 'is-selected' : 'is-excluded'}`} role="img" aria-label={selected ? '采用' : '不采用'}>{selected ? '✓' : '✕'}</span>
  }
  const automaticDescription = text('automatic', 1) ?? ''
  const automaticLabel = text('automatic', 0) ?? ''
  const automaticLabelIndex = automaticLabel ? automaticDescription.indexOf(automaticLabel) : -1
  const illustration = (id: string) => {
    const item = row(id)?.illustration
    return item ? <ProjectGallery items={[item]} layout="stacked" /> : null
  }
  return <div className="workflow-layout-comparison">
    <CaseStudyMediaFrame animated speed={0.33}>
      <div className="workflow-layout-columns">
        <div className="workflow-layout-primary">
          <h4>{decision('free')}{text('free', 0)}</h4>
          <p>{text('free', 1)}</p>
          {illustration('free')}
          <div className="workflow-layout-auto">
            <p>{automaticLabelIndex < 0 ? automaticDescription : <>
              {automaticDescription.slice(0, automaticLabelIndex)}
              <strong>{automaticLabel}</strong>
              {automaticDescription.slice(automaticLabelIndex + automaticLabel.length)}
            </>}</p>
            {illustration('automatic')}
          </div>
        </div>
        <div className="workflow-layout-alternatives">
          {['grid', 'fixed'].map(id => <div key={id}>
            <h4>{decision(id)}{text(id, 0)}</h4>
            <p>{text(id, 1)}</p>
            {illustration(id)}
          </div>)}
        </div>
      </div>
    </CaseStudyMediaFrame>
  </div>
}
