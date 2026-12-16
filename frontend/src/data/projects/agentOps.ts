import type { ProjectDetailBlock } from '../projectDetailTypes'

export const agentOpsDetail: ProjectDetailBlock = {
  tags: ['Agent 可观测', '产品孵化', 'AI 交互设计'],
  overviewFacts: [
    {
      label: '目标用户',
      value: '内部参与 Agent 排查的\n研发与平台人员'
    },
    {
      label: '主要职责',
      value: '能力规划、需求拆解\n回放交互设计'
    },
    {
      label: '设计挑战',
      value: '让复杂执行过程易于理解\n同时保留排查所需细节'
    }
  ],
  demoUrl: 'https://aiops-phi.vercel.app/',
  paragraphs: [],
  sections: [
    {
      id: 'project-origin',
      title: '项目背景',
      paragraphs: [
        '项目起源于 Data Agent 客户 POC 中的排查困难：Agent 执行异常后，仅凭最终回答难以判断原因。早期接入 OpenObserve 查看技术记录，但仍需手动串联信息，才能还原执行经过。',
        '随着多个内部 AI 应用出现类似需求，项目逐步扩展为跨应用的 Agent 可观测产品，支持从异常结果回溯执行过程、核查问题依据。'
      ],
      images: [],
      legacyIds: [
        'openobserve-learning',
        'shared-product-need',
        'product-preview',
        'project-gallery'
      ]
    },
    {
      id: 'decision-investigation-path',
      title: '定位执行',
      paragraphs: [
        '以“生成销售日报并定位退款波动”这一示例任务为例，任务未能完成最新数据查询，最终返回了上一周期摘要。排查从拓扑中的应用与 Agent 关系入手，先确定排查对象，再进入具体执行记录（Trace）。'
      ],
      images: [],
      subsections: [
        {
          id: 'design-decisions',
          title: '设计取舍',
          hideTitle: true,
          layout: 'text-image',
          paragraphs: [
            [
              {
                text: '先看关系，缩小范围：',
                bold: true
              },
              {
                text: '拓扑展示应用、Agent 与模型、工具等节点的关联。选中 Agent 后突出相关节点，帮助用户聚焦排查对象，减少在无关信息之间切换。'
              }
            ],
            [
              {
                text: '从运行概况进入具体执行：',
                bold: true
              },
              {
                text: '节点详情集中展示调用、延时与异常 Trace，并提供追踪和日志入口。用户先观察运行情况，再核查具体记录；拓扑关系用于导航，异常原因仍需结合执行详情判断。'
              }
            ]
          ],
          images: [
            {
              src: '/images/agentops-topology.jpg', previewSize: [1280, 720],
              hideCaption: true,
              caption: '拓扑中的 Agent 节点详情展示调用、延时与异常 Trace，衔接追踪和日志核查。'
            }
          ]
        }
      ]
    },
    {
      id: 'decision-execution-structure',
      title: '理解过程',
      paragraphs: [
        '进入这条执行后，可以看到日报规划、SQL 生成、查询、重试和降级摘要等步骤。每个步骤对应一条 Span 记录。此时需要回答的是：失败发生在什么位置，前后还执行了什么？'
      ],
      images: [],
      subsections: [
        {
          id: 'design-decisions',
          title: '设计取舍',
          hideTitle: true,
          layout: 'text-image',
          paragraphs: [
            [
              {
                text: '结构与耗时放在一起：',
                bold: true
              },
              {
                text: '默认 Trace 图将步骤树与时间轴并列，用层级说明调用关系，用时间条说明先后与耗时。用户可以沿着同一条记录，在整体过程和具体步骤之间切换。'
              }
            ],
            [
              {
                text: '完整信息与阅读负担之间的取舍：',
                bold: true
              },
              {
                text: '保留展开收起、展示层级和搜索入口，帮助用户控制关注范围；火焰图与拓扑图作为其他观察方式。当前界面仍有较多底层技术节点，如何让任务主线更突出，是需要继续验证的问题。'
              }
            ]
          ],
          images: [
            {
              src: '/images/agentops-execution-trace.jpg', previewSize: [1280, 720],
              hideCaption: true,
              caption: 'Demo · Span 树、时间轴与展示层级，共同呈现一次执行内部的步骤关系。'
            }
          ]
        }
      ]
    },
    {
      id: 'decision-failure-context',
      title: '核查异常',
      paragraphs: ['在示例中选中失败的 sql.query 步骤，右侧展开详情，执行树和时间轴仍然保留。用户可以查看错误、属性、事件、链接，并进入相关日志。'],
      images: [],
      subsections: [
        {
          id: 'design-decisions',
          title: '设计取舍',
          hideTitle: true,
          layout: 'text-image',
          paragraphs: [
            [
              {
                text: '证据不脱离执行过程：',
                bold: true
              },
              {
                text: '详情在侧面展开，让用户查看局部依据时仍能对照前后步骤，避免离开链路后失去排查位置。'
              }
            ],
            [
              {
                text: '同时检查失败与后续影响：',
                bold: true
              },
              {
                text: '查询后的重试、快照读取与降级摘要仍在同一链路中。用户需要确认哪些步骤失败、后续使用了什么数据，以及最终返回了什么，不能仅凭“有输出”判断任务成功。'
              }
            ]
          ],
          images: [
            {
              src: '/images/agentops-error-inspector.jpg', previewSize: [1280, 720],
              hideCaption: true,
              caption: 'Demo · 在执行上下文中查看错误详情，关联查询异常、重试与后续降级路径。'
            }
          ]
        }
      ]
    },
    {
      id: 'validation-and-datapilot',
      title: '当前阶段',
      paragraphs: ['目前已有产品 MVP，覆盖应用与 Agent 概览、执行筛选、步骤时间轴和详情核查，待内部验证。'],
      images: [],
      legacyIds: ['customer-replay']
    }
  ],
  gallery: []
}
