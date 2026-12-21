import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import {
  cp,
  mkdir,
  copyFile,
  readdir,
  readFile,
  symlink,
  rm,
  stat,
} from "node:fs/promises";
import { cwd, env, execPath } from "node:process";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { parse, type DefaultTreeAdapterTypes } from "parse5";
import { adminDataDir, activeSnapshotRoot } from "./admin-paths";
import { prepareContent, readContent, restoreContent } from "./admin-content";
import { mediaFilename } from "./admin-media";
import {
  historyDirectory,
  recordContentHistory,
  selectVersion,
  type HistoricalVersion,
} from "./content-history";
import { demoPublicUrl, readDemoPackage } from "./demo-packages";
import { applySitePublication, draftSiteSettings } from "./site-publication";

type Entry = NonNullable<ReturnType<typeof readContent>>;
type ContentJob = Pick<Entry, "collection" | "locale" | "slug" | "revision"> & {
  kind: "content";
};
type Job =
  | { kind: "site" }
  | (ContentJob &
      (
        | { action: "publish" | "unpublish" }
        | { action: "restore"; version: string; head: string | null }
      ));
interface Status {
  state: "building" | "published" | "idle" | "failed";
  message: string;
  id?: string;
}
const statusFile = () => join(adminDataDir(), "publication.json");

// A write transaction is held for the whole job. SQLite releases it if the
// worker exits, including during an overlapping container restart.
function acquirePublicationLease() {
  const lease = new DatabaseSync(
    join(adminDataDir(), "publication-lock.sqlite"),
  );
  try {
    lease.exec("PRAGMA busy_timeout = 0; BEGIN EXCLUSIVE");
    return lease;
  } catch (error) {
    lease.close();
    if (
      error &&
      typeof error === "object" &&
      "errcode" in error &&
      error.errcode === 5
    )
      return null;
    throw error;
  }
}
function atomic(path: string, value: string) {
  const temp = path + "." + randomUUID() + ".tmp";
  writeFileSync(temp, value, { mode: 0o600 });
  renameSync(temp, path);
}
function report(value: Status) {
  atomic(statusFile(), JSON.stringify(value));
  return value;
}
export function getPublicationStatus(): Status {
  if (!existsSync(statusFile())) return { state: "idle", message: "" };
  const status: Status = JSON.parse(readFileSync(statusFile(), "utf8"));
  if (status.state === "building") {
    const idleLease = acquirePublicationLease();
    if (!idleLease) return status;
    idleLease.close();
    if (
      activeSnapshotRoot() === join(adminDataDir(), "releases", status.id || "")
    )
      return { state: "published", message: "已上线。", id: status.id };
    return {
      state: "failed",
      message: "上次构建被中断，可以重新发布。",
      id: status.id,
    };
  }
  return status;
}
async function runBuild(root: string) {
  const buildKeys = new Set([
    "PATH",
    "HOME",
    "USERPROFILE",
    "LOCALAPPDATA",
    "APPDATA",
    "SYSTEMROOT",
    "SYSTEMDRIVE",
    "COMSPEC",
    "PATHEXT",
    "WINDIR",
    "TEMP",
    "TMP",
    "TMPDIR",
    "LANG",
    "LC_ALL",
    "TZ",
    "ADMIN_SITE_ORIGIN",
    "GUESTBOOK_SITE_ORIGIN",
    "DEMO_ORIGIN",
  ]);
  const childEnv = {
    ...Object.fromEntries(
      Object.entries(env).filter(([key]) => buildKeys.has(key.toUpperCase())),
    ),
    ASTRO_TELEMETRY_DISABLED: "1",
  };
  const astro = join(cwd(), "node_modules", "astro");
  const metadata: { bin?: { astro?: string } } = JSON.parse(
    readFileSync(join(astro, "package.json"), "utf8"),
  );
  if (!metadata.bin?.astro) throw new Error("找不到 Astro 构建入口。");
  const cli = join(astro, metadata.bin.astro);
  await new Promise<void>((resolve, reject) => {
    const child = spawn(execPath, [cli, "build"], {
      cwd: root,
      env: childEnv,
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
      timeout: 300000,
    });
    let tail = "";
    const capture = (chunk: Buffer) => {
      tail = (tail + chunk.toString()).slice(-3000);
    };
    child.stdout.on("data", capture);
    child.stderr.on("data", capture);
    child.once("error", reject);
    child.once("close", (code) => {
      if (code === 0) return resolve();
      console.error("Publication build failed", tail);
      reject(new Error("页面构建失败，请检查内容或服务器构建日志。"));
    });
  });
}
async function collectMedia(client: string) {
  const refs = new Set<string>();
  function collect(nodes: DefaultTreeAdapterTypes.ChildNode[]) {
    for (const node of nodes) {
      if (!("attrs" in node)) continue;
      for (const { name, value } of node.attrs) {
        if (!["src", "href"].includes(name) || !value.startsWith("/media/"))
          continue;
        const filename = value.slice("/media/".length).split(/[?#]/, 1)[0];
        if (mediaFilename.test(filename)) refs.add(filename);
      }
      collect(node.childNodes);
    }
  }
  async function walk(dir: string) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) await walk(path);
      else if (entry.isFile() && entry.name.endsWith(".html"))
        collect(parse(await readFile(path, "utf8")).childNodes);
    }
  }
  await walk(client);
  if (refs.size) await mkdir(join(client, "media"), { recursive: true });
  for (const name of refs)
    await copyFile(
      join(adminDataDir(), "uploads", name),
      join(client, "media", name),
    );
}
async function prune(keep: Set<string>) {
  const directory = join(adminDataDir(), "releases");
  for (const item of await readdir(directory, { withFileTypes: true })) {
    if (
      item.isDirectory() &&
      /^[a-f0-9-]{36}$/.test(item.name) &&
      !keep.has(join(directory, item.name))
    )
      await rm(join(directory, item.name), { force: true, recursive: true });
  }
}
async function build(
  id: string,
  job: Job,
  entry: Entry | null,
  archived: HistoricalVersion | null,
  siteSettings?: ReturnType<typeof draftSiteSettings>,
) {
  const previous = activeSnapshotRoot();
  const root = join(adminDataDir(), "releases", id);
  await mkdir(root, { recursive: true });
  // Only the build inputs are copied. Private settings and unpublished drafts stay outside the build.
  for (const name of [
    "src",
    "public",
    "scripts",
    "astro.config.mjs",
    "package.json",
    "tsconfig.json",
  ]) {
    await cp(join(cwd(), name), join(root, name), { recursive: true });
  }
  if (previous !== cwd()) {
    await cp(join(previous, "src", "content"), join(root, "src", "content"), {
      recursive: true,
    });
    const config = join(previous, "src", "data", "managed-site.json");
    if (existsSync(config))
      await copyFile(config, join(root, "src", "data", "managed-site.json"));
    const history = join(previous, historyDirectory);
    if (existsSync(history))
      await cp(history, join(root, historyDirectory), { recursive: true });
  }
  await symlink(
    join(cwd(), "node_modules"),
    join(root, "node_modules"),
    "junction",
  );
  if (job.kind === "content" && entry) {
    if (job.action === "restore") {
      if (!archived) throw new Error("找不到要恢复的版本。");
      restoreContent(root, entry, archived, id);
    } else prepareContent(root, entry, job.action);
    recordContentHistory(
      previous,
      root,
      job,
      job.action,
      id,
      archived?.id ?? null,
    );
  }
  applySitePublication(root, job.kind === "site", siteSettings);
  await runBuild(root);
  const client = join(root, "dist", "client");
  if (!(await stat(join(client, "zh", "index.html"))).size)
    throw new Error("构建缺少首页。");
  const demos: Record<string, string> = JSON.parse(
    await readFile(join(client, "demo-manifest.json"), "utf8"),
  );
  for (const [key, packageId] of Object.entries(demos)) {
    const [locale, slug] = key.split("/");
    if ((locale !== "zh" && locale !== "en") || !demoPublicUrl(locale, slug))
      throw new Error("请配置独立的试玩域名后再发布。");
    readDemoPackage(packageId);
  }
  await collectMedia(client);
  await prune(new Set([root, previous])).catch((error) =>
    console.error("Release cleanup failed", error),
  );
  atomic(join(adminDataDir(), "current"), id);
  report({ state: "published", message: "已上线。", id });
}
export function startPublication(job: Job): Status {
  mkdirSync(adminDataDir(), { recursive: true, mode: 0o700 });
  const lease = acquirePublicationLease();
  if (!lease)
    throw Object.assign(new Error("已有发布正在进行，请稍后再试。"), {
      status: 409,
    });
  try {
    return startWithLease(job, lease);
  } catch (error) {
    lease.close();
    throw error;
  }
}

function startWithLease(job: Job, lease: DatabaseSync): Status {
  let entry: Entry | null = null;
  let archived: HistoricalVersion | null = null;
  if (job.kind === "content") {
    if (!["publish", "unpublish", "restore"].includes(job.action))
      throw new Error("无效的发布操作。");
    entry = readContent(job.collection, job.locale, job.slug);
    if (!entry) throw new Error("找不到要发布的内容。");
    if (job.revision !== entry.revision)
      throw Object.assign(new Error("内容已经更新，请重新载入。"), {
        status: 409,
      });
    if (
      job.action === "publish" &&
      (!entry.title?.trim() || !entry.description?.trim())
    )
      throw new Error("请先填写标题和摘要。");
    if (job.action === "restore") {
      if (
        typeof job.version !== "string" ||
        (job.head !== null && typeof job.head !== "string")
      )
        throw new Error("版本信息无效。");
      archived = selectVersion(job, job.version, job.head);
      if (!archived)
        throw Object.assign(new Error("找不到要恢复的版本。"), { status: 404 });
      if (archived.id === job.head)
        throw Object.assign(new Error("这个版本已在线上。"), { status: 409 });
    }
  } else if (job.kind !== "site") throw new Error("无效的发布类型。");
  const siteSettings = job.kind === "site" ? draftSiteSettings() : undefined;
  const id = randomUUID();
  const status = report({ state: "building", message: "正在生成页面…", id });
  void build(id, job, entry, archived, siteSettings)
    .catch(async (error) => {
      console.error("Publication failed", error);
      const root = join(adminDataDir(), "releases", id);
      if (root === activeSnapshotRoot()) return;
      await rm(root, { force: true, recursive: true }).catch((cleanupError) =>
        console.error("Failed publication cleanup failed", cleanupError),
      );
      report({
        state: "failed",
        message: error instanceof Error ? error.message : "发布失败。",
        id,
      });
    })
    .finally(() => {
      lease.close();
    })
    .catch((error) => console.error("Publication finalization failed", error));
  return status;
}
