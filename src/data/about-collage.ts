import computer from "../assets/about/computer.webp";
import contactSheet from "../assets/about/contactSheet.webp";
import comics from "../assets/about/comics.webp";
import guitar from "../assets/about/guitar.webp";
import server from "../assets/about/server.webp";
import ticket from "../assets/about/ticket.webp";
import type { StoryId } from "./about-stories";

export const aboutImages = {
  computer,
  contactSheet,
  comics,
  guitar,
  server,
  ticket,
};

type Layout = readonly [
  left: number,
  top: number,
  width: number,
  angle: number,
];
type Source = "generated" | "original" | "github" | "private";

interface ObjectPlacement {
  id: string;
  story: StoryId;
  kind: "object" | "paper" | "record" | "sticker";
  asset?: keyof typeof aboutImages;
  desktop: Layout;
  mobile: Layout;
  layer: number;
  source: Source;
  public: boolean;
  year?: number;
}

export const collageObjects: ObjectPlacement[] = [
  {
    id: "computer",
    story: "games",
    kind: "object",
    asset: "computer",
    desktop: [5, 8, 23, -6],
    mobile: [5, 4, 40, -6],
    layer: 2,
    source: "generated",
    public: true,
  },
  {
    id: "guitar",
    story: "guitar",
    kind: "object",
    asset: "guitar",
    desktop: [2, 41, 24.5, -9],
    mobile: [3, 51, 39, -8],
    layer: 5,
    source: "generated",
    public: true,
  },
  {
    id: "ticket",
    story: "future",
    kind: "paper",
    asset: "ticket",
    desktop: [55.5, 8, 23, 7],
    mobile: [56, 6, 39, 8],
    layer: 2,
    source: "generated",
    public: true,
  },
  {
    id: "comics",
    story: "anime",
    kind: "object",
    asset: "comics",
    desktop: [80, 19, 18, 8],
    mobile: [74, 18, 24, 9],
    layer: 4,
    source: "generated",
    public: true,
  },
  {
    id: "agent",
    story: "agent",
    kind: "paper",
    desktop: [69, 48, 21, -8],
    mobile: [56, 47.5, 39, -7],
    layer: 3,
    source: "original",
    public: true,
  },
  {
    id: "terminal",
    story: "software",
    kind: "paper",
    desktop: [42, 66, 22.5, 3],
    mobile: [36, 76.5, 51, 3],
    layer: 4,
    source: "original",
    public: true,
  },
  {
    id: "contact-sheet",
    story: "editing",
    kind: "object",
    asset: "contactSheet",
    desktop: [25, 72, 13, 8],
    mobile: [6, 80.5, 22, 6],
    layer: 2,
    source: "generated",
    public: true,
  },
  {
    id: "github",
    story: "work",
    kind: "record",
    desktop: [79, 72, 17.5, 5],
    mobile: [63, 62.5, 33, 5],
    layer: 5,
    source: "github",
    public: true,
  },
  {
    id: "mascots",
    story: "mascots",
    kind: "sticker",
    desktop: [30, 54, 9, -7],
    mobile: [37, 64, 14, -8],
    layer: 6,
    source: "private",
    public: false,
  },
];

export const storyChapters = [
  {
    title: { zh: "从一台电脑开始", en: "It began with a computer" },
    label: "Playing & Exploring",
    image: "computer",
    stories: ["games", "exploring"],
  },
  {
    title: { zh: "夏天和课外的事", en: "Summer, and things outside class" },
    label: "Summer Memories",
    image: "guitar",
    stories: ["guitar", "editing", "anime"],
  },
  {
    title: { zh: "一边学，一边找方向", en: "Learning my way forward" },
    label: "Finding My Way",
    image: "study",
    stories: ["ai-study", "product", "software"],
  },
  {
    title: { zh: "打开工具的盖子", en: "Opening up the tools" },
    label: "Under the Hood",
    image: "agent",
    stories: ["ai-coding", "agent"],
  },
  {
    title: { zh: "让软件走出电脑", en: "Getting software off my computer" },
    label: "Making It Real",
    image: "server",
    stories: ["work", "future"],
  },
] as const satisfies ReadonlyArray<{
  title: { zh: string; en: string };
  label: string;
  image: keyof typeof aboutImages | "study" | "agent";
  stories: readonly StoryId[];
}>;
