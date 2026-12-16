import type { ProjectDetailBlock } from '../projectDetailTypes'
import { getDatabaseOpsFunnel } from './databaseOps'

export const DATABASE_OPS_PROTOTYPE_URL = 'https://oah5w3.axshare.com/#id=og53tu&p=%E2%91%A0_%E9%80%89%E6%8B%A9%E6%BA%90%E7%AB%AF-%E6%96%B0%E5%BB%BA-ob%E6%96%87%E6%A1%A3&c=1'

export const databaseOpsDetail: ProjectDetailBlock = {
  tags: ['2023.01-2024.06', '自助体验', '用户地图', '数据埋点'],
  paragraphs: [],
  sections: [
    {
      id: 'design-goals',
      placement: 'overview',
      hideTitle: true,
      title: '背景和目标',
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
      images: []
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
          images: [{ src: '/images/databaseops-ux-map.jpg', previewSize: [3600, 1538], caption: '用户体验地图' }],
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
            { src: '/images/databaseops-source-selection.png', previewSize: [2880, 1800], caption: '原流程：选择数据源' },
            { src: '/images/databaseops-migration-scope.png', previewSize: [1106, 782], caption: '原流程：选择迁移范围' },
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
                images: [{ src: '/images/databaseops-stepper-horizontal.gif', previewSize: [2860, 1780], caption: '' }],
              },
              {
                id: 'vertical-stepper',
                title: '纵向步骤条：点状节点',
                paragraphs: [],
                listItems: [
                  '进度与内容分区清晰，便于聚焦当前任务。',
                  '占用横向空间，窄屏需调整布局；需强化步骤状态以区别普通导航。',
                ],
                images: [{ src: '/images/databaseops-stepper-vertical.gif', previewSize: [2860, 1780], caption: '' }],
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
          images: [{ src: '/images/databaseops-rule-filter-component.png', previewSize: [2558, 2431], caption: '数据过滤：条件组合、规则嵌套与交互规范' }],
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
}
