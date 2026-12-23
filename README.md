# PersonalWeb

这是一套用 Astro 搭建、用 GitHub Pages 发布的个人网站示例。包含首页、技术文章、随手想法、项目作品、简历和 404 页面，每篇 Markdown 内容都有独立的访问地址。

**[从零搭建与发布教程](教程.md)**

**[启用和维护浏览量统计](counter/README.md)**。网站使用 Cloudflare Workers 和 D1 记录浏览量。未配置时自动隐藏。

## 运行示例

在 PowerShell 中打开 `PersonalWeb`，使用 Node.js 24 LTS：

~~~powershell
npm.cmd ci
npm.cmd run dev
~~~

打开终端显示的本地网址。macOS 或 Linux 上将 `npm.cmd` 写成 `npm`。按 `Ctrl+C` 停止开发服务器，再运行 `npm.cmd run build` 和 `npm.cmd run preview` 可查看正式构建。

如果使用 **CMD（命令提示符）**，在项目目录先运行以下命令。`use-node24.cmd` 会查找为 PersonalWeb 安装的 Node.js 24，让当前 CMD 窗口优先使用它。每个新开的 CMD 窗口运行一次即可。

~~~bat
call use-node24.cmd
node --version
npm.cmd run dev
~~~

## 从哪里开始改

| 想改什么 | 对应位置 |
|---|---|
| 姓名、简介、导航 | [src/site.ts](src/site.ts) |
| 简历中的个人信息、教育和工作经历 | [src/resume.ts](src/resume.ts) |
| 首页区块与显示数量 | [src/pages/index.astro](src/pages/index.astro) |
| 全站字体、颜色和布局 | [src/styles/global.css](src/styles/global.css) |
| 技术文章、想法、项目 | [src/content/](src/content/) |
| 网站地址、项目路径前缀 | [astro.config.mjs](astro.config.mjs) |
| 自动构建和部署 | [.github/workflows/deploy.yml](.github/workflows/deploy.yml) |

示例中的名字、文字与图表数据均为占位内容。部署前请替换为自己的资料。教程第 8 节说明如何发布到自己的公开仓库。
