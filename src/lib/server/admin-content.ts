import { createHash, randomUUID } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { parse, stringify } from "yaml";
import { z } from "zod";
import { activeSnapshotRoot, adminDataDir } from "./admin-paths";
import { demoPublicUrl, readDemoPackage } from "./demo-packages";
import { formattedBody, sourceBody, uploadedImage } from "./content-body";
import { isContentSlug } from "./admin-content-types";
import type {
  ContentCollection,
  ContentEntry,
  ContentLocale,
  ContentSummary,
} from "./admin-content-types";

const collectionType = z.enum(["projects", "posts"]);
const localeType = z.enum(["zh", "en"]);
const slugType = z.string().refine(isContentSlug);
const text = z.string().max(2000).default("");
const texts = z.array(z.string().trim().min(1).max(100)).max(50).default([]);
const number = z.number().int().positive().max(999999).nullable().default(null);
const picture = z.string().regex(uploadedImage).or(z.literal("")).default("");
const link = z.string().trim().max(2000).default("");
const maxBodyLength = 900000;
const screenshot = z.object({
  file: z
    .string()
    .max(220)
    .refine((v) => uploadedImage.test(v) || /^[a-z0-9-]+\.webp$/.test(v)),
  alt: text,
  caption: text,
});
const schema = z.object({
  collection: collectionType,
  locale: localeType,
  slug: slugType,
  title: text,
  description: text,
  bodyHtml: z.string().max(maxBodyLength).default(""),
  category: text,
  tags: texts,
  repository: link,
  website: link,
  demoPackage: z
    .object({ id: z.uuid(), name: z.string().trim().min(1).max(255) })
    .nullish(),
  stack: texts,
  status: text,
  order: number,
  year: number,
  cover: picture,
  coverAlt: text,
  poster: picture,
  inGallery: z.boolean().default(false),
  featured: z.boolean().default(false),
  screenshots: z.array(screenshot).max(64).default([]),
  publishedAt: text,
  revision: z.string().max(100).default(""),
});
function fail(message: string, status = 400): never {
  throw Object.assign(new Error(message), { status });
}
export function checkKey(collection: string, locale: string, slug?: string) {
  if (
    !collectionType.safeParse(collection).success ||
    !localeType.safeParse(locale).success ||
    (slug !== undefined && !slugType.safeParse(slug).success)
  )
    fail("内容地址无效。");
}
function openDrafts() {
  const dir = adminDataDir();
  mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(join(dir, "content.sqlite"));
  db.exec(`PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS drafts (
      collection TEXT NOT NULL, locale TEXT NOT NULL, slug TEXT NOT NULL, entry TEXT NOT NULL,
      PRIMARY KEY(collection, locale, slug)
    );`);
  return db;
}
function sourceFile(
  root: string,
  collection: string,
  locale: string,
  slug: string,
) {
  const stem = join(root, "src/content", collection, locale, slug);
  return [stem + ".mdx", stem + ".md"].find((p) => existsSync(p));
}
function readSource(path: string) {
  return parseContentSource(readFileSync(path, "utf8"));
}
function parseContentSource(raw: string) {
  const split = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(raw);
  if (!split) throw new Error("现有内容缺少元数据。");
  const meta: Record<string, unknown> = parse(split[1]);
  const body = raw.slice(split[0].length);
  const revision =
    typeof meta.adminRevision === "string"
      ? meta.adminRevision
      : createHash("sha256").update(raw).digest("hex");
  return { meta, body, revision, raw };
}

export function contentSource(
  root: string,
  collection: ContentCollection,
  locale: ContentLocale,
  slug: string,
) {
  checkKey(collection, locale, slug);
  const path = sourceFile(root, collection, locale, slug);
  if (!path) return null;
  return { path, ...readSource(path) };
}

export function entryFromArchive(
  collection: ContentCollection,
  locale: ContentLocale,
  slug: string,
  raw: string,
): ContentEntry {
  return entryFromSource(collection, locale, slug, parseContentSource(raw));
}

function entryFromSource(
  collection: ContentCollection,
  locale: ContentLocale,
  slug: string,
  { meta, body, revision }: ReturnType<typeof readSource>,
): ContentEntry {
  const parsed = schema.parse({
    ...meta,
    collection,
    locale,
    slug,
    revision,
    bodyHtml:
      typeof meta.editorHtml === "string" ? meta.editorHtml : sourceBody(body),
    inGallery: meta.inGallery ?? true,
    publishedAt: meta.publishedAt ?? "",
  });
  return { ...parsed, published: !meta.draft, hasDraft: Boolean(meta.draft) };
}
function readSaved(
  db: DatabaseSync,
  collection: string,
  locale: string,
  slug: string,
) {
  const row = db
    .prepare(
      "SELECT entry FROM drafts WHERE collection=? AND locale=? AND slug=?",
    )
    .get(collection, locale, slug);
  return row ? (JSON.parse(String(row.entry)) as ContentEntry) : null;
}
function mergedEntry(
  db: DatabaseSync,
  collection: ContentCollection,
  locale: ContentLocale,
  slug: string,
) {
  const source = contentSource(activeSnapshotRoot(), collection, locale, slug);
  const existing = source && entryFromSource(collection, locale, slug, source);
  const draft = readSaved(db, collection, locale, slug);
  return draft && draft.revision !== source?.meta.supersededDraftRevision
    ? {
        ...draft,
        published: !!existing?.published,
        hasDraft: !existing?.published || existing.revision !== draft.revision,
      }
    : existing;
}
export function readContent(
  collection: ContentCollection,
  locale: ContentLocale,
  slug: string,
) {
  checkKey(collection, locale, slug);
  const db = openDrafts();
  try {
    return mergedEntry(db, collection, locale, slug);
  } finally {
    db.close();
  }
}
export function listContent(
  collection: ContentCollection,
  locale: ContentLocale,
): ContentSummary[] {
  checkKey(collection, locale);
  const dir = join(activeSnapshotRoot(), "src/content", collection, locale);
  const slugs = new Set(
    readdirSync(dir)
      .filter((name) => /\.mdx?$/.test(name))
      .map((name) => name.replace(/\.mdx?$/, "")),
  );
  const db = openDrafts();
  try {
    for (const row of db
      .prepare("SELECT slug FROM drafts WHERE collection=? AND locale=?")
      .all(collection, locale))
      slugs.add(String(row.slug));
    return Array.from(slugs)
      .sort()
      .map((slug) => {
        const { title, revision, published, hasDraft } = mergedEntry(
          db,
          collection,
          locale,
          slug,
        )!;
        return {
          collection,
          locale,
          slug,
          title,
          revision,
          published,
          hasDraft,
        };
      });
  } finally {
    db.close();
  }
}
export function saveContent(input: unknown): ContentEntry {
  const parsed = schema.safeParse(input);
  if (!parsed.success)
    fail(
      "内容格式无效：" +
        parsed.error.issues.map((issue) => issue.path.join(".")).join("、"),
    );
  const data = parsed.data;
  if (data.demoPackage) {
    if (data.collection !== "projects") fail("只有作品可以关联试玩文件。");
    data.demoPackage = readDemoPackage(data.demoPackage.id);
  }
  const body = formattedBody(data.bodyHtml);
  if (body.html.length > maxBodyLength) fail("排版后的正文内容过长。");
  const db = openDrafts();
  try {
    db.exec("BEGIN IMMEDIATE");
    const previous = mergedEntry(db, data.collection, data.locale, data.slug);
    if ((previous?.revision ?? "") !== data.revision)
      fail("该内容已在其他窗口修改，请重新打开后再保存。", 409);
    const entry = {
      ...data,
      bodyHtml: body.html,
      revision: randomUUID(),
      hasDraft: true,
      published: previous?.published ?? false,
    };
    db.prepare(
      "INSERT INTO drafts VALUES (?, ?, ?, ?) ON CONFLICT(collection,locale,slug) DO UPDATE SET entry=excluded.entry",
    ).run(entry.collection, entry.locale, entry.slug, JSON.stringify(entry));
    db.exec("COMMIT");
    return entry;
  } finally {
    db.close();
  }
}

/** Write only to the publisher's private build snapshot. */
export function prepareContent(
  root: string,
  entry: ContentEntry,
  action: "publish" | "unpublish",
) {
  checkKey(entry.collection, entry.locale, entry.slug);
  if (
    resolve(root) === resolve(process.cwd()) ||
    resolve(root) === resolve(activeSnapshotRoot())
  )
    throw new Error("发布暂存目录必须与当前网站分开。");
  const directory = join(root, "src/content", entry.collection, entry.locale);
  mkdirSync(directory, { recursive: true });
  const current = sourceFile(root, entry.collection, entry.locale, entry.slug);
  const path = current ?? join(directory, entry.slug + ".mdx");
  const { meta, body } = current
    ? readSource(current)
    : { meta: {} as Record<string, unknown>, body: "" };
  if (action === "unpublish") {
    if (!current || meta.draft) fail("这条内容尚未发布。");
    meta.draft = true;
    writeFileSync(path, "---\n" + stringify(meta) + "---\n" + body);
    return;
  }
  if (meta.adminRevision !== entry.revision)
    delete meta.supersededDraftRevision;
  if (!entry.title.trim() || !entry.description.trim())
    fail("发布前请填写标题和摘要。");
  const rendered = formattedBody(entry.bodyHtml);
  if (
    !rendered.html.replace(/<[^>]+>/g, "").trim() &&
    !rendered.html.includes("<img ")
  )
    fail("发布前请填写正文。");
  Object.assign(meta, {
    title: entry.title.trim(),
    description: entry.description.trim(),
    category: entry.category,
    tags: entry.tags,
    featured: entry.featured,
    draft: false,
    adminRevision: entry.revision,
  });
  if (entry.collection === "projects") {
    if (entry.demoPackage) {
      readDemoPackage(entry.demoPackage.id);
      if (!demoPublicUrl(entry.locale, entry.slug))
        fail("请先配置独立的试玩域名，再发布这个作品。");
    }
    for (const address of [entry.repository, entry.website]) {
      if (address && (!URL.canParse(address) || !/^https?:\/\//i.test(address)))
        fail("项目链接应以 http:// 或 https:// 开头。");
    }
    if (
      entry.screenshots.some(
        (image) => !image.alt.trim() || !image.caption.trim(),
      )
    )
      fail("请补全每张截图的说明和替代文字。");
    Object.assign(meta, {
      repository: entry.repository || undefined,
      website: entry.website || undefined,
      demoPackage: entry.demoPackage ?? undefined,
      status: entry.status,
      stack: entry.stack,
      order: entry.order ?? undefined,
      year: entry.year ?? undefined,
      cover: entry.cover || undefined,
      coverAlt: entry.coverAlt,
      inGallery: entry.inGallery,
      poster: entry.poster || undefined,
      screenshots: entry.screenshots,
    });
  } else {
    if (
      !/^\d{4}-\d\d-\d\d$/.test(entry.publishedAt) ||
      !Number.isFinite(Date.parse(entry.publishedAt)) ||
      new Date(entry.publishedAt).toISOString().slice(0, 10) !==
        entry.publishedAt
    )
      fail("请选择有效的发布日期。");
    meta.publishedAt = entry.publishedAt;
  }
  // Preserve the original authored Markdown/MDX, including imported diagrams, for metadata-only edits.
  const bodyUnchanged =
    typeof meta.editorHtml !== "string" &&
    !!current &&
    rendered.html === sourceBody(body);
  if (!bodyUnchanged) {
    meta.editorHtml = rendered.html;
    meta.editorHeadings = rendered.headings;
  }
  writeFileSync(
    path,
    "---\n" +
      stringify(meta, { lineWidth: 0 }) +
      "---\n" +
      (bodyUnchanged ? body : ""),
  );
}

export function restoreContent(
  root: string,
  entry: ContentEntry,
  archived: { raw: string; extension: ".md" | ".mdx" },
  revision: string,
) {
  const { collection, locale, slug } = entry;
  const current = contentSource(root, collection, locale, slug);
  const target = join(
    root,
    "src",
    "content",
    collection,
    locale,
    slug + archived.extension,
  );
  if (!current || current.path !== target)
    fail("当前内容的文件格式与此版本不一致。");
  if (
    resolve(root) === resolve(process.cwd()) ||
    resolve(root) === resolve(activeSnapshotRoot())
  )
    throw new Error("发布暂存目录必须与当前网站分开。");
  const { meta, body } = parseContentSource(archived.raw);
  meta.draft = false;
  meta.adminRevision = revision;
  meta.supersededDraftRevision =
    current.meta.supersededDraftRevision ??
    (entry.revision === current.revision ? current.revision : undefined);
  writeFileSync(
    target,
    "---\n" + stringify(meta, { lineWidth: 0 }) + "---\n" + body,
  );
}
