import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { adminDataDir } from "./admin-paths";
export const mediaFilename =
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(webp|pdf)$/;
let uploadInProgress = false;

export async function withUploadSlot<T>(
  operation: () => Promise<T>,
): Promise<T> {
  if (uploadInProgress) {
    throw Object.assign(new Error("有文件正在处理，请稍后再试。"), {
      status: 429,
    });
  }
  uploadInProgress = true;
  try {
    return await operation();
  } finally {
    uploadInProgress = false;
  }
}

export async function boundedBody(request: Request, max: number) {
  if (!request.body || Number(request.headers.get("content-length")) > max)
    throw Object.assign(new Error("文件或请求超过大小限制。"), { status: 413 });
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > max) {
        await reader.cancel();
        throw Object.assign(new Error("文件或请求超过大小限制。"), {
          status: 413,
        });
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks);
}

export async function readUploadFile(request: Request, max: number) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!/^multipart\/form-data\s*;/i.test(contentType)) {
    throw Object.assign(new Error("请使用文件上传表单。"), { status: 415 });
  }
  const bytes = await boundedBody(request, max + 16384);
  const view = new Uint8Array(
    bytes.buffer as ArrayBuffer,
    bytes.byteOffset,
    bytes.byteLength,
  );
  const fields = await new Response(view, {
    headers: { "Content-Type": contentType },
  }).formData();
  const file = fields.get("file");
  if (!(file instanceof File) || file.size === 0) {
    throw Object.assign(new Error("请选择一个非空文件。"), { status: 400 });
  }
  if (file.size > max) {
    throw Object.assign(new Error(`文件不能超过 ${max / (1024 * 1024)} MB。`), {
      status: 413,
    });
  }
  return file;
}

function isSupportedImage(buffer: Buffer) {
  const start = buffer.subarray(0, 12);
  if (
    start.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ||
    start
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ||
    /^GIF8[79]a$/.test(start.toString("ascii", 0, 6)) ||
    (start.toString("ascii", 0, 4) === "RIFF" &&
      start.toString("ascii", 8, 12) === "WEBP")
  )
    return true;
  if (start.toString("ascii", 4, 8) !== "ftyp") return false;
  const brands = [
    "avif",
    "avis",
    "heic",
    "heix",
    "hevc",
    "hevx",
    "mif1",
    "msf1",
  ];
  const boxEnd = Math.min(buffer.readUInt32BE(0), buffer.length, 128);
  for (let offset = 8; offset + 4 <= boxEnd; offset += 4) {
    if (
      offset !== 12 &&
      brands.includes(buffer.toString("ascii", offset, offset + 4))
    )
      return true;
  }
  return false;
}

export function uploadMedia(request: Request, kind: string | null) {
  if (kind !== null && kind !== "pdf" && kind !== "image")
    throw new Error("上传文件类型无效。");
  return withUploadSlot(() => storeMedia(request, kind));
}

async function storeMedia(request: Request, kind: "pdf" | "image" | null) {
  const file = await readUploadFile(request, 16 * 1024 * 1024);
  const original = Buffer.from(await file.arrayBuffer());
  let output: Buffer;
  let ext: string;
  if (
    original.subarray(0, 5).toString() === "%PDF-" &&
    original.subarray(-2048).includes(Buffer.from("%%EOF"))
  ) {
    if (kind === "image") throw new Error("此处需要图片文件。");
    ext = "pdf";
    output = original;
  } else {
    if (kind === "pdf") throw new Error("此处需要公开版 PDF 文件。");
    try {
      // Limit the decoder selection before asking libvips to inspect the file.
      if (!isSupportedImage(original)) throw new Error();
      const img = sharp(original, { limitInputPixels: 40_000_000 });
      if (
        !["jpeg", "png", "webp", "gif", "avif", "heif"].includes(
          (await img.metadata()).format || "",
        )
      )
        throw new Error();
      output = await img
        .rotate()
        .resize({
          width: 2560,
          height: 2560,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 86 })
        .toBuffer();
      ext = "webp";
    } catch {
      throw new Error("请选择可读取的 JPG、PNG、WebP 等图片或 PDF 文件。");
    }
  }
  const dir = join(adminDataDir(), "uploads");
  const name = randomUUID() + "." + ext;
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, name), output, { flag: "wx", mode: 0o600 });
  return { url: "/media/" + name };
}
