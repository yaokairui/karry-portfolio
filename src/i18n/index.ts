import { getRelativeLocaleUrl } from "astro:i18n";
import type { Section } from "../config/site";

export const locales = ["zh", "en"] as const;
export type Locale = (typeof locales)[number];

export const primaryNavigation = ["work", "writing", "about"] as const;

export const primaryNavLabels = {
  zh: { work: "作品", writing: "随笔", about: "关于" },
  en: { work: "Work", writing: "Writing", about: "About" },
} satisfies Record<Locale, Record<(typeof primaryNavigation)[number], string>>;

export const languages = {
  zh: { name: "简体中文", tag: "zh-CN" },
  en: { name: "English", tag: "en" },
};

export const labels = {
  zh: {
    home: "首页",
    about: "关于我",
    work: "项目作品集",
    writing: primaryNavLabels.zh.writing,
    "open-source": "开源与 GitHub",
    lab: "实验室",
    resume: "个人简历",
    contact: "联系方式",
    guestbook: "留言板",
  },
  en: {
    home: "Home",
    about: "About",
    work: "Work",
    writing: primaryNavLabels.en.writing,
    "open-source": "Open Source",
    lab: "Lab",
    resume: "Resume",
    contact: "Contact",
    guestbook: "Guestbook",
  },
} satisfies Record<Locale, Record<Section | "home" | "guestbook", string>>;

export const otherLocale = (locale: Locale): Locale =>
  locale === "zh" ? "en" : "zh";

export function pageUrl(locale: Locale, path = "") {
  return getRelativeLocaleUrl(locale, path).replace(/\/?$/, "/");
}
