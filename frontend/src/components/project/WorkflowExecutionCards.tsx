import type { ProjectDetailTable } from '../../data/projectDetails'
import { CaseStudyMediaFrame } from './CaseStudyMedia'

const states = {
  pending: { label: '待执行', color: '#8a9099' },
  running: { label: '执行中', color: '#4196f5' },
  completed: { label: '已完成', color: '#20ac90' },
  failed: { label: '失败', color: '#e06474' },
}

function StatusMark({ kind, x, y }: { kind: keyof typeof states; x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`} stroke={states[kind].color} fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <circle r="7" />
    {kind === 'pending' && <path d="M0-3v3l2 2" />}
    {kind === 'running' && <path d="m-1-3 4 3-4 3z" fill={states[kind].color} stroke="none" />}
    {kind === 'completed' && <path d="m-3 0 2 2 4-4" />}
    {kind === 'failed' && <path d="m-2-2 4 4m0-4-4 4" />}
  </g>
}

function ExecutionIllustration({ kind, failure }: { kind: string; failure: boolean }) {
  const state = kind in states ? kind as keyof typeof states : 'failed'
  return <svg viewBox="0 0 260 160" className="workflow-operation-illustration" aria-hidden="true">
    {failure && kind === 'locate' ? <>
      <path d="M130 35v90" stroke="#c9ccd2" fill="none" />
      {[20, 72, 124].map((y, i) => <g key={y}>
        <rect x="40" y={y} width="180" height="32" rx="6" fill="white" stroke={i === 1 ? '#e06474' : '#dedfe3'} />
        <StatusMark kind={i === 0 ? 'completed' : i === 1 ? 'failed' : 'pending'} x={57} y={y + 16} />
        <text x="73" y={y + 20} fontSize="11" fill="#202124">{['订单清洗', '数据质量校验', '日报汇总'][i]}</text>
      </g>)}
    </> : <>
      <rect x="24" y="36" width="212" height="78" rx="8" fill="white" stroke={state === 'failed' ? '#e0647480' : '#dedfe3'} />
      <text x="38" y="60" fontSize="12" fill="#202124">数据质量校验</text>
      <StatusMark kind={state} x={45} y={85} />
      <text x="59" y="89" fontSize="11" fill={states[state].color}>{states[state].label}</text>
      {kind === 'open-task' && <>
        <text x="155" y="89" fontSize="11" fill="#327bc9">查看任务 →</text>
        <path d="m199 95 5 18 3-6 7-3z" fill="#666b75" stroke="white" />
      </>}
      {kind === 'inspect' && <text x="38" y="139" fontSize="11" fill="#737780">当前查看：数据质量校验任务</text>}
    </>}
  </svg>
}

export function WorkflowExecutionCards({ table, failure = false }: { table: ProjectDetailTable; failure?: boolean }) {
  return <div className="workflow-layout-comparison workflow-execution-cards">
    <CaseStudyMediaFrame animated speed={0.33}>
      <div className={`workflow-controls-grid${failure ? ' workflow-controls-grid--three' : ''}`}>
        {table.rows.map(row => <div className="workflow-control-card" key={row.id}>
          <h4>{String(row.cells[0])}</h4>
          <p>{String(row.cells[1])}</p>
          <ExecutionIllustration kind={row.id} failure={failure} />
        </div>)}
      </div>
    </CaseStudyMediaFrame>
  </div>
}
