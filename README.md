# Karry Portfolio

姚开锐（Karry）的双语开发者作品集。Demo V1 包含作品、GitHub 公开仓库、文章、简历和联系页的完整双语预览。打开根路径可选择简体中文或 English。

## 本地启动

在本目录使用 Node.js 22.23.4 或更高版本和 pnpm 10.33.4 安装依赖。访问终端显示的地址，默认是 `http://localhost:4321/`。

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

## 验收与预览

```sh
pnpm run lint
pnpm run format:check
pnpm run check
pnpm run test
pnpm run preview
```

测试命令先执行构建，再检查静态路由和留言提交。单独构建使用 `pnpm run build`。静态文件位于 `dist/client/`，服务端入口位于 `dist/server/entry.mjs`。开发和预览服务均可用 Ctrl+C 停止。

### 留言板

打开 `/zh/guestbook/` 或 `/en/guestbook/`。留言提交后公开显示，两个语言版本共用一份列表。开发环境默认将留言写入 `.data/guestbook.sqlite`。

构建后运行 `pnpm run start` 启动包含留言板的 Node 服务。部署时用 `GUESTBOOK_DB_PATH` 指向挂载在持久磁盘上的数据库文件，用 `GUESTBOOK_SITE_ORIGIN` 在构建时声明访问站点的公开源（如 `https://example.com`）。直连时按连接地址执行登录和留言限流。使用反向代理时，在 Node 服务的运行环境中将 `TRUSTED_PROXY_IPS` 配置为可信代理的 IP，多个地址用逗号分隔。同机代理可填 `127.0.0.1,::1`。代理需设置可信的 `Host`、`X-Forwarded-Proto` 和 `X-Forwarded-For`。单独托管 `dist/client/` 无法接收留言。

## 维护入口

### 管理后台

访问 `/admin/` 管理作品、随笔、留言、关于页和公开简历。单个管理员使用密码登录，登录有效期为 12 小时。请在服务器的进程管理器中提供以下环境变量，再启动服务。

| 变量                    | 用途                                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------------- |
| `ADMIN_PASSWORD`        | 使用至少 12 位的独立密码。未配置时后台关闭登录。                                                        |
| `GUESTBOOK_SITE_ORIGIN` | 公开站点的完整 HTTPS 来源，例如 `https://portfolio.example.com`，不含结尾斜杠。构建及运行时使用同一值。 |
| `ADMIN_DATA_DIR`        | 上传、草稿、构建快照和当前发布记录的持久目录，默认 `.data/admin/`。                                     |
| `GUESTBOOK_DB_PATH`     | 留言数据库的持久路径，默认 `.data/guestbook.sqlite`。                                                   |

在服务器上保留完整项目、项目依赖及可写的持久目录。反向代理通过 HTTPS 将**所有页面和资源请求**转发给同一个 Node 实例。后台用服务器本地进程构建内容，首次上线用以下命令启动。

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm run start
```

默认监听 `127.0.0.1:4321`，可通过 `HOST` 和 `PORT` 调整。上线后通过 `pnpm run start` 启动的服务读取当前已发布版本。备份时保留整个 `ADMIN_DATA_DIR` 和留言数据库。各次发布保留编辑过的内容，服务器重启后仍然可用。开发时可用 `pnpm run dev` 体验后台，建议为开发环境单独指定数据目录。

在内容管理中选择语言，新建或编辑作品与随笔。编辑器自动存草稿；发布成功后，访客可以看到对应语言的页面。撤下仅影响所选语言。作品可选择加入展厅，上传海报并设置次序。图片上传后转换为 WebP，图片与简历 PDF 的单文件上限为 16 MB。关于页和简历的草稿在站点管理中发布。留言默认公开，隐藏或恢复会即时同步到留言板和首页留言数据。

### 在线体验和版本回退

在作品编辑器的「在线体验」里上传单个 HTML，或上传根目录包含 `index.html` 的 ZIP。图片、脚本和样式等资源放在包内，用相对路径引用。点击「私密试玩」检查效果，然后发布作品。发布成功后，访客可在详情页点击「在线体验」。需要后端服务的项目仍可填写外部演示链接。

上线时为试玩配置独立的 HTTPS 主机名。将 `DEMO_ORIGIN` 设为该站点的完整来源，例如 `https://play.example.net`。主站的 `GUESTBOOK_SITE_ORIGIN` 继续使用主站域名。构建和运行时提供这两个值，并将两边请求转发到同一 Node 实例，分别保留各自的请求 `Host`。从第一版升级后，后台下一次发布时会把新功能编入当前静态快照。请保留 `ADMIN_DATA_DIR` 下的试玩包、草稿及发布数据一并备份。

上传文件上限为 24 MiB，ZIP 解包上限为 64 MiB 和 512 个文件与目录。反向代理需允许 24 MiB 加上表单本身的开销。私密试玩链接 15 分钟后失效，点击「私密试玩」可以重新生成。持久数据目录使用默认的 `.data/admin/` 或站点构建目录以外的独立路径，避免将草稿纳入静态站点目录。

在作品或随笔的「版本历史」里选择一个已发布版本，可以先预览，再点击「恢复此版本」。恢复会发起一次构建，并更新当前语言的原链接。已有的未发布草稿会保留。第一版已经发布的内容会作为初始版本纳入历史，早期被覆盖的快照无法补录。

| 工作                     | 从这里开始                                                 |
| ------------------------ | ---------------------------------------------------------- |
| 了解项目和开发阶段       | [项目说明](docs/PROJECT.md) · [路线图](docs/ROADMAP.md)    |
| 修改页面或配置           | [工程架构](docs/ARCHITECTURE.md) · [代理规范](AGENTS.md)   |
| 准备中文和英文项目、文章 | [内容指南](docs/CONTENT.md)                                |
| 接收图片、核实使用授权   | [素材登记](docs/ASSETS.md)                                 |
| 确认后续视觉和滚动效果   | [视觉方向](docs/DESIGN.md) · [动效说明](docs/ANIMATION.md) |
| 查询阶段变更             | [变更记录](docs/CHANGELOG.md)                              |

### 更新 GitHub 公开仓库

运行 `pnpm run github:sync` 更新 `@yaokairui` 的非 Fork、未归档公开仓库快照。GitHub 页在构建时读取快照并提供源码入口。贡献日历可在 GitHub 主页查看。

交付状态、替换示例内容的方法和静态部署注意事项见 [Demo V1 交接](docs/DEMO-V1.md)。
