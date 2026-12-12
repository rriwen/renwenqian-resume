import type { Locale } from '../../i18n/translations'
import type { ProjectDetailBlock } from '../projectDetails'


/** 正文与建设状态供页面和聊天共用；截图占位仅在页面展示。 */
export function getDesignEngineeringContent(_locale: Locale): ProjectDetailBlock {
  return {
    showCover: false,
    tags: ['Agent Ready', '设计系统建设', '设计工程落地'],
    paragraphs: [],
    sections: [
      {
        id: 'context',
        legacyIds: ['architecture'],
        title: '项目背景',
        paragraphs: [
          '做 Data Agent 时，PD、设计师和前端工程师都在用 AI 搭页面。走查时我发现，几个页面的工具栏用的是同一套按钮，操作的分组和顺序却各不相同。同一个操作换了位置，用户就要重新找。',
          [
            { text: '单看按钮，样式都对。问题出在怎么组合。', bold: true },
            { text: '组件库能统一按钮样式，哪些操作该放在一起、哪些需要始终可见，仍要靠设计师逐页判断。' },
          ],
          [
            { text: '我负责建设 ' },
            { text: 'Agent Ready 设计系统', definitionTitle: '面向 AI Agent 使用的设计系统', definition: 'Agent 可以查到设计规范、选用已有组件，并按同一套规则检查生成的界面。' },
            { text: '。最难的是决定哪些判断值得写成通用规则。工具栏如果连按钮的数量和位置都固定下来，新业务加一个操作就可能要改整套布局。' },
          ],
        ],
        table: {
          columns: ['设计目标', '我的职责', '协作范围'],
          rows: [{ id: 'goals-and-role', cells: [
            '让不同角色通过 AI 复用设计系统，按同一标准验收页面',
            '梳理组件用法，编写设计规范与 Skill，设计 CLI 查询流程',
            '与前端对齐组件 API，参与页面开发，组织团队培训',
          ] }],
        },
        architecture: {
          title: 'Agent Ready 设计系统',
          workflow: { roles: 'PD、设计师与前端工程师', outcome: '共享从设计到代码的交付标准' },
          sharedPractices: '分发与维护 · 共用仓库、PR 审核；Registry 与版本迁移待建设',
          feedback: '每周审查 → 修正实现、更新规则 → PR 审核后共享',
          layers: [
            {
              id: 'assets', title: '设计资产',
              nodes: [
                { id: 'tokens', title: 'Design Token', status: 'existing', description: '已有实践 · 基础值与语义' },
                { id: 'components', title: '基础组件库', status: 'existing', description: '已有实践 · 组件与状态' },
              ],
            },
            {
              id: 'knowledge', title: '设计规则',
              nodes: [
                { id: 'component-docs', title: '组件选用规则', description: '按任务选择组件，用正反例说明适用条件' },
                { id: 'component-rules', title: '交互与状态规则', description: '明确操作反馈与状态变化' },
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
                { id: 'feedback', title: '问题反馈与规则迭代', description: '每周走查，将共性问题写入规范，审核后共享' },
                { id: 'tests', title: 'Agent 使用评估', status: 'planned', description: '规划中 · 评估组件选择、规则遵循与能力缺口' },
              ],
            },
          ],
        },
        images: [],
      },
      {
        id: 'skill-design',
        legacyIds: ['guidance-component-skill-title', 'agent-access-component-skill-title'],
        title: '设计规范 Skill',
        paragraphs: [
          '只看设计稿和页面，很难分辨一个按钮是从组件库里直接调用的，还是临时写了样式。两者现在看起来一样，等到改主题，后者就可能漏改。',
          [{ text: '我把组件调用和样式引用也写进了 Skill。', bold: true }, { text: '同一份 Skill 既指导 Agent 开发页面，也用来检查提交的代码。' }],
        ],
        subsections: [{
          id: 'skill-package', title: '开发与交付检查', hideTitle: true,
          paragraphs: [],
          listItems: [
            [{ text: '开发前', bold: true }, { text: '，根据用户要完成的操作，查找已有组件和适用的布局。' }],
            [{ text: '实现时', bold: true }, { text: '，按组件 API 配置状态。需要自定义样式的地方，引用对应的语义 Token。' }],
            [{ text: '提交前', bold: true }, { text: '，对照设计稿检查交互和布局，再看代码里有没有重复实现组件、写死颜色或间距。' }],
          ],
          images: [{
            src: '/images/design-engineering-skill-structure.svg',
            caption: 'Skill 文件结构：skill 下包含 skill.md 与 reference 文件夹；reference 下包含 Setup、General、Token、Component、Layout、Engineer 文件夹。',
            hideCaption: true,
          }],
        }], images: [],
      },
      {
        id: 'foundations', legacyIds: ['design-highlights', 'project-gallery'],
        title: 'Design Token',
        paragraphs: [
          '以前设计团队按色值管理颜色。比如边框和分割线共用一个灰色，想把分割线调浅，就得逐个排查哪些地方也用了这个灰色。直接沿用前端的 Ant Design Token，又要求设计师熟悉各个组件的实现。',
          [{ text: '我用「以后会不会一起改」来判断两个地方能否共用一个 Token。', bold: true }, { text: '边框和分割线可能独立调整，即便色值一样，也应该按用途分开命名。' }],
        ],
        subsections: [{
          id: 'design-tokens', title: '三层 Design Token', hideTitle: true,
          paragraphs: [],
          listItems: [
            [{ text: '全局层', bold: true }, { text: '保留颜色、间距和字号等基础值。' }],
            [{ text: '语义层', bold: true }, { text: '标明用途，设计师可以直接选择边框色、分割线色或禁用文字色。' }],
            [{ text: '组件层', bold: true }, { text: '沿用 Ant Design 的组件 Token。前端只需调整对应关系，已有业务可以继续使用原来的组件。' }],
          ],
          mediaFirst: true,
          images: [{
            src: '/images/design-engineering-tokens.png',
            caption: 'OceanBase Design Tokens：语义颜色的变量名称、代码引用、值与预览',
            hideCaption: true,
          }],
        }], images: [],
      },
      {
        id: 'design-rule-consolidation',
        title: '组件使用规则',
        paragraphs: [
          '以表格筛选为例，用户想同时查看「运行中」和「异常」的实例。如果用单选，选中「异常」就会把「运行中」替换掉。组件和样式都没错，用户却看不到想对比的数据。',
          [{ text: '我把选用条件和反例写进组件文档。', bold: true }, { text: '写筛选器用法时，我先看用户要比较什么，再看筛选会影响页面的哪一部分。' }],
        ],
        subsections: [{
          id: 'rule-practice', title: '筛选器示例', hideTitle: true,
          paragraphs: [],
          listItems: [
            [{ text: '选择方式', bold: true }, { text: '取决于查询目的。一个实例同一时刻只有一种状态，用户查询时却可能要选多种。' }],
            [{ text: '操作范围', bold: true }, { text: '决定入口位置。筛选影响整张表，应放在表格工具栏里，和单行操作分开。' }],
            [{ text: '可用空间', bold: true }, { text: '决定展示方式。容器变窄时折叠部分条件，给表格内容留出位置。' }],
          ],
          images: [{ src: '/images/design-engineering-component-guide.svg', caption: 'Filter 筛选器 Markdown 文档示意（模拟界面）：依据 OceanBase Design 官方文档整理，包含适用场景、归纳的使用建议与关联组件', hideCaption: true }],
        }], images: [],
      },
      {
        id: 'guidance',
        legacyIds: ['connections', 'foundations-composition-patterns-title', 'guidance-component-documentation-title', 'guidance-component-rules-title', 'guidance-composition-patterns-title'],
        title: 'DESIGN.md',
        paragraphs: [
          '组件已有自己的文档。把同一份细则再抄进 DESIGN.md，以后改一个属性就得更新两处，漏掉一处，人和 Agent 读到的就可能是两个版本。',
          [{ text: '我把跨页面的约定写进 DESIGN.md，具体用法留在各自的组件文档里。', bold: true }],
        ],
        subsections: [
          {
            id: 'project-design-rules', title: '文档分工', hideTitle: true,
            paragraphs: [],
            listItems: [
              [{ text: '全局规范', bold: true }, { text: '包括颜色和间距的引用方式、通用交互状态、页面布局，以及同一组操作在不同页面里的相对顺序。' }],
              [{ text: '组件文档', bold: true }, { text: '保留属性、适用条件和案例。比如筛选器何时折叠，只在对应的文档中维护，Skill 和 CLI 都读这一份。' }],
            ],
            images: [{ src: '/images/design-engineering-design-md.svg', caption: 'DESIGN.md 文档结构示意（模拟界面）：设计语法、全局样式、组件约束、布局模式', hideCaption: true }],
          },
        ], images: [],
      },
      {
        id: 'code-mapping', legacyIds: ['guidance-code-connect-title', 'foundations-agent-ready-components-title', 'code-mapping-agent-ready-components-title'],
        title: '代码映射',
        paragraphs: [
          '比如删除数据库实例时，用户需要输入实例名才能确认。「删除」是弹窗里的主按钮，也是危险操作，在实例名输对之前还要保持禁用。如果把「主要」「危险」「禁用」放进同一组选项里让设计师三选一，前端拿到的设计稿就会丢失信息。',
          [{ text: '我选择改 Figma 组件，保留前端 API。', bold: true }, { text: '已有接口能分别控制这三个属性。如果让前端迁就设计组件的分类，已经使用这个按钮的业务也要跟着改。' }],
        ],
        subsections: [
          {
            id: 'component-api', title: '组件 API',
            paragraphs: [
              '我把按钮层级、危险操作和禁用状态拆成三个独立属性，和前端逐项核对取值。用户输对实例名后，只需解除禁用，按钮的主次和风险提示都保持不变。',
            ],
            images: [],
          },
          {
            id: 'code-connect', title: 'Code Connect',
            paragraphs: [
              '我和前端一起制定映射方案，将 Figma 属性对应到代码组件的调用示例。Agent 可以据此复用现有按钮。至于什么条件下允许删除，仍由业务需求决定。',
            ],
            images: [],
          },
        ], images: [],
      },
      {
        id: 'agent-access',
        legacyIds: ['agent-access-component-index-title'],
        title: 'CLI 查询工具',
        paragraphs: [
          'Agent 找组件时，只看名字容易选错，把每个组件的完整文档都读一遍又有太多无关信息。我把「选哪个」和「怎么用」拆成两次查询。',
          [{ text: '我参考 ' }, { text: 'Astryx CLI', href: 'https://astryx.atmeta.com/docs/cli' }, { text: '，设计了查询方式和每一步的返回内容，研发负责实现工具。' }],
        ],
        subsections: [
          {
            id: 'agent-tools', title: '按钮查询示例', hideTitle: true,
            paragraphs: [],
            listItems: [
              [{ text: '查找组件', bold: true }, { text: '时只返回名称和用途。比如删除确认框需要写清操作名称，就选能显示文字的 Button。' }],
              [{ text: '查看用法', bold: true }, { text: '时再返回组件属性和调用示例，核对主次、危险和禁用能否同时设置。' }],
            ],
            images: [],
          },
        ], images: [],
      },
      {
        id: 'quality',
        title: '质量保障',
        paragraphs: [
          '每周走查时，我会先看现有规范能不能解释这次偏差。同一个问题反复出现，有时是因为两个人都按规范做了，仍然会得出不同的结果。',
          [{ text: '有明确依据的，我直接改实现。', bold: true }, { text: '比如代码里写死了边框颜色，规范里已经有对应的 Token，换成正确的引用就可以。' }],
          [{ text: '规则没讲清的，我会补上判断依据。', bold: true }, { text: '比如开头提到的工具栏，我在 DESIGN.md 里约定了常用操作的分组和相对顺序。这样，页面增减业务操作时，用户熟悉的几个按钮仍然挨在一起。' }],
          '团队在同一个仓库里维护规范。涉及规则变更的 PR 由我审核，合并后，开发和走查就能用到更新后的规则。',
        ],
        images: [],
      },
      {
        id: 'delivery', legacyIds: ['implementation', 'implementation-implementation-review-title', 'implementation-agent-usage-evaluation-title'],
        title: '项目应用',
        paragraphs: [
          '云控制台已经有成熟的组件库，我可以直接复用它来交付代码。Data Agent 的交互还在频繁调整，如果过早把整页布局封装成组件，每次试新方案都得改组件。',
        ],
        subsections: [
          {
            id: 'code-delivery', title: 'OceanBase 云控制台',
            paragraphs: [
              '在 MaaS 模块，我独立完成了关键页面设计和前端实现。Agent 通过 Code Connect 读取 Figma 组件映射，复用已有组件，再按 Skill 检查交互和样式。',
              '我提交并合并了代码 PR，随代码交付用户路径和状态说明。研发接手后完成接口对接，模块已上线。',
            ],
            images: [{ src: '/images/design-engineering-oceanbase-console.png', caption: 'OceanBase 云控制台 · 实例工作台' }],
          },
          {
            id: 'datapilot-design-collaboration', title: 'Data Agent',
            paragraphs: [
              '我先用 DESIGN.md 约定样式、交互和布局。输入、澄清、加载和工具反馈等反复使用的部分，再单独设计成组件。',
              '每轮迭代我都会走查页面。不影响功能的偏差，我直接改前端。追问没有沿用上一轮筛选条件这类问题，我和研发一起核对对话逻辑。',
            ],
            images: [{ src: '/images/design-engineering-data-agent.png', caption: 'Data Agent · 分析工作台' }],
          },
        ], images: [],
      },
      {
        id: 'outcomes',
        title: '项目成果',
        paragraphs: [
          [{ text: '我在云控制台跑通了从设计稿到前端代码的交付 SOP。', bold: true }, { text: '设计师交付可运行的页面和交互说明，前端可以直接接手接口联调。' }],
          [{ text: '我组织了团队培训，PD、设计师和前端工程师开始共用这套 SOP。', bold: true }],
        ],
        table: {
          columns: ['PD', '设计师', '前端工程师'],
          rows: [{ id: 'shared-sop', cells: [
            '按业务场景生成页面，确认关键操作是否符合需求',
            '交付关键页面代码，说明交互细节和状态变化',
            '对接接口，用 Skill 实现简单需求并检查代码',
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
