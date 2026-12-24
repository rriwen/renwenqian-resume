# DESIGN.4X

个人设计师作品集，包含项目案例、个人经历、摄影和 AI 对话。技术栈：React 18、TypeScript、Vite、React Router、Three.js；聊天 API 部署在 Vercel，无数据库依赖。

全站仅维护中文内容，英文翻译数据已移除。界面文案与聊天提示词位于 `frontend/src/i18n/translations.ts` 和 `frontend/src/lib/chat/interviewPrompt.ts`，关于页唯一正文来源为 `frontend/src/content/about/zh.md`；后续文案修改无需同步英文。

## 开发与检查

在仓库根目录运行：

```bash
npm ci
cp .env.example .env.local # 首次配置；已有配置时保留原文件
npm run dev
```

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | Vite 开发服务；聊天接口在本地执行 |
| `npm run dev:full` | 使用另行安装的 Vercel CLI 启动前端与本地 Serverless API |
| `npm test` | 验证中文内容、稳定 ID、项目映射及聊天流解析等关键行为 |
| `npm run typecheck` | 检查前端、聊天 API 和 Vite 配置 |
| `npm run build` | 类型检查并构建到 `dist/` |
| `npm run preview` | 预览构建产物；不启动 Serverless API |

环境变量模板见 [`.env.example`](.env.example)。`DEEPSEEK_API_KEY` 只由服务端读取，用于 AI 对话。

测试运行器使用 Vite 按需加载测试模块，关闭文件监听、浏览器入口扫描与依赖预构建。测试缓存仍与开发服务隔离，可在开发服务运行时执行 `npm test`。

## 按任务定位代码

### 目录分工

| 目录 | 用途 |
| --- | --- |
| `frontend/src/` | 网站源码，按页面、功能组件、数据、内容、样式与公共逻辑分层 |
| `frontend/public/` | 网站公开资源、数据快照与许可证；不存放个人 PDF 简历 |
| `api/` | 聊天服务端入口 |
| `tests/`、`scripts/` | 回归测试与正式维护的测试运行器 |
| `docs/` | 专题维护文档；设计规范见根目录 `DESIGN.md` |
| `output/pdf/` | 个人简历归档；`任文倩_产品设计师简历.pdf` 为禁止修改的初始版本，后续调整另存新文件 |
| `tmp/resume/` | 简历生成脚本、HTML 和提取材料，仅本地保留；当前初始版本排版源为 `initial-qoder-layout.html`，修改须用户明确授权 |
| `tmp/checks/` | 历次页面检查脚本与记录，仅作过程归档 |
| `tmp/screenshots/` | 临时页面截图与渲染图 |
| `dist/`、`node_modules/` | 自动生成的构建产物与依赖，不手动维护 |

临时目录由 Git 和部署忽略，`output/` 不参与部署。历史脚本包含旧文案、旧页面选择器和本机依赖路径，不属于受支持的项目命令；尤其不要直接运行简历生成与同步脚本覆盖当前文件，已移除的下载功能也不再使用旧下载检查脚本验证。后续页面截图统一写入 `tmp/screenshots/`，避免与简历材料混放。

AI 设计工程保留原首屏文案、五层架构和旧深链接。正文分为「一、项目背景」「二、现状问题」「三、设计系统改造」「四、工作流应用」。角色与交付成果位于背景，现状问题包含工具栏布局对比和协作信息缺口。`chapterTitle` 与 `headingLevel` 定义标题层级，章内小标题用阿拉伯数字重新编号。只讲产品、设计与前端如何协作，从需求评审到代码合入逐步说明 Agent 缺什么信息、如何应用规则、何时需要人确认。MaaS 仅说明设计师的代码交付、研发评审与联调、PR 合并上线和三方共用 SOP。保留组件 API 对齐、Code Connect 方案和后续一致性评估的区别。现状问题中的 `DesignGenerationDemo.tsx` 读取 `designEngineering.ts` 的 `generationExample`，对照三种 AI 生成的工具栏布局与已有设计规范，窄屏逐行展示。示意页面和提示词不作为实测结果进入聊天语料。设计系统改造采用线上版的设计资产、设计规则、代码映射、Agent 接入、质量保障五节。质量反馈由 `feedbackLoop` 提供五个步骤和复用说明。行业参照和叙事取舍见[调研笔记](docs/ai-design-workflow.md)。

AI 设计工程的「扩展 AI 对话组件」预览在 `frontend/prototype/astryx/` 本地适配 Meta Astryx 官方 AI Chat Conversation 模板。`frontend/dev/astryxPreview.ts` 将预览的 React 19 与主站的 React 18 隔离，开发和构建均沿用根目录命令。许可保存在 `frontend/public/licenses/astryx/`。预览入口由 `designEngineering.ts` 的 `prototypeEmbed` 维护。`code-delivery` 为独立小节，保留 `delivery-code-delivery-title` 深链接。正文链接到 `/project/maas#delivery`，云控制台「记忆空间」作为其他界面参考，在正文下方直接全宽展示。Token 三层映射、AI 对话组件与 CLI 模拟终端直接展示。设计规则以 Data Agent 输入框的正反例说明组件组合，设计组件与前端 API 的映射用按钮属性演示。正文和流程同步给聊天。

| 要修改的内容 | 入口 |
| --- | --- |
| 页面路由、按需加载、全局主题与浮层 | [`frontend/src/App.tsx`](frontend/src/App.tsx) |
| React 挂载、统计、样式入口 | [`frontend/src/main.tsx`](frontend/src/main.tsx)、[`frontend/src/index.css`](frontend/src/index.css) |
| 首页介绍、推荐问题与提问输入框 | [`frontend/src/pages/Home.tsx`](frontend/src/pages/Home.tsx)；首页文案读取 `translations.home`，推荐问题复用 `translations.chatbot`；点击推荐问题仅回填并聚焦输入框，Enter / 发送后在当前内容区展开聊天，Shift+Enter 换行，⌘K / Ctrl+K 聚焦；发送按钮位于输入框右下角 |
| 联系弹窗的 3D 工牌组件（首页不加载） | [`Lanyard.tsx`](frontend/src/components/Lanyard/Lanyard.tsx) 为 React 入口，由 `ContactOverlay` 打开时懒加载；通过 `renderContainerRef` 将整个弹窗作为画布，本地布局框仅确定工牌初始位置与大小；同目录 `scene.ts` 管生命周期、扩展画布和拖拽命中区域，`simulation.ts` 管物理，`textures.ts` 管纹理；保留许可证 |
| 项目名称、slug、分类、封面、顺序、中文标签 | [`frontend/src/data/projects.ts`](frontend/src/data/projects.ts) 中的 `image` 是项目封面原图，开发编辑器的两个 Tab 共用 `overviewImage` 作为详情页首图 |
| 首页精选项目与缩略图 | [`homeProjects.ts`](frontend/src/data/homeProjects.ts) 按 slug 关联项目与 [800px 预览图](frontend/public/images/home-previews/)。更新首页封面时沿用 Data Agent 应用对话图及其余两项的项目原图，生成宽 800px、质量 84 的 JPEG |
| 同一项目的独立展示入口 | [`frontend/src/data/projectViews.ts`](frontend/src/data/projectViews.ts) 维护导航视图与来源项目映射；`getProjectNavigationGroups` 使用项目正式地址且不再增加别名入口，桌面侧栏、收起栏和移动抽屉共用；视图不加入 `projects` 清单，不重复生成聊天语料 |
| 通用项目详情与类型 | [`projectDetails.ts`](frontend/src/data/projectDetails.ts) 按 slug 分派项目并保留原有导出。[`projectDetailTypes.ts`](frontend/src/data/projectDetailTypes.ts) 定义章节、正文、表格与配图类型，供详情页和聊天共用 |
| 具体案例正文 | [OceanBase MaaS](frontend/src/data/projects/maas.ts)（[双路径图与封面](frontend/src/components/project/MaasCaseStudy.tsx)、[模拟配图](frontend/public/images/maas/)）、[Text2SQL](frontend/src/data/projects/text2sql.ts)、[任务流编辑器](frontend/src/data/projects/workflowEditor.ts)、[SQL 编辑器](frontend/src/data/projects/sqlEditor.ts)、[数据库运维平台](frontend/src/data/projects/databaseOpsDetail.ts)、[AgentOps](frontend/src/data/projects/agentOps.ts) |
| DataPilot 文案、链接、配图 | [`frontend/src/data/projects/dataPilot.ts`](frontend/src/data/projects/dataPilot.ts)，页面与聊天共用；POC 以制造业为主线，依据演示准备材料组织业务理解、场景筛选、指标映射、演示数据、连续任务、评价要求和阶段产出；保留六个原章节深链接，新增 `poc-demo-data`，区分意向演示、正式验证与模拟数据；`DataPilotPocSection.tsx` 复用产品体验的单标题正文、加粗标签列表与 `DetailTable.tsx`，任务示例说明和验证边界同步进入聊天语料 |
| Data Agent 对话体验设计 Tab | [`data/projects/dataPilotNarrative.ts`](frontend/src/data/projects/dataPilotNarrative.ts) 提供独立叙事，复用原版演进素材与结果指标；默认展示 narrative，仅展示对话体验设计与海外 SaaS 探索；旧正文深链接保留，`editorialNotes` 仅展示待补材料，不进入聊天事实 |
| Data Agent 生产晨会场景 | `data/projects/dataPilotScenario.ts` 保存五步示例与截图要求；`DataPilotScenario.tsx` 手动切换提出问题、持续追问、分析原因、生成应用、修改应用。步骤以编号、连接线与当前态展示，可直接跳转；示例数据与截图占位不进入聊天事实或媒体清单。 |
| 设计工程案例与分层架构图 | [`frontend/src/data/projects/designEngineering.ts`](frontend/src/data/projects/designEngineering.ts) 保存中文文案与架构数据，正文与三方协作分工由同一份数据维护，页面和聊天共用；[`ProjectArchitecture.tsx`](frontend/src/components/project/ProjectArchitecture.tsx) 与 [`project-architecture.css`](frontend/src/styles/components/project-architecture.css) 绘制五层架构，保留旧 `design-highlights` / `project-gallery` / `connections` 深链接 |
| 设计工程图示 | [`DesignEngineeringFigures.tsx`](frontend/src/components/project/DesignEngineeringFigures.tsx) 渲染系统构思、质量反馈循环、Skill 流程与交付 SOP。系统构思用 [`design-approach.css`](frontend/src/styles/components/design-approach.css) 在动态渐变展板中按协作环节、问题、改造思路三列展示，按方案设计、开发实现、产品验收分为三组。改造思路静态展示能力名称和具体做法。方案设计与开发实现分别通过 `rowSpan` 对应两项能力。[`DesignRuleDemo.tsx`](frontend/src/components/project/DesignRuleDemo.tsx)、[`DesignMappingDemo.tsx`](frontend/src/components/project/DesignMappingDemo.tsx) 与 [`DesignCliDemo.tsx`](frontend/src/components/project/DesignCliDemo.tsx) 分别演示对话输入框布局、按钮属性映射和组件查询。设计规则正文读取 `rule-practice`、`project-design-rules` 和 `agent-decisions`（合并规则判断与例外处理，保留两处旧锚点），`designMdIllustration` 通过 `CaseStudyGallery` 展示 DESIGN.md 结构图，仅用于页面预览。`DesignWorkflowFigures.tsx` 读取 `workflowComparison` 和 `feedbackLoop` 展示协作泳道图与质量反馈循环。泳道图按五个环节对齐改造前后两条路径。改造前分产品、设计、研发三条泳道，改造后将各环节连续的人工操作合并为「人」，Agent 泳道展示执行和产出。人描述需求，Agent 调用 Skill 构思关键页面、调用 CLI 实现前端，再调用 Skill 验收。人工审查与接口联调后，由 Agent 修复问题并交付。原始数据和聊天语料保留各角色的职责与交接顺序。点击说明卡或分区标签时，对应的关键节点同步高亮。窄屏按环节纵向排列，保留行名。`siteCorpus.ts` 同步读取前后变化、交接顺序、规则调用、交付物与验收职责。章节与小节的 `screenshotPlaceholder` 仅用于页面占位。 |
| 开发编辑器合集 | [`DevelopmentEditorsCaseStudy.tsx`](frontend/src/components/project/DevelopmentEditorsCaseStudy.tsx) 在 `/project/datadevelop` 以 SQL 编辑器、任务流编辑器两个 Tab 复用原案例；默认选中任务流编辑器，`?editor=sql` 打开 SQL 编辑器，旧 `/project/workflow-editor` 保留查询与 Hash 重定向到对应 Tab；导航仅展示「开发编辑器」 |
| 项目详情布局 | [`ProjectDetail.tsx`](frontend/src/pages/ProjectDetail.tsx) 分派；[`components/project/`](frontend/src/components/project/) 包含通用详情、DataPilot、画廊、图片查看器和共用锚点导航；DataPilot 正文 tab 切换保持滚动位置，顶部下拉菜单和深链接仍定位章节 |
| 数据库运维视觉版 | [`DatabaseOpsVisualCaseStudy.tsx`](frontend/src/components/project/DatabaseOpsVisualCaseStudy.tsx) 在 `/project/databaseops` 按需加载，并导入 [`databaseops-visual.css`](frontend/src/styles/components/databaseops-visual.css)；[`data/projects/databaseOpsVisual.ts`](frontend/src/data/projects/databaseOpsVisual.ts) 保存中文展示标题、图注与素材入口，案例正文继续读取原 `databaseops` 详情；[`databaseops-visual-source-setup.jpg`](frontend/public/images/databaseops-visual-source-setup.jpg) 为现有原型的真实截图 |
| 视觉版首屏动效 | [`MeshGradientBackground.tsx`](frontend/src/components/project/MeshGradientBackground.tsx) 使用 Paper Shaders Mesh Gradient，对齐 OceanBase DataPilot 官网首屏的四色色值和动画参数；仅自动播放，支持减少动态效果、离屏暂停和静态回退 |
| Text2SQL 交互原型 | [`SqlEditorPrototype.tsx`](frontend/src/pages/SqlEditorPrototype.tsx)，独立路由 `/prototype/text2sql`；[`components/sql-prototype/model.ts`](frontend/src/components/sql-prototype/model.ts) 管本地模拟逻辑，页面按需导入 [`styles/components/sql-prototype.css`](frontend/src/styles/components/sql-prototype.css)；在 Text2SQL 概述下方以 1280×720 画布等比嵌入预览（`?embed=1` 隐藏内部返回入口），也支持独立打开，按原稿还原编辑器内 AI 流程；AI 回复与 SQL 执行均为本地模拟，不访问真实数据库 |
| 数据库迁移交互漏斗 | [`data/projects/databaseOps.ts`](frontend/src/data/projects/databaseOps.ts) 保存中文数据与估算标记；[`ProjectFunnel.tsx`](frontend/src/components/project/ProjectFunnel.tsx) 提供阶段选择和数据说明，[`FunnelGraphic.tsx`](frontend/src/components/project/FunnelGraphic.tsx) 基于 Lieflat L13 模板绘制 SVG；支持阶段选择、滚入动画、减少动效、深浅主题与响应式布局；缩小数量、突出各步转化率；选型和来源见 [`docs/databaseops-chart.md`](docs/databaseops-chart.md) |
| 关于页、项目详情与 AI Lab 滚动页头 | [`ReadingPageHeader.tsx`](frontend/src/components/ReadingPageHeader.tsx) 观察原始 h1，标题滚出视口后显示顶部吸附页头，DataPilot 的 `DataPilotPartMenu.tsx` 下拉菜单与顶部标题同时出现和隐藏；样式位于 `styles/components/page-header.css`，不改变正文布局或锚点位置 |
| 关于页与项目页锚点组件 | [`SectionAnchorNav.tsx`](frontend/src/components/SectionAnchorNav.tsx) 统一刻度、提示与焦点状态；项目的 Hash 和章节高亮由 `ProjectAnchorNav` 管理 |
| 关于页文案与解析 | [`content/about/zh.md`](frontend/src/content/about/)、[`parseAboutContent.ts`](frontend/src/content/about/parseAboutContent.ts)；[`content/about.ts`](frontend/src/content/about.ts) 负责加载与缓存 |
| 关于页布局与时间线 | [`About.tsx`](frontend/src/pages/About.tsx) 组合 [`components/about/`](frontend/src/components/about/) 中的经历、项目卡片与时间线 |
| 外部 Notion 博客入口 | [`WritingLink.tsx`](frontend/src/components/WritingLink.tsx) 展示「随便写写」链接与 Notion 图标；地址由 `data/siteLinks.ts` 与聊天语料共用，当前不在导航中展示 |
| AI Lab 作品卡片 | [`frontend/src/pages/Experiments.tsx`](frontend/src/pages/Experiments.tsx)，导航入口 `/playground`，兼容旧路由 `/experiments`；展示上图下文的作品卡片，桌面三列、窄屏两列或单列，卡片和弹窗共用项目标题，首张为「Token 用量」，「4x 提示词库」位于最后一个作品位，封面为 16:9，样式位于 `styles/components/playground.css` |
| AI Lab 交互实验 | [项目清单](frontend/src/data/playground.ts) 与聊天语料共用。新增实验在 [components/lab](frontend/src/components/lab/) 按需加载，LabCover、LabDialog 和 lab.css 分别管理封面、弹窗和通用控件。[LabTitle](frontend/src/components/lab/LabTitle.tsx) 仅在「Token 用量」弹窗标题旁显示方块标志。 |
| AI 文本编辑器 | `components/ai-editor/AIEditorOverlay.tsx` 维护选区工具栏与替换预览，`editorAI.ts` 通过 AI Lab 的 `/api/chat` 流式接口调用 DeepSeek 改写与提问。`styles/components/ai-editor.css` 维护工具栏切换与回复展开动效。 |
| 个人 PDF 简历归档 | `output/pdf/`：主版本、历史版本与 Qoder 副本集中保存，内容完全相同的原网站附件已去重；网站不再提供 PDF 下载 |
| 摄影内容 | [`frontend/src/pages/Photography.tsx`](frontend/src/pages/Photography.tsx)、[`frontend/public/data/instagram.json`](frontend/public/data/instagram.json) |
| 分组侧栏与移动端抽屉 | [`SiteSidebar.tsx`](frontend/src/components/SiteSidebar.tsx)；[`SidebarRail.tsx`](frontend/src/components/SidebarRail.tsx) 提供收起后的图标导航与项目分类浮层；[`Header.tsx`](frontend/src/components/Header.tsx) 管理导航开关与焦点；「摄影记录」下方提供带文字的「联系我」菜单，与前一项额外间隔 16px；收起侧栏时使用对应图标入口，移动端抽屉保持相同顺序；[`PageToolbar.tsx`](frontend/src/components/PageToolbar.tsx) 在所有页面右上角提供主题按钮，仅在首页对话入口及聊天界面且存在非空历史对话时展示历史按钮，使用无边框图标 |
| 导航、联系浮层、图标 | [`frontend/src/components/`](frontend/src/components/) |
| AI 聊天界面与会话 | [`ChatbotView.tsx`](frontend/src/components/ChatbotView.tsx) 按需加载 [`ChatPanel.tsx`](frontend/src/components/chat/ChatPanel.tsx)；[`ChatStoreProvider.tsx`](frontend/src/components/chat/ChatStoreProvider.tsx) 在应用层维持共享会话状态，首页对话入口和聊天界面右上角的 [`ChatHistory.tsx`](frontend/src/components/chat/ChatHistory.tsx) 可查看、继续和删除历史；[`useChatThread.ts`](frontend/src/components/chat/useChatThread.ts) 为聊天界面连接状态与按需生成的语料；对话内容最大 720px，输入框与首页共用 [`composer.css`](frontend/src/styles/components/composer.css) |
| 聊天语料、传输与工具 | [`siteCorpus.ts`](frontend/src/lib/siteCorpus.ts) / [`deepseekChat.ts`](frontend/src/lib/deepseekChat.ts) → [`api/chat.ts`](api/chat.ts)；[`lib/chat/`](frontend/src/lib/chat/) 管 SSE 解析、文字渐显和历史校验；`chatStore.ts` 管多会话并行请求与命令队列，`conversationStorage.ts` 管本地保存与旧记录迁移，`conversationTitle.ts` 将首条问题归纳为简短主题（保留项目身份，未知主题精简提问原文） |
| 聊天系统提示词与面试回答 | [`interviewPrompt.ts`](frontend/src/lib/chat/interviewPrompt.ts) 为中文系统提示词唯一来源，由 `translations.chatbot.systemPrompt` 引用；面向产品经理或设计师面试，回复以「嗯！」开头、轻快简洁；自我介绍约 30 秒，保持短段落，主体只讲蚂蚁集团·OceanBase，之前工作一句话；B 端通用方法储备与 `siteCorpus` 个人事实分开，不将知识当作实际经历 |
| 聊天 Markdown 与项目配图 | [`ChatMessageContent.tsx`](frontend/src/components/chat/ChatMessageContent.tsx) 渲染 assistant Markdown，保留用户原文及历史内容；[`projectImages.ts`](frontend/src/lib/chat/projectImages.ts) 提供与 `siteCorpus` 共享的现有配图清单，过滤占位与需裁剪的原稿，DataPilot 仅取 `experience`；原始 HTML 与外部图片不渲染 |
| 当前会话记忆与上下文余量 | [`lib/chat/context.ts`](frontend/src/lib/chat/context.ts) 统一预算、估算和完整轮次选择；[`ContextMeter.tsx`](frontend/src/components/chat/ContextMeter.tsx) 在发送按钮旁展示余量，样式位于 `styles/components/chatbot.css` |
| 气泡二次确认 | [`Popconfirm.tsx`](frontend/src/components/Popconfirm.tsx) 提供锚点定位、屏幕边缘避让及键盘交互，供历史对话删除使用；样式位于 `styles/components/popconfirm.css` |
| 页内聊天的 Hash 状态与路由同步 | [`frontend/src/hooks/useHashOverlay.ts`](frontend/src/hooks/useHashOverlay.ts) |
| 公共文案与固定中文界面 | [`frontend/src/i18n/translations.ts`](frontend/src/i18n/translations.ts)、[`LanguageContext.tsx`](frontend/src/i18n/LanguageContext.tsx)；界面固定使用中文，不再读取或提供语言切换，原有中文内容数据继续保留 |
| 样式与响应式 | [`styles/components.css`](frontend/src/styles/components.css) 按序导入 [`styles/components/`](frontend/src/styles/components/) 中的通用样式，跨组件断点在 `styles/responsive.css`。项目详情由 `ProjectDetail.tsx` 按路由加载 [`styles/project.css`](frontend/src/styles/project.css)，保留原组件顺序并在最后应用项目专属窄屏规则 |
| Data Agent 样式 | [`datapilot.css`](frontend/src/styles/components/datapilot.css) 按原级联顺序导入 [分组样式](frontend/src/styles/components/datapilot/)，包括共用布局、取数路径、对话、策略、场景、设计展板与报告展板 |
| 开发服务、本地聊天接口、打包 | [`frontend/vite.config.ts`](frontend/vite.config.ts) |
| 线上 API 入口与部署 | [`api/`](api/)、[`vercel.json`](vercel.json) |
| 内容与交互回归测试 | [`tests/`](tests/)，运行器 [`scripts/test.mjs`](scripts/test.mjs) 使用 Vite 转换 TS/TSX 与 Markdown |

持续对话展示由 `frontend/src/components/project/DataPilotDialogueTabs.tsx` 管理「结果追问、上下文与记忆、定时任务」三个手动 Tab；每个 Tab 采用整块动态渐变展板，左侧文字紧凑排列，右侧为 4:3 截图轮播占位，`DataPilotDialogue.tsx` 保留原生方案示意组件，文案仍来自 `dataPilot.ts`，保留原章节深链接。

截图轮播由 `frontend/src/components/project/ScreenshotCarousel.tsx` 共用：5 秒自动切换、横条进度倒计时与手动选择；离屏、后台、截图悬停、键盘聚焦和减少动态效果时暂停。

## 内容来源

- 当前会话的追问携带问答历史与站点资料，刷新后继续沿用该会话内容；不同会话的记忆独立。[`lib/chat/context.ts`](frontend/src/lib/chat/context.ts) 为前后端共用的预算与完整轮次选择逻辑，使用应用侧 64,000 token 预算（含 2,048 token 回复预留）与 500,000 字节请求上限，不再固定截取 99 条消息。超出容量的早期消息仍留在本地历史，但不参与当前回复；最新一轮过长时阻止请求。聊天发送按钮左侧的 [`ContextMeter.tsx`](frontend/src/components/chat/ContextMeter.tsx) 显示估算余量，计入站点资料、历史和草稿，支持悬停、聚焦或点击查看说明。这是应用预算与本地估算，不是模型标称窗口或服务商账单用量。

- 项目分类与标签来自同一条 `projects.ts` 记录，调整顺序不会错配分类或标签。`projectCategories` 定义 AI 产品、AI 设计工程、平台工具的稳定 ID、顺序和中文名称；`getProjectGroups` 为侧栏提供统一分组。通用详情读取 `projectDetails.ts`；`dataagent` 的 DataPilot 案例统一读取 `data/projects/dataPilot.ts`，不要在页面或聊天语料中另写一份文案。
- 数据库运维平台统一展示 `/project/databaseops`，旧地址 `/project/databaseops-visual` 保留查询与 Hash 后重定向到正式地址。详情页和聊天共用 `data/projects/databaseOpsDetail.ts`。
- Text2SQL 原型 `/prototype/text2sql` 按需加载，使用独立产品界面，不展示作品集导航、聊天或联系浮层；应用层会话 Provider 保持存续。原型默认按截图使用浅色，暗色切换仅作用于原型，不修改站点主题偏好。AI 回复和 SQL 执行均为本地演示；原稿中标注「待定」的结果审阅、异常反馈在原型中可体验，不作为当年最终上线或效果的证据。
- 数据库运维平台的诊断记录、设计策略、步骤条 GIF 与原型测试说明统一维护在 `data/projects/databaseOpsDetail.ts`；正文片段的 `href` 同时供页面链接与聊天语料使用，原型地址由 `DATABASE_OPS_PROTOTYPE_URL` 统一定义。创建流程内嵌原型由小节 `prototypeEmbed` 定义，使用 16:9 iframe；Axure 链接参数 `c=1&sc=1` 默认隐藏播放器顶栏并按宽度缩放；`PrototypePreview.tsx` 在鼠标停留 2 秒后启用交互，光标旁显示倒计时，移出后重置；触屏点击与键盘 Enter 可直接启用。原始过程配图可通过 `imagesDisclosure` 折叠，沿用画廊与全屏预览；背景和目标表位于正文首节（`design-goals`），设计机会表以分组标题和列表还原策略内容；步骤条探索通过小节的 `comparison` 嵌入第一个设计决策，桌面左右对照、窄屏上下排列，步骤条不设独立目录刻度，保留 `stepper-design` 元素 ID 兼容旧链接。优化后的三步流程统一为「连接数据源 → 设置迁移类型 → 选择迁移对象」，对象选择分为穿梭框勾选、白屏规则配置和文件导入。小节的 `comparisonPlaceholder` 提供左旧右新、窄屏上下排列的配图占位，配图准备说明不进入聊天语料。16.8% 与 75% 均为埋点统计的任务创建完成率，分别对应优化前熟练用户、优化后新用户，时间窗口与用户群不同，不表述为直接提升幅度；关于页保持同一口径。
- 关于页读取中文 Markdown，所有 `##` 章节和 `###` 条目都用隐藏注释声明稳定 ID：

  ```md
  ## 核心工作经历 <!-- id: work -->
  ### 高级体验设计师 <!-- id: oceanbase -->
  ```

  章节 ID 为 `work`、`projects`、`education`、`contact`；条目 ID 在同一文件中唯一，同义条目长期稳定保持一致，改标题或顺序时保留 ID。新增工作条目会自动展示，项目卡片跟随 `oceanbase` 条目；教育经历在工作经历与联系方式之间展示学校、专业、学历和时间，完整教育数据继续供聊天使用。重复或缺失 ID 会报错。
- 「随便写写」导航入口已移除；外部 Notion 地址与原组件保留。
- 聊天语料由本地项目、About 与翻译资源汇总，见 `buildSiteCorpus`。首次打开聊天时加载 `ChatPanel` 并生成当前语言语料；通过侧栏或站点标志离开聊天后保留会话和进行中的流式响应。首页提问和历史选择操作由 `App` 按有序命令转交并消费一次，新对话在有待处理命令时排队，否则由常驻 store 立即清空已选会话；问题绑定所属会话，已有回复进行中时排队等待。不同会话可以并行生成，停止按钮只影响当前会话并保留已显示文本。聊天界面不展示返回按钮，历史入口仅在首页对话入口与聊天界面且存在非空历史对话时于右上角展示，列表支持查看、续聊和单条删除，删除前通过锚定移除按钮的 `Popconfirm` 气泡确认；删除当前聊天后返回首页，删除其他记录保留当前页面和对话，删除生成中的记录会取消其请求及队列。删除失败保留原记录供重试，同源标签页通过存储事件同步删除。历史按会话保存在版本化 `localStorage` 中，流式内容每 500ms 最多保存一次，结束、停止或离开页面立即保存；首次发送才进入历史。标题通过本地规则将首条提问归纳为主题，已有记录读取时同样归纳，不额外请求模型、不修改消息内容或历史排序。旧 `sessionStorage` 单会话成功迁移后移除旧副本，刷新恢复内容但不自动重发中断请求；存储失败时保留内存聊天并提示未保存。
- 联系弹窗由 `App` 的页面内状态控制，打开和关闭均不修改 URL 或浏览器历史，保留原页面的锚点、聊天状态和滚动位置；支持确认按钮、遮罩与 Escape 关闭，实际切换路由后自动关闭。
- 摄影读取本地 JSON 快照；Instagram 本地图片已清理，快照为空，保留 `/photography` 空状态及主页链接；维护流程见 [`docs/instagram-sync.md`](docs/instagram-sync.md)。

网站固定使用中文，不再提供中英文切换，忽略旧语言偏好；首次访问默认亮色，手动选择的主题在本地保存，刷新后沿用。主题在首屏绘制前初始化。桌面端（>900px）使用 256px 可收起的固定分组侧栏，收起后保留 72px 图标栏，顶部默认显示 4x，悬停或键盘聚焦切换展开图标，可重新展开；项目合并为单个图标，悬停或点击展示分类与项目名称，其他图标显示菜单名；900px 及以下使用带焦点管理的导航抽屉。右侧正文使用页面滚动，布局按可用内容宽度适配；侧栏列出全部六个项目，全站不再展示页脚。关于我 / Resume 入口继续使用 `/about`，保留原有内容及章节 ID。侧栏「新对话 / New chat」创建空白会话并返回首页 `/`，不终止其他会话；DESIGN.4x 返回首页 `/`。一级导航使用 圆角线性图标，分类内项目不重复添加图标。

项目详情统一参考数据库运维平台的呈现方式：标题、简介、标签、主图，以及宽幅正文、渐变展板、折叠过程材料和胶囊原型按钮。共用媒体组件为 `components/project/CaseStudyMedia.tsx`，首屏短简介来自 `data/projects/caseStudyPresentation.ts`，通用与 DataPilot 展示样式为 `styles/components/case-study.css`；保留各项目原有章节与共用 `ProjectAnchorNav`，不展示返回或相邻项目导航。数据库运维平台使用 `/project/databaseops`，旧视觉版路径重定向至该地址。通用项目锚点由 `data/projectAnchors.ts` 根据已有内容生成，保留已有章节 ID；支持带 Hash 的直达链接、刷新、前进后退和当前章节高亮。960px 以上复用关于页的 `SectionAnchorNav` 内容区左侧刻度（顶部距视口 248px，与 Data Agent 菜单项顶部对齐）、位置和间距；取消竖向分割线、缩小刻度间距并上移，悬停或键盘聚焦放大刻度，960px 以下隐藏锚点导航。

首页展示个人介绍、提问输入框与推荐问题，按可用高度布局，短屏自然滚动，不展示或加载 3D 工牌；项目入口位于侧栏与首页精选卡片，首页展示四张精选项目卡片。推荐问题使用带边框的胶囊按钮，不展示悬停箭头；移动端以 12px 字号横向单行排列，超出后可横向滚动，中文简介以较小字号保持单行，菜单按钮右侧显示 DESIGN.4x 首页链接。首页直接加载；About（关于我）、项目详情、摄影和一些尝试按路由懒加载。全局样式按 tokens → foundation → components → prose → responsive 顺序加载，拆分组件样式时保留 `components.css` 的导入顺序。

## 前端加载与验证

- `ProjectGallery.tsx` 优先加载首图。正文使用 `previewSrc` 作为轻量预览，`previewSize` 为预览图的实际宽高。带尺寸或 `sourceRegion` 的配图预留比例，接近视口 640px 时请求，其余正文图片使用原生懒加载。全屏和聊天继续读取 `src`。Text2SQL 交互示例由 [sqlInteractionTiles.ts](frontend/dev/sqlInteractionTiles.ts) 根据原稿坐标为正文和全屏提供原分辨率局部图，开发时按需响应，生产构建时生成。
- `PrototypePreview.tsx` 在首次接近视口 640px 时加载并停止观察。同一项目页内滚动保留已加载的 iframe 和交互状态，离屏静态预览由浏览器跳过绘制。Data Agent 内嵌示例用 URL 片段指定视图，共用短期缓存的 HTML，独立链接仍支持查询参数。生产构建为 Astryx 生成无脚本的 `preview.html`，放大时加载交互版 `index.html`。
- `MeshGradientBackground.tsx` 与 `meshSlots.ts` 按可见状态分配两个 WebGL 名额，进入视区并取得名额后加载着色器。离屏立即暂停，短暂滚回可复用画布。
- `ChatStoreProvider` 将只需派发命令的调用方和订阅流式状态的调用方分开。输入区复用固定语料的预算计算，关闭时跳过余量计算。跨标签页删除只清理对应会话，保留其他会话的选择与生成状态。
- 复测时运行 `npm run build -- --manifest`，按 `dist/.vite/manifest.json` 的入口及 `imports` 去重统计脚本和样式，动态导入单列。首页配图另计 `home-previews/` 四个文件。生产预览中验证项目跳转、延迟配图、全屏原图和 Data Agent 图表。

## 快速搜索

资源清理：`tmp/` 中的临时渲染图、`output/design-engineering/` 与 `output/text2sql/` 中的页面验收截图不作为站点资源维护，后两者已加入忽略规则。简历发布源及生成材料保留；`frontend/public/` 的历史素材和许可证不能仅因没有文本引用而删除，需同时核对动态路径与外部链接用途。

先按上表缩小范围，再搜索符号或 class，避免一次性读取大型页面、样式文件或图片目录：

```bash
rg --files frontend/src api tests
rg -n 'getDataPilotContent|DATA_PILOT_DEMO_URL' frontend/src/data/projects frontend/src/components/project
rg -n 'home-hero' frontend/src/pages/Home.tsx frontend/src/styles/components/home.css
rg -n 'buildSiteCorpus|sendDeepseekChatStream' frontend/src/lib api
```

`dist/`、`node_modules/`、`.vercel/` 和 `tmp/` 已被 Git 忽略。`output/` 保存独立交付物；它与 `frontend/public/` 中的同名文件不一定相同，不用于代码检索。删除图片前还需检查 Markdown、JSON、动态路径及外部链接的引用。

视觉规范见 [`DESIGN.md`](DESIGN.md)。修改后运行 `npm test` 和 `npm run build`；开发中可单独运行 `npm run typecheck`。涉及界面时再检查相关页面的中文、深浅主题和移动端表现。


保留的 DeepSeek 标志素材（当前界面不展示）使用[官方品牌素材 ICON.svg](https://github.com/deepseek-ai/awesome-deepseek-integration/blob/main/docs/_logo%20svg/ICON.svg)，保存在 `frontend/public/images/deepseek-logo.svg`；[品牌素材使用规范](https://github.com/deepseek-ai/awesome-deepseek-integration/blob/main/docs/_logo%20svg/guidelines.md)。

- 设计工程为直接进入 `/project/aidesignsystem` 的一级导航，不显示二级菜单；桌面、移动端抽屉和收起侧栏保持一致。原 Design Token、Skills、DESIGN.md 路由与内容保留，但不再作为导航菜单展示。

- 项目导航使用 `navigationTitle` 覆盖菜单名称（AI 智能问数），`hiddenFromNavigation` 隐藏入口但保留详情路由（Agent 记忆插件）。Text2SQL（`/project/text2sql`）依据早期交互稿整理中文案例，内容保存在 `data/projects/text2sql.ts`，原稿 `public/images/text2sql-interaction-design.png` 默认折叠；项目已上线，个人职责为产品界面设计，原稿标注「待定」的结果审阅与异常反馈仍按方案探索描述，不推断最终落地或效果指标。任务流编辑器（`/project/workflow-editor`）依据原始设计文章整理中文案例，内容保存在 `data/projects/workflowEditor.ts`，原文配图默认折叠。


数据库运维视觉版的全部配图展板复用 `MeshGradientBackground`。配色取自 OceanBase DataPilot「从问数到报告」四个面板（实际为冰蓝与紫粉两套交替），按素材路径稳定打散分配；`ProjectGallery.imageFrame` 仅在视觉版启用，原版布局不变。图注位于展板外，首屏继续隐藏图注。

- 数据库运维平台仅展示当前视觉版本，导航以「数据库运维平台」指向 `/project/databaseops`；旧 `/project/databaseops-visual` 重定向到正式地址并保留查询参数和 Hash，不再展示原版布局及阅读原版入口。原始项目数据继续供当前版与聊天共用。

工作经历支持在 Markdown 日期行后、职责列表前添加概述段落，由 `parseAboutContent.ts` 解析为 `summary`，`WorkEntry` 展示并同步进入聊天语料。

发布快捷指令：`/deploy`，使用本地 `deploy` 技能验证、提交、推送并部署 Vercel 生产环境。


DataPilot 产品体验正文以多轮对话、人机交互和智能体回放孵化为主线，正文以客户或用户问题举例，不展示客户名称，交互方案与验证结果保持区分；保留原章节 ID 与 POC、海外探索分组。`data/projects/dataPilot.ts` 的 `designPlaceholder` 保存七组待补设计稿说明，仅在页面展示，不进入聊天事实或媒体清单；首屏简介同样由该文件维护。产品体验正文仅显示 `title` 章节标题，不展示 `intro` 副标题。

DataPilot 的 `product-evolution` 章节说明问数、应用生成、与应用持续对话三个阶段，分别对应现有问数示意、画布探索、三栏布局；画布阶段保留设计稿占位与配图说明，其他阶段使用已有截图。

DataPilot 页面不再展示目标用户、产品目标、衡量标准三列信息，产品演进直接衔接持续对话体验；原始背景数据保留供聊天使用。

- AI 问数产品演进通过 `DataPilotEvolution.tsx` 展示三阶段手动切换，左侧阶段说明、右侧截图；无自动轮播，支持方向键。素材来自 `dataPilot.ts` 的 `evolutionMedia`，缺失画布截图保留配图说明，真实截图同步供聊天使用。

- AI 问数体验正文通过 `DataPilotSection.group` 归为「持续对话体验」与「Agent 问题排查」，子节保留原 ID 与深链接；目录仅显示分组，聊天语料保留分组和子节层级。背景目标、产品演进、验证结果继续独立展示。

- AI 问数验证结果由 `DataPilotResults.tsx` 以并排大数字与比例图展示，数据来自 `dataPilot.ts` 的 `adoptionResult`，保留发布应用数 / 创建应用数口径。导航分类显示「平台工具」，稳定分类 ID 仍为 `data-tools`。

- 聊天的 AI 问数语料读取当前展示的首屏 lead 与正文分组，不再导入已隐藏的 paragraphs / metadata；仅保留真实配图说明，排除配图占位。回答以最新站点资料为准，项目详情中的状态、指标及统计口径优先于历史回答，规则维护在 `lib/chat/interviewPrompt.ts`。

AI 问数的背景目标与全链路梳理通过 `dataPilot.ts` 的中文 `diagram` 数据展示取数路径和分析任务示意；`DataPilotJourney.tsx` 渲染原生响应式流程图，同一内容同步进入聊天语料。示意表达设计目标与关注点，不作为自动路由、权限申请等能力的上线证据。

Data Agent 分为「项目背景」（`overview`）与「产品演进」（`product-evolution`）两个独立章节，各自显示标题与目录项。背景包含初衷、取数路径图与三列摘要；产品演进包含访谈发现与三阶段手动切换。保留原深链接，聊天语料同步章节层级。

持续对话体验由 `DataPilotDialogueTabs.tsx` 展示，`DataPilotDialogue.tsx` 保留原有示意实现。中文正文、设计取舍与示意内容统一维护在 `dataPilot.ts` 的 `dialogue` 字段，`siteCorpus.ts` 同步读取且保留方案性质说明。原章节 ID 不变，`designPlaceholder` 保留为后续真实设计稿说明，在已有原生示意的章节不重复显示占位展板。样式位于 `styles/components/datapilot.css`，支持键盘、深浅主题和窄屏。

持续对话首节通过 `groupIntro` 作为分组导语展示，保留 `continuous-analysis-example` 深链接与任务示意，不显示独立标题、不占子节编号；页面与聊天保持相同层级。

Data Agent 持续对话体验以个人贡献描述产品规则、交互设计及工程协作，区分条件继承、对象关联、执行反馈；状态存储、上下文组装、权限校验、工具调用和重试实现归工程，不写为个人底层技术交付。图注保留行为规则与联合验收重点，不将方案写为已验证成果，中文正文与聊天语料同步。

Data Agent 在持续对话前增加「问答体验」分组（`qa-experience`），以 `qa-overview` 展示导语与三行标签说明（`steps`），标签为问答前、问答中、问答后，每行将用户目标与设计判断合并为一句话，后接 `qa-entry`、`qa-execution`、`qa-result` 三个稳定 ID，分别讲问答前入口与首次澄清、问答中过程与产物分离、问答后结果阅读与核查。`DataPilotQA.tsx` 采用顶部问题说明、下方左侧渐变交互示意与右侧判断／取舍／验收的布局，窄屏按问题、示意、说明顺序堆叠；衔接持续对话的文案置于第三环节末尾。该组件渲染渐变展板上的模拟界面，支持首次范围确认、执行中／无数据／查询失败／生成失败状态切换、报告／明细切换与来源展开；正文按具体问题、设计判断、关键取舍、协作与验收组织，首次问答聚焦范围明确、异常反馈与结果核查，条件继承和报告更新留在持续对话部分。正文与中文示意内容来自 `dataPilot.ts` 的 `qaExperience`；`siteCorpus.ts` 仅收录正文、设计判断和衔接段，排除 `mockup` 模拟数据及界面内容，不将参考截图中的自动授权、置信度检测、Skill 和定时任务写成上线成果。 布局研究与调整说明见 [docs/dataagent-qa-layout.md](docs/dataagent-qa-layout.md)。

Data Agent 案例以“持续探索数据，同时保留可阅读、可修改、可分享的报告”为主线；背景保留自然语言问数的初衷与 BI 访谈发现，演进保留简单问数、生成报告、持续对话的三阶段说明，问答体验压缩为三阶段铺垫，持续对话重点讲条件承接、分析与报告修改的边界、任务与产物状态。结果区明确 15%→60% 为整体迭代结果，`bullets` 首项保留公式，其余项展示反思；POC、海外与 Agent 排查内容保留。

Data Agent 在项目背景末尾呈现定位摘要，使用网格呈现，包含目标用户、产品目标、衡量标准、核心职责与设计挑战；窄屏纵向排列。中文内容由 `data/projects/dataPilot.ts` 的 overview.table 维护并同步进入聊天；采纳率仅作为整体迭代指标，不归因于单项设计。

问答体验使用 `DataPilotQATabs.tsx` 以问答前、问答中、问答后三个手动 Tab 展示，参考 LakeBase 应用场景的居中 Tab 与整块渐变左文右图布局，窄屏堆叠。原 qa-entry / qa-execution / qa-result 深链接、刷新与前进后退保留；Tab 切换原地更新 Hash，支持方向键与 Home / End，“算什么、怎么算、如何查”说明分别放入对应 Tab；内容仍由 dataPilot.ts 统一维护。

Data Agent 取数路径图使用 `MeshGradientBackground` 实时网格渐变，沿用 LakeBase 首屏的蓝白配色；色块内部连续流动，不使用背景图片平移缩放。保留离屏／后台暂停、减少动态效果静止与静态渐变回退。`lakebase-banner-background.jpg` 保留为历史参考素材。

截图轮播仅保留可点击的进度横条；点击后重置计时并继续自动轮播，不因鼠标停留在横条或点击聚焦而暂停。未选中横条使用浅底，当前倒计时轨道使用深底，填充使用深色。

问题排查复用 `DataPilotDialogueTabs.tsx` 的渐变展板与截图轮播，按找到步骤、核对依据、修正复测展示；保留 `agent-replay`、`accuracy` 深链接，补充 `agent-evidence`。

Data Agent 的 `screenshotBriefs` 保存各 Tab 截图的准备要求，由 `ScreenshotCarousel` 展示，独立于产品事实与聊天语料。新增操作边界保持方案表述，整体采纳率不作为单项规则的验证证据。

Data Agent 产品体验采用客观表述，职责覆盖对客需求与场景、产品需求规划、前端设计研发与验证、后端接口协作，以应用采纳率为目标。产品演进按用户要求保留原有两段正文与三阶段说明，不在该节追加上线状态与职责叙述。问答体验、持续对话与问题排查按用户要求恢复审查改写前的表述，保留方案与实际效果的区分；中文与聊天语料同步，成果与反思保持独立。

Data Agent 定位摘要位于项目背景末尾，由 overview.table 统一维护：两行三列，首行为产品目标、目标用户、衡量标准，次行为核心职责、设计目标、设计挑战；仅保留整组顶部的分割线，无外框和内部网格线，窄屏纵向排列。职责与挑战使用精简客观表述，不在背景正文重复长段说明，中文与聊天语料同步。

持续使用智能报告（`continuous-dialogue`）按 ①围绕报告分析、②可控修改（`report-editing`）、③作用范围、④定时任务连续分块展示，不使用 Tab；保留 `conversation`、`continuous-analysis-validation`、`applications` 深链接。正文、取舍、版本与回滚事实及方案边界统一维护在 `dataPilot.ts` 并进入聊天语料。①②③ 采用左侧标题与正文、右侧渐变截图展板，文字位于渐变背景外，窄屏上下排列；④ 定时任务以简短正文呈现。问题排查继续使用原有三 Tab。删除追问指代易被误解的研究结论，以历史对话累积作为分析入口的设计背景。


Data Agent 产品形态演进的标题、描述与优劣统一保存在 dataPilot.ts 的 evolutionMedia；DataPilotEvolution.tsx 先展示描述，再以绿色对勾、红色叉展示优势与问题，聊天语料同步读取。

问答体验三个 Tab 更新为明确需求、对齐口径、生成核查，沿用 qa-entry / qa-execution / qa-result 深链接。正文来自 dataPilot.ts：渐变展板左侧同时展示设计难点与 qaExperience.decisions 的三项圆点列表设计决策及取舍，右侧展示对应截图，并同步进入聊天语料；qaExperience.materialBrief 保留为内部素材准备记录，不在页面展示，也不进入聊天语料。截图准备说明与各阶段主题同步。

多轮对话与持续使用（`continuous-dialogue`）复用基础问答体验的胶囊 Tab 与渐变左文右图布局，以连续追问、应用修改、跨次复用、周期运行四项手动切换；保留原小节 ID、Hash 与键盘操作。每项以难点、简短背景和三条加粗标签的设计取舍组织，`screenshotBriefs` 提供对应截图与状态要求，不进入聊天语料；版本与回滚保留报告能力边界。

Data Agent「问题排查」复用现有渐变展板与截图轮播，以结果准确性、执行异常、执行耗时三个 Tab 展示具体场景、设计难点与三条策略；保留 agent-replay、agent-evidence，新增 agent-latency，accuracy 仍为下方 AgentOps 孵化说明及链接。基础问答聚焦日常状态与结果摘要，排查聚焦异常证据、失败影响与耗时定位，不重复多轮条件承接或报告版本能力。正文与方案边界经 dialogue 同步进入聊天，screenshotBriefs 不进入语料；历史回放不重跑，复测需单独发起。

Data Agent 的 DESIGN.md 实践集中在 AI 设计工程的 `project-design-rules`。旧链接 `datapilot-design-collaboration` 指向「AI 工作流应用」（`delivery`）。

多轮对话与持续使用采用连续追问、修改应用、使用应用三个 Tab。连续追问聚焦结果引用、比较探索与选择写入；修改应用聚焦作用范围、关联影响与报告版本检查、发布及回滚；使用应用合并跨次复用与周期更新，区分报告版本和数据更新记录。内容与截图说明统一维护在 dataPilot.ts，聊天同步正文；applications 通过 legacyIds 映射到 continuous-analysis-validation，保留旧深链接。报告版本、回滚和自主发布为已确认能力，其余交互机制保留方案边界。

Data Agent 的设计策略正文通过 `DataPilotWorkflow.tsx` 在流程说明末尾提供「Agent 工作流」文字链接，点击复用 `ProjectLightbox` 预览原始流程图。素材与裁剪范围由 `data/projects/dataPilot.ts` 的 `workflow.image` 统一维护；通过 `sourceRegion` 隐藏图片顶部标题，正文不再展示 SVG 流程展板。流程摘要与阶段说明继续供聊天使用。


海外 SaaS 探索保留原名称与五个 growth-* 深链接，内容依次为背景与目标、官网价值表达、登录注册、积分试用、阶段交付与上线验证。范围为官网、登录注册与积分试用设计已完成、待上线，不含付费流程。官网与登录注册配图来自 dp-saas-demo.vercel.app 的真实页面截图；积分试用按通用产品逻辑描述，具体结算规则保留方案边界。中文内容统一由 dataPilot.ts 维护并进入聊天语料。

AgentOps 案例由 `data/projects/agentOps.ts` 维护，以 Demo 销售日报异常串联定位执行、理解过程与核查异常；背景合并后通过 legacyIds 保留 openobserve-learning / shared-product-need 深链接，阶段成果与客户回放探索合并为「成果与后续」，明确已有产品 MVP、待内部验证，并通过 legacyIds 保留 customer-replay 深链接。截图保留无图注展示，演示内容不作为真实客户故障或效率成果。

Text2SQL 案例围绕就近编辑、任务指令与结果审阅三项设计取舍组织中文叙事，保留原章节 ID；正文以 `sourceRegion` 展示早期交互稿的输入、指令、生成与审阅局部，正文图注隐藏，末尾不再展示完整原稿入口；原始素材保留。首屏本地原型明确为模拟演示，结果审阅和异常反馈保留探索边界；正文与聊天语料共用 `data/projects/text2sql.ts`。

Text2SQL 首屏使用用户提供的 `public/images/text2sql-overview.jpg`，在标签下方以 2:1 比例顶部对齐展示，裁去部分底部内容，不显示图注，全屏预览保留完整原图；详情页移除嵌入演示、原型按钮与操作说明，独立 `/prototype/text2sql` 路由保留。

Text2SQL 开篇以「项目背景」说明目标用户、SQL 编写与修改问题及主导产品设计的职责；保留 `context` 锚点与目录项，目标和设计方案不写为已验证成果，正文与聊天共用。

Text2SQL 的四项方案合并为「设计策略」，按问答前、问答中、问答后三个小节展示，复用左右图文布局；`contextual-entry` 为章节 ID，原 `task-commands`、`generation-feedback`、`result-review` 经 `legacyIds` 保留。中文策略与聊天语料共用。

Text2SQL 问答前的两张局部图通过 `imagesLayout: carousel` 复用 `ScreenshotCarousel`，5 秒自动切换并支持进度条手动选择；保持裁剪、无图注与全屏预览，悬停、键盘聚焦、离屏、后台及减少动态效果时暂停。

Text2SQL 设计策略的问答前、中、后三阶段使用 1、2、3 圆形序号和竖向连接线，样式仅作用于本案例，窄屏保持纵向阅读。

通用项目的对话语料同步读取 `caseStudyPresentation.ts` 的当前首屏简介与能力标签，正文继续共用项目详情数据；设计工程化正文删除独立「全局架构」章节，首屏架构数据归入背景并保留旧锚点。

对话流的文字链接采用描边圆角按钮；项目配图复用 `ProjectLightbox` 页内放大，支持关闭、Escape 与焦点恢复，不再打开独立图片网页。

Text2SQL 的「工作流探索」（`workflow-exploration`）位于设计策略之前，通过 `ProjectWorkflow.tsx` 沿用 Data Agent 背景的渐变展板，将六步流程按顺时针环形排列，澄清、修正与返回输入的说明直接嵌入对应节点；窄屏按流程顺序纵向排列。数据统一由 `data/projects/text2sql.ts` 的 `workflow` 维护，并同步进入对话语料；示意与真实 Dify 节点、已验证能力区分，生成后由用户审阅与主动执行。

Text2SQL 工作流按 OBCloud 技术文章（https://open.oceanbase.com/blog/17723209269）校正为输入、信息抽取、表与样例召回、Prompt 组装、生成返回、用户接受或不接受；元数据索引作为前置准备。按用户确认，本版本仅单次对话，信息不足或结果不满意均需重新输入，不展示自动检查、自动修正或连续澄清能力；页面与聊天共用此限制。

设计工程化按真实问题与职责、已有实践与个人贡献、设计资产、规则、当前结果与后续验证组织，保留原章节 ID。首屏先展示实践范围，四层架构放入设计资产章节；Data Agent 规则协作与记忆插件独立前端交付分别说明。`designEngineering.ts` 的 `evidenceRequests` 为需用户提供的材料清单，页面使用折叠区展示，不进入聊天语料与媒体清单；未有记录支撑的稳定性、效率与复用收益保留为待验证。

关于我标题下展示「AI 产品、企业级工具、设计工程」三个领域标签，文案来自 translations.about.tags；各端导航统一显示「设计工程」，项目名称与路由保留。摄影入口在展开侧栏、收起栏和移动抽屉隐藏，/photography 页面仍可直达。

设计工程以产研协作中的信息缺口串联五层架构。协作推演只用于讲解方法，实际交付以 code-delivery 为准。

设计工程移除「方法验证与迭代」章节，正文在项目应用结束；各模块的待补证据标注保留。

设计工程架构图复用 MeshGradientBackground 动态渐变展板，白色线框区分层级，浅色半透明模块与黑色代码交付模块形成重点；保留四层关系、窄屏布局、减少动态效果和静态回退。

设计工程以 Agent Ready 设计系统为整体：架构及正文按设计资产、设计知识、设计与代码映射、Agent 接入、质量保障五模块展开，项目应用独立放在末尾。代码映射以统一设计属性和前端组件 API 为核心，Code Connect 承接映射；CLI／MCP、Registry 和系统化自动检查标为待建设。已有实践与待完善范围同步进入聊天，evidenceRequests 仅显示待补材料。保留原章节与已迁移小节的深链接，黑色模块强调设计与代码映射。

设计工程架构图参考 OceanBase OAgent 产品架构图的紧凑网格：左侧连续黑色层级栏、右侧浅色模块，五层无外框、仅显示名称；保留动态渐变与窄屏适配。

设计工程架构参照用户提供的 OAgent 截图：连续黑色层级栏与细分隔线，右侧连续虚线分区和半透明模块，恢复简短模块说明。补充组合模式、选择规则、API 契约、组件索引与项目上下文、检查反馈，新增内容明确为待建设；sharedPractices 展示贯穿机制并同步进入聊天语料。

设计工程详情围绕跨角色 AI 开发的一致性更新，保留整体架构，以评审结论如何被 Agent 执行和检查贯穿全文。组件 API 已与前端确认，Code Connect 为映射方案阶段；CLI 规则内容和交互由设计负责，工具实现由研发负责。组件复用、能力缺口与材料冲突用于协作推演，Astryx 对话预览保留在折叠的设计资产中。`screenshotPlaceholder` 复用 `CaseStudyPlaceholder` 展示配图占位，仅供页面展示，不进入聊天语料或真实媒体清单；正文不再展示证据索取清单。

设计工程正文布局由 `styles/components/design-engineering.css` 限定作用域：Token、DESIGN.md、Skill 与 CLI 使用通栏总述和图文并排，代码映射通过三种可切换的协作情形说明决策分工；窄屏回到单列。工具栏规则表已移除，旧锚点保留；配图采用浅蓝、青蓝与淡紫渐变。保留截图占位和共享中文语料，正文总述使用正文字号，短描述使用次级文字且不加句号。

设计工程的「Design Token 重构」由 `designEngineering.ts` 的 `tokenLayers` 提供基础层、语义层和组件层示例。`DesignTokenDiagram` 在 `CaseStudyPrototype` 内展示三层映射，点开后仍显示原语义颜色原型。`siteCorpus.ts` 读取三层说明，原型加载图不进入聊天媒体清单。

设计工程的「设计规范 Skill」（`skill-design`）放在代码映射与 CLI 查询工具之间，沿用同一条评审结论说明开发与验收。保留旧 Skill 小节锚点，正文和聊天共用。

设计工程 CLI 章节通过 `frontend/src/components/project/DesignCliDemo.tsx` 展示 OBDesign 本地交互模拟，`obdesign/help` 列出命令，采用 macOS 终端样式，初始为空，输入后回车返回六项指令（search、component、docs、theme、build、upgrade）；支持连续输出、上下键历史、Tab 补全、clear / Ctrl+L / Cmd+K 清屏与 Ctrl+C 取消输入，窗口按钮提供关闭重开、最小化恢复和高度切换。命令数据来自 `designEngineering.ts` 的 `designCliCommands`，不进入聊天事实；样式复用 `design-engineering.css` 与全站主题变量，不执行真实命令。

发布前先核对并同步 `frontend/src/lib/siteCorpus.ts` 的当前页面语料，再测试、构建、提交与部署；共享内容动态生成，不维护独立语料副本。任务流案例以文本表格和右侧原稿局部示意呈现，表格的采用／不采用标记同步进入语料，裁剪原稿不进入聊天媒体清单。

仅最新完整聊天回复下方展示两个灰色推荐问题，前置朝右的折返回车符号，推荐区域左侧无竖线；发送下一条问题后立即隐藏上一组推荐。`lib/chat/followUpQuestions.ts` 根据当前问答在本地匹配并避开已提问的原文，不额外请求模型。点击推荐问题立即通过现有发送流程提问；生成中、停止或异常中断的末条回复不展示推荐，推荐文本不写入消息正文。

关于页展开的项目经历由 `siteCorpus.ts` 读取同一 Markdown 解析结果，完整保留项目背景、职责、成果、角色与时间，供聊天使用。

首页下方通过 `Home.tsx` 的精选项目卡片依次展示 Data Agent、AI 设计工程、数据库运维平台，按稳定 slug 读取 `projects.ts` 名称并链接正式详情路由；样式在 `home.css`，卡片上图下标题，图片顶部及两侧留白 12px、比例 2.4:1、底部直角 并按项目使用不同配色的 `MeshGradientBackground` 动画（按需加载，保留减少动效、离屏暂停及静态回退），整组最大宽度 960px；桌面三列、内容区 700px 及以下单行横向滚动，默认露出约 1.5 张卡片。

首页精选项目描述来自 `frontend/src/data/homeProjects.ts`，由首页与聊天语料共享。DESIGN.md 黑色文档结构图为模拟界面，保留示意图语境并排除聊天真实媒体清单。

手机端（700px 及以下）导航抽屉占满屏宽，阅读页正文段落和列表两端对齐、末行左对齐。首页推荐问题在可容纳时居中，最近项目按页面可用高度靠底排列，短屏自然滚动，不使用固定定位覆盖正文。

Data Agent「具体设计交付」使用 `dataPilotNarrative.ts` 的 `bullets`，由 `DataPilotCaseStudy.tsx` 展示场景验证、行为规则、规范与组件、验收审查。当前 Tab 与聊天语料共用 `DATA_PILOT_VISIBLE_PARTS`，聊天媒体使用 narrative 真实配图并链接到对应章节。

关于页采用精简时间轴：保留个人简介，工作经历仅显示时间、公司与职位，教育仅显示学校、专业、学历与时间；页面不渲染职责列表和项目简历展开卡片；蚂蚁集团条目下保留 Data Agent、AI 设计工程、数据库运维平台和 SQL 编辑器四个紧凑项目入口，双列浅底列表展示名称、角色与时间，窄屏单列；名称读取 projects.ts，角色与时间复用关于页 Markdown。`content/about/zh.md` 仍保留完整履历供聊天读取，PDF 简历统一归档在 `output/pdf/`，网站不再提供下载。`WorkEntry.tsx` 与 `styles/components/about.css` 负责时间轴呈现，保留工作条目和章节锚点。

关于页工作与教育合并为连续时间轴，不显示工作／教育分区标题，节点使用空心描边圆点；保留 experience、education 锚点与目录定位。

关于页不展示底部联系方式区块及其目录项；联系入口统一使用页面右上角「联系我」，原始联系方式数据继续保留。

关于页时间轴内部按标题、角色与时间、简短描述排列；简介复用项目详情正文宽度 `--detail-prose-width`，时间轴最大宽度 680px，项目入口仅显示名称和角色，双列间距 12px，窄屏单列。保留完整项目时间数据供聊天使用。

PDF 简历对话语料：`frontend/src/content/resume.md` 保存主版 PDF 的来源与补充信息，完整履历复用 `content/about/zh.md`，由 `siteCorpus.ts` 合并；不重复复制整份简历、不在运行时读取 PDF。已核对主版 SHA-256 为 `d089d3109f4638c23067f348c312543707ac1c6dcb87212c5660c6e68cf9bd70`。初始版本 PDF 禁止修改；后续如需更新简历，另存新版本并重新比对共享履历与补充内容；最新页面简介及项目详情的状态和统计口径优先。

Data Agent「分析可信」复用 `DataPilotEvolution.tsx` 的手动展开式 Tab，五项策略由 `dataPilotNarrative.ts` 的 bullets 与 evolutionMedia 对应，切换时展开描述并更新右侧配图；缺失素材保留明确占位，多个实例使用独立无障碍 ID。

Data Agent 当前仅展示对话体验设计，隐藏海外 SaaS 探索及正文分组切换栏、顶部切换菜单；海外原始内容保留，可见分组与聊天语料继续共用 `DATA_PILOT_VISIBLE_PARTS`。

Data Agent「成果可用」沿用「分析可信」的展开式 Tab 与圆角外框，复用已有正文和真实配图，缺少对应截图的条目保留占位；章节 ID `narrative-exploration` 保持不变。

- 项目导航依次为 AI 产品、AI 设计工程、平台工具，AI Lab 菜单位于平台工具下方，桌面、收起栏与移动菜单均展示；`/playground` 复用 `pages/Experiments.tsx`，展示上图下文的作品卡片，桌面三列、窄屏两列或单列，卡片和弹窗共用项目标题，首张为「Token 用量」，「4x 提示词库」位于最后一个作品位，封面为 16:9，样式位于 `styles/components/playground.css`，保留 `/experiments` 旧路由。

### TokenHub 交互预览

#### AI Lab 交互实验

- 选择与进度控件位于 `components/lab/`。「设计 DNA 提取」的下拉框复用站内 `DropdownMenu`，与颜色、日期和时间选择器共用 `useAnchoredPanel` 定位浮层。`LabSlider` 负责可拖动参数，`LabProgress` 展示单项占比和分段用量，`LabChoice` 提供单选、多选。
- 「生成式 UI」根据结构化结果渲染行程、消费、比较、会议、清单或生产日报。只解析限定字段，不执行模型代码。会议只导出本地日历文件。
- 「智能问数」由 `components/lab/ProductionPreview.tsx` 展示冰箱工厂生产日报。`productionReport.ts` 复用 `frontend/prototype/dataagent/production-data.js` 的模拟数据。可按日期和产线筛选，通过下拉菜单切换柱状图、折线图和表格，点击产线查看七日趋势。模型只选择筛选条件和视图，统计结果由本地计算。
- 「上下文管理」使用独立的模拟窗口，估算当前问题和选中记录的占用。「Agent 人设风格」支持调整四个表达参数。「模型 A&B 测试」随机排列两个模型的回答，投票后揭晓。本地演示稿与实时结果分开标记。
- 「设计 DNA 提取」和「设计走查」共用浏览器截图处理与像素分析。图片保留在本机，尺寸为缩放后估值。变量可编辑并导出 CSS、JSON、DESIGN.md。点击 AI 建议仅提交测量值。
- 「无限画布」支持移动、缩放、分支、合并与本地笔记。「多智能体协作」可拖动角色图标或用上下箭头调整执行顺序。默认任务在本地演示，编辑任务后点击「开 始」按顺序调用模型并传递前序结果。
- 实验关闭后释放临时状态并中止请求。模型调用由用户触发，使用已有服务端 DEEPSEEK_API_KEY 和 /api/chat。labAI.ts 不附带站点语料或主页历史。服务端仅允许预设的两种实验模型，实验请求限一条指令和一条输入，最多估算 12,000 个输入 token。盲测每轮请求两次，智能体协作每步请求一次。测试使用模拟响应。

AI Lab 的「Token 用量」卡片打开 `TokenHubOverlay` 大卡片；原生 dialog 支持 Escape、遮罩关闭与焦点恢复。图表资源在 `frontend/public/tokenhub/`，仅打开时加载，包含 2D/3D、配色和悬浮详情；每次打开从 2D 过渡到 3D，减少动态效果时直接展示 3D，不再展示年份切换。通过同源、校验来源的消息同步作品集主题。数据为已有公开用量快照 `usage.json`，不是实时账号同步；更新时仅复制统计数据，不复制登录凭据或本地后端。预览无需 localhost 服务。

TokenHub 工具栏提供刷新按钮：本机 `npm run dev` 通过 `frontend/dev/tokenHubUsage.ts` 调用当前已登录 Codex 的 `account/usage/read`，仅返回每日 Token 汇总，不返回凭据或对话内容。接口仅接受本机同源 POST；并发刷新共用请求，超时或失败保留原图表。线上刷新只重新读取已发布快照，不代表实时账号同步。账号接口存在统计延迟；开发机需要可执行的 `codex`，可用 `TOKEN_CODEX_BIN` 指定路径。

TokenHub 每次打开时默认静音。点击音量按钮可开启七音阶悬停音效，再次点击即可静音。刷新按钮位于工具栏最右侧。本地刷新成功的每日汇总仅缓存于当前浏览会话，重新打开图表时复用，不自动写入公开快照。

「4x 提示词库」卡片打开 `components/PromptStudioOverlay.tsx` 弹窗，支持卡片／列表切换与复制提示词原文。每项包含标题、Markdown 内容与标签，统一维护在 `frontend/public/data/prompts.json`，`data/prompts.ts` 负责校验与筛选；工具栏支持关键词搜索、Filter 下拉菜单中的标签搜索／筛选和重新获取最新提示词，卡片桌面三列、内容最多三行；样式在 `styles/components/prompt-studio.css`，按需加载，支持 Escape、遮罩关闭与焦点恢复。

「4x 提示词库」排序逻辑位于 `frontend/src/data/promptSorting.ts`：默认按当前浏览器成功复制次数降序，计数保存在 localStorage；本次打开使用进入时的计数快照，复制成功只累计次数，不立即改变位置，下次打开再重新排序；支持标题拼音 A–Z / Z–A 和最新排序。`frontend/public/data/prompts.json` 按加入顺序维护，新提示词追加在末尾，最新排序倒序读取；删除条目不影响其他记录的复制计数。

AI Lab 的「Agent Trace」由 `components/TraceWaterfallOverlay.tsx` 懒加载，Data Agent 模拟步骤及详情在 `data/traceWaterfall.ts`，调研依据和模拟边界见 `docs/datapilot-trace-demo.md`；`components/TraceNodeIcon.tsx` 仅在根节点使用放大的 DataPilot 标志，模型保留 DeepSeek、Claude 标志，其余节点使用面性智能体、数据库与工具图标；DataPilot Logo 来自官方文档，素材来源见 `docs/datapilot-trace-demo.md`，品牌图标许可保留。样式在 `styles/components/trace-waterfall.css`。参考 Kobra Trace Waterfall 公开演示独立实现，使用本地模拟数据；支持搜索、树形折叠、智能体派发与返回连线、点击节点后在光标旁展开详情浮层、顶部步骤搜索、播放暂停与重播，继承全站深浅主题和 TokenHub 色板。

「AI 文本编辑器」卡片按需加载。加粗、斜体、下划线和删除线在本地执行。用户发送或重试时，模型仅接收本次指令和选中文字，不附带文档其余部分、站点语料或聊天历史。修改模式收到完整回复后可点击「替换」，替换后保留新选区。提问仅展示回答。退出工具栏或关闭弹窗会取消请求。

排序菜单与 DataPilot 分组菜单共用 `components/DropdownMenu.tsx` 和 `styles/components/dropdown-menu.css`。「Agent Trace」时间轴默认自适应（至少 10 秒，预留 20% 时间余量），支持在时间轴拖选范围放大、双击恢复自适应；左侧步骤列可拖动分隔线调整宽度、双击恢复，分隔线两侧各 3px 为透明热区，悬停或拖动时仅中间 1px 线条高亮（浅色黑线、深色白线）；行尾不显示耗时费用，点击详情保留完整指标。

「Agent Trace」卡片封面使用实际演示完成后的暗黑模式界面截图 `frontend/public/images/trace-waterfall-dark-preview.jpg`，展示统计、折叠后的完整流程与时间轴，沿用 TokenHub 的 16:9 封面比例。

照片转插画提示词追加在 `frontend/public/data/prompts.json`，使用「插画」「设计」标签。`source` 保存小红书作者、原笔记链接、2026-11-30 可见点赞数及检索口径；按「照片转插画 提示词」的最多点赞搜索结果选取五条，非全站榜单。内容为依据原笔记整理的中文操作模板，不是逐字转载；旅行明信片保留原作者归属。

Data Agent「异常问题排查」由 `components/project/DataPilotDiagnosis.tsx` 将描边序号与标题合为三个 Tab，切换时同步更新说明与演示：流程概览、按耗时定位步骤、失败调用证据详情；支持方向键与 Home / End。布局复用「核心体验问题」的描边卡片与顶部步骤栏，正文描述在上、全宽演示在下。首个演示复用 AI Lab 的 `AgentReplayOverlay`（`embedded` 模式），默认第 2 轮设备日志查询步骤；其余两个演示继续复用 `TraceWaterfallOverlay`。两者与 AI Lab 共用数据、渲染和交互逻辑，不复制实现。嵌入回放按容器等比缩放，隐藏标题与关闭按钮，不锁定页面滚动；展示高度与 Trace 一致（桌面 450px、窄屏 420px）。「沿 Trace 定位步骤」进入可视区域后自动播放，执行步骤使用默认排序；保留减少动态效果时展示完整记录、离屏与后台暂停。其余嵌入演示默认展示完整记录，点击播放或重播后开始演示；使用紧凑高度、隐藏标题，不锁定页面滚动、不显示弹窗关闭按钮，离屏时暂停播放；该节不再展示下方图片轮播；样式仍统一维护在 `styles/components/trace-waterfall.css`。

AI Lab「智能体对话回放」由 `components/agent-replay/AgentReplayOverlay.tsx` 懒加载，模拟历史记录统一维护在 `data/agentReplay.ts`，样式在 `styles/components/agent-replay.css`。顶部以箭头连接三轮对话卡片，下方以可拖动旋转的分层关系图与执行步骤联动，关系图与右侧详情合并为等高面板，底部每轮五个步骤；详情以聊天气泡展示输入和输出；保留失败记录与证据边界，手动选择历史步骤，不重新执行工具。沿用全站主题变量，窄屏纵向排列；弹窗支持 Escape、焦点恢复和页面滚动锁定。

智能体回放的连续执行对话由 `data/replayConversation.ts` 提供模拟工具／Skill、SQL、表格和图表记录，`components/agent-replay/ReplayConversation.tsx` 按所选步骤展示历史并定位当前记录；执行中到结果的变化仅为本地回放，不发送工具请求。

Data Agent「分析可信」「成果可用」「修改可控」Tab 正文通过 `evolutionMedia.previewSrc` 使用 `frontend/public/images/dataagent-previews/` 中最长边 1200px、JPEG 质量 75 的轻量预览；`src` 保留原图用于全屏与聊天媒体。悬停或键盘聚焦 Tab 时预加载对应图片。`LoadingImage.tsx` 在解码完成前隐藏图片并显示「图片加载中…」，切换资源清理旧回调，失败显示提示；样式在 `styles/components/loading.css`。

Text2SQL 的「模型评估选型」维护于 `data/projects/text2sql.ts` 的 `model-evaluation`，桌面三列、窄屏纵排；「得分」通过 `definition` / `definitionTitle` / `definitionFormat` 展示分组公式 Tooltip，支持聚焦与屏幕边缘避让。`siteCorpus.ts` 同步读取正文与术语定义，评估用例、计分规则和选型结论共用内容源。

Data Agent 的「分析可信」「成果可用」「修改可控」恢复使用 `components/project/DataPilotEvolution.tsx` 的左侧展开 Tab、右侧配图布局；分析可信保留三个设计要点，成果可用与修改可控恢复原有正文及四个 Tab；保留原章节 ID、目录名称，以及正文自动分行避免重叠的修复。

TokenHub 悬停音效采用 Salamander Grand Piano 的真实钢琴采样，音频及署名许可位于 `frontend/public/tokenhub/audio/`。打开预览时预加载并解码，按邻近采样变调为七音阶，跳过起始静音；未加载完成的悬停不排队补播。保留静音、后台停止与最多八音并发。


Data Agent 首屏通过 `PrototypePreview` 按 1440 × 810 缩放嵌入 `frontend/prototype/dataagent/index.html`，保留渐变展板；嵌入区域仅供展示，禁用交互。独立地址保留。`style.css`、`app.js` 维护三栏工作台、资源树、图表切换、表格排序、草稿保存与示例对话；不请求真实模型或数据库，模拟指标与对话不进入聊天语料，原封面资源保留。

Data Agent 原型由 Vite 多页面入口 `frontend/prototype/dataagent/index.html` 构建。图表由 `frontend/src/components/dataagent-prototype/DataAgentChart.ts` 管理。容器进入视口且有尺寸后，动态导入 `chartRenderer.ts` 注册 ECharts 柱图、折线图、提示与 SVG 渲染器。保留容器自适应、方向键查看数据、关闭和离开页面时的资源清理。


Data Agent 原型右侧恢复销量监控与经营分析示例，对话及图表切换由 `frontend/prototype/dataagent/app.js` 管理，均为本地模拟。

Data Agent 原型输入 `/` 后在输入框上方打开任务菜单，以智能生成、Skill、MCP 为分组小标题，菜单项直接展开。智能生成包含创建报告、创建仪表盘、创建数字大屏，Skill 复用三个本地技能名称，MCP 提供钉钉本地模拟项。菜单内容底部渐隐，支持过滤、上下键选择、Enter 回填和 Escape 关闭，任务选择仅更新草稿；逻辑与样式分别位于 `app.js` 和 `style.css`。

Data Agent 原型的生产日报模拟数据由 `frontend/prototype/dataagent/production-data.js` 管理，支持 2026-11-27 至 2026-12-03 按天切换，指标、摘要、图表、明细同步使用所选日期。图表卡片支持悬停或聚焦显示“添加到对话”，关联日期及图表名称；所有数据均为本地模拟。

Data Agent 报告工具栏的「提出修改要求」由 `frontend/prototype/dataagent/report-selection.js` 实现：可拖动框选报告或键盘选择内容块，填写要求后将选中内容与要求加入当前对话草稿；支持重新框选、Escape 取消与焦点恢复。此交互只读取本地报告内容，不截图或调用真实模型。

Data Agent「开始生成」和「我的构建」共用 `frontend/prototype/dataagent/generation-icons.js` 的Dokie 参考风格的彩色细描边 SVG，带浅色叠影、小圆角，不带四芒星点缀；尺寸和配色由 `style.css` 管理。

Data Agent 核心体验的五个 Tab 使用 `dataPilotScenario.ts` 中的原截图，由 `DataPilotScenario.tsx` 渲染渐变展板并支持全屏预览；已移除对话流 Demo。

Data Agent「分析可信」「成果可用」「修改可控」使用 `DataPilotDesignBoards.tsx`：顶部横向 Tab，切换仅展示整张设计展板。占位内容由 `dataPilotNarrative.ts` 的 `designBoards` 维护，桌面左文右图、移动端上下排布，明确标记待补配图；不进入聊天事实与真实媒体清单。原正文、证据素材和章节 ID 保留。


Data Agent 三段设计方案 Tab 左对齐；插图上方随 Tab 切换显示「用户问题」「设计规则」，内容由 `dataPilotNarrative.ts` 的 `designBoards.problem` / `designRule` 维护并以方案性质同步聊天。输入、澄清、执行与输出等组件规则融入对应 Tab，不单独展示组件库章节；图片内的配图占位说明不进入聊天语料。

Data Agent「分析可信」通过 `designBoardsLayout: stacked` 纵向平铺输入引导、澄清歧义、数据核查，每块使用小标题与彩色渐变占位展板；成果可用与修改可控继续使用 Tab。布局由 `DataPilotDesignBoards.tsx` 统一维护，保留占位说明与聊天语料边界。

Data Agent 原型输入 `@` 打开与任务菜单共用的对象引用菜单，按数据、指标、知识分组提供本地示例，支持搜索、鼠标／键盘选择与带 @ 的草稿回填。`?view=reference-menu` 预填 `@生产` 并展示筛选结果，供作品集「@ 对象引用」展板使用；与 `?view=slash-menu` 共用展示样式，均为本地模拟。

澄清歧义 Demo 的四种交互由 `frontend/prototype/dataagent/clarification.js` 维护，完整原型输入达标问题、各产线达成率或能耗问题时进入对应场景；`?view=clarification-direct`、`clarification-clarify`、`clarification-chart`、`clarification-missing` 复用相同实现供作品集嵌入。支持展开处理过程、选择计划版本、切换图表和补充数据来源；直接分析以指标与达成率进度条展示结果，均为本地模拟。

数据核查演示由 `frontend/prototype/dataagent/verification.js` 提供：`?view=verification-number` 展示对话 Tab、左侧资产接入与指标计算规则浮层，`verification-details` 展示同源明细与左侧资源树定位，`verification-reason` 模拟两轮对话：先交织思考与工具调用，返回文本和简单指标卡；再在设备日志调用失败后，把未达标归因于停机。作品集以解释核查一张、数字核查一张并排展示；完整 Demo 可输入“核查数字”“对应明细”“解释是否成立”进入，数据与原因线索均为本地演示。

Data Agent「成果可用」「修改可控」与「分析可信」统一使用纵向展开的设计展板。成果可用包含选择结果、报告组织、预览发布；修改可控包含明确对象、变更反馈、版本回滚。正文及三列场景说明由 `dataPilotNarrative.ts` 的 `designBoards` 维护并同步聊天语料；每节首句突出核心判断，缺失界面明确显示截图占位，原章节 ID 与证据素材保留。

Data Agent 三组设计展板均通过 `designBoards.dimension` 展示顶部维度与两端含义，并同步聊天语料。选择结果展板保留选择有效结果、汇总已选内容两列；其余成果与修改展板保持三列，数据核查沿用双路径布局。

Data Agent 三组设计展板的小段标题与说明合并为一段正文，段首以圆点加加粗标题引出正文，不再单独显示标题；三部分间距增大，分组导语与首段展板说明间距收紧。

选择结果展板不显示维度线与竖向连接线，左侧为「Agent 汇总内容」、右侧为「用户选择结果」，说明卡片与截图间距为 12px；其他展板维度保持不变。

Data Agent 数据核查展板不显示维度线，两张说明方块都在 After 下方，左侧较宽的是数字是否正确、结果 → 计算规则说明 → 定位口径，右侧较窄的是解释是否成立、原因判断 → 支持证据；版本回滚正文通过 `followingParagraphs` 紧随变更反馈正文，并同步聊天，不再显示独立回滚展板。原型图表切换菜单提供带图标的柱状图、折线图和表格，切换按钮无下拉箭头；所有原型 Demo 的工具调用图标统一使用灰色。


成果可用与修改可控的截图展板使用 `report-demo.js` 的独立场景，入口为 `/prototype/dataagent/?view=report-*`，通过 `solutionDemos` 复用现有原型外壳与本地生产数据。演示选择、报告组织、筛选发布、修改范围与前后对比，不再使用旧静态截图填充；模拟数据不进入聊天事实。

报告组织保留上方三列说明，下方通过 `?view=application` 单幅展示现有 Demo 的中间应用区，复用生产日报、指标、图表和明细，不另造报告界面。

任务流编辑器的全貌展板嵌入 `/prototype/workflow/`，原型位于 `frontend/prototype/workflow/`，通过 Vite 多页面入口构建。参照原界面展示任务树、流程画布和节点属性，支持节点参数编辑、缩放、成功与失败执行模拟；示例任务及数据仅用于本地演示，不连接数据库。

任务流编辑器的「操作如何明确」使用 `components/project/WorkflowOperationCards.tsx` 展示节点状态与连线操作的矢量示意，复用慢速渐变展板与卡片布局；中文说明由 `data/projects/workflowEditor.ts` 的小节表格统一维护，供页面与聊天共用。示意使用模拟任务，页面不展示额外提示，保留原小节 ID。

任务流编辑器「执行如何查看」使用 `WorkflowExecutionCards.tsx`，以执行状态四列卡片、异常定位三列卡片呈现示意；文案由 `data/projects/workflowEditor.ts` 表格维护并供聊天共用，不展示额外模拟提示，保留原章节与 task-status 深链接。

开发编辑器正文 Tab 滚出顶部后，阅读标题栏通过下拉菜单切换 SQL 编辑器与任务流编辑器；正文 Tab 原地切换并保持滚动位置，顶部下拉切换定位目标案例首节，保留查询参数、Hash 和浏览器前进后退。`App.tsx` 的滚动重置忽略该页面的 `editor` 参数变化。右上角页面操作组背景透明。
