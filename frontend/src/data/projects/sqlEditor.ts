import type { ProjectDetailBlock } from '../projectDetailTypes'

export const sqlEditorDetail: ProjectDetailBlock = {
  tags: ['开发者工具', '交互设计', '体验优化'],
  overviewFacts: [
    { label: '我的职责', value: '梳理开发者的使用问题\n负责交互与界面设计，配合研发落地' },
    { label: '研究方法', value: '开发者访谈\n可用性测试' },
    { label: '我的成果', value: '优化编辑器布局\n整理数据表格交互和暗黑模式规范' },
  ],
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
          images: [{ src: '/images/datadevelop-hero.jpg', previewSize: [2342, 1464], caption: '开发编辑器的新建表界面' }],
        },
        {
          id: 'data-table',
          title: '数据表格交互',
          paragraphs: ['围绕查询结果的查看与数据操作，整理表格的交互规则，统一操作方式、状态与反馈，减少不同场景下的理解成本。'],
          images: [{ src: '/images/datadevelop-table-spec.jpg', previewSrc: '/images/datadevelop-table-spec-preview.jpg', previewSize: [1920, 1996], caption: '数据表格重构交互细节' }],
        },
        {
          id: 'dark-mode',
          title: '暗黑模式',
          paragraphs: ['统一编辑器与数据表格的深色视觉规则，梳理背景、文字与状态色的层级，关注代码、数据和操作反馈的可读性。'],
          images: [{ src: '/images/datadevelop-darkmode.jpg', previewSize: [2342, 1464], caption: '暗黑模式' }],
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
}
