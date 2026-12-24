# 项目工作指南

OceanBase MaaS 位于 `/project/maas`，正文、目录和双路径流程图由 `frontend/src/data/projects/maas.ts` 维护。使用 `MaasCaseStudy.tsx` 复用 Data Agent 的流程图和案例样式，`#first-call` 保留为选型与接入的旧锚点。配图位于 `frontend/public/images/maas/`。客服应用、限流测算和渠道对比用于设计复盘，`simulated` 标记的图片不进入聊天媒体。实际交付范围与「AI 设计工程」的 `code-delivery` 保持一致。

AI 设计工程保留原首屏文案、五层架构和旧深链接。正文分为「一、项目背景」「二、现状问题」「三、设计系统改造」「四、工作流应用」。角色与交付成果位于背景，现状问题包含工具栏布局对比和协作信息缺口。`chapterTitle` 与 `headingLevel` 定义标题层级，章内小标题用阿拉伯数字重新编号。只讲产品、设计与前端如何协作，从需求评审到代码合入逐步说明 Agent 缺什么信息、如何应用规则、何时需要人确认。MaaS 仅说明设计师的代码交付、研发评审与联调、PR 合并上线和三方共用 SOP。保留组件 API 对齐、Code Connect 方案和后续一致性评估的区别。现状问题中的 `DesignGenerationDemo.tsx` 读取 `designEngineering.ts` 的 `generationExample`，对照三种 AI 生成的工具栏布局与已有设计规范，窄屏逐行展示。示意页面和提示词不作为实测结果进入聊天语料。设计系统改造采用线上版的设计资产、设计规则、代码映射、Agent 接入、质量保障五节。质量反馈由 `feedbackLoop` 提供五个步骤和复用说明。

AI 设计工程的「扩展 AI 对话组件」预览在 `frontend/prototype/astryx/` 本地适配 Meta Astryx 官方 AI Chat Conversation 模板。`frontend/dev/astryxPreview.ts` 将预览的 React 19 与主站的 React 18 隔离，开发和构建均沿用根目录命令。许可保存在 `frontend/public/licenses/astryx/`。预览入口由 `designEngineering.ts` 的 `prototypeEmbed` 维护。`code-delivery` 为独立小节，保留 `delivery-code-delivery-title` 深链接。正文链接到 `/project/maas#delivery`，云控制台「记忆空间」作为其他界面参考，在正文下方直接全宽展示。Token 三层映射、AI 对话组件与 CLI 模拟终端直接展示。设计规则以 Data Agent 输入框的正反例说明组件组合，设计组件与前端 API 的映射用按钮属性演示。正文和流程同步给聊天。

系统构思使用 `table`，质量保障使用 `feedbackLoop`，Skill 和交付 SOP 复用 `workflow`，由 `DesignEngineeringFigures.tsx` 展示，页面和聊天共用数据。系统构思使用 `MeshGradientBackground` 动态展板，按方案设计、开发实现、产品验收分成三组，按协作环节、问题、改造思路三列展示。改造思路静态展示能力名称和具体做法。方案设计与开发实现分别通过 `rowSpan` 关联两项能力，行 ID 保留与各章节的对应关系。设计规则由 `rule-practice`、`project-design-rules` 与 `agent-decisions`（合并规则判断与例外处理，保留两处旧锚点） 提供，页面和聊天共用。输入框正反例、DESIGN.md 结构示意图与 CLI 的模拟界面不进入聊天事实或媒体清单。`DesignWorkflowFigures.tsx` 读取 `workflowComparison` 和 `feedbackLoop` 展示协作泳道图与质量反馈循环。泳道图按五个环节对齐改造前后两条路径。改造前分产品、设计、研发三条泳道，改造后将各环节连续的人工操作合并为「人」，Agent 泳道展示执行和产出。人描述需求，Agent 调用 Skill 构思关键页面、调用 CLI 实现前端，再调用 Skill 验收。人工审查与接口联调后，由 Agent 修复问题并交付。原始数据和聊天语料保留各角色的职责与交接顺序。点击说明卡或分区标签时，对应的关键节点同步高亮。窄屏按环节纵向排列，保留行名。`siteCorpus.ts` 同步读取前后变化、交接顺序、规则调用、交付物与验收职责。章节与小节的 `screenshotPlaceholder` 仅用于页面占位。

## 文案语言偏好

- 后续文案修改只更新中文，不再同步修改英文。全站英文翻译数据已移除，仅维护中文内容；保留产品名、代码标识、外部链接和许可证中的英文。

## 先定位，再读取

- 先读根目录 `README.md` 的任务索引；视觉改动再读 `DESIGN.md`。
- 源码集中在 `frontend/src/`、`api/`。先 `rg --files`，再按符号或 class 搜索，按需读取命中附近内容。
- 默认跳过 `node_modules/`、`dist/`、`.vercel/`、`tmp/`、`output/` 和图片/PDF；不要为了解项目而读取 `.env*` 中的真实配置，变量说明看 `.env.example`。
- 组件已按 `components/project/`、`components/about/`、`components/chat/`、`components/Lanyard/` 分域，组件样式在 `styles/components/`；先按任务选目录，再搜索函数、选择器或项目 slug。

## 结构与内容边界

- 视觉版首屏展板的 `MeshGradientBackground.tsx` 使用 Paper Shaders Mesh Gradient，配色与动画参数对齐 OceanBase DataPilot 官网首屏；配色复用 `--showcase-ice` / `--showcase-sky` / `--showcase-blue` / `--showcase-lavender`，不添加鼠标交互。Paper Shaders 许可与 NOTICE 位于 `public/licenses/paper-shaders/`，原 `Iridescence.LICENSE.md` 也保留；离屏和后台暂停、减少动态效果冻结及静态渐变回退。首屏图注隐藏，放大预览保留说明；图片无可见边框与阴影。视觉版顶部使用全站 `--page-top`。

- `App.tsx`：路由、主题和全局浮层；`PageToolbar` 在所有页面右上角提供主题按钮，仅在首页对话入口和聊天界面且存在非空历史对话时提供历史按钮；「联系我」使用圆角按钮，位于 `PageToolbar` 主题按钮右侧，侧栏、收起栏与移动抽屉不再重复展示入口；`Header` 管理侧栏开关、移动端菜单与焦点，`SiteSidebar` 提供桌面固定目录、移动端抽屉，`SidebarRail` 提供桌面收起后的图标导航与项目分类浮层，正文继续使用页面滚动；首页直接加载，About、项目详情、摄影和一些尝试按路由懒加载。`pages/` 组合页面，`components/` 按功能拆分 UI。
- `data/projects.ts`：项目清单、稳定 slug、category 与中文标签；分类和标签属于项目记录，不能按数组位置另行关联。`projectCategories` 与 `getProjectGroups` 统一分类的顺序、中文名称和分组，供侧栏使用；分类顺序为 AI 产品、AI 设计工程、平台工具，数据工具内数据库运维平台在数据库开发工具之前。`data/projectDetails.ts` 按 slug 分派中文详情，公共类型在 `data/projectDetailTypes.ts`。Text2SQL、任务流编辑器、SQL 编辑器、数据库运维平台与 AgentOps 正文分别在 `data/projects/` 下的 `text2sql.ts`、`workflowEditor.ts`、`sqlEditor.ts`、`databaseOpsDetail.ts`、`agentOps.ts`。`sections` 将章节标题、正文、可选表格与配图绑定，`subsections` 保存章节内的小标题、正文、圆点列表、可选表格与配图，页面和聊天共用；章节 ID 稳定一致；小节的 `comparisonPlaceholder` 保存前后对比配图占位，桌面左旧右新、窄屏上下排列，准备说明不进入聊天语料。`data/projects/dataPilot.ts`：DataPilot 文案、链接与配图的唯一来源，详情页与聊天共用。
- `data/projectViews.ts` 维护同一项目的独立展示入口。数据库运维视觉版 `/project/databaseops-visual` 为旧地址别名，重定向到正式地址 `/project/databaseops`，读取同一项目详情内容。`getProjectNavigationGroups` 使用项目正式地址且不再增加别名入口，展开侧栏、收起栏和移动抽屉共用；独立视图不加入 `projects` 清单，不重复进入聊天语料。`components/project/DatabaseOpsVisualCaseStudy.tsx` 按需加载并导入作用域内的 `styles/components/databaseops-visual.css`；`data/projects/databaseOpsVisual.ts` 仅保存中文展示文案、图注和素材入口，正文、表格与证据继续读取原详情。`public/images/databaseops-visual-source-setup.jpg` 为现有原型的真实截图。视觉版采用展板大图、图文并排与交互细节拆解，保留原型、步骤条 GIF 和图片全屏预览，支持深浅主题与移动端；验证指标继续区分 16.8% 与 75% 的不同用户群和时间窗口。
- `content/about/zh.md`：关于页中文内容；`content/about/parseAboutContent.ts`：纯解析；`content/about.ts`：加载与缓存。每个 `##` / `###` 标题须有 `<!-- id: stable-id -->`，同文件 ID 唯一、同义条目稳定一致；改标题或顺序保留 ID。章节 ID 固定为 `work`、`projects`、`education`、`contact`。
- DataPilot 的 POC 以海尔生产场景为主案例，围绕场景范围、指标口径、连续演示任务、业务评价与阶段交付展开，统一维护在 `data/projects/dataPilot.ts`。保留首节 `poc-validation`，新增章节使用稳定一致的 `poc-haier-*` ID；以原生表格和四步流程图展示，表格复用 `components/project/DetailTable.tsx`，专用布局在 `DataPilotPocSection.tsx`；`table` 与 `steps` 同步进入聊天语料，不嵌入 PPT 截图。区分演示应用、验证要求与实际效果，不将页面业务指标写为设计成果。
- 关于页与项目详情的刻度导航共用 `components/SectionAnchorNav.tsx`，仅 960px 及以上展示内容区右侧刻度（距视口右边缘 16px、顶部距视口 248px，提示向左展开），窄屏隐藏；项目的 Hash 与章节高亮由 `components/project/ProjectAnchorNav.tsx` 管理；通用目录由 `data/projectAnchors.ts` 按实际内容生成，保留中文稳定 ID。详情不展示返回和相邻项目入口；Hash 跳转、刷新和浏览器历史需保持可用，DataPilot 深链接可切换到对应内容分组；正文 tab 原地切换并更新首节 Hash，不触发滚动，刷新与浏览器前进后退仍恢复锚点定位；`ReadingPageHeader` 顶部标题出现时同步展示 `DataPilotPartMenu` 下拉菜单，支持当前项标记、键盘与点击外部关闭，切换使用目标分组首节 Hash，保留刷新及前进后退。
- `components/about/WorkEntry.tsx` 按 ID 保留特殊布局，项目卡片跟随 `oceanbase`，经历用循环展示。教育经历在工作经历与联系方式之间展示学校、专业、学历和时间，复用 Markdown 数据并加入目录；完整教育文案仍供聊天使用。
- `components/Lanyard/` 由联系弹窗打开时懒加载，展示可拖拽工牌动画，关闭时释放场景，首页不引用；加载期间由 `ContactOverlay` 显示轻量静态工牌占位，纹理就绪并完成首帧绘制后通过 `onReady` 切换至 3D，WebGL 不可用时保留静态预览；`renderContainerRef` 指定整个弹窗为画布，本地布局框仅确定初始位置与大小，不限制拖拽范围。`Lanyard.tsx` 是 React 入口，`scene.ts` 管创建与清理，`simulation.ts` 管物理；纹理、几何、材质和配置分别维护。
- 「随便写写」入口已从展开侧栏、收起栏和移动抽屉移除；保留 `components/WritingLink.tsx` 与 `data/siteLinks.ts` 的外部 Notion 链接，不恢复导航入口。
- `ChatbotView.tsx` 首次打开时懒加载 `components/chat/ChatPanel.tsx`；`ChatStoreProvider.tsx` 在应用层持有唯一的会话状态及生命周期，供历史入口与聊天界面共享；`useChatThread.ts` 连接该状态与按需生成的语料，`lib/chat/chatStore.ts` 管按会话隔离的并行请求、草稿和问题队列，`conversationStorage.ts` 管版本化 localStorage 保存及旧 sessionStorage 迁移；`conversationTitle.ts` 本地归纳首条提问的主题标题，新旧记录共用，保留项目名称、消息内容和历史排序。切换会话或页面不终止生成；停止只影响当前回复并保留已显示文本；停止标记作为消息元数据持久保存，在对话流对应位置显示「已终止」，不作为消息正文发送给模型。聊天界面不展示返回按钮，仅在首页对话入口和聊天界面右上角展示 `ChatHistory.tsx`，提供查看、续聊和单条删除，删除前通过 `components/Popconfirm.tsx` 气泡二次确认，浮层使用原生顶层避免被滚动列表裁切；支持取消、Escape、点击外部关闭与焦点恢复；删除当前聊天返回首页，其他记录删除不改变当前页面，生成中的记录删除时取消请求和队列；存储删除失败保留记录，同源标签页同步删除；首次发送才进入历史，刷新不自动重发中断请求；空白对话统一返回首页，不再渲染单独欢迎页。首页输入和历史选择经 `App` 以唯一 ID 的有序命令转交 `ChatPanel`，无排队命令时新对话由常驻 store 立即创建并清空持久化选择，有待处理命令时按顺序排队；首页输入保留当前路由，消费时绑定会话且等待该会话已有回复结束，不能因懒加载、StrictMode 或重开对话重复发送。`hooks/useHashOverlay.ts` 管页内聊天 Hash 与路由同步。联系弹窗由 `App` 的页面内状态控制，开关不修改 URL、锚点或浏览器历史，保留原页面与滚动位置；由 `ContactOverlay` 管 Escape、焦点和滚动锁定。
- `lib/siteCorpus.ts` 汇总本地语料；`lib/deepseekChat.ts` → `api/chat.ts` 发送流式请求；`lib/chat/` 分离 SSE 解析、文字渐显、历史校验与消息裁剪。
- `lib/chat/interviewPrompt.ts` 是中文系统提示词的唯一来源，由 `translations.chatbot.systemPrompt` 引用。面向产品经理或设计师面试，回复以「嗯！」开头、轻快简洁；自我介绍约 30 秒，保持短段落，主体只讲蚂蚁集团·OceanBase，之前工作一句话。B 端通用方法储备与 `siteCorpus` 个人事实分开，不能把知识当作实际经历。
- `components/chat/ChatMessageContent.tsx` 渲染 assistant Markdown，用户原文与历史保存内容保持不变。`interviewPrompt.ts` 约束回复按需加粗关键词、使用 2–4 项有序列表，仅在对比需要时使用小型表格；窄屏表格可横向滚动，自我介绍继续用约 30 秒的短段落。相关项目配图仅使用 `lib/chat/projectImages.ts` 的现有媒体清单，与 `siteCorpus` 共享；过滤占位图与 `sourceRegion` 裁剪原稿，DataPilot 仅取 `experience`，保留图注语境，不编造图片路径；原始 HTML 和外部图片不渲染。
- 首页姓名标题与简介统一来自 `i18n/translations.ts` 的 `home`，同步供聊天语料使用；输入框下的四个推荐问题为关于我、擅长领域、工作经历、项目经历，复用 `chatbot` 中的标签与提示词；点击仅回填并聚焦首页输入框，用户按 Enter 或点击发送后才经现有 `onAsk` 流程发送。
- `public/data/instagram.json`：摄影快照；按用户要求已删除全部本地 Instagram 图片并清空快照，保留 `/photography` 空状态及主页链接。维护说明在 `docs/instagram-sync.md`，恢复照片时重新创建 `public/images/instagram/` 并同步快照。
- 首页精选卡片由 `data/homeProjects.ts` 关联 `public/images/home-previews/<slug>.jpg`（宽 800px，JPEG 质量 84），保持原有画面与项目顺序。项目详情样式入口 `styles/project.css` 随 `ProjectDetail.tsx` 加载，保持组件顺序，项目专属窄屏覆盖置后。项目首图优先加载，`ProjectGallery.tsx` 对带 `previewSize` 或 `sourceRegion` 的配图按比例占位并在接近视口 640px 时加载。`previewSrc` 仅用于预览，聊天与全屏继续使用 `src`。动态展板通过 `meshSlots.ts` 排队，最多同时保留两个 WebGL 实例。
- `PrototypePreview.tsx` 首次接近视口 640px 时加载，滚出视口后保留已加载的 Demo。Data Agent 内嵌视图用 URL 片段复用入口，保留原查询参数链接。Astryx 生产缩略预览由 `frontend/dev/astryxPreview.ts` 生成，交互版独立加载。Text2SQL 的原稿和 `sourceRegion` 坐标保留在数据层，`frontend/dev/sqlInteractionTiles.ts` 用 sharp 在开发和构建时提供对应的原分辨率局部图。
- `index.css` 按 tokens、foundation、components、prose、responsive 顺序加载；`styles/components.css` 仅按原级联顺序导入 `styles/components/*.css`，修改时保留导入顺序。组件专属规则在对应文件，跨组件断点在 `responsive.css`。 `styles/components/datapilot.css` 按原顺序导入同目录 `datapilot/` 下的布局、路径、对话、策略、场景、设计与报告展板样式，保留这个入口。
- 聊天服务端入口保留在根目录 `api/chat.ts`，供 Vercel 部署和本地开发中间件使用。

## 修改与验证

- 文件分类：个人 PDF 统一在 `output/pdf/`；历史简历生成材料在 `tmp/resume/`，旧页面检查脚本与记录在 `tmp/checks/`，临时截图在 `tmp/screenshots/`。`tmp/` 仅作本地过程归档，不提交、不部署；旧脚本不属于正式维护命令，不直接执行以覆盖当前简历或站点文案。网站源码仍按现有功能域组织，完整目录索引见 `README.md`。

- 页面验收截图放在 `tmp/` 或已忽略的 `output/design-engineering/`、`output/text2sql/`，不提交到仓库；清理时保留简历发布源、生成脚本及其输入材料。公共资源需核实动态路径与历史链接，不能仅凭没有文本引用删除。

- 设计工程 `/project/aidesignsystem` 的中文文案、配图和架构数据统一来自 `data/projects/designEngineering.ts`，由 `projectDetails.ts` 分派。`ProjectArchitecture.tsx` 展示与设计系统改造各节对应的五层架构，样式在 `styles/components/project-architecture.css`。章节的 `architecture` 同时序列化进入聊天语料。`legacyIds` 保留旧 `design-highlights` / `project-gallery` / `connections` 深链接，不增加目录刻度。案例以探索设计师介入 AI 研发、稳定生成页面为主线，区分已交付内容、行业参照和后续验证，不把目标写为已量化成果。

- 项目详情正文参考链接使用 `ProjectDetailParagraphRun.href`，页面与 `siteCorpus` 同步保留链接；数据库运维平台原型地址统一来自 `DATABASE_OPS_PROTOTYPE_URL`。补充设计过程时区分设计目标、方案探索与验证结果；原始过程配图可用 `imagesDisclosure` 折叠，背景和目标表位于正文首节（`design-goals`），设计机会表通过单元格 `groups` 组织小标题和列表，`text` 由同一组内容派生供聊天读取；步骤条 GIF 通过小节的 `comparison` 并入第一个设计决策，左右对比优势与局限，窄屏堆叠，移除独立目录刻度，保留 `stepper-design` 元素 ID 兼容旧链接，以及聊天语料、动画与全屏预览。16.8% 与 75% 为不同时间窗口、不同用户群的同一种任务创建完成行为埋点统计（优化前熟练用户、优化后新用户），项目详情与关于页不可将其写成同一用户群的直接提升幅度。
- 数据库迁移漏斗数据来自 `data/projects/databaseOps.ts`，通过小节的 `funnel` 供页面与聊天共用。前两步数量 2428、858 及转化率来自原图，后两步 566、408 为估算，页面按用户要求隐藏「约」，悬停、无障碍描述与聊天语料保留估算口径。`ProjectFunnel.tsx` 提供阶段选择，`FunnelGraphic.tsx` 使用四层实色 SVG 漏斗，层顶部宽度与数量成比例，选中阶段使用低饱和灰蓝强调色；右侧信息占约三分之一，35.34% 与底部总结的 16.8% 标红。保留键盘选择、滚入动画、减少动效与响应式布局；模板演进与来源见 `docs/databaseops-chart.md`。

- 当前会话记忆与余量统一由 `lib/chat/context.ts` 管理：应用预算 64,000 token（含 2,048 回复预留）、500,000 字节请求上限；保留完整问答轮次，超限移出最早轮次但不删除本地历史，最新一轮过长时不发送。`ContextMeter.tsx` 位于聊天发送按钮左侧，计入站点资料、当前会话和草稿，明确标注估算；前端发送、余量展示和服务端校验共用预算，不恢复固定 99 条截断。

- 界面固定中文，移除语言切换能力并忽略旧语言偏好；全站仅维护中文数据，不再保留英文翻译分支。保留深浅主题和响应式布局；首次访问默认亮色，已有主题偏好继续生效，主题在首屏绘制前初始化。复用现有 CSS 变量。
- 关于我 / Resume 入口保持 `/about` 路由；侧栏宽度 256px，桌面收起后保留 72px 图标栏，栏顶默认显示 4x，悬停或键盘聚焦切换展开图标，AI 产品与数据工具分为两个独立图标入口，悬停或点击仅展示各自分类的项目，一级菜单使用圆角线性图标；「新对话 / New chat」使用无内部横线的空心对话气泡图标，关于我文档图标同样移除内部横线并保留折角，主导航与收起栏共用；新对话创建空白会话并返回首页 `/`，保留其他会话与后台响应；站点标志继续返回 `/`；900px 及以下改为抽屉，包含焦点管理、Escape / 遮罩关闭与滚动锁定。首页保留简介、输入框与推荐问题，底部展示三个精选项目入口，不加载 3D 工牌，按一屏可用高度和右侧容器宽度适配；首页响应式样式集中在 `styles/components/home.css`；项目入口位于侧栏与首页精选卡片；推荐问题使用描边胶囊按钮、无悬停箭头，移动端以 12px 字号横向单行排列，超出后可横向滚动、中文简介较小字号单行，菜单旁显示 DESIGN.4x 首页链接，侧栏品牌 x 同为小写；全站不展示页脚；中文简介语料继续供聊天使用。
- 清理前核实静态导入、动态导入、`import.meta.glob`、数据引用；公共资源可能被外部链接引用，不能只按本地文本搜索结果删除。
- 现有 `Lanyard/LICENSE.md` 是组件许可证，保留。
- `npm test` 运行 `tests/*.test.ts`，覆盖内容标识、中文数据与聊天流等关键行为；现有 Vite 运行器支持 TS/TSX 和原始 Markdown，无需额外测试依赖。
- `npm run typecheck` 检查前端、聊天 API 和 Vite 配置；`npm run build` 同时完成检查与生产构建。内容来源、解析或交互逻辑变更后运行测试与构建，界面变更还需浏览器验证。
- `npm run dev` 的聊天接口在本地执行。`npm run preview` 不启动 API。接口验证使用 `npm run dev:full`（需要 Vercel CLI）。
- `DEEPSEEK_API_KEY` 仅供服务端使用，不要把密钥放入 `VITE_*` 或客户端代码。
- 调整目录、命令或内容来源时，同步更新 `README.md` 的索引与本指南。

- 设计工程化为直接进入 `/project/aidesignsystem` 的一级导航，不显示二级菜单；桌面、移动端抽屉和收起侧栏保持一致。展开侧栏与移动端抽屉中，AI 产品使用线性四芒星图标，数据工具使用简洁终端图标（>_），设计工程化使用颜料盘图标；收起侧栏的 AI 产品与数据工具分别使用四芒星与终端图标，设计工程化继续作为独立的颜料盘图标入口。图标保持 18px 画布、24 × 24 viewBox 和 1.7 线宽的圆角线性风格。原 Design Token、Skills、DESIGN.md 路由与内容保留，但不再作为导航菜单展示。

- 项目导航使用 `navigationTitle` 覆盖菜单名称（AI 智能问数），`hiddenFromNavigation` 隐藏入口但保留详情路由（Agent 记忆插件）。Text2SQL（`/project/text2sql`）依据早期交互稿整理中文案例，内容保存在 `data/projects/text2sql.ts`，原稿 `public/images/text2sql-interaction-design.png` 默认折叠；项目已上线，个人职责为产品界面设计，原稿标注「待定」的结果审阅与异常反馈仍按方案探索描述，不推断最终落地或效果指标。任务流编辑器（`/project/workflow-editor`）依据原始设计文章整理中文案例，内容保存在 `data/projects/workflowEditor.ts`，原文配图默认折叠。
- Text2SQL 交互原型位于 `/prototype/text2sql`，由 `pages/SqlEditorPrototype.tsx` 按需加载，`components/sql-prototype/model.ts` 管本地模拟逻辑，页面导入作用域内的 `styles/components/sql-prototype.css`；详情页通过 `demoUrl` 提供入口，独立于作品集 Header、侧栏、聊天与联系浮层，保留应用层 `ChatStoreProvider` 生命周期。AI 回复与 SQL 执行均为本地模拟，不连接真实数据库；按原截图默认浅色，原型暗色切换不修改站点偏好。原稿「待定」的结果审阅和异常状态仅用于交互演示，不回写为历史上线事实或效果指标。


- Text2SQL 概述通过 `overviewPrototype` 嵌入本地原型；`PrototypePreview` 的可选 `viewportWidth` 使用 ResizeObserver 等比缩放桌面画布。原型 `?embed=1` 隐藏内部返回链接，避免 iframe 嵌套作品集。

数据库运维视觉版的全部配图展板复用 `MeshGradientBackground`。配色取自 OceanBase DataPilot「从问数到报告」四个面板（实际为冰蓝与紫粉两套交替），按素材路径稳定打散分配；`ProjectGallery.imageFrame` 仅在视觉版启用，原版布局不变。图注位于展板外，首屏继续隐藏图注。

- 数据库运维平台仅展示当前视觉版本，导航以「数据库运维平台」指向 `/project/databaseops`；旧 `/project/databaseops-visual` 重定向到正式地址并保留查询参数和 Hash，不再展示原版布局及阅读原版入口。原始项目数据继续供当前版与聊天共用。

- 项目详情统一参考数据库运维平台的阅读呈现；`CaseStudyMedia.tsx` 提供渐变展板、原图预览和明确配图占位，`styles/components/case-study.css` 作用于通用详情与 DataPilot。首屏按标题、简介、标签、主图排列；正文沿用原章节 ID、事实与中文数据，过程材料使用折叠卡片，外部原型使用胶囊链接按钮。Text2SQL 保留首屏本地原型；不为缺图编造截图或成果。

## 发布快捷指令

- 用户发送 `/deploy` 时，读取 `/Users/rriwen/.codex/skills/deploy/SKILL.md` 并执行：验证当前修改、提交并推送 GitHub、部署 Vercel 生产环境、确认 Ready 后报告链接。该指令即本次发布请求。

## PDF 简历归档

- 2026-11-25 用户确认重新锁定当前初始版本，包含已确认的个人优势文案、Qoder 布局与第一页 14pt 正文行高。文件已设为只读；禁止修改、覆盖、重命名或删除，后续调整另存新版本。此前的修改授权已结束。锁定 SHA-256：`d089d3109f4638c23067f348c312543707ac1c6dcb87212c5660c6e68cf9bd70`。

- 当前初始版本排版源为 `tmp/resume/initial-qoder-layout.html`，渲染脚本为 `tmp/resume/render_initial_layout.cjs`（输出候选 PDF 至 `tmp/pdfs/`）；旧 `resume.html` 不代表当前版本。后续修改仍须用户明确授权。

- 2026-11-25 经用户明确授权，调整初始版本的个人优势描述，并按 Qoder 版统一字号、头像尺寸与布局间距，保留原始正文和项目顺序；随后按用户要求将第一页正文行高从 13pt 调至 14pt，第二页不变；本次修改完成后继续执行禁止修改规则，以下校验值以本次更新为准。

- `output/pdf/任文倩_产品设计师简历.pdf` 为永久保留的初始版本，禁止修改、覆盖、重命名或删除；后续简历调整须另存为不同文件名的新版本。初始版本 SHA-256：`d089d3109f4638c23067f348c312543707ac1c6dcb87212c5660c6e68cf9bd70`。

- 所有个人 PDF 简历统一保存在 `output/pdf/`，当前主版本为 `任文倩_产品设计师简历.pdf`；历史版本与 Qoder 副本保留在同一目录；原网站附件与主版本内容完全相同，已去重。后续按 SHA-256 及逐字节比对去重，保留内容不同的版本。
- 网站不再提供 PDF 下载入口，也不在 `frontend/public/` 保存简历附件。后续更新简历仅维护归档目录，不恢复下载组件、缓存参数或附件同步。
- 移动文件须核对 SHA-256，保留原始内容；仅当修改 PDF 内容时检查分页与渲染。发布仍需用户明确要求。


DataPilot 产品体验正文以多轮对话、人机交互和智能体回放孵化为主线，正文以客户或用户问题举例，不展示客户名称，交互方案与验证结果保持区分；保留原章节 ID 与 POC、海外探索分组。`data/projects/dataPilot.ts` 的 `designPlaceholder` 保存七组待补设计稿说明，仅在页面展示，不进入聊天事实或媒体清单；首屏简介同样由该文件维护。产品体验正文仅显示 `title` 章节标题，不展示 `intro` 副标题。

DataPilot 的 `product-evolution` 章节说明问数、应用生成、与应用持续对话三个阶段，分别对应现有问数示意、画布探索、三栏布局；画布阶段保留设计稿占位与配图说明，其他阶段使用已有截图。

DataPilot 页面不再展示目标用户、产品目标、衡量标准三列信息，产品演进直接衔接持续对话体验；原始背景数据保留供聊天使用。

- AI 问数产品演进通过 `DataPilotEvolution.tsx` 展示三阶段手动切换，左侧阶段说明、右侧截图；无自动轮播，支持方向键。素材来自 `dataPilot.ts` 的 `evolutionMedia`，缺失画布截图保留配图说明，真实截图同步供聊天使用。

- AI 问数体验正文通过 `DataPilotSection.group` 归为「持续对话体验」与「Agent 问题排查」，子节保留原 ID 与深链接；目录仅显示分组，聊天语料保留分组和子节层级。背景目标、产品演进、验证结果继续独立展示。

- AI 问数验证结果由 `DataPilotResults.tsx` 以并排大数字与比例图展示，数据来自 `dataPilot.ts` 的 `adoptionResult`，保留发布应用数 / 创建应用数口径。导航分类显示「平台工具」，稳定分类 ID 仍为 `data-tools`。

- 聊天的 AI 问数语料读取当前展示的首屏 lead 与正文分组，不再导入已隐藏的 paragraphs / metadata；仅保留真实配图说明，排除配图占位。回答以最新站点资料为准，项目详情中的状态、指标及统计口径优先于历史回答，规则维护在 `lib/chat/interviewPrompt.ts`。

AI 问数保持现有章节与分组；发心、初期目标融入背景目标，全链路示意融入连续分析案例。示意数据由 `dataPilot.ts` 的 `diagram` 维护，`DataPilotJourney.tsx` 渲染，`siteCorpus.ts` 同步序列化。流程图表达设计目标与关注点，不将参考资料中的自动路由、权限申请等能力当作已上线事实。

Data Agent 分为「项目背景」（`overview`）与「产品演进」（`product-evolution`）两个独立章节，各自显示标题与目录项。背景包含初衷、取数路径图与三列摘要；产品演进包含访谈发现与三阶段手动切换。保留原深链接，聊天语料同步章节层级。

持续对话体验由 `DataPilotDialogueTabs.tsx` 展示，`DataPilotDialogue.tsx` 保留原有示意实现。中文正文、设计取舍与示意内容统一维护在 `dataPilot.ts` 的 `dialogue` 字段，`siteCorpus.ts` 同步读取且保留方案性质说明。原章节 ID 不变，`designPlaceholder` 保留为后续真实设计稿说明，在已有原生示意的章节不重复显示占位展板。样式位于 `styles/components/datapilot.css`，支持键盘、深浅主题和窄屏。

持续对话首节通过 `groupIntro` 作为分组导语展示，保留 `continuous-analysis-example` 深链接与任务示意，不显示独立标题、不占子节编号；页面与聊天保持相同层级。

Data Agent 持续对话体验以个人贡献描述产品规则、交互设计及工程协作，区分条件继承、对象关联、执行反馈；状态存储、上下文组装、权限校验、工具调用和重试实现归工程，不写为个人底层技术交付。图注保留行为规则与联合验收重点，不将方案写为已验证成果，中文正文与聊天语料同步。

Data Agent 在持续对话前增加「问答体验」分组（`qa-experience`），以 `qa-overview` 展示导语与三行标签说明（`steps`），标签为问答前、问答中、问答后，每行将用户目标与设计判断合并为一句话，后接 `qa-entry`、`qa-execution`、`qa-result` 三个稳定 ID，分别讲问答前入口与首次澄清、问答中过程与产物分离、问答后结果阅读与核查。`DataPilotQA.tsx` 采用顶部问题说明、下方左侧渐变交互示意与右侧判断／取舍／验收的布局，窄屏按问题、示意、说明顺序堆叠；衔接持续对话的文案置于第三环节末尾。该组件渲染渐变展板上的模拟界面，支持首次范围确认、执行中／无数据／查询失败／生成失败状态切换、报告／明细切换与来源展开；正文按具体问题、设计判断、关键取舍、协作与验收组织，首次问答聚焦范围明确、异常反馈与结果核查，条件继承和报告更新留在持续对话部分。正文与中文示意内容来自 `dataPilot.ts` 的 `qaExperience`；`siteCorpus.ts` 仅收录正文、设计判断和衔接段，排除 `mockup` 模拟数据及界面内容，不将参考截图中的自动授权、置信度检测、Skill 和定时任务写成上线成果。

Data Agent 案例以“持续探索数据，同时保留可阅读、可修改、可分享的报告”为主线；背景保留自然语言问数的初衷与 BI 访谈发现，演进保留简单问数、生成报告、持续对话的三阶段说明，问答体验压缩为三阶段铺垫，持续对话重点讲条件承接、分析与报告修改的边界、任务与产物状态。结果区明确 15%→60% 为整体迭代结果，`bullets` 首项保留公式，其余项展示反思；POC、海外与 Agent 排查内容保留。

Data Agent 在项目背景末尾呈现定位摘要，使用网格呈现，包含目标用户、产品目标、衡量标准、核心职责与设计挑战；窄屏纵向排列。中文内容由 `data/projects/dataPilot.ts` 的 overview.table 维护并同步进入聊天；采纳率仅作为整体迭代指标，不归因于单项设计。

问答体验使用 `DataPilotQATabs.tsx` 以问答前、问答中、问答后三个手动 Tab 展示，参考 LakeBase 应用场景的居中 Tab 与整块渐变左文右图布局，窄屏堆叠。原 qa-entry / qa-execution / qa-result 深链接、刷新与前进后退保留；Tab 切换原地更新 Hash，支持方向键与 Home / End，“算什么、怎么算、如何查”说明分别放入对应 Tab；内容仍由 dataPilot.ts 统一维护。

Data Agent 取数路径图使用 `MeshGradientBackground` 实时网格渐变，沿用 LakeBase 首屏的蓝白配色；色块内部连续流动，不使用背景图片平移缩放。保留离屏／后台暂停、减少动态效果静止与静态渐变回退。`lakebase-banner-background.jpg` 保留为历史参考素材。

持续对话三个方案通过 `DataPilotDialogueTabs.tsx` 手动切换，标签为结果追问、上下文与记忆、定时任务，复用问答体验的描边胶囊分段控制器。保留条件承接、报告修改与执行反馈的原章节 ID、Hash 恢复和键盘操作，Tab 切换不滚动；分组仅展示导语，连续任务示意数据保留；持续对话每个 Tab 采用整块渐变展板，左侧标题、说明与要点紧凑排列，右侧展示 4:3 截图轮播占位，Tab 与展板紧密衔接。

问答体验与持续对话的截图占位复用 `ScreenshotCarousel.tsx`，5 秒自动切换，48px 横条显示倒计时进度，支持手动选择，不显示秒数与暂停按钮。隐藏 Tab、离屏、页面后台、截图悬停、键盘聚焦与减少动态效果时暂停；占位仍明确标记，不作为真实截图进入聊天语料。

截图轮播仅保留可点击的进度横条；点击后重置计时并继续自动轮播，不因鼠标停留在横条或点击聚焦而暂停。未选中横条使用浅底，当前倒计时轨道使用深底，填充使用深色。

问题排查分组标题为「问题排查」，复用 `DataPilotDialogueTabs.tsx`，以找到步骤、核对依据、修正复测三个 Tab 展示简短说明、方案要点与动态渐变截图轮播占位；保留 `agent-replay` 和 `accuracy`，新增中文一致的 `agent-evidence`。内容仍通过 `dataPilot.ts` 的 dialogue 字段供页面与聊天共用，保持方案性质。

Data Agent 各 Tab 的 `screenshotBriefs` 仅用于展示待补截图的界面、操作与状态要求，不进入聊天语料或媒体清单。问答、持续对话与排查正文需明确操作对象和影响范围；新增规则按方案表述，整体采纳率与单项方案的验证区分。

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



POC 场景验证依据演示准备材料分为业务理解、场景筛选、指标映射、演示数据、连续任务、评价要求和阶段产出七节；以制造业为主线，油气、交通和巡检为匿名补充示例。保留六个原章节 ID，新增 `poc-demo-data`，顺序以正文为准。区分意向演示与正式 POC，公开资料、客户资料、推断及模拟记录分别表述；验收要求不是已验证结果。`DataPilotPocSection.tsx` 复用产品体验的单标题正文与加粗标签列表，任务表使用 `DetailTable.tsx`；示例性质说明由 `beforeTable` 保存，结尾由 `afterTable` 保存，与正文、表格和列表同步进入聊天语料，不将验证计划当作已实现效果。

海外 SaaS 探索保留原名称与五个 growth-* 深链接，内容依次为背景与目标、官网价值表达、登录注册、积分试用、阶段交付与上线验证。范围为官网、登录注册与积分试用设计已完成、待上线，不含付费流程。官网与登录注册配图来自 dp-saas-demo.vercel.app 的真实页面截图；积分试用按通用产品逻辑描述，具体结算规则保留方案边界。中文内容统一由 dataPilot.ts 维护并进入聊天语料。

AgentOps 案例由 `data/projects/agentOps.ts` 维护，以 Demo 销售日报异常串联定位执行、理解过程与核查异常；背景合并后通过 legacyIds 保留 openobserve-learning / shared-product-need 深链接，阶段成果与客户回放探索合并为「成果与后续」，明确已有产品 MVP、待内部验证，并通过 legacyIds 保留 customer-replay 深链接。截图保留无图注展示，演示内容不作为真实客户故障或效率成果。


开发编辑器入口统一为 `/project/datadevelop`，通过 `DevelopmentEditorsCaseStudy.tsx` 以 SQL 编辑器、任务流编辑器两个 Tab 展示原有内容，复用 Data Agent 的编号下划线样式。默认选中任务流编辑器，`?editor=sql` 打开 SQL 编辑器，旧 `/project/workflow-editor` 保留其他查询与 Hash 重定向到此 Tab；切换原地更新 URL，支持键盘、刷新、历史恢复。`projects.ts` 仅合并导航，原两份案例数据与聊天语料保持独立。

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

部署前先同步并验证对话语料：以当前中文内容源为准，检查 `lib/siteCorpus.ts` 对正文、表格、设计取舍和链接的映射，再执行测试、构建与发布。任务流表格的 `decision` 同步序列化为采用／不采用；`illustration` 仅展示原稿裁剪，保持排除于聊天媒体清单。

仅最新完整聊天回复下方展示两个灰色推荐问题，前置朝右的折返回车符号，推荐区域左侧无竖线；发送下一条问题后立即隐藏上一组推荐。`lib/chat/followUpQuestions.ts` 根据当前问答在本地匹配并避开已提问的原文，不额外请求模型。点击推荐问题立即通过现有发送流程提问；生成中、停止或异常中断的末条回复不展示推荐，推荐文本不写入消息正文。

关于页展开的项目经历由 `siteCorpus.ts` 读取同一 Markdown 解析结果，完整保留项目背景、职责、成果、角色与时间，供聊天使用。

首页下方通过 `Home.tsx` 的精选项目卡片依次展示 Data Agent、AI 设计工程、数据库运维平台，按稳定 slug 读取 `projects.ts` 名称并链接正式详情路由；样式在 `home.css`，卡片上图下标题，图片顶部及两侧留白 12px、比例 2.4:1、底部直角 并按项目使用不同配色的 `MeshGradientBackground` 动画（按需加载，保留减少动效、离屏暂停及静态回退），整组最大宽度 960px；桌面三列、内容区 700px 及以下单行横向滚动，默认露出约 1.5 张卡片。

首页精选项目描述来自 `frontend/src/data/homeProjects.ts`，由首页与聊天语料共享。DESIGN.md 黑色文档结构图为模拟界面，保留示意图语境并排除聊天真实媒体清单。

手机端（700px 及以下）导航抽屉占满屏宽，阅读页正文段落和列表两端对齐、末行左对齐。首页推荐问题在可容纳时居中，最近项目按页面可用高度靠底排列，短屏自然滚动，不使用固定定位覆盖正文。

Data Agent 默认展示「对话体验设计」Tab（`narrative`），正文由 `data/projects/dataPilotNarrative.ts` 组织并复用原版素材与结果指标；产品体验设计与 POC 仅保留旧深链接，不进入导航与当前聊天语料。新增章节采用 `narrative-*` 稳定 ID；`editorialNotes` 仅作可折叠的待补材料说明，不进入聊天事实或媒体清单。

Data Agent「具体设计交付」使用 `dataPilotNarrative.ts` 的 `bullets`，由 `DataPilotCaseStudy.tsx` 展示场景验证、行为规则、规范与组件、验收审查。当前 Tab 与聊天语料共用 `DATA_PILOT_VISIBLE_PARTS`，聊天媒体使用 narrative 真实配图并链接到对应章节。

关于页采用精简时间轴：保留个人简介，工作经历仅显示时间、公司与职位，教育仅显示学校、专业、学历与时间；页面不渲染职责列表和项目简历展开卡片；蚂蚁集团条目下保留 Data Agent、AI 设计工程、数据库运维平台和 SQL 编辑器四个紧凑项目入口，双列浅底列表展示名称、角色与时间，窄屏单列；名称读取 projects.ts，角色与时间复用关于页 Markdown。`content/about/zh.md` 仍保留完整履历供聊天读取，PDF 简历统一归档在 `output/pdf/`，网站不再提供下载。`WorkEntry.tsx` 与 `styles/components/about.css` 负责时间轴呈现，保留工作条目和章节锚点。

关于页工作与教育合并为连续时间轴，不显示工作／教育分区标题，节点使用空心描边圆点；保留 experience、education 锚点与目录定位。

关于页不展示底部联系方式区块及其目录项；联系入口统一使用页面右上角「联系我」，原始联系方式数据继续保留。

关于页时间轴内部按标题、角色与时间、简短描述排列；简介复用项目详情正文宽度 `--detail-prose-width`，时间轴最大宽度 680px，项目入口仅显示名称和角色，双列间距 12px，窄屏单列。保留完整项目时间数据供聊天使用。

PDF 简历对话语料：`frontend/src/content/resume.md` 保存主版 PDF 的来源与补充信息，完整履历复用 `content/about/zh.md`，由 `siteCorpus.ts` 合并；不重复复制整份简历、不在运行时读取 PDF。已核对主版 SHA-256 为 `d089d3109f4638c23067f348c312543707ac1c6dcb87212c5660c6e68cf9bd70`。初始版本 PDF 禁止修改；后续如需更新简历，另存新版本并重新比对共享履历与补充内容；最新页面简介及项目详情的状态和统计口径优先。

Data Agent 用户使用场景由 `data/projects/dataPilotScenario.ts` 维护，`DataPilotScenario.tsx` 展示五步手动切换与各步截图占位。页面不展示上线前准备与额外说明；保留超时不等于无数据、相关性不等于因果、草稿与发布隔离的边界。`DataPilotSection.scenario` 不进入聊天事实或项目媒体，支持方向键、Home / End 和窄屏布局。

- AI Lab 菜单位于 AI 设计工程下方，保留 /playground 和 /experiments。pages/Experiments.tsx 按 data/playground.ts 顺序展示 13 个作品，卡片和弹窗共用项目标题，首张为「Token 用量」，「4x 提示词库」位于末尾占位卡之前。16:9 深色封面，桌面三列、窄屏两列或单列，沿用 styles/components/playground.css。
- AI Lab 的下拉框使用 DropdownMenu，参数调节和数值占比分别使用 LabSlider 和 LabProgress，单选和多选使用 LabChoice。颜色与会议日期、时间选择器共用 LabPopover，浮层通过 useAnchoredPanel 避免被滚动区域裁切。Escape 优先关闭当前选择面板并恢复触发按钮焦点。
- 「生成式 UI」的「智能问数」示例由 ProductionPreview 和 productionReport.ts 复用 frontend/prototype/dataagent/production-data.js。模型只提供日期、产线和展示方式，合格产量、计划达成率与距 98% 的目标缺口均由模拟数据计算，不作为真实生产结果或聊天事实。
- 八个新增实验按需加载于 components/lab/，LabTitle 仅在「Token 用量」弹窗保留 20px 的 TokenHub 原标志，其他弹窗与案例内嵌模式使用纯文本标题。LabDialog 统一管理焦点、滚动与关闭，labAI.ts 复用 /api/chat，不注入个人语料或首页聊天历史。保留本地示例和实时模型的区分，截图仅在本地分析，模型仅接收测量值。「生成式 UI」只渲染预设结构。siteCorpus.ts 读取项目清单，不纳入模拟结果。测试见 tests/lab-*.test.ts。

- 「AI 文本编辑器」由 `components/ai-editor/AIEditorOverlay.tsx` 维护，修改与提问通过 `editorAI.ts` 复用 AI Lab 的 DeepSeek 流式接口。只发送选中文字与本次指令，不注入站点语料或聊天历史。完整改写结果须预览后由用户确认替换，并保持新文本选中。提问、断流、截断或失败时不提供替换。关闭取消请求并清理高亮。界面动效参考 Kobra AI Editor，支持减少动态效果。

Data Agent「异常问题排查」由 `components/project/DataPilotDiagnosis.tsx` 将描边序号与标题合为三个 Tab，切换时同步更新说明与演示：流程概览、按耗时定位步骤、失败调用证据详情；支持方向键与 Home / End。布局复用「核心体验问题」的描边卡片与顶部步骤栏，正文描述在上、全宽演示在下。首个演示复用 AI Lab 的 `AgentReplayOverlay`（`embedded` 模式），默认第 2 轮设备日志查询步骤；其余两个演示继续复用 `TraceWaterfallOverlay`。两者与 AI Lab 共用数据、渲染和交互逻辑，不复制实现。嵌入回放按容器等比缩放，隐藏标题与关闭按钮，不锁定页面滚动；展示高度与 Trace 一致（桌面 450px、窄屏 420px）。「沿 Trace 定位步骤」进入可视区域后自动播放，执行步骤使用默认排序；保留减少动态效果时展示完整记录、离屏与后台暂停。其余嵌入演示默认展示完整记录，点击播放或重播后开始演示；使用紧凑高度、隐藏标题，不锁定页面滚动、不显示弹窗关闭按钮，离屏时暂停播放；该节不再展示下方图片轮播；样式仍统一维护在 `styles/components/trace-waterfall.css`。

AI Lab「智能体对话回放」由 `components/agent-replay/AgentReplayOverlay.tsx` 懒加载，模拟历史记录统一维护在 `data/agentReplay.ts`，样式在 `styles/components/agent-replay.css`。顶部以箭头连接三轮对话卡片，下方以可拖动旋转的分层关系图与执行步骤联动，关系图与右侧详情合并为等高面板，底部每轮五个步骤；详情以聊天气泡展示输入和输出；保留失败记录与证据边界，手动选择历史步骤，不重新执行工具。沿用全站主题变量，窄屏纵向排列；弹窗支持 Escape、焦点恢复和页面滚动锁定。

智能体回放连续对话数据维护在 `frontend/src/data/replayConversation.ts`，由 `ReplayConversation.tsx` 渲染各轮截至当前步骤的工具／Skill 调用、SQL、表格和图表。切步定位当前记录，历史可滚动查看；执行中到结果仅为本地回放动画，不发送真实请求，减少动态效果时直接展示结果。

Data Agent「分析可信」「成果可用」「修改可控」Tab 正文通过 `evolutionMedia.previewSrc` 使用 `frontend/public/images/dataagent-previews/` 中最长边 1200px、JPEG 质量 75 的轻量预览；`src` 保留原图用于全屏与聊天媒体。悬停或键盘聚焦 Tab 时预加载对应图片。`LoadingImage.tsx` 在解码完成前隐藏图片并显示「图片加载中…」，切换资源清理旧回调，失败显示提示；样式在 `styles/components/loading.css`。

Text2SQL 的「模型评估选型」维护于 `data/projects/text2sql.ts` 的 `model-evaluation`，桌面三列、窄屏纵排；「得分」通过 `definition` / `definitionTitle` / `definitionFormat` 展示分组公式 Tooltip，支持聚焦与屏幕边缘避让。`siteCorpus.ts` 同步读取正文与术语定义，评估用例、计分规则和选型结论共用内容源。

Data Agent 的「分析可信」「成果可用」「修改可控」恢复使用 `components/project/DataPilotEvolution.tsx` 的左侧展开 Tab、右侧配图布局；分析可信保留三个设计要点，成果可用与修改可控恢复原有正文及四个 Tab；保留原章节 ID、目录名称，以及正文自动分行避免重叠的修复。

TokenHub 悬停音效使用 `frontend/public/tokenhub/audio/` 的 Salamander Grand Piano 真实钢琴采样；保留原始说明及 CC BY 3.0 署名。`embed.js` 在打开时预加载、解码并跳过起始静音，未就绪的悬停不补播；七音阶使用相邻采样变调，保留静音、后台停止与并发限制，不恢复合成提示音。


Data Agent 首屏通过 `PrototypePreview` 按 1440 × 810 缩放嵌入 `frontend/prototype/dataagent/index.html`，保留渐变展板；嵌入区域仅供展示，禁用交互。独立地址保留。`style.css`、`app.js` 维护三栏工作台、资源树、图表切换、表格排序、草稿保存与示例对话；不请求真实模型或数据库，模拟指标与对话不进入聊天语料，原封面资源保留。

Data Agent 原型由 Vite 多页面入口 `frontend/prototype/dataagent/index.html` 构建。图表由 `frontend/src/components/dataagent-prototype/DataAgentChart.ts` 管理。容器进入视口且有尺寸后，动态导入 `chartRenderer.ts` 注册 ECharts 柱图、折线图、提示与 SVG 渲染器。保留容器自适应、方向键查看数据、关闭和离开页面时的资源清理。


Data Agent 原型右侧恢复销量监控与经营分析示例，对话及图表切换由 `frontend/prototype/dataagent/app.js` 管理，均为本地模拟。

Data Agent 报告工具栏「提出修改要求」由 `frontend/prototype/dataagent/report-selection.js` 管理框选、键盘选块、要求输入和取消；`app.js` 将选中报告内容及修改要求加入当前对话草稿，不自动发送，不调用真实模型。维护时保留 Escape、焦点恢复、草稿追加和选区边界。

Data Agent 生成入口与构建列表的四类图标统一来自 `frontend/prototype/dataagent/generation-icons.js`，使用彩色细描边、浅色叠影和小圆角，不带四芒星点缀；保持 SVG 图形共用，尺寸配色由原型 `style.css` 维护。

Data Agent 核心体验的五个 Tab 使用 `dataPilotScenario.ts` 中的原截图，由 `DataPilotScenario.tsx` 渲染渐变展板并支持全屏预览；已移除对话流 Demo。

Data Agent 三段设计方案以 `DataPilotDesignBoards.tsx` 展示横向 Tab 与单张图片展板，替换原左侧展开式 Tab。`dataPilotNarrative.ts` 的 `designBoards` 仅保存展板占位说明，不进入聊天事实或真实配图；桌面左文右图，移动端上下排列，保留原章节 ID、正文及证据素材。


Data Agent 三段设计方案 Tab 左对齐；插图上方随 Tab 切换显示「用户问题」「设计规则」，内容由 `dataPilotNarrative.ts` 的 `designBoards.problem` / `designRule` 维护并以方案性质同步聊天。输入、澄清、执行与输出等组件规则融入对应 Tab，不单独展示组件库章节；图片内的配图占位说明不进入聊天语料。

Data Agent「分析可信」通过 `designBoardsLayout: stacked` 纵向平铺输入引导、澄清歧义、数据核查，每块使用小标题与彩色渐变占位展板；成果可用与修改可控继续使用 Tab。布局由 `DataPilotDesignBoards.tsx` 统一维护，保留占位说明与聊天语料边界。

Data Agent「成果可用」「修改可控」与「分析可信」统一使用纵向展开的设计展板。成果可用包含选择结果、报告组织、预览发布；修改可控包含明确对象、变更反馈、版本回滚。正文及三列场景说明由 `dataPilotNarrative.ts` 的 `designBoards` 维护并同步聊天语料；每节首句突出核心判断，缺失界面明确显示截图占位，原章节 ID 与证据素材保留。

Data Agent 三组设计展板均通过 `designBoards.dimension` 展示顶部维度与两端含义，并同步聊天语料。选择结果展板保留选择有效结果、汇总已选内容两列；其余成果与修改展板保持三列，数据核查沿用双路径布局。

Data Agent 三组设计展板的小段标题与说明合并为一段正文，段首以圆点加加粗标题引出正文，不再单独显示标题；三部分间距增大，分组导语与首段展板说明间距收紧。

选择结果展板不显示维度线与竖向连接线，左侧为「Agent 汇总内容」、右侧为「用户选择结果」，说明卡片与截图间距为 12px；其他展板维度保持不变。

Data Agent 数据核查展板不显示维度线，两张说明方块都在 After 下方，左侧较宽的是数字是否正确、结果 → 计算规则说明 → 定位口径，右侧较窄的是解释是否成立、原因判断 → 支持证据；版本回滚正文通过 `followingParagraphs` 紧随变更反馈正文，并同步聊天，不再显示独立回滚展板。原型图表切换菜单提供带图标的柱状图、折线图和表格，切换按钮无下拉箭头；所有原型 Demo 的工具调用图标统一使用灰色。


成果可用与修改可控的截图展板使用 `report-demo.js` 的独立场景，入口为 `/prototype/dataagent/?view=report-*`，通过 `solutionDemos` 复用现有原型外壳与本地生产数据。演示选择、报告组织、筛选发布、修改范围与前后对比，不再使用旧静态截图填充；模拟数据不进入聊天事实。

报告组织保留上方三列说明，下方通过 `?view=application` 单幅展示现有 Demo 的中间应用区，复用生产日报、指标、图表和明细，不另造报告界面。

任务流编辑器的全貌展板嵌入 `/prototype/workflow/`，原型位于 `frontend/prototype/workflow/`，通过 Vite 多页面入口构建。参照原界面展示任务树、流程画布和节点属性，支持节点参数编辑、缩放、成功与失败执行模拟；示例任务及数据仅用于本地演示，不连接数据库。

任务流编辑器「操作如何明确」由 `WorkflowOperationCards.tsx` 展示节点状态和连线反馈的矢量示意，采用简短导语、圆点方案说明与渐变卡片；文案来自 `data/projects/workflowEditor.ts` 小节表格并同步供聊天使用。示意使用模拟任务，页面不展示额外提示，保留原章节与小节 ID。

任务流编辑器「执行如何查看」使用 `WorkflowExecutionCards.tsx`，以执行状态四列卡片、异常定位三列卡片呈现示意；文案由 `data/projects/workflowEditor.ts` 表格维护并供聊天共用，不展示额外模拟提示，保留原章节与 task-status 深链接。

开发编辑器两个 Tab 的首图和聊天配图共用 `data/projects.ts` 的 `overviewImage`，首页卡片读取 `homeProjects.ts` 的独立缩略图。正文 Tab 滚出顶部后，阅读标题栏通过下拉菜单切换 SQL 编辑器与任务流编辑器；正文 Tab 原地切换并保持滚动位置，顶部下拉切换定位目标案例首节，保留查询参数、Hash 和浏览器前进后退。`App.tsx` 的滚动重置忽略该页面的 `editor` 参数变化。右上角页面操作组背景透明。
