export const profileLinks = {
  email: "2796705943@qq.com",
  github: "https://github.com/yaokairui",
  resumePdf: undefined as string | undefined,
  socials: [] as { label: string; url: string }[],
};

export const profileCopy = {
  zh: {
    about: {
      title: "关于我",
      introduction:
        "我是 Karry，姚开锐。这个网站记录我关注的软件工程问题、AI 应用和正在探索的开发方向。",
      directions: "关注方向",
      topics: [
        {
          title: "AI 应用",
          body: "从实际工作流出发，探索检索、结构化输出、人工核验及评估如何配合。",
        },
        {
          title: "全栈工程",
          body: "让界面、数据模型与部署边界互相配合，同时为后续维护留出空间。",
        },
        {
          title: "开发者体验",
          body: "关注让测试、文档与自动化贴近日常工作的工具和约定。",
        },
      ],
      approach: "如何理解开发",
      approachText:
        "先把问题和约束写清楚，再通过小范围原型验证遇到的取舍。把错误、恢复路径和交接文档都当作产品的一部分。",
      approachNote: "开发理念示例文案，待本人确认。",
      timeline: "经历时间线",
      milestones: [
        { title: "工作经历", body: "待补充经确认的任职信息与工作职责。" },
        { title: "教育与学习", body: "待补充教育背景及学习经历。" },
      ],
      interests: "兴趣",
      interestsText: "个人兴趣待补充。站内的实验室展示可以独立验证的技术主题。",
    },
    resume: {
      title: "在线简历",
      introduction: "姚开锐 · Karry",
      notice: "个人经历与能力证明待本人补充。",
      headings: [
        "职业方向",
        "技能方向",
        "工作经历",
        "项目经历",
        "教育经历",
        "联系方式",
      ],
      skills: "关注 AI 应用、全栈开发与工程自动化。具体技能清单待确认。",
      work: "任职单位、时间及具体职责待补充。",
      projects: "作品集中的案例为演示内容，正式项目经历待补充。",
      education: "学校、专业与时间待补充。",
      pdf: "下载 PDF 简历",
      pdfPending: "PDF 简历待提供",
      print: "打印本页",
      contact: "查看联系方式",
      portfolio: "查看示例作品",
    },
    contact: {
      title: "联系",
      introduction: "获取联系渠道，或从作品和技术笔记开始了解我的开发方向。",
      interests: "交流方向",
      topics: ["AI 应用与工作流", "全栈开发及工程协作", "工具、文档与开源"],
      note: "交流方向为示例，以后续确认的信息为准。",
      notSet: "未配置",
      copy: "复制邮箱",
      copied: "邮箱已复制",
      failed: "复制失败，可选中邮箱手动复制",
      mail: "写邮件",
      more: "其他社交平台",
      activity: "浏览开发活动演示",
    },
    lab: {
      title: "实验室",
      introduction: "点开一个实验，看看可以怎样验证它的基本假设。",
      ideas: [
        {
          title: "检索问答的引用核验",
          summary: "验证答案能否追溯到支持它的段落。",
          steps: [
            "准备一组含正确答案和无答案的问题。",
            "记录每条答案的引用位置，人工标注是否充分。",
            "对比不同切片方式造成的错引与召回差异。",
          ],
        },
        {
          title: "组件状态的小型回归集",
          summary: "验证键盘使用、错误恢复和窄屏排版。",
          steps: [
            "先列出输入状态和异常响应。",
            "给最容易回归的场景加浏览器断言。",
            "在深浅色和减少动态效果设置下复测。",
          ],
        },
        {
          title: "文档转换的安全边界",
          summary: "验证源内容、生成结果和人工确认是否能分开追踪。",
          steps: [
            "为每个生成内容保留来源记录。",
            "模拟空结果和无法读取的文件。",
            "检查重试是否会重复写入结果。",
          ],
        },
      ],
      related: "阅读开发笔记",
    },
    links: {
      work: "浏览作品",
      lab: "查看实验",
      resume: "查看简历",
      contact: "联系",
    },
  },
  en: {
    about: {
      title: "About",
      introduction:
        "I’m Karry, 姚开锐. This portfolio brings together the software engineering questions, AI applications and development ideas I’m interested in exploring.",
      directions: "Areas of focus",
      topics: [
        {
          title: "Applied AI",
          body: "Explore how retrieval, structured outputs, human review and evaluation fit into useful workflows.",
        },
        {
          title: "Full-stack engineering",
          body: "Connect interfaces, data models and deployment boundaries while leaving room for future maintenance.",
        },
        {
          title: "Developer experience",
          body: "Look at tools and conventions that make testing, documentation and automation part of everyday work.",
        },
      ],
      approach: "An approach to development",
      approachText:
        "Write down the problem and its constraints, then test the trade-offs with a small prototype. Treat errors, recovery paths and handover documentation as parts of the product.",
      approachNote: "Sample editorial copy, pending confirmation.",
      timeline: "Experience timeline",
      milestones: [
        {
          title: "Work experience",
          body: "Verified roles and responsibilities are pending.",
        },
        {
          title: "Education and learning",
          body: "Education and learning history are pending.",
        },
      ],
      interests: "Interests",
      interestsText:
        "Personal interests are pending. The lab features technical ideas that can be tested independently.",
    },
    resume: {
      title: "Résumé",
      introduction: "Karry · 姚开锐",
      notice: "Verified experience and qualifications are pending.",
      headings: [
        "Career direction",
        "Areas of interest",
        "Work experience",
        "Project experience",
        "Education",
        "Contact",
      ],
      skills:
        "Applied AI, full-stack development and engineering automation. A verified skills inventory is pending.",
      work: "Employers, dates and responsibilities are pending.",
      projects:
        "The portfolio currently presents example cases. Verified project history is pending.",
      education: "Institutions, fields of study and dates are pending.",
      pdf: "Download PDF résumé",
      pdfPending: "PDF résumé pending",
      print: "Print this page",
      contact: "View contact details",
      portfolio: "View demo projects",
    },
    contact: {
      title: "Contact",
      introduction:
        "Find contact channels, or get a sense of my development interests through the work and notes.",
      interests: "Discussion topics",
      topics: [
        "Applied AI and workflows",
        "Full-stack development and collaboration",
        "Tools, documentation and open source",
      ],
      note: "These are example discussion topics, pending confirmation.",
      notSet: "Not configured",
      copy: "Copy email",
      copied: "Email copied",
      failed: "Couldn’t copy the address. Select it to copy manually.",
      mail: "Write an email",
      more: "Other social platforms",
      activity: "Explore the activity demo",
    },
    lab: {
      title: "Lab",
      introduction:
        "Open an experiment to see how its core assumption could be tested.",
      ideas: [
        {
          title: "Checking citations in retrieval-assisted answers",
          summary:
            "Test whether each answer can be traced back to a supporting passage.",
          steps: [
            "Prepare questions with known answers and questions the sources cannot answer.",
            "Record the cited passage and review whether it supports each answer.",
            "Compare recall and bad citations across different chunk sizes.",
          ],
        },
        {
          title: "A small set of component regressions",
          summary: "Test keyboard access, error recovery and narrow layouts.",
          steps: [
            "List input states and error responses.",
            "Add browser assertions for the states most likely to regress.",
            "Run the checks in both themes and with reduced motion.",
          ],
        },
        {
          title: "Boundaries in document conversion",
          summary:
            "Check that source files, generated results and human decisions can be traced separately.",
          steps: [
            "Record the origin of each generated item.",
            "Simulate empty results and unreadable inputs.",
            "Check that retrying does not duplicate results.",
          ],
        },
      ],
      related: "Read development notes",
    },
    links: {
      work: "Explore work",
      lab: "Visit the lab",
      resume: "View résumé",
      contact: "Contact",
    },
  },
};
