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
            { id: 'foundations', cells: ['同一用途混用多个颜色变量\n只看色号难以判断状态', '用语义明确设计意图', '设计资产'] },
            { id: 'design-rule-consolidation', cells: ['相同需求，组件组合不一\n同类工具栏按钮顺序不同', '定义组件选用与组合规则', '设计规则'] },
            { id: 'code-mapping', cells: ['界面相似，未复用已有组件', '建立设计属性与代码 API 的对应关系', '代码映射'] },
            { id: 'skill-design', cells: ['Agent 难以查到组件用法\n组件名称相近，容易选错', '按任务提供必要的设计知识', 'Agent 接入'] },
            { id: 'quality', cells: ['同一问题在多页反复出现', '将问题反馈到公共设计系统', '质量保障'] },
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
              '仅靠设计师定义的基础色值，Agent 无法判断用途。AntD 虽有 Token 体系，但大量用途相近的变量增加了设计师的理解成本，也给 Agent 的选择带来了歧义。',
              [
                { text: '因此，我保留了团队的基础变量和 AntD 的组件变量，在两者之间' },
                { text: '重新定义语义层', bold: true },
                { text: '，让 Agent 能根据用途选择变量，同时保持与现有工程的兼容性。' },
              ],
            ],
            tokenLayers: [
              { title: '基础层', example: '基础颜色', token: 'blue-4', description: '定义视觉基础' },
              { title: '语义层', example: '主要操作背景色', token: 'colorPrimary', description: '表达设计意图' },
              { title: '组件层', example: 'Button 背景色', token: 'Button.colorPrimary', description: '对应组件实现', buttonLabel: '确定' },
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
            '以 AI 对话输入框为例，随着文件上传、对象引用和任务选择等能力增加，输入框需要承载越来越多的信息。我将这些内容分为上下文和操作功能两类。由于两者的交互目的不同，我在输入框内将它们分区展示。',
          ],
          listItems: [
            [{ text: '区分上下文与操作', bold: true }, { text: '：附件和引用对象展示在输入内容上方。' }],
            [{ text: '保持操作区域稳定', bold: true }, { text: '：上传和发送按钮位于底部操作区。' }],
            [{ text: '避免无效功能干扰', bold: true }, { text: '：仅在支持文件分析时提供上传入口。' }],
            [{ text: '控制组件复杂度', bold: true }, { text: '：仅在支持多种任务类型时提供任务选择器。' }],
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
              '以已有业务的兼容性为先，让设计组件适应现有工程体系。因此，我基于现有 AntD API 调整 Figma 组件库并做定制化适配，对齐设计与开发之间的语义。',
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
          '设计系统包含大量规范、组件属性和代码示例。将所有内容一次性提供给 Agent 反而会引入大量无效信息。同时，组件库版本更新也会带来文档维护问题。因此，我根据知识的稳定性和使用时机，将设计知识拆分为 Skill 和 CLI 两部分。',
        ],
        subsections: [{
          id: 'skill-package', title: 'Skill 统一设计规范和开发标准',
          paragraphs: [
            '帮助 Agent 判断「应该怎么设计」。我置入相对稳定的原则、布局和开发标准。Agent 理解需求时按需加载对应的 Skill，生成页面时据此确定信息层级和组件布局，交付前再按同一套标准验收。',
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
              [
                { text: '帮助 Agent 确认「具体怎么实现」。我参考 ' },
                { text: 'Astryx CLI', href: 'https://astryx.atmeta.com/docs/cli' },
                { text: ' 设计了两步查询流程。Agent 先查候选组件和适用条件，再按需查询随组件版本变化的 API、参数和代码示例。' },
              ],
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
        chapterTitle: '工作流应用',
        headingLevel: 3,
        title: '从交付设计稿到交付可运行的页面',
        paragraphs: [
          [
            { text: '过去，我交付设计稿和交互标注，等前端实现页面后再做设计走查。现在，' },
            { text: '我把设计判断写成规则，借助 Agent 实现页面，边开发边验证交互状态。', bold: true },
            { text: '遇到多处重复出现的问题，我会和研发一起改进公共组件与规则。' },
          ],
        ],
        workflowComparison: {
          label: '设计与开发工作流对比',
          columns: ['环节', '传统工作流', 'AI 辅助工作流'],
          rows: [
            ['设计表达', '设计稿与交互标注', '设计规则与可运行页面'],
            ['页面实现', '前端根据设计稿实现', '设计师等角色借助 Agent 实现'],
            ['体验验收', '页面完成后设计走查', '实现过程中验证交互状态'],
            ['工程审核', '前端负责实现与调整', '前端审核代码并完成联调'],
            ['问题沉淀', '修复当前页面', '同步改进公共组件与规则'],
          ],
        },
        images: [],
      },
      {
        id: 'code-delivery',
        legacyIds: ['delivery-code-delivery-title'],
        headingLevel: 3,
        title: 'OceanBase 云控制台 MaaS 实践',
        paragraphs: [
          '我选择 MaaS 模块试点，因为它是云控制台需要快速上线的新功能，主要交互又能复用现有设计系统。',
          [
            { text: '我借助 Agent 完成了' },
            { text: '模型市场、API Key 管理、限速限流和模型性能监控', bold: true },
            { text: '的页面设计与前端实现，并通过 PR 提交前端代码。' },
          ],
          '前端工程师审核代码后，与后端工程师完成接口联调。我在联调后的页面上验收交互，重点检查请求失败时哪些操作需要限制、用户如何恢复操作，并据此优化异常流程。',
          [{ text: '我提交的 PR 已合并，模块已上线。', bold: true }],
        ],
        images: [{
          src: '/images/design-engineering-oceanbase-console.png',
          caption: 'OceanBase 云控制台 · 实例工作台',
        }],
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
