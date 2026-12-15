import { getDataPilotContent } from './projects/dataPilot'
import { getDesignEngineeringContent } from './projects/designEngineering'
import { getDatabaseOpsFunnel, type ProjectFunnelData } from './projects/databaseOps'
import type { Locale } from '../i18n/translations'

export type ProjectDetailHighlight = {
  /** 列表项关键词，渲染为加粗 */
  keyword: string
  /** 关键词后的说明正文 */
  text: string
}

export type ProjectGalleryItem = {
  /** 配图 URL（如 `/images/xxx.gif`）；支持 jpg/webp/png 及 **GIF 动图** */
  src: string
  /** 正文使用的轻量预览图；全屏查看仍使用 src 原图。 */
  previewSrc?: string
  /** 配图下方说明（与 locale 一致的语言） */
  caption: string
  /** 在正文画廊中隐藏图注，仍保留图片按钮与全屏预览的说明。 */
  hideCaption?: boolean
  /** 透明配图直接融入页面，不显示画廊底色和边框。 */
  transparentBackground?: boolean
  /** 正文预览按比例裁去素材留白，全屏预览保留原图。 */
  sourceRegion?: { x: number; y: number; width: number; height: number; sourceWidth: number; sourceHeight: number }
  previewCrop?: { aspectRatio: number; objectPosition: string }
}

/** 职责说明下的子条目（小标题较粗 + 正文） */
export type ProjectDetailNestedResponsibility = {
  title: string
  body: string
}

export type ProjectDetailResponsibilityItem = {
  title: string
  /** 主说明；可与 nested 并存 */
  body?: string
  nested?: ProjectDetailNestedResponsibility[]
}

/** 引言 + 职责列表（主层实心圆点、可选嵌套空心圆） */
export type ProjectDetailResponsibilities = {
  intro: string
  items: ProjectDetailResponsibilityItem[]
}

/** 正文片段，支持加粗、主题适配的警示色与外部参考链接。 */
export type ProjectDetailParagraphRun = { text: string; bold?: boolean; tone?: 'danger'; href?: string; appearance?: 'button'; definition?: string; definitionTitle?: string; definitionFormat?: 'formula' }

/** 普通字符串整段，或由片段拼接（用于段内局部强调） */
export type ProjectDetailParagraph = string | ProjectDetailParagraphRun[]

export type DesignTokenLayer = {
  title: string
  example: string
  token: string
  description: string
  buttonLabel?: string
}

export type ProjectDetailTable = {
  mergeDescriptions?: boolean
  columns: string[]
  /** null 表示被前一行的 rowSpan 覆盖。 */
  rows: { id: string; decision?: 'selected' | 'excluded'; illustration?: ProjectGalleryItem; cells: (string | { text: string; rowSpan: number; groups?: { title: string; items: string[] }[] } | null)[] }[]
}

/** 从上到下展示设计基建、交付与应用。 */
export type ProjectArchitectureData = {
  title: string
  workflow?: { roles: string; outcome: string }
  sharedPractices?: string
  feedback?: string
  layers: {
    id: string
    title: string
    description?: string
    nodes: { id: string; title: string; description?: string; status?: 'existing' | 'planned'; span?: 'full' }[]
  }[]
}

/** 设计决策内部的方案对比；保留元素 ID、配图和双语语料。 */
export type ProjectDetailComparison = {
  id: string
  title: string
  description?: string
  paragraphs: ProjectDetailParagraph[]
  options: {
    id: string
    title: string
    paragraphs: ProjectDetailParagraph[]
    listItems: ProjectDetailParagraph[]
    images: ProjectGalleryItem[]
  }[]
}

export type ProjectWorkflowData = {
  limitation?: { title: string; body: string }
  title?: string
  steps: { title: string; body: string; branch?: { title: string; body: string } }[]
}

export type ProjectDetailSection = {
  /** 将摘要内容渲染在顶部概览，仍保留章节锚点。 */
  placement?: 'overview'
  hideTitle?: boolean
  id: string
  /** 正文重组时保留旧深链接，不额外增加目录项。 */
  legacyIds?: string[]
  /** 为连续的小节插入分组标题，原章节仍可独立定位。 */
  chapterTitle?: string
  headingLevel?: 3 | 4
  /** 整节共用的待补配图，不收录到聊天语料。 */
  screenshotPlaceholder?: string
  title: string
  paragraphs: ProjectDetailParagraph[]
  table?: ProjectDetailTable
  architecture?: ProjectArchitectureData
  workflow?: ProjectWorkflowData
  workflowComparison?: {
    label: string
    columns: [stage: string, before: string, after: string]
    rows: [stage: string, before: string, after: string][]
  }
  feedbackLoop?: {
    steps: string[]
    returnLabel: string
  }
  /** 章节内的小标题、正文与配图保持绑定，页面和聊天共用。 */
  subsections?: {
    id: string
    title: string
    hideTitle?: boolean
    paragraphs: ProjectDetailParagraph[]
    listItems?: ProjectDetailParagraph[]
    closingParagraphs?: ProjectDetailParagraph[]
    /** 待补证据清单，仅供页面展示，不进入聊天事实与媒体清单。 */
    evidenceRequests?: string[]
    /** 截图占位说明，仅供页面展示，不进入聊天事实与媒体清单。 */
    screenshotPlaceholder?: string
    afterImagesParagraphs?: ProjectDetailParagraph[]
    mediaFirst?: boolean
    tokenLayers?: DesignTokenLayer[]
    prototypeEmbed?: {
      url: string
      title: string
      preview?: { viewportWidth: number; viewportHeight: number; poster?: string; deferHash?: boolean; showOpenLink?: boolean }
    }
    table?: ProjectDetailTable
    funnel?: ProjectFunnelData
    comparison?: ProjectDetailComparison
    /** 待补的前后对比配图，仅在页面展示，不作为项目事实进入聊天语料。 */
    comparisonPlaceholder?: {
      before: { title: string; description: string }
      after: { title: string; description: string }
    }
    images?: ProjectGalleryItem[]
    /** 桌面端将配图并排展示，窄屏按原图比例堆叠。 */
    imagesLayout?: 'row' | 'carousel'
    /** 原始过程材料默认折叠，使用此文案作为展开入口。 */
    imagesDisclosure?: string
    /** 桌面端左文右图，列宽为 2:1；窄屏按内容顺序堆叠。 */
    layout?: 'text-image'
  }[]
  images: ProjectGalleryItem[]
  imagesDisclosure?: string
}

export type ProjectDetailBlock = {
  hideOverviewMedia?: boolean
  overviewPrototype?: { url: string; title: string; viewportWidth?: number }
  tags: string[]
  overviewFacts?: { label: string; value: string }[]
  demoUrl?: string
  paragraphs: ProjectDetailParagraph[]
  /** 默认展示项目封面；为 false 时概述后直接进入正文。 */
  showCover?: boolean
  /** 按章节绑定标题、正文与配图，页面与聊天共用。 */
  sections?: ProjectDetailSection[]
  /** 段落之后：结构化职责说明（引言 + 列表 + 可选嵌套小标题） */
  responsibilities?: ProjectDetailResponsibilities
  /** 职责说明之后、要点列表之前的补充段落 */
  afterResponsibilities?: string[]
  /** 段落之后、外链之前的要点列表（关键词加粗） */
  highlightBullets?: ProjectDetailHighlight[]
  /** 要点列表上方的小标题 */
  highlightBulletsIntro?: string
  /** 为 true 时要点列表渲染为有序列表（1. 2. 3.） */
  highlightBulletsOrdered?: boolean
  /** 要点列表之后、外链之前的一段补充说明 */
  afterHighlightBullets?: string
  /** 可选外链，展示为「查看站点」类 CTA */
  externalUrl?: string
  /** 详情页画廊，可为封面与其它作品图组合 */
  gallery: ProjectGalleryItem[]
}

export const DATABASE_OPS_PROTOTYPE_URL = 'https://oah5w3.axshare.com/#id=og53tu&p=%E2%91%A0_%E9%80%89%E6%8B%A9%E6%BA%90%E7%AB%AF-%E6%96%B0%E5%BB%BA-ob%E6%96%87%E6%A1%A3&c=1'

const details: Record<string, {zh: ProjectDetailBlock }> = {
  Memory: {
    zh: {
      tags: ['记忆系统', 'Agent 友好', '产品设计'],
      paragraphs: [
        'seekdb M0 是面向 OpenClaw 一键部署的轻量级记忆插件产品。',
        '产品通过一键部署（基于 Skills）让 Agent 获得可检索、可复用的记忆能力，相比原生方案响应更快、token 消耗更低；同时内置经验自动提取与多轮验证机制，驱动 Agent 持续进化。',
        '我作为产品设计师负责：',
      ],
      highlightBullets: [
        {
          keyword: '产品设计创新探索',
          text: '设计基于 Skills 的一键部署流程方案，让 Agent 零配置启用记忆能力；设计「 OpenClaw 工作经验自动提取 → 多轮验证 → 反馈优化」的闭环机制，驱动 Agent 持续进化。',
        },
        {
          keyword: '设计与前端交付',
          text: '独立完成产品官网与记忆管理后台的视觉设计、内容规划和前端代码；结合 AI 辅助开发，使用 Skill 与组件库完成页面和组件实现，在 2 周内完成从设计到上线的交付。',
        },
      ],
      afterHighlightBullets:
        '产品在两周内快速孵化落地，目前已进入公测阶段、正在启动商业化规划。',
      externalUrl: 'https://m0.seekdb.ai/',
      gallery: [
        { src: '/images/memory-m0-admin.gif', caption: '记忆管理交互' },
        { src: '/images/memory-m0-experience-flow.png', caption: '经验沉淀逻辑' },
      ],
    },
  },
  text2sql: {
    "zh": {
      "showCover": false,
      "tags": [
        "产品设计",
        "AI 交互",
        "复杂流程设计"
      ],
      "paragraphs": [],
      "gallery": [],
      "sections": [
        {
          "id": "context",
          "title": "项目背景",
          "paragraphs": [
            "Text2SQL 面向在编辑器中编写和修改 SQL 的数据库开发者，通过自然语言辅助生成、纠错、改写与格式化，目标是降低将查询需求转成代码、再反复调整的成本。",
            "我主导产品设计，通过 Dify 搭建工作流，探索技术实现；同时基于 BIRD 用例评估候选模型的 SQL 与执行结果，结合效果和成本完成选型。"
          ],
          "images": []
        },
        {
          id: 'workflow-exploration',
          title: '工作流探索',
          paragraphs: [
            '尝试用 Dify 搭建 Text2SQL Agent 工作流，探索从自然语言需求到 SQL 生成的实现路径。',
          ],
          workflow: {
            title: '单次请求的 SQL 生成流程',
            limitation: { title: '主要局限：', body: '缺少多轮澄清与连续修改。信息不足时，用户需要补全需求后重新输入；对结果不满意时，也无法沿着当前回答继续调整，只能重新发起请求。' },
            steps: [
              { title: '输入需求', body: '输入自然语言，发起一次 SQL 生成请求。' },
              { title: '信息抽取', body: '提取目标字段、条件字段、表名与问句骨架。',
                branch: { title: '需要澄清 → 重新输入', body: '本版本不支持多轮澄清。信息不足时，用户需补全需求并重新提交。' } },
              { title: '表与样例召回', body: '用字段和表名检索相关表 DDL，用问句骨架检索相似 SQL 样例。' },
              { title: '组装 Prompt', body: '将召回的表 DDL、样例及 SQL 方言要求填入提示词模板。' },
              { title: '生成并返回 SQL', body: '将原始需求与组装后的提示词交给模型，返回生成的 SQL。' },
              { title: '接受或不接受', body: '用户决定是否采用结果，无法继续追问修改本次回答。' },
            ],
          },
          images: [],
        },
        {
          "id": "contextual-entry",
          "title": "交互设计策略",
          "legacyIds": [
            "task-commands",
            "generation-feedback",
            "result-review"
          ],
          "paragraphs": [
            "重点关注问答前、问答中、问答后三个阶段体验。第一版通过代码注释的形式发起提问，容易混淆注释与 AI 指令、生成结果又与原代码重叠。",
            "因此重构了第二版方案，在 SQL 编辑器中引入嵌入式对话，让用户通过选区和任务指令明确要改哪段代码、怎么改，生成时可随时终止，并用差异视图区分原代码与 AI 的改动，解决第一版问题。"
          ],
          "subsections": [
            {
              "id": "before",
              "imagesLayout": "row",
              "title": "问答前",
              "layout": "text-image",
              "paragraphs": [],
              "listItems": [
                [
                  {
                    "text": "Before：",
                    "bold": true
                  },
                  {
                    "text": "通过暗提示、引导用户输入注释符号，写下问题后即可发送。代码注释和 AI 指令共用一种写法，容易混淆。"
                  }
                ],
                [
                  {
                    "text": "After：",
                    "bold": true
                  },
                  {
                    "text": "就近编辑：",
                    "bold": true
                  },
                  {
                    "text": "用户可在光标附近唤起嵌入式对话框，对照当前代码描述需求。\n"
                  },
                  {
                    "text": "明确对象和意图：",
                    "bold": true
                  },
                  {
                    "text": "选中代码片段，指定 AI 要处理的范围。选择生成、纠错、改写或格式化任务，明确希望 AI 执行的操作。"
                  }
                ]
              ],
              "images": [
                {
                  "src": "/images/text2sql-interaction-design.png",
                  "caption": "早期稿局部：输入框位于选中 SQL 的上方，描述需求时仍保留代码参照。",
                  "sourceRegion": {
                    "x": 3210,
                    "y": 1540,
                    "width": 1530,
                    "height": 660,
                    "sourceWidth": 14000,
                    "sourceHeight": 5120
                  },
                  "hideCaption": true
                },
                {
                  "src": "/images/text2sql-interaction-design.png",
                  "caption": "早期稿局部：四类任务作为输入辅助；选中后以标签回显，仍由用户补充具体需求。",
                  "sourceRegion": {
                    "x": 5820,
                    "y": 380,
                    "width": 1500,
                    "height": 760,
                    "sourceWidth": 14000,
                    "sourceHeight": 5120
                  },
                  "hideCaption": true
                }
              ]
            },
            {
              "id": "during",
              "title": "问答中",
              "layout": "text-image",
              "paragraphs": [],
              "listItems": [
                [
                  {
                    "text": "Before：",
                    "bold": true
                  },
                  {
                    "text": "代码区用浅色文字提示「正在生成」。"
                  }
                ],
                [
                  {
                    "text": "After：",
                    "bold": true
                  },
                  {
                    "text": "让生成过程可控：",
                    "bold": true
                  },
                  {
                    "text": "嵌入式面板中提示状态，支持终止任务。"
                  }
                ]
              ],
              "images": [
                {
                  "src": "/images/text2sql-interaction-design.png",
                  "caption": "早期稿局部：生成状态与终止按钮位于同一输入区域，等待和退出保持连续。",
                  "sourceRegion": {
                    "x": 8730,
                    "y": 380,
                    "width": 1530,
                    "height": 610,
                    "sourceWidth": 14000,
                    "sourceHeight": 5120
                  },
                  "hideCaption": true
                }
              ]
            },
            {
              "id": "after",
              "title": "问答后",
              "layout": "text-image",
              "paragraphs": [],
              "listItems": [
                [
                  {
                    "text": "Before：",
                    "bold": true
                  },
                  {
                    "text": "生成的 SQL 直接显示在代码区，和用户写的代码重叠，难以区分。"
                  }
                ],
                [
                  {
                    "text": "After：",
                    "bold": true
                  },
                  {
                    "text": "用户检查确认：",
                    "bold": true
                  },
                  {
                    "text": "通过差异视图区分新增、删除和未改动的代码，用户核对后选择接受或不接受。"
                  }
                ]
              ],
              "images": [
                {
                  "src": "/images/text2sql-interaction-design.png",
                  "caption": "结果方案探索：删除、新增与未变化代码分开呈现，接受或忽略由用户决定。原稿此部分标注为「待定」。",
                  "sourceRegion": {
                    "x": 11430,
                    "y": 380,
                    "width": 2200,
                    "height": 780,
                    "sourceWidth": 14000,
                    "sourceHeight": 5120
                  },
                  "hideCaption": true
                }
              ]
            }
          ],
          "images": []
        },
        {
          "id": "model-evaluation",
          "title": "模型评估选型",
          "paragraphs": [
            "我基于 BIRD 用例评估候选模型，从生成 SQL 与实际执行结果两个维度计分，结合模型效果与成本，为 Text2SQL 选型提供依据。"
          ],
          "subsections": [
            {
              "id": "evaluation-conditions",
              "title": "建立可比较的评估条件",
              "paragraphs": [
                [
                  { "text": "使用同一批 500 条用例，分别评估 SQL 是否符合查询要求、执行结果是否正确，以两个维度的" },
                  {
                    "text": "得分",
                    "definitionTitle": "计分规则",
                    "definitionFormat": "formula",
                    "definition": "单例得分 = SQL 质量分 + 结果分\n\nSQL 质量分 = 满足项数 × 10\n检查项：表字段、关联关系、筛选条件、聚合与排序，共 4 项，按逻辑判断，不要求写法一致。\n\n结果分 = 60（与参考结果一致）\n结果分 = 0（不一致或执行失败）\n\n综合得分 = ∑ 单例得分 ÷ 500\n结果准确率 = 正确用例数 ÷ 500 × 100%"
                  },
                  { "text": "比较候选模型。" }
                ]
              ]
            },
            {
              "id": "evaluation-failures",
              "title": "从失败用例判断能力边界",
              "paragraphs": [
                "对照问题、SQL 与执行结果，区分语句错误和结果偏差，判断需要人工核查的场景与后续优化方向。"
              ]
            },
            {
              "id": "evaluation-selection",
              "title": "综合效果和成本进行选型",
              "paragraphs": [
                "综合评估表现与调用成本，最终选择 Qwen-Max，实际业务场景中的效果继续验证。"
              ]
            }
          ],
          "images": []
        }
      ],
      "hideOverviewMedia": false
    }
  },
  'workflow-editor': {
  "zh": {
    "showCover": false,
    "tags": [
      "从 0 到 1",
      "任务编排",
      "复杂交互"
    ],
    "paragraphs": [],
    "gallery": [],
    "sections": [
      {
        "id": "context",
        "legacyIds": [
          "users-and-scope",
          "design-principles"
        ],
        "title": "项目背景",
        "paragraphs": [
          "面向数据开发者，从 0 到 1 搭建 OceanBase AP（分析型）数据库的任务流编辑器，编排数据迁移、清洗与加工任务，产出报表所需数据。"
        ],
        "table": {
          "columns": [
            "我的职责",
            "产品阶段",
            "设计目标"
          ],
          "rows": [
            {
              "id": "workflow-background-summary",
              "cells": [
                "负责画布、节点与连线交互\n通过竞品研究确定首版方案",
                "从 0 到 1 搭建\n基础能力已上线",
                "满足基础任务编排场景\n为开发者提供灵活的交互体验"
              ]
            }
          ]
        },
        "images": []
      },
      {
        "id": "why-workflow-editor",
        "legacyIds": [
          "task-scenario",
          "task-scenario-workflow-overview-title"
        ],
        "title": "为什么是任务流编辑器",
        "paragraphs": [
          "制作经营报表，需要将订单与商品数据迁入数据库，再经过清洗、关联和汇总。任务流编辑器将各任务及执行依赖可视化，支持参数配置，并通过定时执行减少重复操作。"
        ],
        "subsections": [
          {
            "id": "workflow-overview",
            "title": "任务流全貌",
            "hideTitle": true,
            "paragraphs": [],
            "screenshotPlaceholder": "任务流编辑器全貌：展示多个任务节点、执行先后依赖与画布操作区；使用实际界面，示例任务需标注为模拟数据。"
          }
        ],
        "images": []
      },
      {
        "id": "core-problems",
        "title": "核心设计问题",
        "paragraphs": [
          "从创建任务、配置参数到编排与执行，设计重点是让节点关系清晰、操作对象明确、异常容易定位。"
        ],
        "table": {
          "columns": [
            "设计问题",
            "关注点"
          ],
          "rows": [
            {
              "id": "organize",
              "cells": [
                "节点如何组织",
                "既允许自由编排\n又让执行顺序更清晰"
              ]
            },
            {
              "id": "configure",
              "cells": [
                "操作如何明确",
                "用户需要知道正在\n配置哪个节点或流程"
              ]
            },
            {
              "id": "inspect",
              "cells": [
                "执行如何查看",
                "明确不同节点的状态\n快速查看异常节点"
              ]
            }
          ]
        },
        "images": []
      },
      {
        "id": "design-improvements",
        "legacyIds": [
          "canvas",
          "layout",
          "canvas-navigation",
          "canvas-navigation-canvas-title"
        ],
        "title": "节点如何组织",
        "paragraphs": [
          "自由编排容易让节点分散，固定位置又会限制调整。采用自由布局与自动整理，兼顾编辑灵活性和流程可读性。"
        ],
        "images": [],
        "subsections": [
          {
            "id": "layout",
            "title": "布局方式",
            "paragraphs": [
              "节点位置用于组织画布，连线表达执行依赖。自由布局支持局部调整，自动布局帮助整理整体结构。"
            ],
            "images": [],
            "table": {
              "columns": [
                "布局方式",
                "说明与取舍"
              ],
              "rows": [
                {
                  "id": "free",
                  "cells": [
                    "自由布局",
                    "节点可自由放置，便于调整局部结构，但需要整理画布。"
                  ],
                  "illustration": {
                    "src": "/images/workflow-layout/free.svg",
                    "caption": "自由布局：按原稿重绘的布局示意",
                    "hideCaption": true
                  },
                  "decision": "selected"
                },
                {
                  "id": "automatic",
                  "cells": [
                    "自动布局",
                    "补充自动布局，按任务依赖整理分散节点，让流程更易读。"
                  ],
                  "illustration": {
                    "src": "/images/workflow-layout/automatic.svg",
                    "caption": "自动布局：按原稿重绘的布局示意",
                    "hideCaption": true
                  },
                  "decision": "selected"
                },
                {
                  "id": "grid",
                  "cells": [
                    "网格布局",
                    "网格对齐更整齐，但会约束节点位置。"
                  ],
                  "illustration": {
                    "src": "/images/workflow-layout/grid.svg",
                    "caption": "网格布局：按原稿重绘的布局示意",
                    "hideCaption": true
                  },
                  "decision": "excluded"
                },
                {
                  "id": "fixed",
                  "cells": [
                    "固定布局",
                    "位置统一，但难以灵活表达多样的任务关系。"
                  ],
                  "illustration": {
                    "src": "/images/workflow-layout/fixed.svg",
                    "caption": "固定布局：按原稿重绘的布局示意",
                    "hideCaption": true
                  },
                  "decision": "excluded"
                }
              ],
              "mergeDescriptions": true
            }
          },
          {
            "id": "canvas",
            "title": "画布操作",
            "paragraphs": [
              "缩小查看整体依赖，放大编辑局部节点；提供按钮、滚轮、触控板和快捷键，适配不同操作习惯。"
            ],
            "images": [],
            "table": {
              "columns": [
                "操作方式",
                "说明"
              ],
              "rows": [
                {
                  "id": "buttons",
                  "cells": [
                    "放大缩小按钮",
                    "点击加减按钮，按固定步长放大或缩小画布。"
                  ],
                  "illustration": {
                    "src": "/images/workflow-editor-design-article.png",
                    "caption": "放大缩小按钮示意",
                    "hideCaption": true,
                    "sourceRegion": {
                      "x": 452,
                      "y": 2496,
                      "width": 175,
                      "height": 65,
                      "sourceWidth": 892,
                      "sourceHeight": 6000
                    }
                  }
                },
                {
                  "id": "wheel",
                  "cells": [
                    "滚轮滑动",
                    "滚动鼠标滚轮缩放画布，与画布平移操作区分。"
                  ],
                  "illustration": {
                    "src": "/images/workflow-editor-design-article.png",
                    "caption": "滚轮滑动示意",
                    "hideCaption": true,
                    "sourceRegion": {
                      "x": 452,
                      "y": 2575,
                      "width": 175,
                      "height": 65,
                      "sourceWidth": 892,
                      "sourceHeight": 6000
                    }
                  }
                },
                {
                  "id": "trackpad",
                  "cells": [
                    "触控板双指",
                    "双指捏合或张开，缩放画布，延续熟悉的触控手势。"
                  ],
                  "illustration": {
                    "src": "/images/workflow-editor-design-article.png",
                    "caption": "触控板双指示意",
                    "hideCaption": true,
                    "sourceRegion": {
                      "x": 452,
                      "y": 2654,
                      "width": 175,
                      "height": 65,
                      "sourceWidth": 892,
                      "sourceHeight": 6000
                    }
                  }
                },
                {
                  "id": "shortcuts",
                  "cells": [
                    "快捷键",
                    "通过组合键缩放画布，加入 Shift 以区别于浏览器缩放。"
                  ],
                  "illustration": {
                    "src": "/images/workflow-editor-design-article.png",
                    "caption": "快捷键示意",
                    "hideCaption": true,
                    "sourceRegion": {
                      "x": 452,
                      "y": 2733,
                      "width": 175,
                      "height": 65,
                      "sourceWidth": 892,
                      "sourceHeight": 6000
                    }
                  }
                }
              ],
              "mergeDescriptions": true
            }
          }
        ]
      },
      {
        "id": "configuration-and-status",
        "title": "操作如何明确",
        "paragraphs": [
          "节点参数决定任务做什么，连线决定执行先后。分别突出选中的节点与连线，让用户明确正在修改的对象。"
        ],
        "subsections": [
          {
            "id": "task-configuration",
            "title": "节点配置",
            "paragraphs": [
              "默认展示摘要，悬停提示操作位置，选中后高亮节点并展示对应参数。"
            ],
            "table": {
              "columns": [
                "节点状态",
                "反馈规则"
              ],
              "rows": [
                {
                  "id": "default",
                  "cells": [
                    "默认",
                    "保留任务名称与配置摘要，便于浏览流程"
                  ]
                },
                {
                  "id": "hover",
                  "cells": [
                    "悬停",
                    "突出当前节点，显示上下连接点"
                  ]
                },
                {
                  "id": "selected",
                  "cells": [
                    "选中",
                    "高亮节点，侧边展示参数详情"
                  ]
                }
              ]
            }
          },
          {
            "id": "nodes-and-connections",
            "title": "连线操作",
            "paragraphs": [
              "通过拖拽、吸附、选中与重连反馈，明确连接目标和正在调整的依赖。"
            ],
            "images": [],
            "table": {
              "columns": [
                "交互状态",
                "反馈规则"
              ],
              "rows": [
                {
                  "id": "drag",
                  "cells": [
                    "拖拽",
                    "拖拽过程中显示连接虚线，反馈当前连接方向。"
                  ],
                  "illustration": {
                    "src": "/images/workflow-editor-design-article.png",
                    "caption": "拖拽示意",
                    "hideCaption": true,
                    "sourceRegion": {
                      "x": 343,
                      "y": 4846,
                      "width": 236,
                      "height": 71,
                      "sourceWidth": 892,
                      "sourceHeight": 6000
                    }
                  }
                },
                {
                  "id": "snap",
                  "cells": [
                    "吸附",
                    "靠近上游或下游的连接桩时吸附，提示可连接目标。"
                  ],
                  "illustration": {
                    "src": "/images/workflow-editor-design-article.png",
                    "caption": "吸附示意",
                    "hideCaption": true,
                    "sourceRegion": {
                      "x": 343,
                      "y": 4942,
                      "width": 236,
                      "height": 94,
                      "sourceWidth": 892,
                      "sourceHeight": 6000
                    }
                  }
                },
                {
                  "id": "line-selected",
                  "cells": [
                    "连接线选中态",
                    "连接线突出显示，明确当前操作对象。"
                  ],
                  "illustration": {
                    "src": "/images/workflow-editor-design-article.png",
                    "caption": "连接线选中态示意",
                    "hideCaption": true,
                    "sourceRegion": {
                      "x": 343,
                      "y": 5061,
                      "width": 236,
                      "height": 82,
                      "sourceWidth": 892,
                      "sourceHeight": 6000
                    }
                  }
                },
                {
                  "id": "reconnect",
                  "cells": [
                    "重新连接",
                    "拖拽连接桩调整已有关系，过程中连接线变为虚线。"
                  ],
                  "illustration": {
                    "src": "/images/workflow-editor-design-article.png",
                    "caption": "重新连接示意",
                    "hideCaption": true,
                    "sourceRegion": {
                      "x": 343,
                      "y": 5257,
                      "width": 236,
                      "height": 82,
                      "sourceWidth": 892,
                      "sourceHeight": 6000
                    }
                  }
                }
              ],
              "mergeDescriptions": true
            }
          }
        ],
        "images": [],
        "legacyIds": [
          "nodes-and-connections",
          "design-improvements-nodes-and-connections-title"
        ]
      },
      {
        "id": "execution-status",
        "legacyIds": [
          "configuration-and-status-task-status-title",
          "delivery-and-next",
          "design-notes",
          "execution-status-failed-task-title"
        ],
        "title": "执行如何查看",
        "paragraphs": [
          "先从流程中识别异常节点，再查看任务详情，将排查范围收敛到具体任务。"
        ],
        "subsections": [
          {
            "id": "task-status",
            "title": "执行状态",
            "paragraphs": [
              "用加载图标表示执行中，用红色警示突出失败，区分运行状态与编辑选中态。",
              [
                {
                  "text": "•　"
                },
                {
                  "text": "异常定位：",
                  "bold": true
                },
                {
                  "text": "选中失败节点，查看错误原因与输入信息。"
                }
              ]
            ],
            "table": {
              "columns": [
                "执行状态"
              ],
              "rows": [
                {
                  "id": "pending",
                  "cells": [
                    "待执行"
                  ]
                },
                {
                  "id": "running",
                  "cells": [
                    "执行中"
                  ]
                },
                {
                  "id": "completed",
                  "cells": [
                    "已完成"
                  ]
                },
                {
                  "id": "failed",
                  "cells": [
                    "失败"
                  ]
                }
              ]
            }
          }
        ],
        "images": []
      }
    ]
  }
},

  'design-token': {
    zh: { showCover: false, tags: ['设计系统'], paragraphs: ['内容准备中。'], gallery: [] },
  },
  skills: {
    zh: {
      showCover: false,
      tags: ['设计工程', 'Skills'],
      paragraphs: ['将组件用法、工程安装与交互约束整理为 Skill，结合组件库应用于 Data Agent、记忆插件及官网开发，交付页面与组件代码。'],
      gallery: [
        { src: '/images/aidesignsystem-skill-exploration.jpg', caption: 'Skill 探索' },
        { src: '/images/aidesignsystem-design-agent.jpg', caption: '设计 Agent 搭建' },
      ],
    },
  },
  'design-md': {
    zh: { showCover: false, tags: ['设计规范'], paragraphs: ['内容准备中。'], gallery: [] },
  },
  databaseops: {
    zh: {
      showCover: false,
      tags: ['2023.01-2024.06', '自助体验', '用户地图', '数据埋点'],
      paragraphs: [],
      sections: [
        {
          "id": "design-goals",
          placement: 'overview',
          hideTitle: true,
          "title": "背景和目标",
          paragraphs: [
            'OceanBase 数据库运维平台支持企业完成数据库配置与运维。随着业务向中小企业和海外市场拓展，平台需要帮助用户自主完成试用与核心任务，促进付费转化，并降低技术支持成本。',
            '我作为主设计师，负责全链路自助体验的问题洞察，并聚焦数据迁移链路中的关键卡点，推进交互流程优化。',
          ],
          table: {
            columns: ['项目', '说明'],
            rows: [
              { id: 'target-users', cells: ['目标用户', '有数据库运维基础、首次试用的新用户'] },
              { id: 'design-goal', cells: ['设计目标', '提升数据迁移环节的任务自助率'] },
              { id: 'success-metrics', cells: ['衡量标准', '任务完成率(80%) & 耗时(5min)'] },
            ],
          },
          "images": []
        },
        {
          id: 'diagnosis',
          title: '全链路体验诊断',
          paragraphs: [],
          subsections: [
            {
              id: 'target-users',
              title: '1. 目标用户',
              hideTitle: true,
              paragraphs: ['面向中小企业和海外市场的自助使用需求，梳理从产品了解到付费使用的完整链路，识别三个关键阶段的体验问题。'],
            },
            {
              id: 'journey-map',
              title: '2. 体验地图',
              hideTitle: true,
              paragraphs: [],
              listItems: [
                [
                  { text: '官网了解：', bold: true },
                  { text: '产品信息与试用入口不清晰，用户难以快速了解产品并进入试用；' },
                ],
                [
                  { text: '试用下单：', bold: true },
                  { text: '流程衔接不畅、配置门槛高，用户难以顺利完成从申请到开通的准备过程；' },
                ],
                [
                  { text: '数据迁移：', bold: true },
                  { text: '任务创建流程易中断，对象配置理解成本高，影响用户自助完成任务的成功率与操作效率。' },
                ],
              ],
              images: [{ src: '/images/databaseops-ux-map.jpg', caption: '用户体验地图' }],
            },
          ],
          images: [],
        },
        {
          id: 'migration-analysis',
          title: '迁移卡点定位',
          paragraphs: [],
          subsections: [
            {
              id: 'instrumentation',
              mediaFirst: true,
              title: '1. 问题具体细化定位',
              paragraphs: ['结合原有创建流程分析、竞品分析与一线 SA 访谈，进一步归纳影响用户自助完成任务的两类关键问题：'],
              listItems: [
                [
                  { text: '创建流程易中断', bold: true },
                  { text: '数据源准备与账号授权需要离开当前流程，返回后需重复配置，增加任务中断与放弃的风险。' },
                ],
                [
                  { text: '对象配置理解成本高', bold: true },
                  { text: '迁移对象选择依赖通配规则，过滤与汇聚操作缺少有效引导，增加文档查阅与操作试错成本。' },
                ],
              ],
              funnel: getDatabaseOpsFunnel('zh'),
              imagesLayout: 'row',
              images: [
                { src: '/images/databaseops-source-selection.png', caption: '原流程：选择数据源' },
                { src: '/images/databaseops-migration-scope.png', caption: '原流程：选择迁移范围' },
              ],
            },
          ],
          images: [],
        },
        {
          id: 'design-opportunities',
          title: '设计机会',
          paragraphs: ['基于前述卡点，将设计目标转化为具体的设计策略、衡量指标与优化思路。'],
          table: {
            columns: ['设计策略', '优化思路', '衡量指标'],
            rows: [
              { id: 'shorten-creation', cells: ['串联核心步骤', '将数据源准备、配置保存与帮助引导纳入创建流程', '任务完成率'] },
              { id: 'object-selection', cells: ['优化选择对象', '提供分层选择方式，降低规则配置与过滤操作成本', '任务耗时'] },
            ],
          },
          images: [],
        },
        {
          id: 'interaction',
          title: '优化一：串联核心步骤',
          paragraphs: [],
          subsections: [
            {
              id: 'continuous-setup',
              prototypeEmbed: { url: 'https://oah5w3.axshare.com/#id=hlu8jh&p=%E2%91%A0_%E9%80%89%E6%8B%A9%E7%9B%AE%E6%A0%87%E7%AB%AF-%E6%96%B0%E5%BB%BA-ob%E6%96%87%E6%A1%A3&c=1&sc=1', title: '迁移创建流程交互原型' },
              hideTitle: true,
              title: '1. 串联任务步骤，在操作卡点提供引导',
              paragraphs: [
                '弱化创建项目、预检查等可由系统完成的步骤，让用户聚焦“连接数据源（源端与目标端）→ 设置迁移类型 → 选择迁移对象”的核心任务链路。同时将数据源准备、配置保存与复用、帮助查阅（白名单配置、账号授权等）整合至当前流程，降低流程中断与重复配置成本。',
              ],
              table: {
                columns: ['设计重点', '原有卡点', '优化处理'],
                rows: [
                  { id: 'in-flow-source', cells: ['流程内准备数据源', '选择数据源时，仍需离开创建流程准备连接信息。', '在当前步骤提供「已有数据源 / 新建数据源」，将数据源准备纳入任务链路。'] },
                  { id: 'save-source', cells: ['保存配置供后续复用', '数据源信息需要重复填写，增加重新配置的成本。', '提供「保存」，填写名称与备注，便于后续通过已有数据源复用配置。'] },
                  { id: 'contextual-help', cells: ['配置与引导并置', '权限要求与连接限制分散，用户需反复查找文档。', '嵌入限制条件、账号授权与注意事项等帮助内容，支持即时查阅。'] },
                ],
              },
              comparison: {
                id: 'stepper-design',
                title: '步骤条组件优化',
                description: '任务结构与进度呈现',
                paragraphs: ['为让任务结构与进度保持清晰，并给表单配置和帮助文档留出更多空间，我从进度识别和空间占用两个维度对比了横向与纵向步骤条。'],
                options: [
                  {
                    id: 'horizontal-stepper',
                    title: '横向步骤条：条形节点',
                    paragraphs: [],
                    listItems: [
                      '纵向空间占用较少，符合自上而下的阅读顺序。',
                      '步骤数量或名称长度增加时易换行，对可用横向空间要求较高。',
                    ],
                    images: [{ src: '/images/databaseops-stepper-horizontal.gif', caption: '' }],
                  },
                  {
                    id: 'vertical-stepper',
                    title: '纵向步骤条：点状节点',
                    paragraphs: [],
                    listItems: [
                      '进度与内容分区清晰，便于聚焦当前任务。',
                      '占用横向空间，窄屏需调整布局；需强化步骤状态以区别普通导航。',
                    ],
                    images: [{ src: '/images/databaseops-stepper-vertical.gif', caption: '' }],
                  },
                ],
              },
            },
          ],
          images: [],
        },
        {
          id: 'object-selection',
          title: '优化二：重构对象选择交互',
          paragraphs: [
                '原流程仅依赖编写通配规则，用户需掌握规则语法后才能选择迁移对象，增加了理解与操作成本。因此，根据已有数据范围清单及用户对规则熟悉程度和习惯，提供三种选择方式：直接勾选降低使用门槛，白屏规则配置与文件导入支持批量操作。',
              ],
          subsections: [
            {
              id: 'structured-object-selection',
              prototypeEmbed: { url: 'https://oah5w3.axshare.com/#id=fm7s0q&p=%E2%91%A0_%E8%A7%84%E5%88%99%E5%8C%B9%E9%85%8D&c=1&sc=1', title: '对象选择交互原型' },
              mediaFirst: true,
              hideTitle: true,
              title: '2. 分层组织对象选择，兼顾不同经验的用户',
              paragraphs: [],
              table: {
                columns: ['交互方式', '适用用户与场景', '设计处理'],
                rows: [
                  { id: 'transfer-selection', cells: ['穿梭框勾选', '面向不熟悉规则语法、需要逐项确认迁移对象的用户，', '通过浏览、勾选源端对象并移入已选列表，直观看到迁移范围，无需先学习通配规则。'] },
                  { id: 'visual-rules', cells: ['白屏规则配置', '面向了解匹配逻辑、需要按命名规则批量选择对象的用户，', '通过表单配置匹配与排除条件，减少逐项勾选和在编辑器中手写规则的负担。'] },
                  { id: 'file-import', cells: ['文件导入', '面向已有迁移对象清单、需要批量复用配置的用户，', '通过上传包含源端与目标端映射关系的文件导入对象，减少重复选择与录入，降低遗漏和配置不一致的风险。'] },
                ],
              },

            },
            {
              id: 'rule-filter-component',
              hideTitle: true,
              title: '规则选择组件',
              paragraphs: ['除了选择数据库对象，迁移任务还需要进一步配置数据过滤条件。由此沉淀规则选择组件，将字段、运算符与取值组织为可视化条件，支持“且 / 或”逻辑切换与条件分组，便于表达复杂筛选规则。'],
              imagesDisclosure: '规则选择组件',
              images: [{ src: '/images/databaseops-rule-filter-component.png', caption: '数据过滤：条件组合、规则嵌套与交互规范' }],
            },
          ],
          images: [],
        },
        {
          id: 'outcomes',
          title: '验证结果',
          paragraphs: [[{ text: '通过' }, { text: '原型', href: DATABASE_OPS_PROTOTYPE_URL }, { text: '用户测试验证迁移创建流程，并通过数据埋点观察上线后的任务完成情况。' }]],
          subsections: [
            {
              id: 'post-release-measurement',
              hideTitle: true,
              title: '验证结果',
              paragraphs: [],
              listItems: [
                [{ text: '迁移任务创建完成率在优化前为 ' }, { text: '16.8%', bold: true }, { text: '，优化后新用户为 ' }, { text: '75%', bold: true }, { text: '。两次埋点统计的时间窗口和用户群不同，无法直接计算提升幅度。' }],
                '任务耗时受其他因素影响，未达到预期目标；目标用户对对象选择交互给予正向反馈。',
              ],
            },
          ],
          images: [],
        },
      ],
      gallery: [],
    },
  },
  datadevelop: {
    zh: {
      tags: ['开发者工具', '交互设计', '体验优化'],
      paragraphs: [],
      sections: [
        {
          id: 'context',
          legacyIds: ['responsibilities'],
          title: '项目背景',
          paragraphs: [
            '随着功能持续增加，SQL 编辑器的布局与操作方式需要进一步梳理。结合开发者访谈和可用性测试，聚焦高频操作中的体验问题，持续优化 SQL 编写、查询与结果查看体验。',
            '我负责体验问题梳理、交互与界面设计、规范整理，并配合研发推进方案落地。',
          ],
          images: [],
        },
        {
          id: 'design-improvements',
          legacyIds: ['project-gallery'],
          title: '设计优化',
          paragraphs: [],
          subsections: [
            {
              id: 'editor-layout',
              title: '编辑器布局',
              paragraphs: ['梳理功能入口与内容区域，明确 SQL 编辑、执行操作和查询结果之间的信息层级，让日常开发任务有清晰的操作路径。'],
              images: [{ src: '/images/datadevelop-sql-editor.jpg', caption: 'SQL 编辑器布局' }],
            },
            {
              id: 'data-table',
              title: '数据表格交互',
              paragraphs: ['围绕查询结果的查看与数据操作，整理表格的交互规则，统一操作方式、状态与反馈，减少不同场景下的理解成本。'],
              images: [{ src: '/images/datadevelop-table-spec.jpg', caption: '数据表格重构交互细节' }],
            },
            {
              id: 'dark-mode',
              title: '暗黑模式',
              paragraphs: ['统一编辑器与数据表格的深色视觉规则，梳理背景、文字与状态色的层级，关注代码、数据和操作反馈的可读性。'],
              images: [{ src: '/images/datadevelop-darkmode.jpg', caption: '暗黑模式' }],
            },
            {
              id: 'intelligent-assistance',
              title: '智能辅助',
              paragraphs: [
                '将 AI 辅助融入 SQL 编辑场景，通过自然语言表达需求，辅助 SQL 编写与修改。设计围绕就近发起、任务指令和生成结果的处理展开，具体方案在独立案例中介绍。',
                [{ text: '查看 Text2SQL 项目', href: '/project/text2sql', appearance: 'button' }],
              ],
            },
          ],
          images: [],
        },
        {
          id: 'project-summary',
          title: '项目小结',
          paragraphs: ['围绕编辑器布局、数据表格与暗黑模式形成设计方案与交互规范，并结合用户反馈持续迭代；智能辅助作为 SQL 开发体验的延伸，在 Text2SQL 项目中进一步展开。'],
          images: [],
        },
      ],
      gallery: [],
    },
  },
  agentops: {
  "zh": {
    "tags": [
      "Agent 可观测",
      "产品孵化",
      "AI 交互设计"
    ],
    "overviewFacts": [
      {
        "label": "目标用户",
        "value": "内部参与 Agent 排查的\n研发与平台人员"
      },
      {
        "label": "主要职责",
        "value": "能力规划、需求拆解\n回放交互设计"
      },
      {
        "label": "设计挑战",
        "value": "让复杂执行过程易于理解\n同时保留排查所需细节"
      }
    ],
    "demoUrl": "https://aiops-phi.vercel.app/",
    "paragraphs": [],
    "showCover": false,
    "sections": [
      {
        "id": "project-origin",
        "title": "项目背景",
        "paragraphs": [
          "项目起源于 Data Agent 客户 POC 中的排查困难：Agent 执行异常后，仅凭最终回答难以判断原因。早期接入 OpenObserve 查看技术记录，但仍需手动串联信息，才能还原执行经过。",
          "随着多个内部 AI 应用出现类似需求，项目逐步扩展为跨应用的 Agent 可观测产品，支持从异常结果回溯执行过程、核查问题依据。"
        ],
        "images": [],
        "legacyIds": [
          "openobserve-learning",
          "shared-product-need",
          "product-preview",
          "project-gallery"
        ]
      },
      {
        "id": "decision-investigation-path",
        "title": "定位执行",
        "paragraphs": [
          "以“生成销售日报并定位退款波动”这一示例任务为例，任务未能完成最新数据查询，最终返回了上一周期摘要。排查从拓扑中的应用与 Agent 关系入手，先确定排查对象，再进入具体执行记录（Trace）。"
        ],
        "images": [],
        "subsections": [
          {
            "id": "design-decisions",
            "title": "设计取舍",
            "hideTitle": true,
            "layout": "text-image",
            "paragraphs": [
              [
                {
                  "text": "先看关系，缩小范围：",
                  "bold": true
                },
                {
                  "text": "拓扑展示应用、Agent 与模型、工具等节点的关联。选中 Agent 后突出相关节点，帮助用户聚焦排查对象，减少在无关信息之间切换。"
                }
              ],
              [
                {
                  "text": "从运行概况进入具体执行：",
                  "bold": true
                },
                {
                  "text": "节点详情集中展示调用、延时与异常 Trace，并提供追踪和日志入口。用户先观察运行情况，再核查具体记录；拓扑关系用于导航，异常原因仍需结合执行详情判断。"
                }
              ]
            ],
            "images": [
              {
                "src": "/images/agentops-topology.jpg",
                "hideCaption": true,
                "caption": "拓扑中的 Agent 节点详情展示调用、延时与异常 Trace，衔接追踪和日志核查。"
              }
            ]
          }
        ]
      },
      {
        "id": "decision-execution-structure",
        "title": "理解过程",
        "paragraphs": [
          "进入这条执行后，可以看到日报规划、SQL 生成、查询、重试和降级摘要等步骤。每个步骤对应一条 Span 记录。此时需要回答的是：失败发生在什么位置，前后还执行了什么？"
        ],
        "images": [],
        "subsections": [
          {
            "id": "design-decisions",
            "title": "设计取舍",
            "hideTitle": true,
            "layout": "text-image",
            "paragraphs": [
              [
                {
                  "text": "结构与耗时放在一起：",
                  "bold": true
                },
                {
                  "text": "默认 Trace 图将步骤树与时间轴并列，用层级说明调用关系，用时间条说明先后与耗时。用户可以沿着同一条记录，在整体过程和具体步骤之间切换。"
                }
              ],
              [
                {
                  "text": "完整信息与阅读负担之间的取舍：",
                  "bold": true
                },
                {
                  "text": "保留展开收起、展示层级和搜索入口，帮助用户控制关注范围；火焰图与拓扑图作为其他观察方式。当前界面仍有较多底层技术节点，如何让任务主线更突出，是需要继续验证的问题。"
                }
              ]
            ],
            "images": [
              {
                "src": "/images/agentops-execution-trace.jpg",
                "hideCaption": true,
                "caption": "Demo · Span 树、时间轴与展示层级，共同呈现一次执行内部的步骤关系。"
              }
            ]
          }
        ]
      },
      {
        "id": "decision-failure-context",
        "title": "核查异常",
        "paragraphs": [
          "在示例中选中失败的 sql.query 步骤，右侧展开详情，执行树和时间轴仍然保留。用户可以查看错误、属性、事件、链接，并进入相关日志。"
        ],
        "images": [],
        "subsections": [
          {
            "id": "design-decisions",
            "title": "设计取舍",
            "hideTitle": true,
            "layout": "text-image",
            "paragraphs": [
              [
                {
                  "text": "证据不脱离执行过程：",
                  "bold": true
                },
                {
                  "text": "详情在侧面展开，让用户查看局部依据时仍能对照前后步骤，避免离开链路后失去排查位置。"
                }
              ],
              [
                {
                  "text": "同时检查失败与后续影响：",
                  "bold": true
                },
                {
                  "text": "查询后的重试、快照读取与降级摘要仍在同一链路中。用户需要确认哪些步骤失败、后续使用了什么数据，以及最终返回了什么，不能仅凭“有输出”判断任务成功。"
                }
              ]
            ],
            "images": [
              {
                "src": "/images/agentops-error-inspector.jpg",
                "hideCaption": true,
                "caption": "Demo · 在执行上下文中查看错误详情，关联查询异常、重试与后续降级路径。"
              }
            ]
          }
        ]
      },
      {
        "id": "validation-and-datapilot",
        "title": "当前阶段",
        "paragraphs": [
          "目前已有产品 MVP，覆盖应用与 Agent 概览、执行筛选、步骤时间轴和详情核查，待内部验证。"
        ],
        "images": [],
        "legacyIds": [
          "customer-replay"
        ]
      }
    ],
    "gallery": []
  }
},
}

export function getProjectDetail(slug: string, locale: Locale): ProjectDetailBlock | undefined {
  if (slug === 'aidesignsystem') return getDesignEngineeringContent(locale)
  if (slug === 'dataagent') {
    const content = getDataPilotContent(locale)
    return {
      tags: content.tags,
      paragraphs: content.paragraphs,
      externalUrl: content.demoUrl,
      gallery: Object.values(content.parts).flatMap((part) => part.sections.flatMap((section) => section.images)),
    }
  }
  const row = details[slug]
  if (!row) return undefined
  return row.zh
}
