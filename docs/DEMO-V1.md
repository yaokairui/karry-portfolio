# Demo V1 交接

## 启动与入口

在项目根目录执行 `pnpm install --frozen-lockfile`，再运行 `pnpm run dev --host 127.0.0.1 --port 4321`。根入口可选择语言，`/zh/` 和 `/en/` 分别进入两版首页。

主要栏目沿用 `work/`、`about/`、`open-source/`、`writing/`、`resume/`、`contact/`、`lab/`。项目和文章路径使用内容文件名作 slug。两种语言复用布局、组件和交互，各有独立文案。未完成译文的详情页将语言入口指向对应栏目。开发服务器会为未知路径返回自定义 404。

## 占位内容及替换

| 范围               | Demo V1 内容                                                             | 替换入口                                                                                                                                                                                      |
| ------------------ | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 作品               | 包装合规审核、企业知识桌面、Karry Portfolio 三组双语示例，配原创界面图示 | `src/content/projects/{zh,en}/`。正式案例更新正文、类别、状态、年份和技术栈，填入获准的 `cover` 与 `coverAlt`、`repository`、`website`                                                        |
| 博客               | Astro 内容工作流、AI 工具边界、组件职责三组双语文章，图例为本地原创      | `src/content/posts/{zh,en}/`。同 slug 建立译文，在 frontmatter 设置日期、分类、标签和阅读时长                                                                                                 |
| 主页、关于与实验室 | 个人简介、方向、工程理念、兴趣和技术实验含待确认示例文案                 | `src/components/sections/HomeSections.astro`、`src/data/profile.ts`。照片经授权后放入项目资产，当前关于页使用文字与排版构图                                                                   |
| 活动               | GitHub 主页链接及非 Fork 的公开仓库                                      | `pnpm run github:sync` 更新本地数据，静态构建读取 `src/data/github-snapshot.json`。                                                                                                           |
| 简历               | 基本姓名和职业方向已知，任职、项目履历、教育与 PDF 待提供                | `src/data/profile.ts`。填写获准信息并通过 `profileLinks.resumePdf` 配置公开 PDF。浏览器打印已提供                                                                                             |
| 联系               | 合作方向为示例，GitHub 主页已配置，邮箱和其他社交入口待配置              | `src/data/profile.ts` 的 `profileLinks`，有邮箱后显示邮件和复制按钮                                                                                                                           |
| 品牌               | Karry 字标及原创几何图形                                                 | `src/config/site.ts` 的 `brandMark` 配置统一的导航和浏览器图标，当前素材为 `public/brand/karry-mark.svg`                                                                                      |
| SEO                | 站点无正式域名，公开索引关闭                                             | 正式发布时为 `astro.config.mjs` 配置 `site`，审核后调整 `site.indexable`。Canonical、hreflang 和 Sitemap 使用配置域名。静态托管平台如需按语言响应未知路径，将英文路径的 404 映射至 `/en/404/` |

项目和博客可分别设置 `draft: true`，构建时会从列表、详情路由和 Sitemap 排除。只有用户确认正式文本后才取消对应 `demo` 状态。

## 角色

五份归档原件的位置和页面应用见 [素材登记](ASSETS.md)。`SidePeek.astro` 负责首屏错位探头，`MascotScene.astro` 负责其他场景，`mascot-preview.ts` 负责开发模式读取。交互尊重系统减少动态效果。缺少私有素材文件时页面正常访问。公开授权尚待确认。

## 验收与检查点

执行 `pnpm exec tsc --noEmit`、`pnpm run check`、`pnpm run lint`、`pnpm run format:check`、`pnpm run test` 与 `pnpm run build`。浏览器截图和录屏保存在本轮交付的本地附件目录。

本地 Git 检查点 `refs/checkpoints/pre-demo-v1` 与 `refs/checkpoints/demo-v1` 指向文件树，工作区原有提交历史和暂存状态不受影响。使用 `git diff --name-status refs/checkpoints/pre-demo-v1 refs/checkpoints/demo-v1` 查看本轮变化。本地角色原件和衍生文件由素材目录及独立备份保留。
