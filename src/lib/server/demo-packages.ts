import { randomUUID } from "node:crypto";
import { createWriteStream, readFileSync, statSync } from "node:fs";
import { mkdir, mkdtemp, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { promisify } from "node:util";
import { fromBuffer, type Entry, type ZipFile } from "yauzl";
import {
  createPreviewCapability,
  demoMediaType,
  demoOrigins,
  demoStorage,
  packageIdPattern,
  validDemoPath,
} from "../../../scripts/demo-host.mjs";
import { readUploadFile, withUploadSlot } from "./admin-media";

export { demoPublicUrl } from "../../../scripts/demo-host.mjs";

const mib = 1024 * 1024;
const maxUpload = 24 * mib;
const maxExtracted = 64 * mib;
const maxEntries = 512;

function fail(message: string, status = 400): never {
  throw Object.assign(new Error(message), { status });
}

function requireOrigins() {
  const origins = demoOrigins();
  if (!origins) fail("请先在服务器配置独立的试玩域名。", 503);
  return origins;
}

export function readDemoPackage(id: string): { id: string; name: string } {
  if (typeof id !== "string" || !packageIdPattern.test(id)) {
    fail("试玩文件不存在。", 404);
  }
  const directory = join(demoStorage(), id);
  try {
    const { name } = JSON.parse(
      readFileSync(join(directory, "package.json"), "utf8"),
    );
    if (
      typeof name === "string" &&
      statSync(join(directory, "files", "index.html")).isFile()
    ) {
      return { id, name };
    }
  } catch {
    fail("试玩文件不存在。", 404);
  }
  return fail("试玩文件不存在。", 404);
}

export function createDemoPreviewUrl(id: string) {
  const { demo } = requireOrigins();
  readDemoPackage(id);
  return createPreviewCapability(id, demo);
}

async function readZip(data: Buffer, folder: string) {
  const zip = await new Promise<ZipFile>((resolve, reject) => {
    fromBuffer(
      data,
      { lazyEntries: true, autoClose: false, strictFileNames: true },
      (error, file) => (error ? reject(error) : resolve(file)),
    );
  });
  try {
    if (zip.entryCount > maxEntries)
      fail("ZIP 内的文件和目录共不能超过 512 项。");
    let expanded = 0;
    let hasLandingPage = false;
    const files = new Set<string>();
    for (;;) {
      const entry = await new Promise<Entry | null>((resolve, reject) => {
        function clear() {
          zip.off("entry", entryListener);
          zip.off("error", errorListener);
          zip.off("end", endListener);
        }
        const entryListener = (value: Entry) => {
          clear();
          resolve(value);
        };
        const errorListener = (error: Error) => {
          clear();
          reject(error);
        };
        const endListener = () => {
          clear();
          resolve(null);
        };
        zip.once("entry", entryListener);
        zip.once("error", errorListener);
        zip.once("end", endListener);
        zip.readEntry();
      });
      if (!entry) break;
      const isDirectory = entry.fileName.endsWith("/");
      const path = isDirectory ? entry.fileName.slice(0, -1) : entry.fileName;
      const type = (entry.externalFileAttributes >>> 16) & 0o170000;
      if (type !== 0 && type !== (isDirectory ? 0o040000 : 0o100000)) {
        fail("ZIP 中只允许常规文件和目录。");
      }
      if (
        path.startsWith("__MACOSX/") ||
        path === "__MACOSX" ||
        /(?:^|\/)\.DS_Store$/.test(path)
      )
        continue;
      if (!validDemoPath(path) || entry.isEncrypted()) {
        fail("ZIP 包含无效路径或加密文件。");
      }
      if (isDirectory) continue;
      if (!demoMediaType(path)) fail("ZIP 包含不支持的文件类型：" + path);
      const normalized = path.normalize("NFC").toLowerCase();
      if (files.has(normalized)) fail("ZIP 包含重名文件。");
      files.add(normalized);
      if (path === "index.html" && entry.uncompressedSize > 0)
        hasLandingPage = true;
      expanded += entry.uncompressedSize;
      if (expanded > maxExtracted)
        fail("ZIP 解压后的文件不能超过 64 MB。", 413);
      const target = join(folder, ...path.split("/"));
      await mkdir(dirname(target), { recursive: true });
      const openStream = promisify<Entry, Readable>(
        zip.openReadStream.bind(zip),
      );
      await pipeline(
        await openStream(entry),
        createWriteStream(target, { flags: "wx" }),
      );
    }
    if (!hasLandingPage) fail("ZIP 根目录需要包含非空的 index.html。");
  } finally {
    zip.close();
  }
}

export function uploadDemoPackage(request: Request) {
  return withUploadSlot(() => storeDemoPackage(request));
}

async function storeDemoPackage(request: Request) {
  requireOrigins();
  const file = await readUploadFile(request, maxUpload);

  const name = file.name.trim();
  const zipped = /\.zip$/i.test(name);
  if (name.length > 255 || (!zipped && !/\.html?$/i.test(name))) {
    fail("仅支持 .html 或 .zip 试玩文件。");
  }
  const bytesToStore = Buffer.from(await file.arrayBuffer());
  const id = randomUUID();
  const storage = demoStorage();
  await mkdir(storage, { recursive: true, mode: 0o700 });
  const staging = await mkdtemp(join(storage, ".upload-"));
  try {
    const files = join(staging, "files");
    await mkdir(files);
    if (zipped) {
      try {
        await readZip(bytesToStore, files);
      } catch (error) {
        if (error instanceof Error && "status" in error) throw error;
        fail("无法解压 ZIP 文件。请检查压缩包和文件路径。");
      }
    } else {
      await writeFile(join(files, "index.html"), bytesToStore, { mode: 0o600 });
    }
    await writeFile(join(staging, "package.json"), JSON.stringify({ name }), {
      mode: 0o600,
    });
    await rename(staging, join(storage, id));
  } catch (error) {
    await rm(staging, { recursive: true, force: true });
    throw error;
  }
  return { id, name };
}
