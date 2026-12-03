import { productionMorningScenario } from './dataPilotScenario'
import type { DataPilotSection } from './dataPilot'

/** An alternative reading path; original sections remain the source for evidence and metrics. */
export function createDataPilotNarrative(source: DataPilotSection[]): DataPilotSection[] {
  const find = (id: string) => {
    const section = source.find(item => item.id === id)
    if (!section) throw new Error(`Missing Data Agent section: ${id}`)
    return section
  }
  const section = (id: string, title: string, body: string, extra: Partial<DataPilotSection> = {}): DataPilotSection => ({
    id: `narrative-${id}`, index: '', title, intro: '', body, images: [], ...extra,
  })
  const results = find('role')
  return [
    section('summary', '项目概览',
      'Data Agent 面向有数据分析需求的用户，支持用自然语言查询和分析数据，也支持 AI 生成报告、数据大屏等智能分析应用，同时可对生成的应用进行定期数据更新和分享协作。', {
        table: {
          columns: ['项目', '说明'],
          rows: [
            { id: 'responsibilities', cells: ['我的职责', '负责 0-1 产品设计和客户场景验证\n重点包括对话问答体验和应用生成交互'] },
            { id: 'stage', cells: ['产品当前阶段', '已在多家企业完成私有化部署\n海外 SaaS 市场和云端版本推进中'] },
            { id: 'results', cells: ['成果', `应用生成采纳率 ${results.adoptionResult!.before}% → ${results.adoptionResult!.after}%`] },
          ],
        },
      }),
    section('overview', '从问数到报告的需求发现',
      '产品早期基于 Text2SQL，支持问数和生成图表。我邀请内部 BI 同学试用 MVP 版本，并通过访谈发现：拿到结果后，他们仍需在 Excel 中整理数据和图表，再到 PPT 中补充分析说明，才能形成汇报材料。'),
    section('problem', '从问数到报告的需求发现',
      '因此，我提出在问数之外增加报告和应用生成能力，并结合竞品分析与团队讨论这一方向，希望将问数结果进一步组织成可汇报的应用（如报告、大屏、仪表盘等）。', {
        continuationOf: 'narrative-overview',
        bodyEmphasis: ['我提出在问数之外增加报告和应用生成能力'],
        diagram: {
          kind: 'paths',
          caption: '内部财务分析与汇报：原有流程与产品目标路径对比',
          lanes: [
            {
              title: '原有工作路径',
              processingLabel: '跨角色获取数据，在 SQL、Excel 与汇报工具之间切换',
              steps: [
                { title: '产生需求', actor: 'requester', actorLabel: '财务同学' },
                { title: '找数据研发', actor: 'requester', actorLabel: '财务同学' },
                { title: '提供数据表与字段定义', actor: 'bi', actorLabel: '其他角色' },
                { title: '写 SQL 计算数据', actor: 'requester', actorLabel: '财务同学' },
                { title: 'Excel 绘制图表', actor: 'requester', actorLabel: '财务同学' },
                { title: 'PPT 汇报或协作开发大屏', actor: 'bi', actorLabel: '其他角色' },
                { title: '交付分析成果', actor: 'requester', actorLabel: '财务同学' },
              ],
            },
            {
              title: '产品预设目标',
              processingLabel: '从自然语言分析到生成报告，支持继续追问与更新',
              steps: [
                { title: '产生需求', actor: 'requester', actorLabel: '财务同学' },
                { title: '描述分析与汇报需求', actor: 'requester', actorLabel: '财务同学' },
                { title: 'AI 分析并生成应用', detail: '获取数据 → 找到口径 → 查询计算 → 生成图表 → 制作报告', actor: 'ai', actorLabel: 'AI' },
                { title: '使用和分享', actor: 'requester', actorLabel: '财务同学' },
              ],
            },
          ],
        },
      }),
    section('workspace', '产品形态的选择',
      '随着产品从问数走向报告和应用生成，我也在探索相应的产品形态。无限画布方案内测中，我发现参与测试的 BI 用户较少接触画布工具，习惯一次提问对应一个结果，难以理解多节点关系，也没有意识到多次问答的图表可以汇总成报告。\n\n结合内测反馈，以及团队希望围绕报告持续对话的方向，我提出多栏工作台的方案：以应用为核心，两侧的数据管理和对话区可展开、收起，兼顾同屏对照与集中阅读。', {
        bodyEmphasis: ['多栏工作台', '以应用为核心'],
        evolutionMedia: find('product-evolution').evolutionMedia,
      }),
    section('focus', '核心体验问题', '工作台需要承载连续的分析任务。在客户 POC 中，我负责梳理业务场景、拆解任务并核对输出。以下以制造业晨会为例，说明从提问、追问、分析原因，到生成和修改应用的连续任务。', { scenario: productionMorningScenario, bodyEmphasis: ['梳理业务场景、拆解任务并核对输出'] }),
    section('clarification', '分析可信',
      '早期遇到指标歧义时，产品会生成多个结果，用户仍需判断哪个符合需求，也会产生额外的生成开销。我提出先确认关键指标，再生成结果。\n\n团队讨论过统一确认卡片，但每轮都核对全部条件，容易重复询问、打断追问。因此，我提出按需确认，并与研发明确规则：只确认会影响计算结果的歧义，沿用已知条件，展示项使用默认配置，保留必要核查，避免让连续问答变成逐项填表。', {
        anchorTitle: '分析可信',
        bodyEmphasis: ['先确认关键指标，再生成结果', '按需确认'],
        bullets: [
          '关键歧义确认：数据表、数据范围、指标口径或计算规则有歧义时先确认，已知条件沿用；图表类型和颜色采用默认配置，生成后可调整。',
          '数据结论可查：结果展示统计范围与更新时间，支持展开公式、数据源和 SQL。',
          '原因分析边界：区分事实、可能解释与待验证事项，标明证据和缺失信息，不把相关性当作因果。',
        ],
        evolutionMedia: [
          { src: '/images/dataagent-clarification-plan-v4.jpg', previewSrc: '/images/dataagent-previews/dataagent-clarification-plan-v4.jpg', caption: '交互式澄清', title: '关键歧义确认' },
          { src: '/images/dataagent-clarification-result-v2.jpg', previewSrc: '/images/dataagent-previews/dataagent-clarification-result-v2.jpg', caption: '说清结果的计算过程', title: '数据结论可查' },
          { src: '/images/dataagent-clarification-evidence-v2.jpg', previewSrc: '/images/dataagent-previews/dataagent-clarification-evidence-v2.jpg', caption: '区分已确认事实、可能解释与待核对事项', title: '原因分析边界' },
        ],
        images: [
          { src: '/images/dataagent-clarification-plan-v4.jpg', caption: '交互式澄清', display: 'image' },
          { src: '/images/dataagent-clarification-result-v2.jpg', caption: '说清结果的计算过程', display: 'image' },
          { src: '/images/dataagent-clarification-evidence-v2.jpg', caption: '区分已确认事实、可能解释与待核对事项', display: 'image' },
        ],
      }),
    section('exploration', '成果可用',
      '分析结果需要进一步组织成报告。我将直接选择与对话生成结合起来：用户明确要用哪些图表时，可以直接操作；需要组织内容时，再交给 Agent 整理。内容取舍由用户决定。', {
        anchorTitle: '成果可用',
        bodyEmphasis: ['直接选择与对话生成', '内容取舍由用户决定'],
        bullets: [
          '明确采用哪些分析成果：选择图表交给 Agent 生成报告、通过对话描述报告需求，或将图表直接插入已有报告。要求冲突时，以最新用户输入为准。',
          '区分固定条件与可变参数：标明固定口径与可变条件，提供日期等筛选项，说明条件是否随访问变化。',
          '支持数据周期更新：支持快照、手动刷新与定时更新，显示数据截至时间和最近刷新结果。',
          '生成后先核查再发布：对照原分析核查指标、图表与口径，提示缺失内容，区分草稿、待核查和已发布状态。',
        ],
        evolutionMedia: [
          { src: '/images/dataagent-application-content-v2.jpg', previewSrc: '/images/dataagent-previews/dataagent-application-content-v2.jpg', title: '明确采用哪些分析成果', caption: '说明应用采用的分析成果与计算口径' },
          { src: '/images/dataagent-application-parameters.jpg', previewSrc: '/images/dataagent-previews/dataagent-application-parameters.jpg', title: '区分固定条件与可变参数', caption: '说明固定计算规则与可切换的日期、产线条件' },
          { src: '/images/dataagent-application-refresh.jpg', previewSrc: '/images/dataagent-previews/dataagent-application-refresh.jpg', title: '支持数据周期更新', caption: '手动刷新、定时刷新入口与最近更新时间' },
          { src: '/images/dataagent-application-refresh.jpg', previewSrc: '/images/dataagent-previews/dataagent-application-refresh.jpg', title: '生成后先核查再发布', caption: '应用预览、未保存状态与发布入口' },
        ],
        images: [
          { src: '/images/dataagent-application-content-v2.jpg', caption: '说明应用采用的分析成果与计算口径', display: 'image' },
          { src: '/images/dataagent-application-parameters.jpg', caption: '说明固定计算规则与可切换的日期、产线条件', display: 'image' },
          { src: '/images/dataagent-application-refresh.jpg', caption: '手动刷新、定时刷新入口与最近更新时间，以及应用未保存状态与发布入口', display: 'image' },
        ],
      }),
    section('publishing', '修改可控',
      '报告生成后，用户问“B 产线的情况怎么样？”，可能只是想继续分析。我将这类未明确要求修改的追问默认在对话中回答，保持报告不变。引用图表用于明确对象，也不等于要求修改。\n\n用户明确要求修改后，改动先进入应用草稿，经用户核查后保存，只有发布才更新其他使用者看到的版本。我负责这套流程的规则、状态提示、操作入口和前端界面呈现，功能接口由研发实现。', {
        anchorTitle: '修改可控',
        bodyEmphasis: ['保持报告不变', '发布才更新其他使用者看到的版本'],
        bullets: [
          '区分追问与修改：“B 产线的情况怎么样？”只返回分析；“把这张图改成只看 B 产线”才修改报告。',
          '明确修改对象：支持对话描述或引用图表；定位对象后，仍按用户意图区分分析与修改。',
          '展示影响范围：说明涉及的图表、口径与筛选条件；对话提示改动仍在草稿中，保存不影响已发布版本。',
          '支持版本回滚：保留版本与变更摘要，可预览历史版本；恢复前说明影响，确认后反馈结果。',
        ],
        evolutionMedia: [
          { src: '/images/dataagent-followup-vs-edit.jpg', previewSrc: '/images/dataagent-previews/dataagent-followup-vs-edit.jpg', title: '区分追问与修改', caption: '追问结果在对话中展示，已有看板保持不变' },
          { src: '/images/dataagent-edit-target.jpg', previewSrc: '/images/dataagent-previews/dataagent-edit-target.jpg', title: '明确修改对象', caption: '选中指标卡发起修改，展示修改对象与执行状态' },
          { src: '/images/dataagent-edit-scope.jpg', previewSrc: '/images/dataagent-previews/dataagent-edit-scope.jpg', title: '展示影响范围', caption: '说明图表与计算口径的变化，以及草稿修改对已发布版本的影响' },
          { ...find('report-editing').images[0], title: '支持版本回滚' },
        ],
        images: [
          { src: '/images/dataagent-followup-vs-edit.jpg', caption: '追问结果在对话中展示，已有看板保持不变', display: 'image' },
          { src: '/images/dataagent-edit-target.jpg', caption: '选中指标卡发起修改，展示修改对象与执行状态', display: 'image' },
          { src: '/images/dataagent-edit-scope.jpg', caption: '说明图表与计算口径的变化，以及草稿修改对已发布版本的影响', display: 'image' },
          ...find('report-editing').images.map(image => ({ ...image, display: 'image' as const })),
        ],
      }),
    section('diagnosis', '异常问题排查',
      '在制造业客户 POC 模拟中，遇到回答不准、执行过慢或报错时，仅看最终结果很难定位问题。我提出回放每轮执行过程，按「从问题进入 → 定位可疑步骤 → 核对证据并判断下一步」排查。\n\n回放最初供内部团队使用，后来开放给客户自助定位。我隐藏了部分技术异常堆栈，保留错误码和已有错误原因。客户仍无法定位时，线下发送截图和错误码，由内部团队继续排查。这些记录用于缩小排查范围，具体原因仍需核实。', {
        bodyEmphasis: ['从问题进入 → 定位可疑步骤 → 核对证据并判断下一步'],
        images: ['agent-replay', 'agent-evidence', 'agent-latency'].flatMap(id => find(id).images.map(image => ({ ...image, display: 'image' as const }))),
        bullets: [
          '从问题进入回放：按对话轮次查看执行过程，找到异常结果对应的任务。',
          '沿 Trace 定位步骤：展示步骤、工具调用、耗时和状态，查找慢调用或失败节点。',
          '核对证据，判断下一步：查看输入输出、错误码和已有原因，核对口径，判断是否需要内部团队排查。',
        ],
      }),
    section('delivery', '具体设计交付', '我作为团队唯一设计师，与 PD、研发协作，参与产品完整生命周期。团队 AI Native 转型后，我主要负责 Agent 问答、应用生成和界面一致性；语义加工、权限等模块由对应研发负责。', {
        bullets: [
          '场景验证：模拟客户业务任务，准备对话与分析演示；与客户核对场景和结果，收集迭代反馈',
          '对话流程与 Agent 行为规则：定义问数、追问、生成与修改流程，明确各阶段状态；明确澄清与工具调用时机，以及条件继承、修改范围和恢复规则',
          '设计规范与组件：编写 DESIGN.md，涵盖视觉、组件交互和布局，供 AI 编码使用；设计输入、澄清、加载与工具反馈组件，以及多种结果的流式呈现',
          '验收审查：逐轮检查回答是否符合意图、操作是否衔接、异常后能否继续，曾发现追问未沿用条件并与研发沟通调整；每个迭代审查界面，补充工具栏组件、分组和顺序规则，不影响功能的问题由我直接调整前端',
        ],
      }),
    section('results', '当前成果',
      '随着产品整体迭代，应用生成采纳率逐步提升。该指标反映应用从创建到发布的转化，不代表单项设计效果。财务同学已在日常工作中持续使用 Data Agent 生成的营收分析应用，进行筛选和数据更新。在内部产品分享中，他们展示了该应用，并直接反馈：从取数、整理图表到分析汇报，整个过程节省了很多时间。', {
        adoptionResult: results.adoptionResult,
        bullets: [
          ...(results.bullets?.slice(0, 1) ?? []),
        ],
      }),
  ]
}
