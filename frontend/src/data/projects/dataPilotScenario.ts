/** Illustrative scenario supplied for the case study; not personal delivery facts or chat media. */
export type DataPilotScenario = {
  caption: string
  time: string
  title: string
  summary: string
  note: string
  preparation: { title: string; body: string }[]
  designFocusIntro: string
  designFocus: { title: string; body: string }[]
  riskNote: string
  steps: {
    id: string; label: string; title: string; status: string
    question: string
    purpose: string
    output: string
    risk: { title: string; body: string }
    risks?: { title: string; body: string }[]
    messages: { role: string; text: string }[]
    metrics: { label: string; value: string; detail: string }[]
    paragraphs: string[]
    takeaway: string
    screenshot: { title: string; src?: string; requirements: string[] }
    references?: { label: string; href: string }[]
  }[]
}

const productionMetrics = [
  { label: '产量达成率', value: '97.0%', detail: '11,640 / 12,000 台' },
  { label: '距 98% 晨会目标', value: '120 台', detail: '11,760 − 11,640' },
  { label: '距 100% 生产计划', value: '360 台', detail: '12,000 − 11,640' },
]

export const productionMorningScenario: DataPilotScenario = {
  caption: '以某集团冰箱工厂生产分析师的诉求为例：',
  time: '08:20',
  title: '晨会前，查清昨天的生产缺口',
  summary: '某冰箱工厂的生产分析师需要回答：昨天少产了多少？缺口集中在哪条线、哪个班次？今天能不能用同一口径继续跟踪？',
  note: '场景示意 · 数字为示例数据，权限与操作按本场景设定，不作为客户实测结果。',
  preparation: [
    { title: '接入数据', body: '数据工程师接入生产计划、MES 产量报工、设备停机日志，在语义中心建立「工厂 → 产线 → 班次 → 工单」的关系。' },
    { title: '区分口径', body: '产量达成率 = 合格入库台数 ÷ 冻结版计划台数；工单完工率 = 已完工工单数 ÷ 计划工单数。' },
    { title: '按岗位授权', body: '管理员配置数据权限：工厂分析师看本厂各产线，班组长只看本班组。能打开同一个 Agent，不代表能查到相同的数据。' },
  ],
  riskNote: '上述体验问题为场景推演中的潜在风险，不代表客户现场观察。',
  designFocusIntro: '产品需要解决三个连续的问题：',
  designFocus: [
    { title: '分析是否可信', body: 'Agent 是否理解了我的问题，结果和解释是否有据可查？' },
    { title: '成果是否可用', body: '多轮对话中，哪些结果可以进入应用，如何让应用可持续使用？' },
    { title: '修改是否可控', body: '追问是否会改变应用，改动影响哪里、何时生效、能否恢复？' },
  ],
  steps: [
    {
      id: 'clarify', label: '提出问题', title: '确认是否达标', status: '第一轮 · 确认后查询',
      question: '“你理解的，是我想问的吗？”',
      purpose: '了解昨日冰箱工厂达标情况',
      output: '将「达标」拆成指标、生产日期、阈值等，回答产量和达成率',
      risk: { title: '用户意图与 Agent 理解不一致：', body: '对于「生产达标」没有明确工厂、时间、指标和达标基准，Agent 直接回答容易错、多次澄清又让人觉得费劲。' },
      messages: [
        { role: '分析师', text: '昨天冰箱线完成率怎么样？没达标的话，差在哪？' },
        { role: 'Agent', text: '你指的是产量达成率，还是工单完工率？' },
        { role: '分析师', text: '看本厂合格入库台数，按冻结版计划。晨会目标是 98%。' },
      ],
      metrics: productionMetrics,
      paragraphs: ['Agent 按当前权限查询 2026/12/08 的冻结计划与报工数据，合格入库 11,640 台，计划 12,000 台。'],
      takeaway: '目标缺口与计划缺口分开报，避免把“没达标”和“没完成计划”混为一谈。',
      screenshot: { title: '昨日冰箱工厂生产达标情况与产量结果卡片', src: '/images/dataagent-scenario-clarify-v2.jpg', requirements: [] },
    },
    {
      id: 'breakdown', label: '持续追问', title: '定位缺口', status: '第二轮 · 只读追问',
      question: '“你还记得哪些条件，这次又改了哪些？”',
      purpose: '找出异常的生产线或班次',
      output: '沿用上一轮的日期、工厂和计算口径，按产线、班次拆分统计',
      risk: { title: '上下文继承与变化不透明：', body: '「哪条线」应当下钻看不同产线，却会丢失工厂或时间；而 Agent 输出结果后，用户也不清楚哪些条件仍然生效。' },
      messages: [{ role: '分析师', text: '按产线拆开，差得最多的是哪条？再看看哪个班次。' }],
      metrics: [
        { label: 'A 线合格产量', value: '4,140 台', detail: '计划 4,000 台，超出 140 台（+3.5%）' },
        { label: 'B 线合格产量', value: '3,500 台', detail: '计划 4,000 台，少 500 台（−12.5%）' },
        { label: 'C 线合格产量', value: '4,000 台', detail: '与计划持平' },
      ],
      paragraphs: ['沿用上一轮的工厂、日期和指标口径。A 线超出 140 台，B 线少 500 台，C 线持平，全厂净缺口 360 台。B 线日班少 180 台，夜班少 320 台。'],
      takeaway: '这一轮只返回新的分析，不修改指标，也不覆盖已有成果。',
      screenshot: { title: '产线拆分与班次追问', src: '/images/dataagent-scenario-breakdown-v2.jpg', requirements: [] },
    },
    {
      id: 'verify', label: '分析原因', title: '核查原因', status: '第三轮 · 超时与恢复',
      question: '“你凭什么得出这个解释？”',
      purpose: '了解产量不达标的原因',
      output: '日志查询超时后，缩小到 B 线夜班重查，对照生产记录与停机时段',
      risk: { title: '分析依据不足，难以区分事实、推测与因果：', body: 'Agent 找到某个指标同时下降，就解释为原因，但用户不知道排查过哪些因素、证据是否充分，以及还需要验证什么。' },
      messages: [
        { role: '分析师', text: 'B 线夜班少产 320 台，是不是设备停机造成的？' },
        { role: 'Agent', text: 'B 线夜班少产 320 台已核实。首次设备日志查询超时，原因待核实。' },
        { role: 'Agent', text: '缩小到 B 线夜班后重查成功，查到 42 分钟停机，与低产时段重合。尚不能确定停机对产量的影响。' },
      ],
      metrics: [{ label: 'B 线夜班缺口', value: '320 台', detail: '对照生产计划与报工记录' }, { label: '重查确认的停机时长', value: '42 分钟', detail: '与低产时段重合，原因待核实' }],
      paragraphs: ['有权限的工程师打开 Agent 回放，查看超时调用和查询范围。回放只读，不会重新执行工具。分析师将查询范围缩小到 B 线夜班后重试。', '晨会可优先安排设备组核对工单报工与停机明细，再判断停机能解释多少产量缺口。'],
      takeaway: '查询超时不等于没有停机；时间重合也不等于因果关系。',
      screenshot: { title: 'B 线夜间生产记录与原因核查', src: '/images/dataagent-scenario-verify-v2.jpg', requirements: [] },
      references: [{ label: '结果核验与回放', href: 'https://docs.oceanbase.com/oceanbase-datapilot/function-matrix' }],
    },
    {
      id: 'draft', label: '生成应用', title: '生成晨会看板', status: '第四轮 · 生成看板草稿',
      question: '“你把哪些内容做成了应用，以后还能用吗？”',
      purpose: '不想每天问一遍，希望把这套分析留下来，还能切换时间',
      output: '沿用分析口径，生成可切换日期的晨会看板草稿',
      risk: { title: '一次性的分析难转化为可持续使用的应用：', body: '对话里有多次试探和临时条件，生成时不清楚采用哪个结论、保留哪些图表；“昨天”的数据是固定快照还是每天更新，也容易产生理解偏差。' },
      messages: [{ role: '分析师', text: '做成《冰箱工厂生产晨会看板》。保留达成率、目标缺口和产线拆分，按日期和产线筛选。' }],
      metrics: productionMetrics,
      paragraphs: ['具备构建权限的工程师在 Agent 中生成看板草稿，预览并对照手工查询核验，再用分析师和班组长两种身份检查可见范围。'],
      takeaway: '生成看板草稿，保留计算口径和可调整的筛选条件，尚未发布。',
      screenshot: { title: '冰箱工厂生产晨会看板草稿', src: '/images/dataagent-scenario-draft-v2.jpg', requirements: [] },
      references: [{ label: '看板构建文档', href: 'https://docs.oceanbase.com/oceanbase-datapilot/build-dashboard' }],
    },

    {
      id: 'edit', label: '修改应用', title: '调整已有应用', status: '第五轮 · 修改与核查',
      question: '“你具体改了哪里，会影响什么，能恢复吗？”',
      purpose: '只调整第二张图，查看 B 线不同班次的产量缺口',
      output: '将草稿第二张图改为 B 线班次缺口，保留其他图表与全局筛选，待确认发布',
      risk: { title: '修改对象、影响范围与生效状态不明确：', body: '按班次查看会改变整份看板的筛选条件吗？修改是否已保存、是否影响其他使用者、能不能撤回？' },
      messages: [{ role: '分析师', text: '只把第二张图改为 B 线班次缺口，其他图表和全局筛选不变。' }],
      metrics: [],
      paragraphs: ['第二张图显示 B 线日班少产 180 台、夜班少产 320 台，合计少产 500 台。改动只进入草稿，尚未发布。'],
      takeaway: '明确修改对象和影响范围，让用户能核查变更与生效状态。',
      screenshot: { title: '修改第二张图，核对 B 线班次缺口与草稿状态', src: '/images/dataagent-scenario-edit-v2.jpg', requirements: [] },
    },
  ],
}
