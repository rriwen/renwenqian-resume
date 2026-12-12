import type { ProjectDetailTable } from '../../data/projectDetails'
import { CaseStudyMediaFrame } from './CaseStudyMedia'
import { PrototypePreview } from './PrototypePreview'

const states = {
  pending: { label: '待执行', color: '#8a9099' },
  running: { label: '执行中', color: '#4196f5' },
  completed: { label: '已完成', color: '#20ac90' },
  failed: { label: '失败', color: '#e06474' },
}

function StatusMark({ kind, x, y }: { kind: keyof typeof states; x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    {kind === 'failed' ? <>
      <path d="M0-7 8 7H-8Z" fill="#e5484d" stroke="#e5484d" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M0-2v4" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      <circle cy="4.5" r="0.8" fill="white" />
    </> : kind === 'running' ? <g className="workflow-status-loading" fill="none" stroke={states.running.color} strokeWidth="2">
      <circle r="5" opacity="0.2" />
      <path d="M0-5a5 5 0 0 1 5 5" strokeLinecap="round" />
    </g> : <circle r="4" fill={states[kind].color} />}
  </g>
}

function ExecutionIllustration({ kind, failure }: { kind: string; failure: boolean }) {
  const state = kind in states ? kind as keyof typeof states : 'failed'
  return <svg viewBox={failure ? '0 0 260 160' : '20 28 220 82'} className="workflow-operation-illustration" aria-hidden="true">
    {failure && kind === 'locate' ? <>
      <path d="M130 35v90" stroke="#c9ccd2" fill="none" />
      {[20, 72, 124].map((y, i) => <g key={y}>
        <rect x="40" y={y} width="180" height="32" rx="6" fill="white" stroke={i === 1 ? '#e06474' : '#dedfe3'} />
        <StatusMark kind={i === 0 ? 'completed' : i === 1 ? 'failed' : 'pending'} x={205} y={y + 16} />
        <text x="54" y={y + 20} fontSize="11" fill="#202124">{['订单清洗', '数据质量校验', '日报汇总'][i]}</text>
      </g>)}
    </> : <>
      <rect x="24" y="36" width="212" height="66" rx="9" fill="white" stroke={state === 'failed' ? '#e5484d' : '#dedfe3'} />
      <rect x="33" y="52" width="32" height="32" rx="8" fill="#f3effe" />
      <path d="M42 61h14l-5 6v7l-4-2v-5Z" fill="#9b75f5" />
      <text x="73" y="64" fontSize="12" fill="#202124">{failure ? '数据质量校验' : '订单数据清洗'}</text>
      <StatusMark kind={state} x={state === 'failed' ? 214 : 220} y={state === 'failed' ? 60 : 56} />
      <text x="73" y="84" fontSize="10" fill="#737780">{failure ? '校验：订单号唯一' : '主键去重：order_id'}</text>
      {kind === 'open-task' && <>
        <text x="155" y="126" fontSize="11" fill="#327bc9">查看任务 →</text>
        <path d="m199 132 5 18 3-6 7-3z" fill="#666b75" stroke="white" />
      </>}
      {kind === 'inspect' && <text x="38" y="139" fontSize="11" fill="#737780">当前查看：数据质量校验任务</text>}
    </>}
  </svg>
}


export function WorkflowExecutionCards({ table, failure = false }: { table: ProjectDetailTable; failure?: boolean }) {
  return <div className="workflow-layout-comparison workflow-execution-cards">
    <CaseStudyMediaFrame animated speed={0.33}>
      {!failure && <div className="workflow-execution-demo"><PrototypePreview url="/prototype/workflow/?view=execution" title="任务流执行状态模拟" viewportWidth={1320} viewportHeight={660} interactive={false} /></div>}
      <div className={`workflow-controls-grid${failure ? ' workflow-controls-grid--three' : ''}`}>
        {table.rows.map(row => <div className="workflow-control-card" key={row.id}>
          <h4>{String(row.cells[0])}</h4>
          {row.cells[1] && <p>{String(row.cells[1])}</p>}
          <ExecutionIllustration kind={row.id} failure={failure} />
        </div>)}
      </div>
    </CaseStudyMediaFrame>
  </div>
}
