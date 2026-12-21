import type { Locale } from "../i18n";

export const storyIds = [
  "games",
  "exploring",
  "guitar",
  "anime",
  "editing",
  "ai-study",
  "product",
  "software",
  "ai-coding",
  "agent",
  "work",
  "future",
  "mascots",
] as const;

export type StoryId = (typeof storyIds)[number];

type StoryCopy = { title: string; label: string; body: string[] };

export const aboutStories: Record<StoryId, Record<Locale, StoryCopy>> = {
  games: {
    zh: {
      title: "从游戏开始",
      label: "游戏",
      body: [
        "小时候，我很喜欢玩电脑游戏，《魔兽争霸 III：冰封王座》和《穿越火线》都在那段记忆里。《英雄联盟》陪了我很多年，现在偶尔还会玩。",
      ],
    },
    en: {
      title: "It started with games",
      label: "Games",
      body: [
        "I loved PC games growing up. Warcraft III: The Frozen Throne and CrossFire are still part of those memories. League of Legends has been with me for years. I still play it from time to time.",
      ],
    },
  },
  exploring: {
    zh: {
      title: "电脑还能做什么？",
      label: "旧电脑",
      body: [
        "小时候看到电影和网络里的程序员，总觉得他们熟练操作电脑的样子很酷。我也想弄明白电脑到底能做什么、软件为什么会这样运行，以及同一个问题还能不能用别的办法解决。",
      ],
    },
    en: {
      title: "What else can a computer do?",
      label: "Old computer",
      body: [
        "Growing up, I thought the programmers I saw in movies and online were incredibly cool. I wanted to know what a computer could do, why software behaved the way it did, and what other ways there might be to solve the same problem.",
      ],
    },
  },
  guitar: {
    zh: {
      title: "高中时的三个夏天",
      label: "木吉他",
      body: [
        "高中三年的暑假，我都在表哥的琴行学吉他。这把琴记下的是那三个夏天。",
      ],
    },
    en: {
      title: "Three summers in high school",
      label: "Guitar",
      body: [
        "All three summers in high school, I went to my older cousin’s music shop to learn guitar. The guitar on this page is here for those summers.",
      ],
    },
  },
  anime: {
    zh: {
      title: "我的动漫收藏册",
      label: "动漫收藏册",
      body: [],
    },
    en: {
      title: "My anime shelf",
      label: "Anime shelf",
      body: [],
    },
  },
  editing: {
    zh: {
      title: "剪辑台前的一段时间",
      label: "视频剪辑",
      body: [
        "我在网上看过一些很帅的剪辑作品，也想试试自己能剪出什么，就学了一段时间。后来忙着找工作，剪辑暂时放下了。我愿意留一些兴趣，单纯因为好玩才去做。",
      ],
    },
    en: {
      title: "A little time in the edit room",
      label: "Video editing",
      body: [
        "I saw some impressive edits online and wanted to see what I could make, so I spent a while learning. When the job search took up more time, I put editing aside. I’m happy to have interests I can pursue simply because I enjoy them.",
      ],
    },
  },
  "ai-study": {
    zh: {
      title: "我为什么选人工智能",
      label: "AI 学习笔记",
      body: [
        "我对人工智能感兴趣，也觉得它能替人省下不少重复劳动，于是选了这个专业，2026 年本科毕业。我起初跟着课程学，接触了 Python、PyTorch 和 Transformer。",
        "大三开始看招聘要求时，我发现课堂和实际岗位之间还有一段距离。有些算法研发岗位对学历和专业能力的要求很高，我逐渐把学习重心放到了软件开发上。",
      ],
    },
    en: {
      title: "Why I studied AI",
      label: "AI study notes",
      body: [
        "I picked AI as my major because the subject interested me and I could see it taking repetitive work off people’s hands. I graduated in 2026. My university courses were where I started learning about Python, PyTorch, and Transformers.",
        "When I began reading job listings in my third year, I saw how different some roles were from what we covered in class. Some algorithm research jobs called for advanced degrees and deeper specialization. I gradually shifted my focus to software development.",
      ],
    },
  },
  product: {
    zh: {
      title: "一张画了好几条路的纸",
      label: "方向草图",
      body: [
        "找工作那段时间，软件开发还有很多要学，我也去了解了其他技术岗位。产品经理吸引我的地方，是可以认真想一想用户到底需要什么，怎样改动能让一件事更好办。",
        "我学过 Axure RP 和墨刀，也学过影刀 RPA。有些问题可以从原型开始想，有些则要先把流程捋清楚。",
      ],
    },
    en: {
      title: "More than one route",
      label: "Working notes",
      body: [
        "While I was looking for work, I still had a lot to learn about software development, so I explored other roles in tech. Product management appealed to me because it gave me a reason to ask what users needed and what would make a task easier for them.",
        "I studied Axure RP, Modao, and Yingdao RPA. A prototype can help make sense of some problems. For others, it helps to map the workflow first.",
      ],
    },
  },
  software: {
    zh: {
      title: "一行一行写下去",
      label: "学生管理系统",
      body: [
        "我从 Python 基础学起，跟着教学视频一行行敲代码。最早让我印象深的练习，是一个学生管理系统。",
        "后来陆续学了 FastAPI、Django、LangChain 和 LangGraph，也做过相应的练习项目。",
      ],
    },
    en: {
      title: "One line at a time",
      label: "Student records",
      body: [
        "I started with Python basics, following video lessons and typing each line myself. One of the first exercises that stuck with me was a student management system.",
        "I went on to learn FastAPI, Django, LangChain, and LangGraph, trying them out in practice projects as I went.",
      ],
    },
  },
  "ai-coding": {
    zh: {
      title: "第一次看到 AI 帮我做项目",
      label: "AI 辅助编程",
      body: [
        "最早是通过文心一言，我开始了解大语言模型。后来接触 Cursor，发现 AI 已经能协助做出一个完整的软件项目。当时真有种打开新世界大门的感觉。",
        "再后来我也用上了 Claude Code 和 Codex。我想把省下的时间用在试想法上，让原本要学很久、做很久的东西早点成为能用的产品。",
      ],
    },
    en: {
      title: "When AI started helping me build",
      label: "AI and coding",
      body: [
        "I first got to know large language models through ERNIE Bot. Then I tried Cursor and saw that AI could help me build a whole software project. It felt like a door had opened.",
        "I went on to use Claude Code and Codex, too. I want to spend the time these tools save on trying more ideas and getting them into people’s hands sooner.",
      ],
    },
  },
  agent: {
    zh: {
      title: "打开 Agent 的外壳",
      label: "Agent 手稿",
      body: [
        "我买过一套 Coding Agent 教学资料，跟着它一步步做了练习。里面有基础问答、工具调用、知识库，也涉及文件读写、权限、沙盒、Python 和子代理。",
        "自己走一遍之后，我更能理解 Agent 为什么会采取某个动作，用这些工具时也更有把握了。",
      ],
    },
    en: {
      title: "Under the hood of an agent",
      label: "Agent sketch",
      body: [
        "I bought a tutorial on building a coding agent and worked through the exercises. They took me from basic Q&A to tool calls, a knowledge base, file operations, permissions, and sandboxing, with practice in Python and subagents along the way.",
        "Working through it helped me understand why an agent might take a particular action. I felt more at home using the tools afterwards, too.",
      ],
    },
  },
  work: {
    zh: {
      title: "从本地运行到有人使用",
      label: "上线与交付",
      body: [
        "开始工作以前，我没有自己的服务器，练习项目大多在本地运行。通过 BOSS 直聘找到现在的工作后，我开始给实际业务写软件，也把一些项目部署到生产环境，交给用户使用。",
        "知道有人真的用上了我写的东西，我切实感到，自己做的软件能帮到别人。",
      ],
    },
    en: {
      title: "Software someone actually uses",
      label: "Shipping software",
      body: [
        "Before I started working, I didn’t have a server of my own, so most practice projects ran on my computer. I found my current job through BOSS Zhipin and began writing software for business needs. Some of those projects went into production for people to use.",
        "Once people started using the things I’d written, I could feel that the work was helping someone else.",
      ],
    },
  },
  future: {
    zh: {
      title: "目的地还空着",
      label: "未来的机票",
      body: [
        "我去过的地方不多，以后想出国走走，看看不同的地方。也想给自己留一台服务器，把这个网站慢慢做下去，在 GitHub 上积累贡献，做出几个自己愿意拿出来讲的技术项目。",
        "我希望有一天能做出自己的独立产品，靠有用的软件赚到一些收入。日子过得稳一点，也还能给探索世界留出时间。",
      ],
    },
    en: {
      title: "Destination still blank",
      label: "A future ticket",
      body: [
        "I haven’t travelled much yet. I’d like to go abroad and see more of the world. I’d also like a server of my own, a website I can keep working on, more contributions on GitHub, and a few technical projects I’m proud to talk about.",
        "Someday I’d like to earn some income from independent products I’ve built. I want a steady life with enough room to go exploring.",
      ],
    },
  },
  mascots: {
    zh: {
      title: "留一点可爱的位置",
      label: "一二布布",
      body: [
        "我喜欢一二布布身上那种可爱、让人放松的感觉，也想在这一页给它们留个小位置。",
      ],
    },
    en: {
      title: "A little room for something cute",
      label: "Yier and Bubu",
      body: [
        "I find Yier and Bubu cute and comforting. I wanted to leave them a little space on this page.",
      ],
    },
  },
};

type AnimeEntry = { cover: string; title: Record<Locale, string> };

export const animeCollection: AnimeEntry[] = [
  {
    cover: "detective-conan",
    title: { zh: "名侦探柯南", en: "Detective Conan" },
  },
  {
    cover: "fox-spirit-matchmaker",
    title: { zh: "狐妖小红娘", en: "Fox Spirit Matchmaker" },
  },
  {
    cover: "attack-on-titan",
    title: { zh: "进击的巨人", en: "Attack on Titan" },
  },
  {
    cover: "fights-break-sphere",
    title: { zh: "斗破苍穹", en: "Fights Break Sphere" },
  },
  { cover: "one-piece", title: { zh: "海贼王", en: "One Piece" } },
  { cover: "rakshasa-street", title: { zh: "镇魂街", en: "Rakshasa Street" } },
  {
    cover: "demon-slayer",
    title: { zh: "鬼灭之刃", en: "Demon Slayer: Kimetsu no Yaiba" },
  },
  { cover: "perfect-world", title: { zh: "完美世界", en: "Perfect World" } },
  { cover: "jujutsu-kaisen", title: { zh: "咒术回战", en: "Jujutsu Kaisen" } },
  { cover: "throne-of-seal", title: { zh: "神印王座", en: "Throne of Seal" } },
  { cover: "one-punch-man", title: { zh: "一拳超人", en: "One-Punch Man" } },
  { cover: "soul-land", title: { zh: "斗罗大陆", en: "Soul Land" } },
  { cover: "ace-censorate", title: { zh: "王牌御史", en: "Ace Censorate" } },
  { cover: "dragon-ball", title: { zh: "七龙珠", en: "Dragon Ball" } },
  {
    cover: "hitori-no-shita",
    title: { zh: "一人之下", en: "Hitori no Shita: The Outcast" },
  },
  { cover: "fairy-tail", title: { zh: "妖精的尾巴", en: "Fairy Tail" } },
  { cover: "zombie-brother", title: { zh: "尸兄", en: "Zombie Brother" } },
  { cover: "black-clover", title: { zh: "黑色五叶草", en: "Black Clover" } },
  { cover: "kuiba", title: { zh: "魁拔", en: "Kuiba" } },
  {
    cover: "spirit-sword-mountain",
    title: {
      zh: "从前有座灵剑山",
      en: "Once Upon a Time There Was a Spirit Sword Mountain",
    },
  },
  {
    cover: "chinese-mystery-man",
    title: { zh: "中国惊奇先生", en: "Chinese Mystery Man" },
  },
];

type EndingCopy = {
  title: string;
  body: string[];
  quote: string;
  signoff: string;
};

export const aboutEnding: Record<Locale, EndingCopy> = {
  zh: {
    title: "关于现在的我。",
    body: [
      "我还是很容易对新东西好奇。有时是想弄明白一个工具怎么工作，有时是想把脑子里的点子搭起来，看看能不能让别人的一件小事更好办。",
      "现在还有不少东西想学，也有一些想做却还没开始的事。希望以后再翻到这一页，生活已经多了一点自己能安排的时间，也多了几个真正做出来的东西。",
    ],
    quote: "我一直觉得自己可以成为一名开发者，我对自己没有失去过信心。",
    signoff: "未完待续。",
  },
  en: {
    title: "A note about who I am now.",
    body: [
      "New things still get my attention easily. Sometimes I want to find out how a tool works. Sometimes I want to build the thing I’ve been thinking about and see if it makes one small task easier for someone else.",
      "I have more to learn and a few ideas I haven’t started on. When I come back to this page someday, I hope to have a little more time I can call my own and a few more things I’ve actually made.",
    ],
    quote:
      "I’ve always believed I could become a developer. I’ve never lost confidence in myself.",
    signoff: "To be continued.",
  },
};
