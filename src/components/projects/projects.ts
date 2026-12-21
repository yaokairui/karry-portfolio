import { getCollection } from "astro:content";
import { pageUrl, type Locale } from "../../i18n";

export async function localeProjects(locale: Locale) {
  const entries = await getCollection(
    "projects",
    (entry) => !entry.data.draft && entry.id.startsWith(`${locale}/`),
  );
  return entries.sort(
    (left, right) =>
      Number(right.data.featured) - Number(left.data.featured) ||
      (left.data.order ?? Infinity) - (right.data.order ?? Infinity) ||
      Number(left.data.demo) - Number(right.data.demo) ||
      (right.data.year ?? 0) - (left.data.year ?? 0) ||
      left.id.localeCompare(right.id),
  );
}

export function projectUrl(locale: Locale, id: string) {
  return pageUrl(locale, `work/${id.slice(locale.length + 1)}`);
}

export const projectCopy = {
  zh: {
    title: "作品",
    intro: "从具体问题出发，探索 AI 能力怎样进入可用、可维护的软件。",
    selected: "精选项目",
    all: "查看所有项目",
    back: "返回作品",
    preview: "界面预览",
    previewNote: "原型界面示意，使用虚构示例内容。",
    category: "方向",
    stack: "技术栈",
    status: "阶段",
    year: "示例年份",
    links: "项目链接",
    source: "查看源代码",
    website: "访问项目",
    previous: "上一个项目",
    next: "下一个项目",
    none: "暂无已发布项目。",
  },
  en: {
    title: "Work",
    intro:
      "Explorations in bringing AI capabilities into useful, maintainable software.",
    selected: "Selected work",
    all: "All projects",
    back: "Back to work",
    preview: "Interface preview",
    previewNote: "A prototype illustration with sample content.",
    category: "Focus",
    stack: "Stack",
    status: "Stage",
    year: "Demo year",
    links: "Project links",
    source: "View source",
    website: "Visit project",
    previous: "Previous project",
    next: "Next project",
    none: "No published projects yet.",
  },
} as const;
