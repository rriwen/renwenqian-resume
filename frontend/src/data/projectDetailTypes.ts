import type { ProjectFunnelData } from './projects/databaseOps'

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
  /** 预览图的像素尺寸，用于延迟加载时保留正文高度。 */
  previewSize?: readonly [width: number, height: number]
  /** 配图下方说明（与 locale 一致的语言） */
  caption: string
  /** 在正文画廊中隐藏图注，仍保留图片按钮与全屏预览的说明。 */
  hideCaption?: boolean
  /** 设计复盘示意，不用作聊天中的真实产品截图。 */
  simulated?: boolean
  /** 允许在灯箱中放大查看细节，适合宽幅控制台截图。 */
  zoomable?: boolean
  /** 透明配图直接融入页面，不显示画廊底色和边框。 */
  transparentBackground?: boolean
  /** 展示原稿的指定区域。可选 tile 为构建生成的等分辨率局部图，也用于放大查看。 */
  sourceRegion?: { x: number; y: number; width: number; height: number; sourceWidth: number; sourceHeight: number; tile?: string }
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
  variant?: 'delivery'
  limitation?: { title: string; body: string }
  title?: string
  steps: { title: string; body: string; branch?: { title: string; body: string } }[]
}

type WorkflowTask = [role: '产品' | '设计' | '研发', action: string]
type AgentTask = [role: 'Agent', action: { operation: string; output: string }]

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
  listItems?: ProjectDetailParagraph[]
  table?: ProjectDetailTable
  architecture?: ProjectArchitectureData
  workflow?: ProjectWorkflowData
  workflowComparison?: {
    label: string
    handoff: { before: string; after: string }
    changes: { before: string; after: string }[]
    stages: {
      title: string
      highlight: { before?: WorkflowTask[0]; after?: WorkflowTask[0] | AgentTask[0] }
      /** 同一环节内按交接顺序连接各角色的任务。 */
      before: WorkflowTask[]
      after: (WorkflowTask | AgentTask)[]
    }[]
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
      preview?: { viewportWidth: number; viewportHeight: number; previewUrl?: string; poster?: string; deferHash?: boolean; showOpenLink?: boolean }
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
