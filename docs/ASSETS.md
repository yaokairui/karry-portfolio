# 素材登记

## 首页留言云朵

| 原件                                           | 页面素材                               | 来源                                                                         | 用途                         |
| ---------------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------- |
| `design/incoming/guestbook-cloud-original.png` | `src/assets/home/guestbook-cloud.webp` | 按用户要求使用内置 ImageGen 生成的透明底原创云朵，参考公交站插画的颜色与线条 | 首页留言背景，文字由网页叠加 |

本表登记接收记录。五张附件以用途命名，原字节保存在本地 `design/incoming/`。复制后已逐件比对 SHA-256。所有用途均待本人确认，所有网页输出均待审。

## 已收角色素材

| 素材名称   | 文件路径                             | 预定用途    | 格式           | 分辨率（px） | 体积（字节） | 来源       | 授权状态 | 审核状态   | 允许公开部署 |
| ---------- | ------------------------------------ | ----------- | -------------- | ------------ | -----------: | ---------- | -------- | ---------- | ------------ |
| 双熊编程   | `design/incoming/github-coding.png`  | GitHub 板块 | 静态 PNG，RGBA | 1448 × 1086  |       942489 | 用户附件 1 | Pending  | 待人工确认 | 否           |
| 双熊探头   | `design/incoming/hero-peek.png`      | 首页右侧    | 静态 PNG，RGB  | 555 × 560    |       102603 | 用户附件 2 | Pending  | 待人工确认 | 否           |
| 双熊睡觉   | `design/incoming/theme-sleep.png`    | 夜间模式    | 静态 PNG，RGB  | 1500 × 1500  |       475175 | 用户附件 3 | Pending  | 待人工确认 | 否           |
| 布布递信   | `design/incoming/contact-letter.png` | 联系页      | 静态 PNG，RGB  | 1000 × 1000  |       433993 | 用户附件 4 | Pending  | 待人工确认 | 否           |
| 双熊看地图 | `design/incoming/404-lost-map.png`   | 404 页      | 静态 PNG，RGB  | 1000 × 1011  |       529812 | 用户附件 5 | Pending  | 待人工确认 | 否           |

五件附件均为单帧。编程图有 1,020,453 个完全透明像素。探头图右侧已裁切，递信图下方已裁切。四张 RGB 图均为不透明底，需要确认合适的透明原件。

## 首页作品展夹具

| 原件                                        | 页面素材                       | 来源                                           | 用途                 |
| ------------------------------------------- | ------------------------------ | ---------------------------------------------- | -------------------- |
| `design/incoming/gallery-clip-original.png` | `src/assets/gallery-clip.webp` | 按用户要求使用内置 ImageGen 生成的原创装饰素材 | 首页悬挂作品的金属夹 |

生成提示要求正视的低饱和香槟镍金属夹，上方有圆形吊孔，下方有扁平夹口，保留轻微拉丝质感，透明底，画面仅包含夹具。页面使用等比缩小的透明 WebP。

## 尚待提供

下列路径是预定使用位置；格式随交付文件调整。对应文件尚未创建。

| 素材名称   | 预定位置                                    | 用途           | 格式    | 分辨率  | 体积    | 来源    | 授权状态 | 审核状态 | 允许公开部署 |
| ---------- | ------------------------------------------- | -------------- | ------- | ------- | ------- | ------- | -------- | -------- | ------------ |
| 双熊醒来   | `public/mascots/theme/theme-wakeup.webp`    | 退出夜间模式   | Pending | Pending | Pending | Pending | Pending  | Pending  | 否           |
| 双熊告别   | `public/mascots/footer/footer-goodbye.webp` | 页脚           | Pending | Pending | Pending | Pending | Pending  | Pending  | 否           |
| 品牌定稿   | `public/brand/`                             | 品牌标识       | Pending | Pending | Pending | Pending | Pending  | Pending  | 否           |
| 项目截图   | `public/images/projects/`                   | 项目案例       | Pending | Pending | Pending | Pending | Pending  | Pending  | 否           |
| 已脱敏简历 | `public/resume/`                            | 简历下载       | Pending | Pending | Pending | Pending | Pending  | Pending  | 否           |
| 视觉参考   | `design/references/`                        | 视觉与动效确认 | Pending | Pending | Pending | Pending | Pending  | Pending  | 否           |

## 接收、审核与发布

1. 新文件先存入 `design/incoming/`。人工分类后，参考件放入 `design/references/`，高清原件放入 `design/originals/`。含隐私的简历、企业文件和待审素材全程留在本地。
2. 核对来源、版权人、授权范围、公开部署及仓库分发权限，记录审核结果。涉及项目和简历的内容另行确认脱敏情况。
3. 检查真实文件格式、像素尺寸、透明通道与实际透明像素，记录构图裁切、留白、文件大小和帧数。优化时另存衍生文件，保留原件和动画帧，保持角色外观与配色。
4. 审核及授权通过后，人工挑选衍生件放入对应公开路径。首页、夜间、联系页、404 和 GitHub 的预定文件名分别为 `hero/hero-peek.webp`、`theme/theme-sleep.webp`、`contact/contact-letter.webp`、`error/404-lost-map.webp`、`github/github-coding.webp`，均相对 `public/mascots/`。可采用获批的 PNG、WebP、GIF 或 SVG。
5. Astro 构建会复制 `public/` 中的文件，即使它们被 Git 忽略。发布前逐项核对构建目录与登记表。已确认可入库的公开文件可单独添加 Git 白名单；空目录标记可直接入库。

## 项目运行截图

方寸集物的商城、财务核收和仓库发货原图取自[项目官网素材清单](https://github.com/yaokairui/bundle-commerce-demo/blob/8c768c0cdf6ef15e6ac31d8140d979fd1d08688d/docs/portfolio.md)，分别归档为 `bundle-commerce-storefront.png`、`bundle-commerce-payment-review.png` 和 `bundle-commerce-fulfillment.png`。三张图均使用演示数据。

原始 PNG 保留在 `design/incoming/project-captures/`。已查看并选入作品页的画面以同名 WebP 存在 `src/assets/project-captures/`，中英文详情引用同一张图。截图用于本地作品集预览。公开发布按上述流程确认。

| 项目                 | 已采用的原件                                               | 截图内容和数据来源                                         |
| -------------------- | ---------------------------------------------------------- | ---------------------------------------------------------- |
| PackCheck            | `packcheck-result.png`、`packcheck-rules.png`              | 本地审核工作台与内置规则。审核使用虚构包装和模拟模型响应。 |
| VisiPublish          | `visipublish-review.png`、`visipublish-published-mock.png` | 自制商品图、内置识别回退和本地模拟上架结果。               |
| Deep Research        | `deep-research-report.png`                                 | 本地 Vue 工作台与 FastAPI 流式路由回放预置报告。           |
| 弘德堂官网           | `hongdetang-home.png`                                      | 公开官网首页的浏览器画面。                                 |
| Cowcode              | `cowcode-terminal.png`                                     | 本地 Textual 导出，展示斜杠命令补全。                      |
| 抖音线索同步         | `douyin-yunke-sync-assignees.png`                          | 原生跟进人选择窗口使用虚构名称，未连接线上系统。           |
| AI 模拟面试          | `ai-interview-report.png`、`ai-interview-session.png`      | 真实 Vue 界面使用模拟接口显示示例反馈和报告。              |
| 洁境智能机器人助手   | `jiejing-agent-dialogue.png`                               | 本地 Streamlit 运行预置维护问答。                          |
| VideoMind_MSA        | `videomind-msa-result.png`                                 | 浏览器预览合成片段，模拟接口提供分值和转写。               |
| INS 下载             | `ins-download-web-gallery.png`                             | 手机网页版与本地 API，使用模拟解析和合成图集。             |
| 闲鱼数字商品发货原型 | `xianyu-fulfillment-products.png`                          | 未登录的本地管理页展示虚构商品映射。                       |

## 首页本地预览资产

`design/preview/mascots/yier-peek.svg` 和 `design/preview/mascots/bubu-peek.svg` 复用归档探头 PNG。SVG 仅裁显各角色可见轮廓和视口，保留原图像素，布布的原图下沿在页面上通过透明遮罩过渡。两份衍生素材均继承待审状态，开发服务器预览时读取，静态构建不读取。原始探头图仍保存在 `design/incoming/`。

## Demo V1 场景

| 预览衍生件（位于 `design/preview/mascots/`） | 页面     | 原件                 |
| -------------------------------------------- | -------- | -------------------- |
| `yier-peek.webp`、`bubu-peek.webp`           | 首页     | `hero-peek.png`      |
| `coding.webp`                                | 开发活动 | `github-coding.png`  |
| `letter.webp`                                | 联系     | `contact-letter.png` |
| `sleep.webp`                                 | 实验室   | `theme-sleep.png`    |
| `lost.webp`                                  | 404      | `404-lost-map.png`   |

可见的五张归档原图均已用于本地页面。探头 SVG 保留为裁显中间件，首页使用同一轮廓导出的透明 WebP。其他预览件移除外部浅底并按比例压缩。归档中没有独立三视图，未提取不可见姿势。切换至公开环境时，未审核角色不进入页面或静态产物。

## 首页小熊舞台与公交站

首页使用用户指定的素材图文件夹。五张 JPG 原件按原文件名收存于 `design/incoming/`。四张角色展示图从外缘识别浅色背景，保留封闭轮廓内的颜色与白色身体，裁去外围空白并导出透明 WebP。公交站保留原构图。2026-12-06 用户确认，当前首页小熊及公交站展示图已取得本网站公开展示授权，可随页面构建输出。原件保留在本地归档。

| 原件           | 展示图                          | 用途         |
| -------------- | ------------------------------- | ------------ |
| 1796048844.jpg | `src/assets/home/work.webp`     | 作品         |
| 1796048847.jpg | `src/assets/home/about.webp`    | 关于我       |
| 1796048849.jpg | `src/assets/home/activity.webp` | 开发活动     |
| 1796049594.jpg | `src/assets/home/contact.webp`  | 联系         |
| 1796049532.jpg | `src/assets/home/station.webp`  | 首页结尾场景 |

## 首页贝雷帽向导与作品架

贝雷帽原图为用户提供的 `1796054158.jpg`，已归档至 `design/incoming/`。同一张透明角色设定图衍生出正面与朝左倚靠两个姿势，分别输出为 `guide.webp` 和 `guide-shelf.webp`。两图用于首屏、栏目与作品架之间的引导。开发活动沿用归档双熊编程的展示副本 `coding.webp`。联系入口使用 `contact-letter.webp`。这些首页小熊展示图适用上节的本网站展示授权。个人网站封面 `portfolio-cover.webp` 截自本地中文首页。知识库与包装封面为概念原型的局部示意。
`1796049542.jpg` 来自用户指定的素材图目录，原图归档于 `design/incoming/`，首页壁纸使用等比压缩的 `src/assets/home/welcome-sky.webp`。

## About 个人拼贴册

| 素材                                                                   | 项目路径                                                                              | 来源与处理                                                                                                                                                                                           | 展示范围                                                                       |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| 复古电脑、木吉他、原创漫画小册、空白机票、小型服务器、琴行氛围示意胶片 | `src/assets/about/` 中的六张透明 WebP                                                 | 内置 ImageGen 生成独立通用物件。原图归档于 `design/incoming/about-props-original.png`，六件分别裁切、修整透明边缘并压缩。                                                                            | 原创通用视觉素材可进入站点构建。琴行画面、服务器、漫画封面和机票均为叙事示意。 |
| Karry 签名、终端、Agent 与 Transformer 手稿、产品原型草图、未来清单    | `src/components/profile/about/`                                                       | 页面原创。签名用可分段绘制的 SVG 路径，纸张用 CSS。终端、模型和原型都带有对应示意说明。                                                                                                              | 可进入站点构建。                                                               |
| GitHub 贡献卡                                                          | `src/data/github-snapshot.json`                                                       | 复用站点已抓取的 @yaokairui 公开贡献快照。画板显示最近 126 个日格及快照日期，完整活动仍由现有页面提供。                                                                                              | 可进入站点构建。                                                               |
| 一二布布合照                                                           | `design/preview/mascots/about-leaf.webp`、`design/preview/mascots/about-dessert.webp` | 用户「素材图」原件 `1796054110.jpg`、`1796049537.jpg`，分别用于首屏叶伞合照和页尾一起吃甜品。原件留存于 `design/incoming/`，展示图选取包含两只小熊的画面，按比例缩小并无损转码，保留角色外观和色彩。 | 授权 Pending，仅 Astro 本地开发模式读取。                                      |
| 软件、游戏与品牌标识                                                   | `design/incoming/about-marks/`                                                        | 18 项官方来源、裁切方式和用法逐件登记。                                                                                                                                                              | 授权核对前限本地开发模式。见 [About 商标素材表](ABOUT-MARKS.md)。              |

### About 待补素材

- **原版文心一言图标，Pending。** 用于 AI 辅助编程故事旁的小贴纸。需要官方来源的方形透明 SVG 或至少 128 × 128 的透明 PNG，保留当时的正式标识。正文已经保留原产品名。
- **角色和品牌的公开展示授权，Pending。** 现有预览已使用所列素材。若希望公开上线时继续展示，请确认网站使用和仓库分发范围。
- **真实琴行照片或脱敏生产项目截图，选补。** 若希望以原件替换示意，可提供约 1200px 长边、保留原始画面与裁切空间的照片或截图。保留纸质照片边框的裁切空间，图片本身可为不透明。企业画面需由本人先确认可公开范围及脱敏状态。

<details>
<summary>通用物件的内置 ImageGen 生成提示</summary>

> Create a high-end photographic cutout contact sheet of six SEPARATE real physical props for a warm personal scrapbook website. True transparent alpha background everywhere outside objects. Landscape canvas, objects fully contained and completely disjoint, very generous empty gutters. Strict 3 columns 2 rows, each item centered in its own equal-area cell and must never cross its cell borders. Each is seen flat-lay from directly overhead and oriented as specified, each lit by the same bright soft diffuse natural daylight from upper left, without ground or background. Top left: a worn honey-brown full six-string acoustic wooden guitar, entirely visible incl headstock and tuning pegs, diagonal from lower left body to upper right neck. Top center: old late 1990s ivory small desktop CRT monitor with subtle dark olive green blank screen and its matching mechanical keyboard, 3/4 view, a believable object. Top right: two overlapping manga zine books, primarily dusty deep blue and brick orange, cream page edges, covered with ORIGINAL abstract ink line-work of ocean waves and clouds, no actual IP or people or recognizable characters, no writing or logo. Bottom left: a single real vintage blank cream travel boarding pass with a pale orange margin, perforation and tiny printed bar code, completely blank large area for overlaying typography, slight rough cut paper. Bottom center: small compact dark graphite four-bay home server / network attached storage unit, quiet amber lights, 3/4 view. Bottom right: two slightly overlapped small photographic contact sheets of a generic sunlit room with a high school acoustic music stand and another shot of sunlight on an empty music shop window, without any people. Meticulous realistic grain and paper edges, warm but non-sepia, natural heterogeneous silhouettes, personal contemporary editorial flat lay. Props are small and abundant, blank surroundings have real transparency. No text, no hands, no borders except real paper, no shadows outside objects. High resolution.

</details>

## 作品展厅封面

### 第二版 · 电影节风格海报

14 张 2:3 竖版海报均由内置 ImageGen 生成。每张海报自带印刷标题，原图 `{id}.png` 与完整提示词 `{id}.txt` 配对保存在 `design/incoming/work-gallery/edition-02/`。网站使用 `src/assets/work-gallery/` 下的 AVIF 和 WebP 版本。项目原文、运行截图与精选顺序保持不变。展示方式见[作品展厅](WORK-GALLERY.md)。

| 项目 ID                | 海报创意                           |
| ---------------------- | ---------------------------------- |
| `packaging-review`     | 包装展开图上的眼睛与蓝色校对勾     |
| `visipublish`          | 光标轻点，跑鞋跃出商品照片         |
| `deep-research`        | 潜水员用探照灯照亮深海书页         |
| `hongdetang`           | 朱红圆形透镜放大松绿色叶脉         |
| `cowcode`              | 奶牛特写与荧光色终端提示符         |
| `ai-interview`         | 两张侧脸之间留出明黄色对话气泡     |
| `bundle-commerce-demo` | 蓝色缎带把家居用品系成一组         |
| `douyin-yunke-sync`    | 红青两枚指纹逐渐重合，表现线索去重 |
| `ins-download`         | 相框收住海上落日，倒影化作下载箭头 |
| `jiejing-agent`        | 扫地机器人扫出问号，机身成为圆点   |
| `videomind-msa`        | 笑脸、泪滴、声波与字幕传递矛盾情绪 |
| `xianyu-fulfillment`   | 纸飞机拖着像素尾迹，表现数字交付   |
| `knowledge-desk`       | 书签在摊开的书页上弯成问号         |
| `karry-portfolio`      | 透过字母 K 看见晴空、草地与纸飞机  |

### 第一版 · 静物封面（历史）

旧版 WebP 已备份到 `design/incoming/work-gallery/edition-01/`。最初三张海报分别是 PackCheck 的包装刀模、Knowledge Desk 的纸页索引雕塑和 Karry Portfolio 的蓝色活版字母。其后新增 10 张静物封面，编号与标题由网页排版。

原稿均由内置 ImageGen 生成，存于 `design/incoming/work-gallery/`。两张单幅原稿按比例缩为 600 × 900，另两张四联原稿按象限裁为 510 × 765。生成提示的构图要求为「极简棚拍静物，同色哑光台面与背景，斜侧光和投影，主体集中在画面下半部，为标题留出上方约四成空间，画面无文字或标志」。

- `poster-visipublish.png` 与 `poster-deep-research.png` 分别以雾灰底商品吊牌和森林绿底档案夹、放大镜表现商品上架与调研。
- `poster-studies-a.png` 按左上、右上、左下、右下依次为 AI 面试的酒红底话筒、Cowcode 的深蓝底终端键帽、抖音云客同步的蓝绿底互扣纸环、弘德堂的沙色底琥珀药瓶。
- `poster-studies-b.png` 同序为 INS 下载的冰蓝底相片、洁境助手的杏色底扫地机器人、VideoMind 的靛紫底场记板、闲鱼发货的明黄底蓝色邮寄盒。

方寸集物另增一张 ImageGen 静物封面。原稿为 `design/incoming/work-gallery/poster-bundle-commerce-demo.png`。

<details>
<summary>方寸集物封面生成提示</summary>

> Product-mockup, vertical 2:3 editorial photograph for Fangcun Jiwu, a homewares bundle store. A sculptural still life of one large rigid ivory gift box and one smaller vermilion box, bound together with a single broad brick-red woven cotton band. A slightly lifted lid reveals a glossy celadon ceramic tea cup nested in the open ivory presentation box. Strong simple geometry, believable wrapping and ceramic glaze, crisp edges, beautifully tactile uncoated paper. Three-quarter overhead studio view, atmospheric directional daylight from upper left with soft architectural shadows. Warm pale apricot seamless studio sweep. Keep the upper 36 percent a clean uninterrupted light apricot field for the website to overlay a dark two-line title. The bundle fills most of the width of the lower 60 percent, all objects in focus, intentional asymmetry, visually striking and recognizable even as a tiny thumbnail. High-end contemporary Chinese design catalog art direction. Full bleed image. No text, lettering, logos, characters, graphics, borders, UI or watermark.

</details>

## About 动漫画册

21 张竖版动画海报经等比缩放及 WebP 转码，存放于 `design/incoming/about-anime/`。开发服务器与本机 Node 预览按需读取。作品版本、来源页、原图与授权范围见 [动漫画册封面](ABOUT-ANIME-COVERS.md)。

## 随笔笔记本

| 素材                    | 位置                                       | 来源与处理                                                                                                                                                                                                        | 使用范围         |
| ----------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| 木质石墨铅笔            | `src/assets/notes/pencil.webp`             | 内置 ImageGen 生成原创通用物件。原图归档在 `design/incoming/notes-pencil-original.png`，尺寸 2172 × 724。裁掉透明外围，输出 980 × 43 的透明 WebP，13,490 字节。半透明边缘核验后的笔尖锚点为展示素材像素 (2, 22)。 | 可进入站点构建。 |
| 随笔 / Notes 路径与收笔 | `src/components/blog/notes/handwriting.ts` | 项目原创 SVG 中心笔画，由同一份几何驱动显示进度和笔尖位置。                                                                                                                                                       | 可进入站点构建。 |
| 笔记本横线纸            | `src/components/blog/notes/cover.css`      | CSS 自绘，浅色和深色独立使用纸色、墨色以及装订线。                                                                                                                                                                | 可进入站点构建。 |

当前布局所需素材已齐。文章继续使用现有示例内容和已登记的插图。

<details>
<summary>铅笔的内置 ImageGen 生成提示</summary>

> A single isolated photorealistic narrow full-length traditional hexagonal wooden graphite pencil for a quiet sophisticated notebook web animation. Transparent background with genuine alpha throughout, sharp clean silhouette. Show it perfectly HORIZONTAL, exactly parallel to horizontal canvas edges, with sharpened graphite tip pointing precisely LEFT, muted dusty burnt umber/copper ochre painted wooden barrel, and gently rose-brown natural rubber eraser held by a short matte antique brass ferrule on RIGHT. Direct overhead orthographic flat lay, no camera perspective, no hand, no lettering, no logo, no background, no surrounding particles, no cast shadow outside object, no extra props. Shape believable and unusually long and slender (~18 to 1 total length to wooden barrel diameter), entire pencil visible including the distinct tapered exposed pale cedar cone and tiny sharply pointed graphite. Central graphite point aligned on barrel center axis. Keep comfortable 8 percent horizontal margins at both ends, exact side-to-side flat orientation, no diagonal tilt. Photographic material realism, delicate grain on exposed cedar, softly lit from upper left, polished subdued warm earthy palette. Wide landscape frame made for crisp cropping, centered pencil.

</details>
