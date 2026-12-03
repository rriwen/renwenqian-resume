export type TraceSpan = { id: string; errorCode?: string; parent?: string; name: string; kind: 'agent' | 'llm' | 'tool' | 'skill'; start: number; duration: number; tokens?: number; tokensIn?: number; tokensOut?: number; cost?: number; error?: string; retryOf?: string; input?: string; output?: string }
// Illustrative DataPilot workflow, not a captured production trace.
// Public capability sources and simulation boundaries: docs/datapilot-trace-demo.md.
export const traceDuration = 92
export const traceSpans: TraceSpan[] = [
  {
    "id": "run",
    "name": "Data Agent · 销售经营分析",
    "kind": "agent",
    "start": 0,
    "duration": 92,
    "input": "分析 2026 年 10 月销售表现，生成经营看板；随后只看华东并增加毛利率。",
    "output": "经营看板已生成并修改，保留指标口径、查询依据与应用版本。此流程及耗时、用量均为本地模拟。",
    "tokensIn": 33000,
    "tokensOut": 10700
  },
  {
    "id": "plan",
    "name": "理解问题与规划任务",
    "kind": "llm",
    "start": 0.5,
    "duration": 3.5,
    "input": "2026 年 10 月销售表现；当前用户具有销售数据分析及应用编辑权限。",
    "output": "先核对语义资产，再查询销售数据、生成经营看板，并承接后续修改。",
    "parent": "run",
    "tokensIn": 2400,
    "tokensOut": 650,
    "cost": 0.012
  },
  {
    "id": "semantic",
    "name": "指标语义准备",
    "kind": "agent",
    "start": 4.5,
    "duration": 16,
    "input": "授权表 sales_orders、order_items、products；销售指标口径文档。",
    "output": "生成并校验销售额、订单数、毛利率语义，启用模拟语义版本 v1。",
    "parent": "run",
    "tokensIn": 4800,
    "tokensOut": 1400
  },
  {
    "id": "schema",
    "name": "读取表结构与关联",
    "kind": "tool",
    "start": 5,
    "duration": 2,
    "input": "授权范围：订单、订单明细、商品；读取字段与外键。",
    "output": "orders.id → items.order_id；items.product_id → products.id；金额单位为人民币。",
    "parent": "semantic"
  },
  {
    "id": "knowledge",
    "name": "检索业务指标口径",
    "kind": "tool",
    "start": 5.5,
    "duration": 2.5,
    "input": "检索销售额、有效订单、退款及成本的口径。",
    "output": "销售额扣除退款并排除已取消订单；毛利率 =（销售额 − 成本）/ 销售额。",
    "parent": "semantic"
  },
  {
    "id": "model-semantics",
    "name": "生成字段与指标语义",
    "kind": "llm",
    "start": 8.3,
    "duration": 5,
    "input": "表结构、关联及已确认的口径文档。",
    "output": "建立日期、区域、商品维度；定义净销售额、有效订单数、毛利率及时间粒度。",
    "tokensIn": 4800,
    "tokensOut": 1400,
    "cost": 0.025,
    "parent": "semantic"
  },
  {
    "id": "validate-semantics",
    "name": "指标校验 Skill",
    "kind": "skill",
    "start": 13.6,
    "duration": 2.2,
    "input": "语义草稿 v1；关联键、指标表达式、字段来源。",
    "output": "字段引用有效；明细聚合后关联订单，避免订单数重复计数；零销售额返回空毛利率。",
    "parent": "semantic"
  },
  {
    "id": "activate-semantics",
    "name": "确认并启用语义版本",
    "kind": "tool",
    "start": 17,
    "duration": 2.8,
    "input": "模拟工程师确认口径与变更后启用 v1。",
    "output": "当前语义版本 v1；后续查询引用同一指标定义。",
    "parent": "semantic"
  },
  {
    "id": "query",
    "name": "数据查询与结果分析",
    "kind": "agent",
    "start": 21,
    "duration": 22,
    "input": "2026 年 10 月销售表现；语义 v1；已授权区域。",
    "output": "得到按区域汇总及逐日趋势，保留查询与指标来源。",
    "parent": "run",
    "tokensIn": 7800,
    "tokensOut": 1900
  },
  {
    "id": "scope",
    "name": "读取授权范围与语义",
    "kind": "tool",
    "start": 21.5,
    "duration": 1.5,
    "input": "当前成员、订单相关表及语义版本 v1。",
    "output": "仅可读取授权销售记录；查询不包含客户联系方式等受限字段。",
    "parent": "query"
  },
  {
    "id": "sql",
    "name": "生成指标查询",
    "kind": "llm",
    "start": 23.3,
    "duration": 4,
    "input": "销售额与订单数；2026-10-01 ≤ 日期 < 2026-11-01；区域和日期维度。",
    "output": "生成只读聚合 SQL；复用净销售额表达式，包含退款与取消订单过滤条件。",
    "tokensIn": 4200,
    "tokensOut": 1000,
    "cost": 0.02,
    "parent": "query"
  },
  {
    "id": "validate-sql",
    "name": "检查查询与数据权限",
    "kind": "tool",
    "start": 27.5,
    "duration": 1.5,
    "input": "候选 SQL 与授权数据范围。",
    "output": "只读检查、字段权限及关联检查通过。",
    "parent": "query"
  },
  {
    "id": "query-error",
    "errorCode": "1234567",
    "name": "执行销售聚合查询",
    "kind": "tool",
    "start": 29.2,
    "duration": 3,
    "input": "按区域与日期聚合销售数据，读取超时阈值 3 秒。",
    "output": "未返回可用结果。",
    "error": "模拟查询超时：数据源暂时繁忙，本次未返回数据。",
    "parent": "query"
  },
  {
    "id": "query-retry",
    "name": "重试销售聚合查询",
    "kind": "tool",
    "start": 33.2,
    "duration": 3.5,
    "input": "在相同授权范围内重试只读查询，保留原时间与指标口径。",
    "output": "返回 124 行区域日汇总：销售额 1280 万元，有效订单 8640 单。",
    "retryOf": "query-error",
    "parent": "query"
  },
  {
    "id": "analyze",
    "name": "解读销售趋势与差异",
    "kind": "llm",
    "start": 37,
    "duration": 4,
    "input": "聚合结果与语义口径：1280 万元、8640 单；华东销售额 420 万元。",
    "output": "华东贡献 32.8%；形成区域对比和逐日趋势说明，保留明细查询依据。",
    "tokensIn": 3600,
    "tokensOut": 900,
    "cost": 0.018,
    "parent": "query"
  },
  {
    "id": "save-result",
    "name": "保存查询结果与来源",
    "kind": "tool",
    "start": 41.2,
    "duration": 1.2,
    "input": "结果集 sales_oct_v1、查询 SQL、语义 v1。",
    "output": "保存数据结果引用，供看板生成复用。",
    "parent": "query"
  },
  {
    "id": "application",
    "name": "智能应用生成",
    "kind": "agent",
    "start": 43.5,
    "duration": 22.5,
    "input": "将销售分析生成可交互的经营看板。",
    "output": "经营看板 app_sales_v1：指标卡、趋势图、区域对比及明细表。",
    "parent": "run",
    "tokensIn": 8000,
    "tokensOut": 3500
  },
  {
    "id": "app-plan",
    "name": "规划看板结构",
    "kind": "llm",
    "start": 44,
    "duration": 3.5,
    "input": "用户分析目标、sales_oct_v1、已确认指标口径。",
    "output": "布局包含销售额与订单数指标卡、日趋势图、区域柱状图和可筛选明细。",
    "tokensIn": 2800,
    "tokensOut": 900,
    "cost": 0.016,
    "parent": "application"
  },
  {
    "id": "app-generate",
    "name": "生成应用配置与交互",
    "kind": "llm",
    "start": 47.8,
    "duration": 7,
    "input": "看板结构、结果集字段和区域筛选条件。",
    "output": "生成组件配置与数据绑定；区域筛选联动图表和明细，指标说明可查看。",
    "tokensIn": 5200,
    "tokensOut": 2600,
    "cost": 0.04,
    "parent": "application"
  },
  {
    "id": "app-bind",
    "name": "绑定数据与指标来源",
    "kind": "tool",
    "start": 55,
    "duration": 2,
    "input": "应用草稿、sales_oct_v1、语义 v1。",
    "output": "所有图表关联统一结果集，保留指标与数据来源。",
    "parent": "application"
  },
  {
    "id": "app-preview",
    "name": "渲染与检查应用预览",
    "kind": "tool",
    "start": 57.3,
    "duration": 3.5,
    "input": "看板配置、数据绑定、筛选联动。",
    "output": "预览正常；指标卡合计与查询一致，空值和无数据状态已检查。",
    "parent": "application"
  },
  {
    "id": "app-save",
    "name": "保存经营看板 v1",
    "kind": "tool",
    "start": 61,
    "duration": 2.5,
    "input": "通过检查的应用草稿及当前编辑权限。",
    "output": "保存 app_sales_v1，返回可继续编辑的看板对象；尚未发布。",
    "parent": "application"
  },
  {
    "id": "modify",
    "name": "持续对话修改应用",
    "kind": "agent",
    "start": 67,
    "duration": 23,
    "input": "只看华东，增加毛利率，并把区域对比改成商品销售排行。",
    "output": "同一看板更新为 v2，保留 10 月时间范围；新增毛利率及商品排行。",
    "parent": "run",
    "tokensIn": 10000,
    "tokensOut": 3250
  },
  {
    "id": "context",
    "name": "读取应用与对话上下文",
    "kind": "tool",
    "start": 67.5,
    "duration": 1.5,
    "input": "app_sales_v1；前一轮时间、指标与查询条件。",
    "output": "继承 2026 年 10 月；目标对象为当前经营看板，修改范围为筛选、指标和排行。",
    "parent": "modify"
  },
  {
    "id": "change-plan",
    "name": "解析修改范围",
    "kind": "llm",
    "start": 69.3,
    "duration": 3.5,
    "input": "新增华东筛选、毛利率；区域对比替换成商品销售排行。",
    "output": "沿用语义 v1；补查华东净销售额、成本及商品维度；保留原趋势和明细组件。",
    "tokensIn": 3800,
    "tokensOut": 1000,
    "cost": 0.022,
    "parent": "modify"
  },
  {
    "id": "refresh-data",
    "name": "补查华东指标与商品数据",
    "kind": "tool",
    "start": 73,
    "duration": 3,
    "input": "同一授权范围和 10 月时间条件；区域=华东；净销售额、成本、商品。",
    "output": "净销售额 420 万元，成本 294 万元，毛利率 30%；返回商品排行结果集。",
    "parent": "modify"
  },
  {
    "id": "patch-app",
    "name": "更新看板组件与数据绑定",
    "kind": "llm",
    "start": 76.3,
    "duration": 5,
    "input": "app_sales_v1 与华东查询结果；仅修改约定组件。",
    "output": "新增毛利率指标卡；区域图替换为商品排行；趋势及明细同步华东筛选。",
    "tokensIn": 4600,
    "tokensOut": 1800,
    "cost": 0.03,
    "parent": "modify"
  },
  {
    "id": "verify-change",
    "name": "检查修改结果与数据一致性",
    "kind": "tool",
    "start": 81.5,
    "duration": 2.5,
    "input": "看板 v2 草稿、查询结果与 v1 差异。",
    "output": "420 − 294 = 126 万元；126 / 420 = 30%；时间范围及其他组件保持一致。",
    "parent": "modify"
  },
  {
    "id": "save-version",
    "name": "保存应用 v2 与变更记录",
    "kind": "tool",
    "start": 84.3,
    "duration": 2,
    "input": "确认后的看板修改及 v1 引用。",
    "output": "保存 app_sales_v2；记录新增毛利率、华东筛选和商品排行，保留 v1。",
    "parent": "modify"
  },
  {
    "id": "reply",
    "name": "返回应用与修改说明",
    "kind": "llm",
    "start": 86.5,
    "duration": 3,
    "input": "app_sales_v2 及检查结果。",
    "output": "已更新当前经营看板，可继续调整或预览；修改应用未改写业务源表。",
    "tokensIn": 1600,
    "tokensOut": 450,
    "cost": 0.008,
    "parent": "modify"
  },
  {
    "id": "finish",
    "name": "汇总执行结果",
    "kind": "tool",
    "start": 90.5,
    "duration": 1,
    "input": "语义 v1、查询结果、app_sales_v1 和 v2。",
    "output": "流程完成；一次查询超时后重试成功；全部对象为本地模拟。",
    "parent": "run"
  }
]

export type TraceSort = 'default' | 'duration' | 'tokens'
export function visibleTraceSpans(query: string, collapsed: string[], sort: TraceSort = 'default') {
  const ordered: TraceSpan[] = []
  const visit = (parent?: string) => {
    const siblings = traceSpans.filter(span => span.parent === parent)
    if (sort === 'duration') siblings.sort((a,b) => b.duration - a.duration)
    if (sort === 'tokens') siblings.sort((a,b) => ((b.tokensIn ?? 0) + (b.tokensOut ?? 0)) - ((a.tokensIn ?? 0) + (a.tokensOut ?? 0)))
    for (const span of siblings) { ordered.push(span); visit(span.id) }
  }
  visit()
  const q = query.trim().toLowerCase()
  return ordered.filter(span => {
    if (q) return `${span.name} ${span.kind} ${span.error || ''}`.toLowerCase().includes(q)
    let parent = span.parent
    while (parent) {
      if (collapsed.includes(parent)) return false
      parent = traceSpans.find(item => item.id === parent)?.parent
    }
    return true
  })
}

// Subtract the union of child intervals so parallel tasks never create false self-time.
export function traceSelfIntervals(span: TraceSpan, children: TraceSpan[], now: number) {
  const end=Math.min(span.start+span.duration,now)
  const intervals: {start:number;duration:number}[]=[]
  let cursor=span.start
  for(const child of [...children].sort((a,b)=>a.start-b.start)){
    if(child.start>=end)break
    const start=Math.max(span.start,child.start)
    if(start>cursor)intervals.push({start:cursor,duration:start-cursor})
    cursor=Math.max(cursor,Math.min(end,child.start+child.duration))
  }
  if(cursor<end)intervals.push({start:cursor,duration:end-cursor})
  return intervals
}
