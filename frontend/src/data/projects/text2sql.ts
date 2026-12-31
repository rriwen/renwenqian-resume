import type { ProjectDetailBlock } from '../projectDetailTypes'

export const text2sqlDetail: ProjectDetailBlock = {
  tags: ['产品设计', 'AI 交互', '复杂流程设计'],
  overviewFacts: [
    { label: '我的职责', value: '主导产品设计\n用 Dify 搭建工作流，评估候选模型' },
    { label: '设计目标', value: '让开发者在编辑器里直接生成和修改 SQL' },
    { label: '我的成果', value: '设计嵌入式对话与代码差异视图\n用 500 条 BIRD 用例完成模型选型' },
  ],
  paragraphs: [],
  gallery: [],
  sections: [
    {
      id: 'context',
      title: '项目背景',
      paragraphs: [
        'Text2SQL 面向在编辑器中编写和修改 SQL 的数据库开发者，通过自然语言辅助生成、纠错、改写与格式化，目标是降低将查询需求转成代码、再反复调整的成本。',
        '我主导产品设计，通过 Dify 搭建工作流，探索技术实现；同时基于 BIRD 用例评估候选模型的 SQL 与执行结果，结合效果和成本完成选型。'
      ],
      images: []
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
      id: 'contextual-entry',
      title: '交互设计策略',
      legacyIds: ['task-commands', 'generation-feedback', 'result-review'],
      paragraphs: [
        '重点关注问答前、问答中、问答后三个阶段体验。第一版通过代码注释的形式发起提问，容易混淆注释与 AI 指令、生成结果又与原代码重叠。',
        '因此重构了第二版方案，在 SQL 编辑器中引入嵌入式对话，让用户通过选区和任务指令明确要改哪段代码、怎么改，生成时可随时终止，并用差异视图区分原代码与 AI 的改动，解决第一版问题。'
      ],
      subsections: [
        {
          id: 'before',
          imagesLayout: 'row',
          title: '问答前',
          layout: 'text-image',
          paragraphs: [],
          listItems: [
            [
              {
                text: 'Before：',
                bold: true
              },
              {
                text: '通过暗提示、引导用户输入注释符号，写下问题后即可发送。代码注释和 AI 指令共用一种写法，容易混淆。'
              }
            ],
            [
              {
                text: 'After：',
                bold: true
              },
              {
                text: '就近编辑：',
                bold: true
              },
              {
                text: '用户可在光标附近唤起嵌入式对话框，对照当前代码描述需求。\n'
              },
              {
                text: '明确对象和意图：',
                bold: true
              },
              {
                text: '选中代码片段，指定 AI 要处理的范围。选择生成、纠错、改写或格式化任务，明确希望 AI 执行的操作。'
              }
            ]
          ],
          images: [
            {
              src: '/images/text2sql-interaction-design.png',
              caption: '早期稿局部：输入框位于选中 SQL 的上方，描述需求时仍保留代码参照。',
              sourceRegion: {
                tile: '/images/text2sql/selection.png',
                x: 3210,
                y: 1540,
                width: 1530,
                height: 660,
                sourceWidth: 14000,
                sourceHeight: 5120
              },
              hideCaption: true
            },
            {
              src: '/images/text2sql-interaction-design.png',
              caption: '早期稿局部：四类任务作为输入辅助；选中后以标签回显，仍由用户补充具体需求。',
              sourceRegion: {
                tile: '/images/text2sql/commands.png',
                x: 5820,
                y: 380,
                width: 1500,
                height: 760,
                sourceWidth: 14000,
                sourceHeight: 5120
              },
              hideCaption: true
            }
          ]
        },
        {
          id: 'during',
          title: '问答中',
          layout: 'text-image',
          paragraphs: [],
          listItems: [
            [
              {
                text: 'Before：',
                bold: true
              },
              {
                text: '代码区用浅色文字提示「正在生成」。'
              }
            ],
            [
              {
                text: 'After：',
                bold: true
              },
              {
                text: '让生成过程可控：',
                bold: true
              },
              {
                text: '嵌入式面板中提示状态，支持终止任务。'
              }
            ]
          ],
          images: [
            {
              src: '/images/text2sql-interaction-design.png',
              caption: '早期稿局部：生成状态与终止按钮位于同一输入区域，等待和退出保持连续。',
              sourceRegion: {
                tile: '/images/text2sql/generation.png',
                x: 8730,
                y: 380,
                width: 1530,
                height: 610,
                sourceWidth: 14000,
                sourceHeight: 5120
              },
              hideCaption: true
            }
          ]
        },
        {
          id: 'after',
          title: '问答后',
          layout: 'text-image',
          paragraphs: [],
          listItems: [
            [
              {
                text: 'Before：',
                bold: true
              },
              {
                text: '生成的 SQL 直接显示在代码区，和用户写的代码重叠，难以区分。'
              }
            ],
            [
              {
                text: 'After：',
                bold: true
              },
              {
                text: '用户检查确认：',
                bold: true
              },
              {
                text: '通过差异视图区分新增、删除和未改动的代码，用户核对后选择接受或不接受。'
              }
            ]
          ],
          images: [
            {
              src: '/images/text2sql-interaction-design.png',
              caption: '结果方案探索：删除、新增与未变化代码分开呈现，接受或忽略由用户决定。原稿此部分标注为「待定」。',
              sourceRegion: {
                tile: '/images/text2sql/review.png',
                x: 11430,
                y: 380,
                width: 2200,
                height: 780,
                sourceWidth: 14000,
                sourceHeight: 5120
              },
              hideCaption: true
            }
          ]
        }
      ],
      images: []
    },
    {
      id: 'model-evaluation',
      title: '模型评估选型',
      paragraphs: ['我基于 BIRD 用例评估候选模型，从生成 SQL 与实际执行结果两个维度计分，结合模型效果与成本，为 Text2SQL 选型提供依据。'],
      subsections: [
        {
          id: 'evaluation-conditions',
          title: '建立可比较的评估条件',
          paragraphs: [
            [
              { text: '使用同一批 500 条用例，分别评估 SQL 是否符合查询要求、执行结果是否正确，以两个维度的' },
              {
                text: '得分',
                definitionTitle: '计分规则',
                definitionFormat: 'formula',
                definition: '单例得分 = SQL 质量分 + 结果分\n\nSQL 质量分 = 满足项数 × 10\n检查项：表字段、关联关系、筛选条件、聚合与排序，共 4 项，按逻辑判断，不要求写法一致。\n\n结果分 = 60（与参考结果一致）\n结果分 = 0（不一致或执行失败）\n\n综合得分 = ∑ 单例得分 ÷ 500\n结果准确率 = 正确用例数 ÷ 500 × 100%'
              },
              { text: '比较候选模型。' }
            ]
          ]
        },
        {
          id: 'evaluation-failures',
          title: '从失败用例判断能力边界',
          paragraphs: ['对照问题、SQL 与执行结果，区分语句错误和结果偏差，判断需要人工核查的场景与后续优化方向。']
        },
        {
          id: 'evaluation-selection',
          title: '综合效果和成本进行选型',
          paragraphs: ['综合评估表现与调用成本，最终选择 Qwen-Max，实际业务场景中的效果继续验证。']
        }
      ],
      images: []
    }
  ],
}
