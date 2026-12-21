# 内容指南

项目放在 `src/content/projects/{zh,en}/`，技术文章放在 `src/content/posts/{zh,en}/`。采用 Markdown 或 MDX，每篇使用一个描述性文件名。正文保存在文件中，元数据写在开头的 YAML frontmatter。

| 字段                    | 适用集合 | 要求                                        |
| ----------------------- | -------- | ------------------------------------------- |
| `title`、`description`  | 两者     | 必填，使用该文件所属语言                    |
| `tags`                  | 两者     | 字符串数组，默认空数组                      |
| `draft`                 | 两者     | 布尔值，默认 false；未完成稿应显式设为 true |
| `publishedAt`           | posts    | 必填，采用 ISO 日期                         |
| `repository`、`website` | projects | 可选，填写实际公开 URL                      |
| `screenshots`           | projects | 可选，每张填写 `file`、`alt` 和 `caption`   |

两种语言各自维护文件，以同一 slug 对应译文。项目生成 `/{locale}/work/{slug}/`，文章生成 `/{locale}/writing/{slug}/`。缺少译文时保留单语内容，草稿不发布。请勿用虚构作品、指标、企业材料或假链接补足字段。

运行截图的 `file` 使用 `src/assets/project-captures/` 下的 WebP 文件名。两种语言引用同一张图，各自填写替代文字和图注。图注记录实际验证的操作，以及是否使用模拟数据或接口。

新增内容后运行 `pnpm run check` 和 `pnpm run build`，检查列表、详情及语言入口。内容模型的可执行定义见 [content.config.ts](../src/content.config.ts)。
