# PersonalWeb 浏览量

## 第一次上线

1. [注册或登录 Cloudflare](https://dash.cloudflare.com/sign-up)，按提示验证邮箱。使用 Workers 的免费方案和默认的 `workers.dev` 子域名即可。网站仍由 GitHub Pages 托管。
2. 在 PersonalWeb 项目根目录打开 Windows CMD，再执行下面的命令。首次使用时，Wrangler 会打开浏览器请求授权。请自行核对账号并完成授权，无需分享任何凭据。

```bat
call use-node24.cmd
cd counter
npm ci
npx wrangler login
npx wrangler whoami
```

3. 确认账号后在同一窗口执行 `npm run deploy`。这一步会向 Cloudflare 发布计数接口。若提示注册 workers.dev 子域名，按提示选择可用的名称。首次允许 Wrangler 为 DB 创建 D1 数据库，并保存写回的数据库 ID。见 [Wrangler 自动配置资源](https://developers.cloudflare.com/workers/wrangler/configuration/#automatic-provisioning)。
4. 复制部署输出的 HTTPS 地址，在末尾加上 `/views`，填入 [src/site.ts](../src/site.ts) 的 `viewsEndpoint`。例如 `viewsEndpoint: 'https://personalweb-views.example.workers.dev/views',`。将 example 换成实际子域名。该网址公开可见，切勿填入密钥。
5. 在 CMD 中回到网站目录并测试构建。

```bat
cd ..
npm run build
git status --short
```

6. 构建成功后，确认只有本次统计相关的改动，再提交并推送。保留 [wrangler.jsonc](wrangler.jsonc) 里自动生成的数据库 ID，确保另一台电脑也使用同一数据库。不要提交登录凭据和本地数据。

```bat
git add .gitignore README.md counter src/components/Views.astro src/components/EntryList.astro src/components/EntryPage.astro src/pages/index.astro src/pages/resume/index.astro src/site.ts src/styles/global.css
git diff --cached --stat
git commit -m "添加页面浏览量统计"
git push
```

7. [GitHub Actions](https://github.com/7carry7/7carry7.github.io/actions) 完成后，打开首页和一篇文章，刷新文章查看数字变化。首次请求自动建表。访问博客列表只读取各篇数字。直接用地址栏打开接口不会加一，接口仅接受指定来源的 POST 请求。

## 日常维护

- 日常发文按原流程推送，无需重复部署 Worker。仅修改计数接口时在 counter 目录重新执行 `npm run deploy`。新电脑首次维护接口时先在该目录运行 `npm ci` 和 `npx wrangler login`。
- 本地预览时在网站目录执行 `npm run dev`，另开窗口在 counter 目录执行 `npm run dev`。本地只访问 127.0.0.1:8787 的模拟数据库。不开模拟器或接口不可用时数字隐藏，网页仍能阅读。
- 首页、简历、博客、项目和想法详情按路径分别累计。升级后首次请求全站累计时，数据库会用已有记录初始化汇总值。之后数据库在更新页面计数的同时更新全站累计，首页直接读取汇总行。每次计入浏览量会多写一行。首页三个模块及博客、想法、项目列表上的条目数字只读。改标题不影响计数，改文件名会更换路径。正式环境使用 [配置](wrangler.jsonc) 中的 SITE_ORIGIN，换域名时同时更新 Astro 的 site 和该值。
- 数据库保存页面路径、各页次数和全站累计次数。刷新也计数，未去重，脚本拦截或网络失败可能漏计，公开接口可能被模拟访问。浏览量适合展示趋势，不能当作真实人数。接入前的访问无法补计。
- 要暂停展示及前端计数，将 viewsEndpoint 清空后重新发布网站。数据库仍保留。
