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
          [
            { text: '随着产品经理、研发和设计师开始利用 Agent 开发页面，样式如何使用、组件如何组合、设计属性如何对应代码，都需要明确的依据。我负责建设 ' },
            { text: 'Agent Ready 设计系统', definitionTitle: '面向 AI Agent 使用的设计系统', definition: '将设计规则（样式、组件及用法等）整理为 Agent 可读取可理解可调用的资料，帮助它选择合适的组件、生成符合规范的界面，并依据规则检查结果。' },
            { text: '，将这些判断整理为语义 Token、设计规则与组件映射，再通过 Skill 和 CLI 接入开发过程，支持设计系统升级与界面交付。' },
          ],
        ],
        table: {
          columns: ['目标', '角色', '职责'],
          rows: [{ id: 'goals-and-role', cells: [
            '让不同角色通过 AI 复用设计系统，\n保持样式与组件使用一致',
            'Agent Ready 设计系统\n负责人',
            '建设 Token、DESIGN.md 与 Skill\n协同前端对齐 API，定义 CLI 交互',
          ] }],
        },
        architecture: {
          title: 'Agent Ready 设计系统',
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
                { id: 'component-docs', title: '组件选择条件和用法', status: 'existing', description: '已有实践 · 用途、属性、状态与示例' },
                { id: 'component-rules', title: '正反例', status: 'existing', description: '已有实践 · 使用限制与正反例' },
                { id: 'patterns', title: '组合模式', status: 'existing', description: '已有实践 · 组件组合与布局规则' },
                { id: 'design-md', title: 'DESIGN.md', status: 'existing', span: 'full', description: '已有实践 · 设计规则与例外' },
              ],
            },
            {
              id: 'mapping', title: '代码映射',
              nodes: [
                { id: 'component-api', title: '组件 API 契约', status: 'existing', description: '已确认 · 与前端统一组件 API' },
                { id: 'code-connect', title: 'Code Connect 映射', status: 'existing', description: '映射方案已交付' },
              ],
            },
            {
              id: 'access', title: 'Agent 可见',
              nodes: [
                { id: 'index', title: '组件索引', status: 'existing', description: '已有实践 · 查找已有组件' },
                { id: 'skill', title: '设计规范 Skill', status: 'existing', description: '已有实践 · 任务与调用指引' },
                { id: 'tools', title: 'CLI', status: 'existing', span: 'full', description: '已有接入 · 设计负责规则与交互，研发负责实现' },
              ],
            },
            {
              id: 'quality', title: '质量评估',
              nodes: [
                { id: 'review', title: '界面和代码检查', status: 'existing', description: '已有实践 · Skill 审查' },
                { id: 'tests', title: 'Agent 使用评估', status: 'planned', description: '待建设 · 组件选择、规则遵循与能力缺口' },
              ],
            },
          ],
        },
        images: [],
      },
      {
        id: 'skill-design',
        legacyIds: ['guidance-component-skill-title', 'agent-access-component-skill-title'],
        title: 'Skill 设计',
        paragraphs: ['我将面向人和 AI 的设计规范与工程安装、实现要求整理为 Skill，让团队在使用 AI 开发和检查页面时，能够调用共同的设计依据。每个组件对应一份详细文档，补充 DESIGN.md 摘要中的使用条件与案例；在成熟设计系统中，重点衔接已有组件和工程约束。'],
        subsections: [{
          id: 'skill-package', title: '从设计规范到开发指引', hideTitle: true,
          paragraphs: [],
          listItems: [
            [{ text: '实现前：', bold: true }, { text: '明确工程要求，读取样式规范、组件选择条件与布局模式；' }],
            [{ text: '实现中：', bold: true }, { text: '复用已有组件与语义 Token，按照约定的 API 和交互规则完成页面；' }],
            [{ text: '完成后：', bold: true }, { text: '检查全局样式硬编码、组件选择和布局模式，区分实现偏差与规则缺口，分别修正代码或补充规范。' }],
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
        paragraphs: ['团队最初基于 Ant Design 组件库进行全局样式替换，但 Ant Design Token 数量多，设计师难以直接理解其命名与使用场景。同时，设计团队原有 Token 以基础色值为主，缺少表达用途的语义层。这导致设计与前端缺少共同的引用约定，比如调整一个灰色色值时，往往需要逐处检查边框、分割线等使用位置。', '因此，我引入「全局—语义—组件」三层 Token：全局层保留设计师定义的颜色、间距、文本等基础值，组件层沿用 Ant Design Token 并进行微调，通过中间的语义层连接设计意图与组件实现。'],
        subsections: [{
          id: 'design-tokens', title: 'Design Token', hideTitle: true,
          paragraphs: [],
          listItems: [
            [{ text: '按用途定义：', bold: true }, { text: '文字、背景、边框及交互态分别建立语义，可根据使用场景选择 Token；' }],
            [{ text: '同色不同义：', bold: true }, { text: '禁用与 hover 即使当前使用相同色值，也保留独立的语义 Token，支持后续分别调整；' }],
            [{ text: '落实到使用：', bold: true }, { text: '标准组件沿用已有 Token，自定义界面按语义引用，Skill 审查硬编码和使用偏差。' }],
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
        title: '设计规则沉淀',
        paragraphs: ['即使确定了 Token 和组件，不同人设计出的界面仍可能不同，因为大家对组件用法、组合模式和适用条件的理解并不一致。AI 生成页面时也会遇到同样的问题：选对组件，并不意味着能组织出合适的交互。', '因此，我将组件用法、组合模式与设计取舍整理为同时面向人和 AI 的设计规范，明确什么场景下使用、如何组合，以及哪些情况不适用。产品、设计和研发据此讨论与验收，AI 据此生成与检查界面，共用同一套设计依据。'],
        subsections: [{
          id: 'rule-practice', title: '从实际问题沉淀规则', hideTitle: true,
          paragraphs: [],
          listItems: [
            [{ text: '组件用法：', bold: true }, { text: '说明组件适用的任务、状态及使用限制，减少同类问题采用不同交互方式；' }],
            [{ text: '组合模式：', bold: true }, { text: '以应用工具栏为例，明确稳定展示、操作分组和交互方式，避免组件正确但组合关系混乱；' }],
            [{ text: '规则表达：', bold: true }, { text: '结合适用条件、设计理由与正反例，让人能够理解取舍，也让 AI 获得明确的执行与检查依据。' }],
          ],
          images: [{ src: '/images/design-engineering-component-guide.svg', caption: 'Filter 筛选器 Markdown 文档示意（模拟界面）：依据 OceanBase Design 官方文档整理，包含适用场景、归纳的使用建议与关联组件', hideCaption: true }],
        }], images: [],
      },
      {
        id: 'guidance',
        legacyIds: ['connections', 'foundations-composition-patterns-title', 'guidance-component-documentation-title', 'guidance-component-rules-title', 'guidance-composition-patterns-title'],
        title: 'DESIGN.md',
        paragraphs: ['我通过 DESIGN.md 汇总全局样式、组件交互与布局模式，将沉淀的设计规范整理为人和 AI 都可读取的共同依据；在尚未建立成熟设计系统的产品中，优先用它建立基础约定。', '组件规范和组合模式共用同一套内容：DESIGN.md 在一篇文档中维护摘要，Skill 按组件拆分为独立文档，详细说明属性、适用条件、状态与案例；CLI 查询 Skill 中的这些文档。摘要、详细规则与查询入口各有分工，保持设计依据一致。'],
        subsections: [
          {
            id: 'project-design-rules', title: '统一设计规则', hideTitle: true,
            paragraphs: [],
            listItems: [
              [{ text: '持续维护：', bold: true }, { text: '每周审查界面，将共性问题补入规范。团队共同维护代码仓库，涉及规则增删改时，我在 PR 合并前审核内容，合并后供团队读取。' }],
            ],
            images: [{ src: '/images/design-engineering-design-md.svg', caption: 'DESIGN.md 文档结构示意（模拟界面）：设计语法、全局样式、组件约束、布局模式', hideCaption: true }],
          },
        ], images: [],
      },
      {
        id: 'code-mapping', legacyIds: ['guidance-code-connect-title', 'foundations-agent-ready-components-title', 'code-mapping-agent-ready-components-title'],
        title: '代码映射',
        paragraphs: ['设计组件与前端组件的分类、属性和取值不一致，会增加交付中的语义转换，也容易让 AI 错误理解组件状态。我在兼容已有前端接口的前提下，调整设计侧属性结构，并建立 Figma 与代码组件的映射。'],
        subsections: [
          {
            id: 'component-api', title: '统一 API',
            paragraphs: [
              '以按钮为例，主次层级、危险操作和禁用状态属于不同维度，可以同时存在。我将设计组件中的这些维度拆为独立属性，对齐前端已有 API，使设计状态能够准确对应代码调用。',
            ],
            listItems: [
              [{ text: '难点：', bold: true }, { text: '前端已有业务依赖现有组件接口，属性对齐需要兼顾设计表达与兼容成本。' }],
              [{ text: '解决：', bold: true }, { text: '前端保持与 Ant Design 类似的 API 结构，主要通过设计侧调整完成对齐，减少对已有业务的影响。' }],
            ],
            images: [],
          },
          {
            id: 'code-connect', title: '设计与代码映射',
            paragraphs: [
              '完成属性对齐后，通过 Code Connect 将 Figma 组件及其属性映射到代码组件与调用示例。AI 读取关键设计页面时，可以获取已有组件的实现依据；自定义样式和组合方式则通过 Skill 约束。',
            ],
            images: [],
          },
        ], images: [],
      },
      {
        id: 'agent-access',
        legacyIds: ['agent-access-component-index-title'],
        title: 'CLI 工具',
        paragraphs: ['为便于按需获取设计系统信息，我参考 Astryx CLI，筛选适合团队的查询能力，定义查询内容与返回结构，由研发完成工具实现。', 'CLI 查询 Skill 中的组件与规范文档，两者共用内容、使用入口独立。查询设计以让 AI 快速访问设计资源为目标：先通过名称与用途摘要定位，再按需读取属性、规则和示例，减少一次读取全部资料带来的查找负担。'],
        subsections: [
          {
            id: 'agent-tools', title: '面向任务组织查询内容', hideTitle: true,
            paragraphs: [],
            listItems: [
              [{ text: '组件查找：', bold: true }, { text: '先返回组件名称、用途摘要和后续查询入口，帮助 AI 判断相关性并定位可复用资产；' }],
              [{ text: '使用依据：', bold: true }, { text: '参考 ' }, { text: 'Astryx CLI', href: 'https://astryx.atmeta.com/docs/cli' }, { text: '，支持查询组件文档、属性、导入方式、源码与示例，为实现提供具体依据；' }],
              [{ text: '设计规范：', bold: true }, { text: '按主题读取 Skill 中的规范文档，让查询范围与当前任务匹配，并复用团队共同维护的规则。' }],
            ],
            images: [],
          },
        ], images: [],
      },
      {
        id: 'delivery', legacyIds: ['implementation', 'implementation-implementation-review-title', 'implementation-agent-usage-evaluation-title'],
        title: '项目应用',
        paragraphs: ['我根据产品的设计系统基础确定 AI 交付工作流的建设重点：已有组件与工程基础时，重点通过 Skill 和代码映射复用资产；尚无成熟设计系统时，优先通过 DESIGN.md 建立共同规则，再逐步细化组件文档与开发指引。DESIGN.md 与 Skill 可以共存，分别承担规则摘要与详细执行依据。', '这套工作流已被多个团队实际采用。设计师和外包设计人员可独立提交由研发接手的前端代码，前端工程师也使用 Skill 处理简单需求并审查实现结果。规范由团队在共用仓库中持续维护，我在涉及规则变更的 PR 合并前审核内容。'],
        subsections: [
          {
            id: 'code-delivery', title: 'OceanBase 云控制台',
            paragraphs: [
              '云控制台具备成熟的设计与前端组件库。我主动推动设计师通过 AI 参与前端交付，并在 MaaS 模块中独立完成关键页面设计、前端实现、PR 提交与合并，以及设计说明。',
              '开发中，AI 通过 Figma 与 Code Connect 获取组件映射，结合 Skill 完成样式与交互实现。研发负责后端接口对接，模块已上线。设计说明覆盖用户路径、界面、交互细节和状态流转，为接口协作与验收提供依据。',
              '本次实践完成了从设计到前端代码的交付，研发直接接手接口对接；原地编辑等实际问题又反向补充了共享规则。据本次交付观察，交接和走查返工减少，研发阶段未再因设计稿歧义返工。',
              '作为辅助观察，按项目回忆，以往单个类似需求约有 40–50 个验收细节问题，需要 2–3 轮修复；本次整个 MaaS 模块问题为个位数，主要涉及接口返回内容与设计预期的衔接。不同需求的规模与验收条件存在差异，且未保留原始记录，不据此计算提效比例或将变化全部归因于 Skill。',
            ],
            images: [{ src: '/images/design-engineering-oceanbase-console.png', caption: 'OceanBase 云控制台实例工作台：容量资源与重点指标监控', hideCaption: true }],
          },
          {
            id: 'datapilot-design-collaboration', title: 'Data Agent',
            paragraphs: [
              'Data Agent 初期没有成熟组件库，产品、设计和研发共同通过 AI 开发界面。我通过全局 DESIGN.md 统一样式、视觉规范、组件交互与布局模式，让不同角色的产出遵循同一套设计依据。',
              '针对工具栏等反复出现组合偏差的区域，将展示和操作规则沉淀到文档中。通过每周界面审查发现问题，具体偏差直接修正，共性判断由团队更新到共用仓库；涉及规则变更的内容经我审核后合并，为后续开发提供依据。',
            ],
            images: [{ src: '/images/design-engineering-data-agent.png', caption: 'Data Agent 工作台：数据资产、分析仪表盘与 Agent 对话并列展示', hideCaption: true }],
          },
        ], images: [],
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
