import { createHash, randomUUID } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join } from "node:path";
import { type SiteSettings, resumePath } from "../../data/managed-site";
import { storyIds, type StoryId } from "../../data/about-stories";
import { storyChapters } from "../../data/about-collage";
import { activeSnapshotRoot, adminDataDir } from "./admin-paths";
import { mediaFilename } from "./admin-media";

const publishedPath = "src/data/managed-site.json";
const draftPath = () => join(adminDataDir(), "site-draft.json");

function readSettings(path: string): SiteSettings {
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : {};
}

function writeSettings(path: string, settings: SiteSettings) {
  mkdirSync(dirname(path), { recursive: true });
  const temporary = path + "." + randomUUID();
  writeFileSync(temporary, JSON.stringify(settings, null, 2) + "\n");
  renameSync(temporary, path);
}

export function liveSiteSettings() {
  return readSettings(join(activeSnapshotRoot(), publishedPath));
}

export function draftSiteSettings() {
  return existsSync(draftPath())
    ? readSettings(draftPath())
    : liveSiteSettings();
}

export function siteRevision(settings: SiteSettings) {
  return createHash("sha256").update(JSON.stringify(settings)).digest("hex");
}

export class SiteFormError extends Error {}

function field(form: FormData, name: string, limit: number, optional = false) {
  const value = form.get(name);
  if (
    typeof value !== "string" ||
    (!optional && !value.trim()) ||
    value.length > limit
  ) {
    throw new SiteFormError("请填写完整，并检查内容长度。");
  }
  return value.trim();
}

function checkUpload(url: string, type: "image" | "pdf") {
  const name = basename(url);
  if (
    url !== "/media/" + name ||
    !mediaFilename.test(name) ||
    !name.endsWith(type === "image" ? ".webp" : ".pdf") ||
    !existsSync(join(adminDataDir(), "uploads", name))
  ) {
    throw new SiteFormError("上传的文件不可用，请重新选择文件。");
  }
}

export function saveSiteForm(form: FormData) {
  const settings = draftSiteSettings();
  if (form.get("revision") !== siteRevision(settings)) {
    throw new SiteFormError("草稿已在另一个窗口更新。请刷新页面后重试。");
  }
  const action = form.get("action");
  const locale = form.get("locale");
  if (locale !== "zh" && locale !== "en") throw new SiteFormError("语言无效。");
  if (action === "resume") {
    const url = field(form, "pdf", 150);
    checkUpload(url, "pdf");
    settings.resume = url;
  } else if (action === "ending") {
    settings.ending ??= {};
    settings.ending[locale] = {
      title: field(form, "title", 150),
      body: paragraphs(form),
      quote: field(form, "quote", 1000),
      signoff: field(form, "signoff", 200),
    };
  } else if (action === "chapter") {
    const id = field(form, "id", 60);
    if (!storyChapters.some((chapter) => chapter.image === id))
      throw new SiteFormError("章节无效。");
    const image = field(form, "image", 150, true);
    if (image) checkUpload(image, "image");
    const pages = (settings.chapters ??= {});
    (pages[locale] ??= {})[id] = {
      title: field(form, "title", 150),
      image,
      alt: field(form, "alt", 300, !image),
    };
  } else if (action === "story") {
    const id = field(form, "id", 60);
    if (!storyIds.some((story) => story === id))
      throw new SiteFormError("故事无效。");
    const pages = (settings.stories ??= {});
    (pages[locale] ??= {})[id as StoryId] = {
      title: field(form, "title", 150),
      label: field(form, "label", 200),
      body: paragraphs(form),
    };
  } else {
    throw new SiteFormError("操作无效。");
  }
  writeSettings(draftPath(), settings);
}

function paragraphs(form: FormData) {
  return field(form, "body", 20000)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function applySitePublication(
  buildRoot: string,
  publishingSite: boolean,
  selected?: SiteSettings,
) {
  const target = join(buildRoot, publishedPath);
  const settings = publishingSite
    ? (selected ?? draftSiteSettings())
    : readSettings(target);
  if (settings.resume) {
    checkUpload(settings.resume, "pdf");
    const pdf = join(buildRoot, "public", resumePath);
    mkdirSync(dirname(pdf), { recursive: true });
    copyFileSync(
      join(adminDataDir(), "uploads", basename(settings.resume)),
      pdf,
    );
  }
  if (publishingSite) writeSettings(target, settings);
}
