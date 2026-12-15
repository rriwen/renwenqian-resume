import type { Locale } from '../../i18n/translations'
import type { ProjectDetailBlock } from '../projectDetails'
import { getCaseStudyMethods } from './caseStudyPresentation'

// 仅作页面示意，不作为项目截图收录到聊天资料。
export const designMdIllustration = {
  src: '/images/design-engineering-design-md.svg',
  caption: 'DESIGN.md 文档结构示意（模拟界面）｜设计语法、全局样式、组件约束、布局模式',
  hideCaption: true,
}

// 仅用于输入框布局示意，正反例共用同一份输入内容。
export const dataAgentRuleExample = {
  attachment: '日报.xlsx',
  reference: '产线 A',
  draft: '对比这条产线近两周的产量',
  recommended: '附件和引用放在输入内容上方',
  avoid: '把附件和引用混在底部操作区',
} as const

/** 正文与建设状态供页面和聊天共用；截图占位仅在页面展示。 */
export function getDesignEngineeringContent(locale: Locale): ProjectDetailBlock {
  return {
    showCover: false,
    tags: getCaseStudyMethods('aidesignsystem', locale),
    paragraphs: [],
    sections: [
      {
        id: 'context',
        legacyIds: ['architecture'],
        title: '项目背景',
        paragraphs: [
          '过去，设计系统主要服务于设计师和前端工程师。即使规范不完整，团队也可以依靠经验、沟通和设计走查来弥补。而当 AI 开始参与产品研发流程，过去默认成立的设计判断需要被重新定义。',
          [
            { text: '如何让已有的设计系统具备服务于 Agent 的能力？', bold: true },
            { text: '结合团队利用 AI 辅助开发过程观察，我主要发现以下问题：' },
          ],
        ],
        architecture: {
          title: 'Agent Ready 设计系统',
          workflow: { roles: 'PD、设计师与前端工程师', outcome: '共享从设计到代码的交付标准' },
          sharedPractices: '分发与维护 · 共用仓库、PR 审核；Registry 与版本迁移待建设',
          feedback: '团队反馈 → 双周评审 → 补充组件、组件规则或工程约束 → 复测并审核后共享',
          layers: [
            {
              id: 'assets', title: '设计资产',
              nodes: [
                { id: 'tokens', title: 'Design Token', status: 'existing', description: '基础层、语义层与组件层' },
                { id: 'components', title: '基础组件库', status: 'existing', description: '复用已有组件及其交互状态' },
                { id: 'ai-components', title: 'AI 组件', status: 'existing', description: '输入、澄清、加载与工具反馈' },
              ],
            },
            {
              id: 'knowledge', title: '设计规则',
              nodes: [
                { id: 'component-docs', title: '组件选用规则', description: '根据任务明确组件的适用条件' },
                { id: 'component-rules', title: '正反例', description: '对照同一场景下的推荐做法与常见误用' },
                { id: 'patterns', title: '布局与组合模式', description: '明确组件分组、顺序和布局' },
                { id: 'design-md', title: 'DESIGN.md', span: 'full' },
              ],
            },
            {
              id: 'mapping', title: '代码映射',
              nodes: [
                { id: 'design-component', title: 'Figma 设计组件', description: '拆分组件属性，对齐已有的前端 API' },
                { id: 'code-component', title: '前端代码组件', description: '复用现有组件和调用方式' },
                { id: 'code-connect', title: 'API 对齐 & Code Connect', span: 'full' },
              ],
            },
            {
              id: 'access', title: 'Agent 接入',
              nodes: [
                { id: 'skill', title: '设计规范 Skill', description: '指导实现与交付审查' },
                { id: 'tools', title: 'CLI 查询工具', description: '按需读取组件与规范' },
              ],
            },
            {
              id: 'quality', title: '质量保障',
              nodes: [
                { id: 'review', title: '界面与代码检查', description: '检查组件选用、样式与布局偏差' },
                { id: 'feedback', title: '问题反馈与资产迭代', description: '根据团队使用 Skill 时的反馈，补充共用组件、组件规则和工程约束' },
                { id: 'tests', title: 'Agent 使用评估（未开始）', status: 'planned', description: '规划中 · 评估组件选择、规则遵循与能力缺口' },
              ],
            },
          ],
        },
        images: [],
      },
      {
        id: 'design-approach',
        headingLevel: 3,
        title: '系统构思',
        paragraphs: [],
        table: {
          columns: ['问题', '改造思路', '对应能力'],
          rows: [
            {
              id: 'foundations',
              cells: [
                '相同用途的颜色，Agent 选择了不同的变量',
                '用语义明确设计意图\n按用途和状态定义语义 Token，再映射到组件变量，让表单和弹窗的报错提示共用同一个错误色。',
                '设计资产',
              ],
              illustrativeIssues: ['表单报错用错误色，弹窗却用品牌色', '禁用按钮沿用了辅助文字的颜色'],
            },
            {
              id: 'design-rule-consolidation',
              cells: [
                '同样的需求，生成了不同的组件组合',
                '定义组件选用与组合规则\n支持文件分析时才显示上传按钮。用正反例说明按钮放在操作区，已上传的附件放在引用区。',
                '设计规则',
              ],
              illustrativeIssues: ['已上传的附件和发送按钮挤在一起', '不支持文件分析时仍显示上传按钮'],
            },
            {
              id: 'code-mapping',
              cells: [
                '页面外观相似，却没有复用已有组件',
                '建立设计属性与代码 API 的对应关系\n将 Figma 属性与已有组件的 API 对齐，用代码示例说明如何调用按钮组件，设置禁用和加载状态。',
                '代码映射',
              ],
              illustrativeIssues: ['用普通容器模拟按钮，键盘无法触发', '提交时只显示转圈，仍可重复点击'],
            },
            {
              id: 'skill-design',
              cells: [
                'Agent 难以从大量文档中找到正确用法',
                '按任务提供必要的设计知识\n用 Skill 说明选型规则。先通过 CLI 查询候选组件，选定后只读取当前版本的 API 和用法示例。',
                'Agent 接入',
              ],
              illustrativeIssues: ['只查按钮用法，却读入整套表单文档', '照搬旧版示例，传入已失效的属性'],
            },
            {
              id: 'quality',
              cells: [
                '当前页面修复的问题，在其他页面再次出现',
                '将问题反馈到公共设计系统\n双周评审时区分页面特例和共性问题。更新共用组件或规则后，用原需求复测，审核通过后再共享。',
                '质量保障',
              ],
              illustrativeIssues: ['列表有空状态，搜索无结果却留白', '创建失败有提示，编辑失败却没反馈'],
            },
          ],
        },
        subsections: [{
          id: 'goals-and-role', title: '项目角色、职责与成果', hideTitle: true,
          paragraphs: [
            '我希望将现有设计系统改造为 Agent Ready，让团队和 AI Agent 能够遵循统一的设计与开发标准。',
          ],
          table: {
            columns: ['角色', '职责', '成果'],
            rows: [{ id: 'goals-and-role', cells: [
              'Agent Ready 设计系统\n负责人',
              '主导设计系统改造\n协同研发建立 AI 交付流程',
              'MaaS 产品完成代码交付并上线\n团队开始共用 AI 交付 SOP',
            ] }],
          },
        }],
        images: [],
      },
      {
        id: 'foundations', legacyIds: ['design-highlights', 'project-gallery'],
        chapterTitle: '设计系统改造',
        headingLevel: 3,
        title: '设计资产',
        paragraphs: [
          '主要以 Design Token 和组件库为核心，为团队与 Agent 提供跨产品复用的视觉与交互基础。',
        ],
        subsections: [
          {
            id: 'design-tokens', title: 'Design Token 重构',
            paragraphs: [
              [
                { text: '仅靠设计师定义的基础色值，Agent 无法判断用途；AntD 虽有语义 Token，但全量引入会带来大量相近选项，设计师理解和记忆困难。因此，我重新' },
                { text: '定义语义 Token', bold: true },
                { text: '，把跨组件的设计选择与具体组件实现分开。' },
              ],
            ],
            listItems: [
              [{ text: '基础层', bold: true }, { text: '：由设计师定义色阶、间距、字体等基础值；' }],
              [{ text: '语义层', bold: true }, { text: '：按用途和交互状态命名，关联基础值；' }],
              [{ text: '组件层', bold: true }, { text: '：将语义 Token 映射到 AntD 已有的组件变量。' }],
            ],
            prototypeEmbed: {
              url: 'https://design-token-system.vercel.app/#semantics',
              title: 'OceanBase Design Tokens · 语义颜色',
              preview: {
                viewportWidth: 1280,
                viewportHeight: 900,
                poster: '/images/design-engineering-tokens.png',
                deferHash: true,
              },
            },
          },
          {
            id: 'ai-components', title: '扩展 AI 对话组件',
            paragraphs: [
              '随着 AI 产品增多，各团队重复建设对话能力，交互体验也存在差异。基于现有设计系统的基础样式与交互原则，围绕用户操作和 Agent 反馈两类交互，沉淀可自由组合的对话组件，适配独立对话页、侧栏等不同场景。',
            ],
            listItems: [
              [{ text: '用户操作', bold: true }, { text: '：覆盖需求输入、信息补充、执行确认和结果审查，让用户在关键环节保留控制权。' }],
              [{ text: 'Agent 反馈', bold: true }, { text: '：通过执行进度、工具调用、流式输出、澄清卡片和异常提示，让用户清楚任务进展及下一步操作。' }],
            ],
            prototypeEmbed: {
              url: '/prototype/astryx/index.html',
              title: 'AI 对话组件官方示例',
              preview: { viewportWidth: 720, viewportHeight: 488, showOpenLink: false },
            },
          },
        ], images: [],
      },
      {
        id: 'design-rule-consolidation',
        headingLevel: 3,
        title: '设计规则',
        paragraphs: [
          '通过组件选用规则、正反例和布局组合模式，为 Agent 提供明确的设计约束。',
        ],
        subsections: [{
          id: 'rule-practice', title: '规范文档',
          paragraphs: [
            '以 AI 对话输入框为例，把「按需展示」这类原则拆成 Agent 能判断的触发条件和对应行为。',
          ],
          listItems: [
            [{ text: '按区域组合控件', bold: true }, { text: '：输入框上方是上下文引用区，展示附件和引用对象。底部是操作区，放置上传、发送等按钮。' }],
            [{ text: '正反例明确边界', bold: true }, { text: '：上传按钮放在底部，已上传的文件显示在上方，不能与操作按钮混排。' }],
            [{ text: '按需选用组件', bold: true }, { text: '：支持文件分析时显示上传按钮，支持多种任务时提供任务选择器。' }],
          ],
        }], images: [],
      },
      {
        id: 'guidance',
        headingLevel: 4,
        legacyIds: ['connections', 'foundations-composition-patterns-title', 'guidance-component-documentation-title', 'guidance-component-rules-title', 'guidance-composition-patterns-title'],
        title: 'DESIGN.md 组织',
        paragraphs: [],
        subsections: [
          {
            id: 'project-design-rules', title: '文档结构与应用', hideTitle: true,
            paragraphs: [
              'DESIGN.md 先明确产品定位和设计原则，用 Token 定义全局样式，再说明组件的交互状态和页面布局模式，最后列出反例和验收标准，为项目提供全局设计约束。',
              '在 Data Agent 项目从 0 到 1 的阶段和后续持续迭代中，我都用 DESIGN.md 指导和约束 Agent 生成和检查页面。',
            ],
          },
        ], images: [],
      },
      {
        id: 'code-mapping', legacyIds: ['guidance-code-connect-title', 'foundations-agent-ready-components-title', 'code-mapping-agent-ready-components-title'],
        headingLevel: 3,
        title: '代码映射',
        paragraphs: [
          '对齐设计与工程中的组件语义，避免歧义，让 AI 根据 Figma 设计稿生成代码时，能准确调用项目组件并遵循设计规范。',
        ],
        subsections: [
          {
            id: 'component-api', title: '对齐组件 API',
            paragraphs: [
              '为避免影响线上业务，我遵循最小可用原则，将 Figma 组件属性与前端已有的 AntD API 对齐，只做必要的调整来适配 OceanBase 设计系统。',
            ],
            images: [],
          },
          {
            id: 'code-connect', title: '通过 Code Connect 关联代码',
            paragraphs: [
              '与前端共同制定映射方案和组件注册表。',
            ],
            screenshotPlaceholder: 'Figma Code Connect · 设计组件属性与前端代码调用示例的对应关系',
            images: [],
          },
        ],
        images: [],
      },
      {
        id: 'skill-design',
        headingLevel: 3,
        legacyIds: ['guidance-component-skill-title', 'agent-access-component-skill-title'],
        title: 'Agent 接入',
        paragraphs: [
          '为了让 Agent 正确选用组件、按设计规范实现页面，我将设计与开发标准整理成 Skill，让 Agent 通过 CLI 按需查询组件用法和示例。',
        ],
        subsections: [{
          id: 'skill-package', title: 'Skill 统一设计规范和开发标准',
          paragraphs: [
            'Skill 保留稳定的设计规范与工程约束，而随版本变化的组件属性和调用示例交给 CLI 实时查询。',
          ],
          listItems: [
            [{ text: '生成前', bold: true }, { text: '：检查需求或设计稿遗漏的交互状态，有明确规则的按规范补齐，涉及任务取舍的交由人来确认。' }],
            [{ text: '交付前', bold: true }, { text: '：核对组件版本、来源和 Token 引用，并在运行中的页面验证状态切换和异常恢复。' }],
          ],
          images: [{
            src: '/images/design-engineering-skill-structure.svg',
            caption: 'Skill 文件结构：skill 下包含 skill.md 与 reference 文件夹；reference 下包含 Setup、General、Token、Component、Layout、Engineer 文件夹。',
            hideCaption: true,
          }],
        }], images: [],
      },
      {
        id: 'agent-access',
        headingLevel: 4,
        legacyIds: ['agent-access-component-index-title'],
        title: '用 CLI 按需查询组件',
        paragraphs: [],
        subsections: [
          {
            id: 'agent-tools', title: '按钮查询示例', hideTitle: true,
            paragraphs: [
              [{ text: '参考 ' }, { text: 'Astryx CLI', href: 'https://astryx.atmeta.com/docs/cli' }, { text: '，我设计了两步查询流程，由研发实现。选型时只返回候选组件及适用条件，选定后再读取 API 和示例。已有明确映射时可直接查用法，减少无关文档对生成的干扰。' }],
            ],
            images: [],
          },
        ], images: [],
      },
      {
        id: 'agent-workflow',
        headingLevel: 4,
        title: 'Agent 如何接入',
        paragraphs: [
          '已有设计稿时优先查组件映射；只有需求描述时先通过 Skill 查设计规则，确定信息层级与组件组合，开发时通过 CLI 查询组件用法示例和 API。两种方式共用同一套验收标准。',
        ],
        workflow: {
          title: 'Agent 使用示例',
          steps: [
            { title: '理解设计', body: '识别层级与交互意图' },
            { title: '查阅规范', body: '用 Skill 查布局和规则' },
            { title: '匹配组件', body: '用 CLI 查找适用组件' },
            { title: '查询用法', body: '用 CLI 查 API 和示例' },
            { title: '实现页面', body: '复用组件和样式变量' },
            { title: '交付检查', body: '按 Skill 检查交互和代码' },
          ],
        },
        images: [],
      },
      {
        id: 'quality',
        headingLevel: 3,
        title: '质量保障',
        paragraphs: [
          '团队成员用 Skill 交付需求时，可以反馈缺失的组件、不明确的使用规则或遗漏的工程约束等问题。双周定期处理和评审，决定是否更新组件和规范。',
        ],
        feedbackLoop: {
          steps: ['提交反馈', '联合评审', '分类更新', '复测原需求', '审核共享'],
          returnLabel: '团队在后续需求中复用，遇到新问题再反馈',
        },
        subsections: [{
          id: 'agent-evaluation', title: 'Agent 使用评估', hideTitle: true,
          paragraphs: ['目前由团队人工复测。后续计划用反馈案例评估 Agent，检查原问题是否复现，以及在相似场景中能否正确应用同一条规则。'],
          images: [],
        }],
        images: [],
      },
      {
        id: 'delivery',
        legacyIds: [
          'implementation', 'implementation-implementation-review-title', 'implementation-agent-usage-evaluation-title',
          'datapilot-design-collaboration', 'delivery-datapilot-design-collaboration-title',
        ],
        title: '工作流应用',
        paragraphs: [],
        workflowComparison: {
          label: '设计与开发工作流对比',
          lanes: [
            {
              title: 'Before',
              steps: ['设计师交付标注稿', '前端看图选组件', '前端实现页面', '设计走查，前端修改', '逐页修复问题'],
            },
            {
              title: 'After',
              steps: ['不同角色用 AI 实现页面', '研发审查代码', '设计师审查，更新组件与规范'],
            },
          ],
        },
        subsections: [
          {
            id: 'code-delivery', title: '设计师的代码交付边界',
            paragraphs: [
              '当已有组件能覆盖主要交互，且体验取决于连续操作时，设计师直接交付代码：',
            ],
            listItems: [
              [{ text: '提交前', bold: true }, { text: '：设计师独立验证前端界面和不同状态下的交互。' }],
              [{ text: '接口联调', bold: true }, { text: '：与前端工程师共同验证请求失败时的操作限制和恢复路径。' }],
            ],
            closingParagraphs: [
              [{ text: '在 OceanBase 云控制台的 MaaS 模块中，我通过 AI 工作流完成了关键页面设计与前端实现，' }, { text: '提交的 PR 已合并，模块已上线。', bold: true }],
            ],
            images: [{
              src: '/images/design-engineering-oceanbase-console.png',
              caption: 'OceanBase 云控制台 · 实例工作台',
              hideCaption: true,
            }],
          },
        ], images: [],
      },
      {
        id: 'outcomes',
        headingLevel: 3,
        title: '项目成果与团队推广',
        paragraphs: [
          [{ text: '云控制台项目跑通了从设计稿到前端代码的交付 SOP。', bold: true }, { text: ' 经过培训，产品经理、设计师和前端工程师开始共用这套 SOP，不同角色都可以直接交付可运行的关键页面和前端代码。' }],
        ],
        workflow: {
          title: 'AI 辅助设计开发交付 SOP',
          steps: [
            { title: '确认需求', body: '明确任务优先级与验收条件' },
            { title: '设计与实现', body: '利用 Skill 交付可运行的关键页面' },
            { title: '走查与提交', body: '验证交互并提交 PR' },
            { title: '接口联调', body: '核对数据和页面反馈' },
          ],
        },
        table: {
          columns: ['产品经理', '设计师', '前端工程师'],
          rows: [{ id: 'shared-sop', cells: [
            '明确功能范围和优先级，以及产品验收条件。',
            '判断哪些模式可以复用、哪些需要单独设计，验证交互并提交代码。',
            '审核实现与现有工程的兼容性，完成接口联调，确认代码能否合入。',
          ] }],
        },
        images: [],
      },
    ],
    gallery: [],
  }
}

/** CLI 交互演示数据，不进入项目事实与聊天语料。 */
export const designCliCommands = [
  ['search', '搜索组件、Hook、文档、模板与主题', 'search button'],
  ['component', '查询组件用法、属性与示例', 'component Button'],
  ['docs', '阅读 Token、布局和设计规范', 'docs tokens'],
  ['theme', '添加、切换与构建主题', 'theme --help'],
  ['build', '获取起始模板与页面搭建流程', 'build'],
  ['upgrade', '迁移代码与更新复制的组件', 'upgrade --help'],
] as const
