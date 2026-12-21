import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { activeSnapshotRoot } from "./admin-paths";
import { checkKey, contentSource, entryFromArchive } from "./admin-content";
import type { ContentEntry } from "./admin-content-types";

type Key = Pick<ContentEntry, "collection" | "locale" | "slug">;
type Source = NonNullable<ReturnType<typeof contentSource>>;
export interface HistoricalVersion {
  id: string;
  title: string;
  packageName?: string;
  createdAt: string | null;
  action: "baseline" | "publish" | "restore";
  restoredFrom: string | null;
  raw: string;
  extension: ".md" | ".mdx";
}
interface History {
  head: string | null;
  versions: HistoricalVersion[];
}

export const historyDirectory = "content-history";

function historyFile(root: string, { collection, locale, slug }: Key) {
  checkKey(collection, locale, slug);
  return join(root, historyDirectory, collection, locale, slug + ".json");
}

function capture(
  key: Key,
  source: Source,
  details: Pick<
    HistoricalVersion,
    "id" | "action" | "createdAt" | "restoredFrom"
  >,
): HistoricalVersion {
  const title = String(source.meta.title || key.slug);
  const extension = source.path.endsWith(".mdx") ? ".mdx" : ".md";
  const bundle = source.meta.demoPackage;
  const packageName =
    bundle &&
    typeof bundle === "object" &&
    "name" in bundle &&
    typeof bundle.name === "string"
      ? bundle.name
      : undefined;
  return { ...details, title, packageName, raw: source.raw, extension };
}

function readHistory(root: string, key: Key): History {
  const path = historyFile(root, key);
  if (existsSync(path))
    return JSON.parse(readFileSync(path, "utf8")) as History;
  const source = contentSource(root, key.collection, key.locale, key.slug);
  if (!source || source.meta.draft) return { head: null, versions: [] };
  const hash = createHash("sha256").update(source.raw).digest("hex");
  const baseline = capture(key, source, {
    id: "baseline-" + hash,
    action: "baseline",
    createdAt: null,
    restoredFrom: null,
  });
  return { head: baseline.id, versions: [baseline] };
}

export function listContentHistory(key: Key) {
  const { head, versions } = readHistory(activeSnapshotRoot(), key);
  return {
    head,
    versions: versions.map(
      ({ id, title, packageName, createdAt, action, restoredFrom }) => ({
        id,
        title,
        packageName,
        createdAt,
        action,
        restoredFrom,
        current: id === head,
      }),
    ),
  };
}

export function selectVersion(
  key: Key,
  id: string,
  expectedHead?: string | null,
) {
  const { head, versions } = readHistory(activeSnapshotRoot(), key);
  if (expectedHead !== undefined && head !== expectedHead)
    throw Object.assign(new Error("线上版本已经变化，请刷新版本历史。"), {
      status: 409,
    });
  return versions.find((version) => version.id === id) ?? null;
}

export function readHistoricalContent(key: Key, id: string) {
  const version = selectVersion(key, id);
  return version
    ? entryFromArchive(key.collection, key.locale, key.slug, version.raw)
    : null;
}

// Write records to the new private release. They become visible with the page.
export function recordContentHistory(
  previousRoot: string,
  root: string,
  key: Key,
  action: "publish" | "unpublish" | "restore",
  id: string,
  restoredFrom: string | null,
) {
  const history = readHistory(previousRoot, key);
  if (action === "unpublish") history.head = null;
  else {
    const source = contentSource(root, key.collection, key.locale, key.slug);
    if (!source || source.meta.draft)
      throw new Error("发布内容缺少可归档版本。");
    history.head = id;
    history.versions.unshift(
      capture(key, source, {
        id,
        action,
        createdAt: new Date().toISOString(),
        restoredFrom,
      }),
    );
  }
  const destination = historyFile(root, key);
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, JSON.stringify(history), { mode: 0o600 });
}
