import type { ProjectDetailTable } from '../../data/projectDetails'
import { CaseStudyMediaFrame } from './CaseStudyMedia'

function ControlIllustration({ kind }: { kind: string }) {
  return <svg viewBox="0 0 360 164" className="workflow-control-illustration" aria-hidden="true" fill="none" xmlns="http://www.w3.org/2000/svg">
    {kind === 'buttons' && <>
      <rect x="52" y="49" width="256" height="66" rx="12" fill="white" stroke="#d6e0ed" />
      <path d="M116 60v44M244 60v44" stroke="#e3e9f2" />
      <path d="M77 82h16M267 82h16M275 74v16" stroke="#3479d9" strokeWidth="2.5" strokeLinecap="round" />
      <text x="180" y="89" textAnchor="middle" fill="#33435d" fontSize="21">100%</text>
      <path d="m287 109 6 23 5-8 9-3z" fill="#3479d9" stroke="white" strokeWidth="2" />
    </>}
    {kind === 'wheel' && <>
      <rect x="145" y="20" width="70" height="124" rx="35" fill="white" stroke="#b9cce4" strokeWidth="2" />
      <path d="M145 75h70M180 20v24" stroke="#d3dfef" strokeWidth="2" />
      <rect x="174" y="43" width="12" height="27" rx="6" fill="#4388e7" />
      <path d="M242 47v60m-6-54 6-6 6 6m-12 48 6 6 6-6" stroke="#4388e7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M178 50h4m-4 6h4m-4 6h4" stroke="white" strokeWidth="1.5" />
    </>}
    {kind === 'trackpad' && <>
      <rect x="79" y="24" width="202" height="118" rx="14" fill="white" stroke="#b9cce4" strokeWidth="2" />
      <path d="M79 119h202" stroke="#e3eaf4" />
      <circle cx="163" cy="90" r="10" fill="#dceaff" stroke="#4388e7" strokeWidth="2" />
      <circle cx="198" cy="70" r="10" fill="#dceaff" stroke="#4388e7" strokeWidth="2" />
      <path d="m146 101-21 14m0-9v9h10m80-57 21-14m-10 0h10v10" stroke="#4388e7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </>}
    {kind === 'shortcuts' && <>
      <rect x="49" y="54" width="100" height="58" rx="10" fill="#e7edf6" stroke="#c9d6e7" />
      <rect x="49" y="49" width="100" height="58" rx="10" fill="white" stroke="#c9d6e7" />
      <text x="99" y="85" textAnchor="middle" fontSize="20" fill="#33435d">⇧ Shift</text>
      <text x="172" y="86" textAnchor="middle" fontSize="20" fill="#8c9cb3">+</text>
      <rect x="197" y="54" width="114" height="58" rx="10" fill="#e7edf6" stroke="#c9d6e7" />
      <rect x="197" y="49" width="114" height="58" rx="10" fill="white" stroke="#c9d6e7" />
      <text x="254" y="85" textAnchor="middle" fontSize="17" fill="#3479d9">缩放快捷键</text>
    </>}
  </svg>
}

export function WorkflowCanvasControls({ table }: { table: ProjectDetailTable }) {
  return <div className="workflow-canvas-controls workflow-layout-comparison">
    <CaseStudyMediaFrame animated speed={0.33}>
      <div className="workflow-controls-grid">
        {table.rows.map(row => {
          const title = row.cells[0]
          const description = row.cells[1]
          return <div className="workflow-control-card" key={row.id}>
            <h4>{typeof title === 'string' ? title : title?.text}</h4>
            <p>{typeof description === 'string' ? description : description?.text}</p>
            <ControlIllustration kind={row.id} />
          </div>
        })}
      </div>
    </CaseStudyMediaFrame>
  </div>
}
