# DESIGN.4x 中文作品集 V2

独立项目。使用 npm ci 安装依赖，npm run dev 启动，npm test 运行测试，npm run build 构建。网页入口为 frontend/src/App.tsx，首页和索引位于 pages/Home.tsx，导航位于 components/PortfolioNav.tsx，视觉样式在 styles/portfolio.css。关于我、项目、AI Lab 沿用 frontend/src/content、data 和 components/lab。
个人问答已从应用中移除。AI Lab 的在线实验仍使用 api/chat.ts，需在项目根目录的本地 .env.local 中配置服务端 DEEPSEEK_API_KEY，不要提交密钥。旧个人问答模块仅保留作兼容和测试，不挂载。

首屏由 frontend/src/components/HeroArt.tsx 绘制蓝色点阵曲面。AI Lab 的直接访问格式为 /playground#实验ID。首屏鼠标移动时显示带短尾迹的小四芒星，背景星独立缓慢运动。
