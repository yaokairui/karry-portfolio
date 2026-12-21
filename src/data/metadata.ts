import type { Section } from "../config/site";
import type { Locale } from "../i18n";

export const summaries = {
  zh: {
    about:
      "姚开锐的个人拼贴册。从童年游戏和高中吉他，到学习开发、探索 AI 和做出能帮到人的软件。",
    work: "浏览 Karry 的演示项目和完整案例。",
    writing: "阅读关于 AI 工具、组件和软件工程的开发笔记。",
    "open-source": "浏览姚开锐的 GitHub 公开仓库，查看工具说明与源码。",
    lab: "翻阅实验记录本，查看技术问题及其验证步骤。",
    resume: "查看或打印姚开锐的在线简历，了解职业方向、教育背景与开发实践。",
    contact: "通过邮件联系 Karry，浏览 GitHub 公开仓库，或在留言板留张字条。",
  },
  en: {
    about:
      "Karry’s personal scrapbook, from childhood games and summer guitar lessons to AI, software, and building things people use.",
    work: "Browse Karry’s project concepts and full demo case studies.",
    writing: "Read notes about AI tools, components and software engineering.",
    "open-source":
      "Explore Karry’s public GitHub repositories and their source code.",
    lab: "Browse the experiment notebook and follow the steps for testing each idea.",
    resume:
      "Read or print Karry’s résumé, including education, career interests and software development practice.",
    contact:
      "Email Karry, browse public GitHub repositories or leave a note in the guestbook.",
  },
} satisfies Record<Locale, Record<Section, string>>;
