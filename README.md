# DESIGN.4x 中文作品集 V2

独立项目。使用 npm ci 安装依赖，npm run dev 启动，npm test 运行测试，npm run build 构建。网页入口为 frontend/src/App.tsx，首页和索引位于 pages/Home.tsx，导航位于 components/PortfolioNav.tsx，视觉样式在 styles/portfolio.css。关于我、项目、AI Lab 沿用 frontend/src/content、data 和 components/lab。
顶栏信封图标跳转到首页底部 `/#contact`。桌面端左侧显示标题及可复制的邮箱地址和电话号码，右侧为留言表单。窄屏时表单移到联系方式下方。个人对话只通过独立地址 `/chat` 访问，历史对话保存在当前浏览器。个人对话与 AI Lab 的在线实验使用 `api/chat.ts`，需在项目根目录的本地 `.env.local` 中配置服务端 `DEEPSEEK_API_KEY` 并重启开发服务，不要提交密钥。

首屏由 frontend/src/components/HeroArt.tsx 绘制蓝色点阵曲面。AI Lab 位于首页 `/#lab`，可通过 `/#lab/实验ID` 直接打开实验弹窗。旧地址 `/playground` 和 `/experiments` 自动跳转到首页对应位置。测试依赖 tools/job-prep 源文件，该工具不进入网站构建。

## Data Agent 演示

在本地环境中将 `DATAPILOT_SOURCE` 设为 DataPilot 单文件导出的绝对路径。启动开发服务或构建时会同步该文件。开发服务还会监听重新导出，自动刷新项目封面和已打开的演示弹窗。没有源文件时使用项目随附的最近一次同步版本。

`frontend/public/prototype/datapilot/DataPilot.html` 由同步过程生成。作品集专用的间距、默认模式和示例对话分别维护在同目录的 `portfolio.css` 和 `portfolio.js` 中。

## 留咨表单

称呼和联系方式必填，联系方式可填写手机号、微信号或邮箱，留言可留空。页面和直发邮件使用 `frontend/src/content/about/zh.md` 中的邮箱。自动转发使用 [Web3Forms](https://web3forms.com/)，收件人由对应表单的后台设置决定。更换邮箱时，请同步检查两处。

本地和正式构建默认使用 `frontend/src/lib/contact.ts` 中的公开表单编号，可在 [Web3Forms 后台](https://app.web3forms.com/dashboard) 查看「DESIGN.4x 作品集留言」的提交记录。若要替换表单，可在项目根目录的 `.env.local` 或部署环境中设置 `VITE_WEB3FORMS_ACCESS_KEY`，重启开发服务器或重新构建。这里只填表单的公开 Access Key，不要填账户密码或私密凭据。

将该变量显式设为空字符串可改用预填邮件，访客在邮箱内手动确认发送。自动提交失败时页面会保留填写内容，并提供直发邮件的入口。上线时用测试留言分别核对后台记录和收件箱，接口成功只代表服务接受请求。
