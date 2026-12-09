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
    section('summary', '项目背景',
      'Data Agent 面向有数据分析和汇报需求的企业用户，帮助企业分析人员通过对话查询和分析数据，将结果整理成可定期更新、可持续使用的智能分析应用（报告、数字大屏等）。'),
    section('overview', '项目背景',
      '产品早期基于 Text2SQL，支持自然语言问数和图表生成。我在客户试用与访谈发现：用户拿到结果后仍会在 Excel、PPT 中整理分析数据用于汇报，同时也可能持续产生新的取数需求。因此我提出增加报告智能生成能力，将一次问数延伸为「分析—整理—分享—继续分析」的过程，帮助分析师完成连续任务。', {
        continuationOf: 'narrative-summary',
        bodyEmphasis: ['我提出增加报告智能生成能力'],
      }),
    section('problem', '项目背景', '', {
        continuationOf: 'narrative-summary',
        diagram: {
          kind: 'paths',
          caption: '以制造业生产分析为例：原有工作路径与产品目标路径对比',
          example: '以制造业生产分析为例：需要了解昨天生产情况，追问缺口与原因，再整理报告供团队查看。',
          lanes: [
            {
              title: '原有工作路径',
              loopBack: true,
              processingLabel: '每天重复工作，同时依赖不同工具和不同角色',
              steps: [
                { title: '了解昨日生产', actor: 'requester', actorLabel: '生产分析师' },
                { title: '协调生产数据', actor: 'requester', actorLabel: '生产分析师' },
                { title: '提供产量和日志数据', actor: 'bi', actorLabel: '其他角色' },
                { title: 'SQL 查询产量和缺口', actor: 'requester', actorLabel: '生产分析师' },
                { title: '分析缺口与原因', actor: 'requester', actorLabel: '生产分析师' },
                { title: '整理图表与报告', actor: 'bi', actorLabel: '其他角色' },
                { title: '汇报', actor: 'requester', actorLabel: '生产分析师' },
              ],
            },
            {
              title: '产品预设目标',
              processingLabel: '多轮对话查数分析，并生成报告',
              steps: [
                { title: '了解昨日生产', actor: 'requester', actorLabel: '生产分析师' },
                { title: '提问并追问缺口与原因', actor: 'requester', actorLabel: '生产分析师' },
                { title: 'AI 分析并整理生产日报', detail: '查询数据 → 分析原因 → 汇总结论 → 生成报告', actor: 'ai', actorLabel: 'AI' },
                { title: '查看与更新', actor: 'requester', actorLabel: '生产分析师' },
              ],
            },
          ],
        },
      }),
    section('experience-goals', '产品体验目标',
      '明确 Data Agent 的定位后，产品需要进一步推动用户从「生成结果」走向「实际采用」。因此，我将应用发布转化率作为衡量指标，重点打磨用户从分析、核查到调整和发布的体验，让生成的分析应用能够真正投入使用。', {
        bodyEmphasis: ['应用发布转化率'],
        table: {
          columns: ['项目', '说明'],
          rows: [
            { id: 'responsibilities', cells: ['我的职责', '负责 0—1 产品设计与客户场景验证\n重点设计对话问答与报告生成体验'] },
            { id: 'stage', cells: ['产品当前阶段', '已在多家企业完成私有化部署\n海外 SaaS 市场和云端版本推进中'] },
            { id: 'results', cells: ['成果', `应用发布转化率 ${results.adoptionResult!.before}% → ${results.adoptionResult!.after}%`] },
          ],
        },
        steps: [
          { title: '产品定位', detail: '自然语言问数\n生成分析报告\n持续共享使用' },
          { title: '业务指标', detail: '应用发布转化率\n（发布数/创建数）' },
          { title: '体验目标', detail: '降低分析成果的\n核查、理解与使用成本' },
        ],
      }),
    section('workspace', '产品形态的选择',
      '考虑到报告数据多样性和灵活性，我曾尝试用无限画布承载连续分析和搭建，让用户对话生成图表、再自由组织成报告。\n\n内测发现，画布让对话过程与正式成果混杂，用户既难判断采用哪个分析结果、也不清楚如何形成报告。这意味着产品形态需要帮助用户区分探索过程与正式成果，同时需要优化问答过程帮助明确内容如何进入报告。\n\n因此，我先将产品形态调整为多栏工作台：数据区提供分析依据，对话区承载探索过程，应用区保留报告成果，让用户可以边分析、边对照和修改报告，减少在过程与成果之间寻找和切换的负担。', {
        bodyEmphasis: ['多栏工作台'],
        evolutionMedia: find('product-evolution').evolutionMedia,
      }),
    section('operation-boundaries', '对话与界面的操作分工',
      '对话问答与界面操作的边界：对话承载分析与生成任务；界面承载对象明确、执行路径确定的编辑与配置操作，并由用户确认发布、回滚等状态变更。复杂修改通过「界面选择对象、对话表达意图」衔接，明确修改范围。', {
        continuationOf: 'narrative-workspace',
        bodyEmphasis: ['对话问答与界面操作的边界：'],
      }),
    section('focus', '核心问题', '确定工作台形态后，还需要解决连续任务中的问答体验问题。以制造业生产日报为例，用户从提问、追问到生成和修改报告，始终需要确认：分析是否可信、成果是否可用、修改是否可控。', { scenario: productionMorningScenario }),
    section('clarification', '分析可信',
      '从提问到核查的过程，帮助用户完成三次判断：我的问题是否明确、Agent 的理解是否一致、结果是否有据可查。', {
        anchorTitle: '分析可信',
        group: { id: 'narrative-core-experience', title: 'Agent 问答体验' },
        designBoardsLayout: 'stacked',
        hideDesignBoardContext: true,
        designBoards: [
          { title: '输入引导', dimension: { label: '用户意图', start: '模糊', end: '明确' }, description: '根据用户能够表达的完整程度提供不同体验。', screenshotColumns: [{ title: '计算规则说明', solutions: ['新对话示例'], solutionDemos: [{ url: '/prototype/dataagent/?view=welcome', title: '新对话交互示例' }], solutionImages: [{ src: '/images/dataagent-new-conversation.png', alt: '新对话界面：任务选择、对象引用、快捷问题与示例对话' }], solutionDescriptions: ['快捷问题展示和切换\n提供示例对话参考'] }, { title: '知道要什么，但表达不完整', solutions: ['智能联想', '「/」选择任务'], solutionDemos: [{ url: '/prototype/dataagent/?view=follow-up', title: '生产日报对话与智能联想输入框' }, { url: '/prototype/dataagent/?view=slash-menu', title: '输入斜杠后的任务选择菜单' }], solutionDescriptions: ['根据上下文联想下个问题\n可 TAB 接受并修改问题', '输入 / 可选择或搜索\n任务类型、技能、MCP等'] }, { title: '知道用什么数据', solutions: ['「@」引用对象'], solutionDemos: [{ url: '/prototype/dataagent/?view=reference-menu', title: '输入 @ 引用数据、指标与知识' }], solutionDescriptions: ['输入 @ 可选择或搜索\n数据、指标、口径、知识等'] }], problem: '不知道怎么问，也不清楚可用的数据范围。', designRule: '降低表达门槛，允许先提问、再补充。', summary: '帮助用户表达分析对象、时间与指标', visual: '输入提示 / 示例回填 / 已知条件', rule: '沿用已知条件，必要信息缺失时再澄清' },
          { title: '澄清歧义', description: '用户表达模糊的情况下，Agent 问太少容易出错、问太多会打断，因此根据对结果准确性的影响判断是否需要澄清。影响结果时先确认，已知条件沿用上下文，不影响结果的默认生成并支持调整，找不到数据时说明缺失并引导补充。', screenshotColumns: [
            { title: '数据口径明确', solutions: ['直接分析'], solutionDescriptions: ['沿用上下文已知条件\n（时间/数据范围）'], solutionDemos: [{ url: '/prototype/dataagent/?view=clarification-direct', title: '明确口径后直接分析 Demo' }] },
            { title: '未指定图表', callouts: [{ text: '自动生成图表，可切换', top: 40 }], solutions: ['自动选图'], solutionDescriptions: ['按分析目标自动生成图表\n支持切换类型、不打断问答'], solutionDemos: [{ url: '/prototype/dataagent/?view=clarification-chart', title: '自动生成与切换图表 Demo' }] },
            { title: '口径有歧义', featured: true, callouts: [{ text: '沿用上下文已知条件', top: 27 }, { text: '关键歧义澄清', top: 62 }], solutions: ['必要澄清'], solutionDescriptions: ['向用户确认必要指标口径\n说明不同含义的影响'], solutionDemos: [{ url: '/prototype/dataagent/?view=clarification-clarify', title: '选择生产计划版本 Demo' }] },
            { title: '找不到数据', callouts: [{ text: '引导补充缺失数据', top: 60 }], solutions: ['引导补充'], solutionDescriptions: ['说明缺失的数据和指标\n用户补充后引导继续分析'], solutionDemos: [{ url: '/prototype/dataagent/?view=clarification-missing', title: '缺少能耗数据时引导补充 Demo' }] },
          ], problem: '反复确认打断思路，等待时缺少进展反馈。', designRule: '减少无效打断，让等待有反馈、异常可继续。', summary: '在必要确认与直接执行之间取得平衡', visual: '口径选项 / 执行进度 / 异常反馈', rule: '影响计算结果时确认，展示偏好采用默认值' },
          { title: '数据核查', verificationPaths: [
            { title: '数字是否正确', path: '结果数值 → 计算口径 → 对应明细', demos: [{ url: '/prototype/dataagent/?view=verification-number', title: '从结果数值查看计算口径' }, { url: '/prototype/dataagent/?view=verification-details', title: '对应明细与汇总核对' }] },
            { title: '解释是否成立', path: '原因判断 → 支持证据 → 仍缺少的验证', demos: [{ url: '/prototype/dataagent/?view=verification-reason', title: '归因分析' }] },
          ], description: '围绕「数字是否正确」和「解释是否成立」两条路径帮助用户快速核查结果。', problem: '结论难读，依据难查。', designRule: '优先满足阅读，再按需提供核查深度。', summary: '建立从结论、图表到明细的阅读层级', visual: '结论层级 / 图表表达 / 来源展开', rule: '保留本轮口径与来源，区分事实和待核查解释' },
        ],
        bullets: [
          '输入引导：- 在输入框中提示描述分析对象、时间范围和关注指标，例如“查看昨天各产线的计划达成率，找出未达标的产线”；\n- 提供可点击的问题示例，填入后允许用户编辑，并按需补充希望看到的结果形式；\n- 已选择的数据范围与已知条件清晰可见，避免要求用户重复输入；引导作为提示，不强制填完所有条件才能提问。',
          '用户意图明确：- 根据需求返回数据解读文本、分析图表或数据表格，可按任务组合呈现；\n- 看结论时突出数据解读，看趋势或对比时使用图表，核对明细时提供表格；\n- 结果保留本轮口径、数据来源与明细入口，便于用户核查。',
          '歧义影响结果：- 只询问无法确定且会改变计算结果的条件，例如“达标”指计划达成率还是合格率；\n- 将可选口径及其含义直接呈现，帮助用户完成选择；\n- 沿用已知的数据范围、时间与业务口径，不反复确认，澄清后继续分析。',
          '歧义不影响结果：- 对未指定且不改变计算结果的展示偏好，例如图表类型或排列方式，采用默认值直接生成；\n- 提供调整入口，用户可以在看到结果后修改展示形式；\n- 时间范围、指标口径等会影响结果的条件不归入此类，无法确定时仍需澄清。',
        ],
        evolutionMedia: [
          { caption: '待补设计稿：输入框提示、可编辑的问题示例与已知条件展示', title: '输入引导' },
          { src: '/images/dataagent-clarification-result-v2.jpg', previewSrc: '/images/dataagent-previews/dataagent-clarification-result-v2.jpg', caption: '结果呈现与计算依据核查', title: '按需返回' },
          { src: '/images/dataagent-clarification-plan-v4.jpg', previewSrc: '/images/dataagent-previews/dataagent-clarification-plan-v4.jpg', caption: '影响结果的关键歧义确认', title: '必要澄清' },
          { caption: '待补设计稿：默认生成结果与展示形式调整入口', title: '支持修改' },
        ],
        images: [
          { src: '/images/dataagent-clarification-plan-v4.jpg', caption: '交互式澄清', display: 'image' },
          { src: '/images/dataagent-clarification-result-v2.jpg', caption: '说清结果的计算过程', display: 'image' },
          { src: '/images/dataagent-clarification-evidence-v2.jpg', caption: '区分已确认事实、可能解释与待核对事项', display: 'image' },
        ],
      }),
    section('exploration', '成果可用',
      '从分析结果到可分享的报告，关键在于选对内容、组织清楚、确认后发布。', {
        anchorTitle: '成果可用',
        group: { id: 'narrative-core-experience', title: 'Agent 问答体验' },
        designBoardsLayout: 'stacked',
        hideDesignBoardContext: true,
        designBoards: [
          {
            "title": "选择结果",
            "description": "让用户决定哪些内容进入报告。多轮分析中会产生临时探索、重复图表和不同口径的结论。用户可以选择需要保留的结果，由 Agent 整理成报告，并明确展示采用了哪些内容。遇到口径冲突时先确认，避免将未经取舍的对话结果直接变成正式成果。",
            "problem": "临时探索与有效结论混杂，报告内容难以预期。",
            "designRule": "让用户决定哪些内容进入报告",
            "summary": "让用户决定哪些内容进入报告",
            "visual": "Agent 汇总内容 / 用户选择结果",
            "rule": "让用户决定哪些内容进入报告",
            "screenshotColumns": [
              {
                "title": "不确定采用了什么",
                "solutions": [
                  "Agent 汇总内容"
                ],
                "solutionDescriptions": [
                  "集中查看并支持移除\n可回到原分析核查"
                ],
                "solutionDemos": [
                  {
                    "url": "/prototype/dataagent/?view=report-summary",
                    "title": "Agent 汇总内容 · 本地交互演示"
                  }
                ]
              },
              {
                "title": "结果散落在对话中",
                "solutions": [
                  "用户选择结果"
                ],
                "solutionDescriptions": [
                  "选择结论、图表或明细\n加入报告，保留分析来源"
                ],
                "solutionDemos": [
                  {
                    "url": "/prototype/dataagent/?view=report-selection",
                    "title": "用户选择结果 · 本地交互演示"
                  }
                ]
              }
            ]
          },
          {
            "title": "报告组织",
            "dimension": {
              "label": "阅读深度",
              "start": "概览",
              "end": "细查"
            },
            "description": "从零散结果形成完整表达。围绕汇报目的组织信息：先呈现核心结论，再用指标与图表展开说明，明细和依据按需查看。图表与解读保持对应，同时标明时间范围、统计口径和可切换条件，让读者既能快速抓住重点，也能理解结果成立的范围。",
            "problem": "结果零散，仍需重新整理才能汇报。",
            "designRule": "从零散结果形成完整表达",
            "summary": "从零散结果形成完整表达",
            "visual": "结论优先 / 图文对应 / 口径可查",
            "rule": "从零散结果形成完整表达",
            "screenshotColumns": [
              {
                "title": "快速了解情况",
                "solutions": [
                  "结论优先"
                ],
                "solutionDescriptions": [
                  "摘要与关键指标突出重点\n先回答本次汇报的核心问题"
                ]
              },
              {
                "title": "理解变化与原因",
                "solutions": [
                  "图文对应"
                ],
                "solutionDescriptions": [
                  "图表与解读按主题组织\n区分事实与待验证的解释"
                ]
              },
              {
                "title": "核对结果适用范围",
                "solutions": [
                  "口径可查"
                ],
                "solutionDescriptions": [
                  "保留口径与明细入口\n区分固定条件和可变参数"
                ]
              }
            ],
            "sharedDemo": {
              "url": "/prototype/dataagent/?view=application",
              "title": "冰箱生产日报 · 应用区展示",
              "viewportWidth": 1120,
              "viewportHeight": 740
            }
          },
          {
            "title": "预览发布",
            "dimension": {
              "label": "发布准备",
              "start": "草稿",
              "end": "可共享"
            },
            "description": "对话完成生成，界面确认发布。Agent 根据对话中的目标与已选结果生成报告草稿，用户在应用区预览内容、试用筛选条件，核对图表与解读。界面明确展示数据更新时间、刷新异常和待发布状态，并提供发布入口，由用户确认内容与可见范围后主动发布，避免将生成完成直接视为对外可用。",
            "problem": "分不清草稿与对外可见版本，担心数据与解读不同步。",
            "designRule": "把生成完成与对外可用分开",
            "summary": "把生成完成与对外可用分开",
            "visual": "读者视角预览 / 检查数据联动 / 确认发布",
            "rule": "把生成完成与对外可用分开",
            "screenshotColumns": [
              {
                "title": "生成完成，尚未发布",
                "solutions": [
                  "读者视角预览"
                ],
                "solutionDescriptions": [
                  "检查完整报告与阅读顺序\n明确当前内容为草稿"
                ],
                "solutionDemos": [
                  {
                    "url": "/prototype/dataagent/?view=report-preview",
                    "title": "读者视角预览 · 本地交互演示"
                  }
                ]
              },
              {
                "title": "条件变化，需要核查",
                "solutions": [
                  "检查数据联动"
                ],
                "solutionDescriptions": [
                  "试用筛选，核对图表与解读\n展示更新时间与刷新异常"
                ],
                "solutionDemos": [
                  {
                    "url": "/prototype/dataagent/?view=report-filters",
                    "title": "检查数据联动 · 本地交互演示"
                  }
                ]
              },
              {
                "title": "核查完成，准备共享",
                "solutions": [
                  "确认发布"
                ],
                "solutionDescriptions": [
                  "说明发布内容与可见范围\n反馈发布状态与访问入口"
                ],
                "solutionDemos": [
                  {
                    "url": "/prototype/dataagent/?view=report-publish",
                    "title": "确认发布 · 本地交互演示"
                  }
                ]
              }
            ]
          }
        ],
        bullets: [
          '明确采用哪些分析成果：- 用户可选择已生成的图表结论插入已有应用；\n- Agent 回复需明确采用的分析结果；冲突时确认，不默认纳入全部对话结果。',
          '区分固定条件与可变参数：- 标明固定口径与可变条件，如区分固定日期与“昨日”等相对时间；\n- 说明可变参数的筛选影响哪些内容。',
          '生成后先核查再发布：- Agent 回复已生成的内容和待审核的清单；\n- 用户需要对照原分析核查指标、图表与口径，试用数据筛选，手动发布或保存。',
        ],
        evolutionMedia: [
          { src: '/images/dataagent-application-content-v2.jpg', previewSrc: '/images/dataagent-previews/dataagent-application-content-v2.jpg', title: '明确采用哪些分析成果', caption: '说明应用采用的分析成果与计算口径' },
          { src: '/images/dataagent-application-parameters.jpg', previewSrc: '/images/dataagent-previews/dataagent-application-parameters.jpg', title: '区分固定条件与可变参数', caption: '说明固定计算规则与可切换的日期、产线条件' },
          { src: '/images/dataagent-application-refresh.jpg', previewSrc: '/images/dataagent-previews/dataagent-application-refresh.jpg', title: '生成后先核查再发布', caption: '应用预览、未保存状态与发布入口' },
        ],
        images: [
          { src: '/images/dataagent-application-content-v2.jpg', caption: '说明应用采用的分析成果与计算口径', display: 'image' },
          { src: '/images/dataagent-application-parameters.jpg', caption: '说明固定计算规则与可切换的日期、产线条件', display: 'image' },
          { src: '/images/dataagent-application-refresh.jpg', caption: '手动刷新、定时刷新入口与最近更新时间，以及应用未保存状态与发布入口', display: 'image' },
        ],
      }),
    section('publishing', '修改可控',
      '让每次调整都有明确边界：知道改哪里、看清改了什么、不满意能够恢复。', {
        anchorTitle: '修改可控',
        group: { id: 'narrative-core-experience', title: 'Agent 问答体验' },
        designBoardsLayout: 'stacked',
        hideDesignBoardContext: true,
        designBoards: [
          {
            "title": "明确对象",
            "dimension": {
              "label": "修改边界",
              "start": "操作对象",
              "end": "影响范围"
            },
            "description": "简单属性直接编辑，复杂调整通过对话。名称、描述和已有模板选择由用户在界面直接操作；涉及报告结构、分析维度或内容重组时，用户可以先选中图表、框选区域或引用内容，再向 Agent 提出要求。引用用于明确讨论对象，追问只继续分析，明确修改才调整报告。对象不唯一或可能影响其他内容时，先说明范围，再确认操作。",
            "problem": "难以准确描述位置，继续追问时担心已有报告被误改。",
            "designRule": "指向内容，也明确修改意图",
            "summary": "指向内容，也明确修改意图",
            "visual": "明确操作对象 / 区分追问与修改 / 确认影响范围",
            "rule": "指向内容，也明确修改意图",
            "screenshotColumns": [
              {
                "title": "难以描述具体位置",
                "solutions": [
                  "明确操作对象"
                ],
                "solutionDescriptions": [
                  "选中图表或框选内容\n对话中保留引用与对象高亮"
                ],
                "solutionDemos": [
                  {
                    "url": "/prototype/dataagent/?view=report-target",
                    "title": "明确操作对象 · 本地交互演示"
                  }
                ]
              },
              {
                "title": "引用后继续提问",
                "solutions": [
                  "区分追问与修改"
                ],
                "solutionDescriptions": [
                  "追问只返回分析\n明确修改才调整报告草稿"
                ],
                "solutionDemos": [
                  {
                    "url": "/prototype/dataagent/?view=report-followup",
                    "title": "区分追问与修改 · 本地交互演示"
                  }
                ]
              },
              {
                "title": "改动可能影响其他内容",
                "solutions": [
                  "确认影响范围"
                ],
                "solutionDescriptions": [
                  "局部修改直接执行\n范围不清或存在关联时确认"
                ],
                "solutionDemos": [
                  {
                    "url": "/prototype/dataagent/?view=report-impact",
                    "title": "确认影响范围 · 本地交互演示"
                  }
                ]
              }
            ]
          },
          {
            "title": "变更反馈",
            "dimension": {
              "label": "变更状态",
              "start": "执行中",
              "end": "待发布"
            },
            "description": "让用户看得见变化，也知道何时生效。执行过程中展示正在修改的对象；完成后定位变更区域，用简短摘要和必要的前后对比说明改了什么。改动先进入草稿，发布后才更新共享版本；执行失败时保留原内容，明确说明哪些修改尚未完成。",
            "problem": "修改后难以判断结果是否符合预期，也不清楚是否已经生效。",
            "designRule": "让用户看得见变化，也知道何时生效",
            "summary": "让用户看得见变化，也知道何时生效",
            "visual": "进度可见 / 变化可对照 / 区分草稿与发布",
            "rule": "让用户看得见变化，也知道何时生效",
            "screenshotColumns": [
              {
                "title": "正在执行修改",
                "solutions": [
                  "进度可见"
                ],
                "solutionDescriptions": [
                  "展示处理对象与执行状态\n失败时保留原内容并说明"
                ],
                "solutionDemos": [
                  {
                    "url": "/prototype/dataagent/?view=report-progress",
                    "title": "进度可见 · 本地交互演示"
                  }
                ]
              },
              {
                "title": "需要检查修改结果",
                "solutions": [
                  "变化可对照"
                ],
                "solutionDescriptions": [
                  "定位变更区域并概括改动\n必要时提供前后对比"
                ],
                "solutionDemos": [
                  {
                    "url": "/prototype/dataagent/?view=report-compare",
                    "title": "变化可对照 · 本地交互演示"
                  }
                ]
              },
              {
                "title": "确认修改何时生效",
                "solutions": [
                  "区分草稿与发布"
                ],
                "solutionDescriptions": [
                  "修改先进入草稿\n核查并发布后更新共享版本"
                ],
                "solutionDemos": [
                  {
                    "url": "/prototype/dataagent/?view=report-draft",
                    "title": "区分草稿与发布 · 本地交互演示"
                  }
                ]
              }
            ],
            "followingParagraphs": [
              {
                "title": "版本回滚",
                "body": "为尝试修改保留退路。刚完成的修改支持撤销，更早的调整可以通过历史版本预览和恢复。恢复前明确将替换的内容，并区分报告配置与历史数据，避免用户误以为回滚报告就能还原当时的数据。恢复后先核查草稿，再决定是否发布。"
              }
            ]
          }
        ],
        bullets: [
          '明确修改对象：支持对话描述或引用图表；对象不唯一，或改动影响其他图表时，先确认范围。',
          '区分追问与修改：追问只返回分析，明确修改才进入草稿；意图不清时先确认，明确的局部修改不重复确认。',
          '支持版本回滚：预览历史版本，说明恢复范围是应用配置还是数据快照；恢复后先进入草稿，发布后才影响其他使用者。',
        ],
        evolutionMedia: [
          { src: '/images/dataagent-edit-target.jpg', previewSrc: '/images/dataagent-previews/dataagent-edit-target.jpg', title: '明确修改对象', caption: '选中指标卡发起修改，展示修改对象与执行状态' },
          { src: '/images/dataagent-followup-vs-edit.jpg', previewSrc: '/images/dataagent-previews/dataagent-followup-vs-edit.jpg', title: '区分追问与修改', caption: '追问结果在对话中展示，已有看板保持不变' },
          { ...find('report-editing').images[0], title: '支持版本回滚' },
        ],
        images: [
          { src: '/images/dataagent-edit-target.jpg', caption: '选中指标卡发起修改，展示修改对象与执行状态', display: 'image' },
          { src: '/images/dataagent-followup-vs-edit.jpg', caption: '追问结果在对话中展示，已有看板保持不变', display: 'image' },
          ...find('report-editing').images.map(image => ({ ...image, display: 'image' as const })),
        ],
      }),
    section('diagnosis', '异常问题排查',
      '在制造业客户 POC 模拟中，遇到回答不准、执行过慢或报错时，仅看最终结果很难定位问题。我提出回放每轮执行过程，按「从问题进入 → 定位可疑步骤 → 核对证据并判断下一步」排查。\n\n智能体回放最初供内部团队使用，后来开放给客户自助定位。我隐藏了部分技术异常堆栈，保留错误码和已有错误原因。客户仍无法定位时，线下发送截图和错误码，由内部团队继续排查。这些记录用于缩小排查范围，具体原因仍需核实。', {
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
      '随着产品整体迭代，应用发布转化率逐步提升。该指标反映应用从创建到发布的转化，不代表单项设计效果。财务同学已在日常工作中持续使用 Data Agent 生成的营收分析应用，进行筛选和数据更新。在内部产品分享中，他们展示了该应用，并直接反馈：从取数、整理图表到分析汇报，整个过程节省了很多时间。', {
        adoptionResult: results.adoptionResult,
        bullets: [
          ...(results.bullets?.slice(0, 1) ?? []),
        ],
      }),
  ]
}
