import type { ProjectDetailTable } from '../../data/projectDetails'
import { CaseStudyMediaFrame } from './CaseStudyMedia'

function OperationIllustration({ kind, nodes }: { kind: string; nodes: boolean }) {
  const blue = '#4196f5'
  const selected = kind === 'selected'
  const active = kind !== 'default'
  return <svg className="workflow-operation-illustration" viewBox="0 0 260 180" aria-hidden="true">
    {nodes && selected ? <>
      <rect x="5" y="50" width="142" height="54" rx="7" fill="white" stroke={blue} strokeWidth="1.5" />
      <rect x="14" y="66" width="21" height="21" rx="5" fill="#f3effe" />
      <path d="M18 71h13l-5 6v6l-3-2v-4Z" fill="#9b75f5" />
      <text x="43" y="73" fontSize="10" fill="#202124">订单数据清洗</text>
      <text x="43" y="89" fontSize="8" fill="#737780">主键去重：order_id</text>
      <path d="M148 77h12" stroke={blue} strokeDasharray="3 3" />
      <rect x="162" y="27" width="94" height="119" rx="6" fill="white" stroke="#dedfe3" />
      <text x="172" y="46" fontSize="10" fill="#202124">参数详情</text>
      <path d="M162 55h94" stroke="#ededed" />
      <text x="172" y="73" fontSize="8" fill="#737780">去重字段</text>
      <rect x="172" y="81" width="74" height="21" rx="3" fill="#fafbfc" stroke="#dedfe3" />
      <text x="178" y="95" fontSize="9" fill="#202124">order_id</text>
      <text x="172" y="121" fontSize="8" fill="#737780">过滤缺失订单号</text>
    </> : nodes ? <>
      <rect x="29" y="30" width="202" height="62" rx="8" fill="white" stroke={selected ? blue : active ? '#a4b5c8' : '#dedfe3'} strokeWidth={selected ? 1.5 : 1} />
      <rect x="41" y="48" width="25" height="25" rx="6" fill="#f3effe" />
      <path d="m47 54 13 0-5 6v7l-4-2v-5z" fill="#9b75f5" />
      <text x="76" y="56" fontSize="12" fill="#202124">订单数据清洗</text>
      <text x="76" y="76" fontSize="10" fill="#737780">主键去重：order_id</text>
      {kind === 'hover' && <>{[30, 92].map(y => <circle key={y} cx="130" cy={y} r="3" fill="white" stroke="#a4b5c8" />)}</>}
      {kind === 'hover' && <path d="m211 77 5 20 4-7 8-3z" fill="#666b75" stroke="white" />}

    </> : <>
      <rect x="19" y="20" width="104" height="37" rx="6" fill="white" stroke="#dedfe3" />
      <rect x="137" y="126" width="104" height="37" rx="6" fill="white" stroke={kind === 'snap' ? blue : '#dedfe3'} />
      <text x="71" y="43" textAnchor="middle" fontSize="11" fill="#202124">上游任务</text>
      <text x="189" y="149" textAnchor="middle" fontSize="11" fill="#202124">下游任务</text>
      {kind === 'reconnect' && <path d="M71 57v57" stroke="#d4d7dd" strokeDasharray="4 4" />}
      <path d={`M71 57 C71 94,189 85,189 ${kind === 'drag' ? 109 : 126}`} fill="none" stroke={blue} strokeWidth={kind === 'line-selected' ? 2 : 1.5} strokeDasharray={['drag', 'reconnect'].includes(kind) ? '5 4' : undefined} />
      <circle cx="71" cy="57" r="3" fill="white" stroke={blue} />
      {kind === 'snap' && <circle cx="189" cy="126" r="9" fill="#4196f51a" stroke="#4196f550" />}
      <circle cx="189" cy={kind === 'drag' ? 109 : 126} r="3" fill="white" stroke={blue} />
      {kind !== 'line-selected' && <path d={`m196 ${kind === 'drag' ? 105 : 116} 5 20 4-7 8-3z`} fill="#666b75" stroke="white" />}
    </>}
  </svg>
}

export function WorkflowOperationCards({ table, nodes = false }: { table: ProjectDetailTable; nodes?: boolean }) {
  return <div className="workflow-layout-comparison workflow-operation-cards">
    <CaseStudyMediaFrame animated speed={0.33}>
      <div className={`workflow-controls-grid${nodes ? ' workflow-controls-grid--three' : ''}`}>
        {table.rows.map(row => <div className="workflow-control-card" key={row.id}>
          <h4>{String(row.cells[0])}</h4>
          <p>{String(row.cells[1])}</p>
          <OperationIllustration kind={row.id} nodes={nodes} />
        </div>)}
      </div>
    </CaseStudyMediaFrame>
  </div>
}
