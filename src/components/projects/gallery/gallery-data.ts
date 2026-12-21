import { localeProjects, projectUrl } from "../projects";
import type { Locale } from "../../../i18n";
import type { ImageMetadata } from "astro";

const images = import.meta.glob<string>(
  "../../../assets/work-gallery/**/*.{webp,avif}",
  {
    eager: true,
    import: "default",
    query: "?url",
  },
);
const runtimeImages = import.meta.glob<ImageMetadata>(
  "../../../assets/project-captures/*.webp",
  { eager: true, import: "default" },
);

export function projectScreenshots(
  entries: { file: string; alt: string; caption: string }[],
) {
  return entries.map(({ file, alt, caption }) => {
    if (file.startsWith("/media/"))
      return {
        image: { src: file, width: undefined, height: undefined },
        alt,
        caption,
      };
    const image = runtimeImages[`../../../assets/project-captures/${file}`];
    if (!image) throw new Error(`Missing project screenshot: ${file}`);
    return { image, alt, caption };
  });
}

interface GalleryArt {
  lines: string[];
  tone: "archive" | "proof" | "studio";
  previewKind?: "concept" | "capture";
}

const art: Record<string, GalleryArt | undefined> = {
  "knowledge-desk": {
    lines: ["Knowledge", "Desk."],
    tone: "archive",
    previewKind: "concept",
  },
  "packaging-review": {
    lines: ["PackCheck."],
    tone: "proof",
    previewKind: "concept",
  },
  "karry-portfolio": {
    lines: ["Karry", "Portfolio."],
    tone: "studio",
    previewKind: "capture",
  },
  visipublish: { lines: ["VisiPublish."], tone: "studio" },
  "deep-research": { lines: ["Deep", "Research."], tone: "archive" },
  "ai-interview": { lines: ["AI", "Interview."], tone: "proof" },
  "bundle-commerce-demo": { lines: ["Bundle", "Store."], tone: "studio" },
  cowcode: { lines: ["Cowcode."], tone: "archive" },
  "douyin-yunke-sync": { lines: ["Douyin", "Sync."], tone: "archive" },
  hongdetang: { lines: ["Hongdetang."], tone: "studio" },
  "ins-download": { lines: ["INS", "Download."], tone: "studio" },
  "jiejing-agent": { lines: ["Jiejing", "Agent."], tone: "studio" },
  "videomind-msa": { lines: ["VideoMind", "MSA."], tone: "archive" },
  "xianyu-fulfillment": { lines: ["Xianyu", "Fulfillment."], tone: "studio" },
};

export const galleryCopy = {
  zh: {
    subtitle: "把想法变成真实可用的产品。",
    gallery: "Karry 的作品展厅",
    previous: "上一张封面",
    next: "下一张封面",
    pause: "暂停轮播",
    play: "继续轮播",
    index: "精选项目",
    more: "更多作品",
    concept: "概念原型",
    capture: "站点实拍",
    run: "运行截图",
    fullSize: "查看原图",
    none: "暂无已发布项目。",
    previewAlt: "界面预览",
  },
  en: {
    subtitle: "Ideas turned into things you can use.",
    gallery: "Karry’s project gallery",
    previous: "Previous cover",
    next: "Next cover",
    pause: "Pause slideshow",
    play: "Resume slideshow",
    index: "Selected projects",
    more: "More projects",
    concept: "Concept prototype",
    capture: "Site capture",
    run: "Screenshots",
    fullSize: "View full-size screenshot",
    none: "No published projects yet.",
    previewAlt: "interface preview",
  },
} as const;

export const folio = (index: number) => String(index + 1).padStart(2, "0");

const asset = (name: string, format = "webp") =>
  images[`../../../assets/work-gallery/${name}.${format}`];

export function projectGalleryPreview(locale: Locale, id: string) {
  return {
    desktop: asset(`preview-${id}-${locale}`),
    mobile: asset(`preview-${id}-${locale}-mobile`),
    kind: art[id]?.previewKind,
  };
}

export async function galleryProjects(locale: Locale) {
  const entries = await localeProjects(locale);
  return entries.map((entry) => {
    const id = entry.id.slice(locale.length + 1);
    const design = art[id];
    const customPoster = entry.data.poster || entry.data.cover;
    const poster = customPoster || asset(`poster-${id}`);
    // The in-house prints include their own lettering. Uploaded artwork and
    // projects without artwork keep the editable title overlay.
    const printed = !customPoster && !!poster;
    const thumbnail = printed ? asset(`thumbs/poster-${id}`) : undefined;
    const smallAvif = printed && asset(`thumbs/poster-${id}`, "avif");
    const largeAvif = printed && asset(`poster-${id}`, "avif");
    return {
      id,
      ...entry.data,
      href: projectUrl(locale, entry.id),
      lines: printed ? [] : (design?.lines ?? [entry.data.title]),
      tone: design?.tone ?? "archive",
      poster,
      thumbnail: thumbnail ?? poster,
      posterSrcset: thumbnail ? `${thumbnail} 360w, ${poster} 640w` : undefined,
      posterAvif:
        smallAvif && largeAvif
          ? `${smallAvif} 360w, ${largeAvif} 640w`
          : undefined,
      screenshot: projectScreenshots(entry.data.screenshots)[0]?.image.src,
    };
  });
}
