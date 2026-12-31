import { useState } from 'react'
import {
  ArrowClockwise, ArrowUp, ArrowUpRight, CaretDown, CaretRight, ChartBar, CheckCircle,
  CircleHalf, CirclesFour, Database, HandPalm, Paperclip, Plus, Question,
  SquaresFour, Stop, WarningCircle, X,
} from '@phosphor-icons/react'
import type { DataPilotSection } from '../../data/projects/dataPilot'
import { agentStateExamples } from '../../data/projects/dataPilotNarrative'
import { CaseStudyMediaFrame } from './CaseStudyMedia'
import { ProjectArchitecture } from './ProjectArchitecture'

type DiagramRows = NonNullable<DataPilotSection['steps']>

export function DataPilotDesignLayers({ layers }: { layers: DiagramRows }) {
  return <ProjectArchitecture architecture={{
    title: 'Data Agent 设计系统',
    layers: layers.map(({ title, detail }, index) => ({
      id: `level-${index + 1}`,
      title,
      nodes: detail.split('、').map(label => ({ id: label, title: label })),
    })),
    workflow: { roles: '设计师、研发与 AI 编码工具', outcome: '共用一套组件和交互规则' },
  }} />
}

export function DataPilotInputDiagram({ zones }: { zones: DiagramRows }) {
  return <CaseStudyMediaFrame index={2}>
    <figure className="datapilot-input-diagram" aria-label="AI 输入框分区示意">
      <div className="datapilot-input-example">
        <div className="datapilot-input-references">
          <span><Paperclip />生产计划表<X /></span>
          <span><ChartBar />产量对比图<X /></span>
        </div>
        <div>B 线夜班为什么没达标？</div>
        <div className="datapilot-input-tools">
          <Plus size={18} role="img" aria-label="添加" />
          <span className="datapilot-input-model">deepseek-v4.1<span>-flash-1017</span></span>
          <span>High<CaretDown aria-hidden="true" /></span>
          <ArrowUp weight="bold" role="img" aria-label="发送" />
        </div>
      </div>
      <figcaption>
        <dl>{zones.map(zone => <div key={zone.title}>
          <dt>{zone.title}</dt>
          <dd>{zone.detail}</dd>
        </div>)}</dl>
      </figcaption>
    </figure>
  </CaseStudyMediaFrame>
}

type TaskExample = typeof agentStateExamples[number]
const stateIcons = {
  clarify: Question, running: CirclesFour, partial: CircleHalf, failed: WarningCircle,
  generated: CheckCircle, confirm: HandPalm,
}

function TaskResponse({ example, onEdit }: { example: TaskExample; onEdit: () => void }) {
  const [result, setResult] = useState('')
  const [preview, setPreview] = useState(false)
  const { id } = example
  const logs = '重查后发现，B 线夜班有 42 分钟停机，与低产时段重合。还需核对工单，才能判断停机对产量的影响。'
  return <div className="datapilot-task-chat">
    <div className="datapilot-task-bubble">{example.question}</div>
    {(id === 'running' || id === 'partial') && !result && <details open={id === 'partial'}>
      <summary><CaretRight />{id === 'partial' ? '已调用 2 个工具，1 个超时' : '正在分析 · 已调用 2 个工具'}</summary>
      <div><Database />查询生产记录 · 已完成</div>
      {id === 'partial'
        ? <div><WarningCircle color="#c25213" />查询设备日志 · 执行失败</div>
        : <div><ChartBar />计算各班次缺口 · 执行中</div>}
    </details>}
    <div>{example.answer}</div>
    {result ? <div className="datapilot-task-reply" role="status">
      {result}
      <button type="button" onClick={() => setResult('')}><ArrowClockwise />重看示例</button>
    </div> : <div className="datapilot-task-actions">
      {id === 'clarify' && <>
        <button type="button" onClick={() => setResult('按晨会冻结版计算，达成率为 97.0%，距 98% 的晨会目标还差 120 台。')}><ArrowUpRight />按晨会冻结版判断</button>
        <button type="button" onClick={() => setResult('缺少当天调整后的计划产量。请补充调整版计划量，再核算达成率。')}><ArrowUpRight />按当日调整版判断</button>
      </>}
      {id === 'running' && <button type="button" onClick={() => setResult('已停止计算。查询到的入库记录已保留。')}><Stop weight="fill" />停止执行</button>}
      {id === 'partial' && <button type="button" onClick={() => setResult(logs)}><ArrowUpRight />继续查询 B 线夜班的设备日志</button>}
      {id === 'failed' && <button type="button" onClick={() => setResult(logs)}><ArrowClockwise />缩小到 B 线夜班重试</button>}
      {id === 'generated' && <>
        <button type="button" className="datapilot-draft-link" aria-expanded={preview} onClick={() => setPreview(!preview)}>
          <SquaresFour weight="fill" />冰箱工厂晨会看板<CaretDown />
        </button>
        {preview && <div className="datapilot-draft-data">达成率 97.0% · 距晨会目标还差 120 台<br />与计划相比，A 线多 140 台，B 线少 500 台，C 线持平。</div>}
        <button type="button" onClick={onEdit}><ArrowUpRight />编辑草稿，添加 B 线夜班缺口</button>
      </>}
      {id === 'confirm' && <>
        <button type="button" onClick={() => setResult('已取消发布。草稿仍可编辑，团队继续使用 V2。')}>取消</button>
        <button type="button" className="datapilot-task-primary" onClick={() => setResult('V3 已发布。团队现在可以看到 B 线夜班的产量缺口。')}>确认发布 V3</button>
      </>}
    </div>}
  </div>
}

export function DataPilotTaskStates() {
  const [selected, setSelected] = useState<TaskExample['id']>('partial')
  const current = agentStateExamples.find(example => example.id === selected)!
  return <CaseStudyMediaFrame>
    <figure className="datapilot-task-diagram" aria-label="DataPilot 任务状态交互示意">
      <div className="datapilot-task-picker" role="group" aria-label="选择任务状态">
        {agentStateExamples.map(example => {
          const Icon = stateIcons[example.id]
          return <button type="button" key={example.id} aria-pressed={selected === example.id} onClick={() => setSelected(example.id)}>
            <Icon size={19} aria-hidden="true" /><strong>{example.title}</strong>
            <span>{example.detail}</span>
          </button>
        })}
      </div>
      <div className="datapilot-task-preview">
        <div className="datapilot-task-header"><ChartBar weight="fill" />冰箱工厂分析<span>交互示意</span></div>
        <div aria-live="polite">
          <TaskResponse key={selected} example={current} onEdit={() => setSelected('confirm')} />
        </div>
      </div>
    </figure>
  </CaseStudyMediaFrame>
}
