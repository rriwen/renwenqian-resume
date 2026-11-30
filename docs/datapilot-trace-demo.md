# Data Agent 执行过程模拟

2026-11-30 根据 OceanBase DataPilot 公开文档整理。Trace Waterfall 视觉交互参考 Kobra，节点数据改为销售经营分析场景。

## 公开依据

- [产品定位与架构](https://docs.oceanbase.com/oceanbase-datapilot/what-is-datapilot)：Agent 组合数据源、语义资产、知识、工具和模型，生成可复用数据应用。
- [语义中心](https://docs.oceanbase.com/oceanbase-datapilot/agent-semantic-processing)：从选定表整理字段、关联和指标；表达式与映射校验后，由工程师确认、发布并启用版本。
- [核心功能](https://docs.oceanbase.com/oceanbase-datapilot/core-advantages)：查询遵循语义与授权范围；生成可编辑的应用对象，可通过对话继续完善；回放用于查看已留存执行过程。

## 场景与边界

本地演示将工程准备与两轮用户对话压缩到一条 92 秒时间线：准备指标语义 → 查询 2026 年 10 月销售 → 生成经营看板 → 将同一看板改为华东范围，新增毛利率及商品排行。语义准备不是每次问答必须重复执行的步骤，示例为缺少相应语义资产时的工程准备过程，确认节点代表模拟的人工审核。

语义、查询、应用、修改四个父节点只是解释性分组，不声明 DataPilot 内部存在这些独立子 Agent。工具名称、SQL 描述、具体调用先后、查询超时与重试策略、用量、费用、耗时、样例结果及应用版本均为本地构造，不是真实系统 Trace 或性能指标。不连接数据源、不调用模型、不发布应用、不改写业务数据。

指标口径：净销售额扣除退款、排除取消订单；订单数去重；毛利率为（净销售额 − 成本）/ 净销售额。模拟华东净销售额 420 万元、成本 294 万元、毛利率 30%。查询与应用修改沿用同一语义版本和时间范围。

统计从完成的模型和工具节点计算，模型 Tokens 按叶节点累计，避免与父节点汇总重复计数。失败调用保留在时间线，重试节点通过 retryOf 关联原调用。搜索、折叠、同父节点耗时排序、异常定位、拖选缩放、列宽调整及深浅主题继续使用原有交互。

## 图标映射

演示中推理与查询模型使用 DeepSeek，应用生成与修改模型使用 Claude；首个根节点使用放大的 DataPilot 标志，数据库相关工具使用面性数据库图标，其余智能体和内置工具分别使用面性智能体与工具图标；智能体、数据库与工具均采用单色实心图标，按节点类型固定配色（智能体绿色、数据库蓝色、工具黄色），详情浮层保持一致并适配暗色主题。仅作为模拟配置，不代表产品实际部署使用这些模型。

DataPilot Logo 来自[官方文档](https://www.oceanbase.com/docs/datapilot-cn)的[产品图标](https://mdn.alipayobjects.com/huamei_22khvb/afts/img/A%2AViobSZTKQVIAAAAAQBAAAAgAeiGDAQ/original)，保存在 `frontend/public/images/datapilot-logo.png`；商标权归原权利人。其他图标复用已有品牌资源及许可记录。

示例中的「指标校验 Skill」为本地模拟的 Skill 调用类型，使用独立计数；时间条与图例按模型、工具、Skill 从深到浅区分，不附加类型图标；不代表生产环境已接入该 Skill。
