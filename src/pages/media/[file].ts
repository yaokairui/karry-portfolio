import type { APIRoute } from "astro";
import { open } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";
import { adminDataDir, activeSnapshotRoot } from "../../lib/server/admin-paths";
import { authenticated } from "../../lib/server/admin-auth";
import { mediaFilename } from "../../lib/server/admin-media";
export const prerender = false;

async function openMedia(path: string) {
  const file = await open(path, "r").catch(() => null);
  if (!file) return null;
  try {
    const metadata = await file.stat();
    if (metadata.isFile()) return { file, size: metadata.size };
  } catch {
    // Treat missing media consistently if storage changed while opening it.
  }
  await file.close();
  return null;
}

const serveMedia: APIRoute = async ({ request, params }) => {
  const name = params.file ?? "";
  if (!mediaFilename.test(name)) return new Response(null, { status: 404 });
  const publicFile = join(
    activeSnapshotRoot(),
    "dist",
    "client",
    "media",
    name,
  );
  const published = await openMedia(publicFile);
  const media =
    published ??
    (authenticated(request)
      ? await openMedia(join(adminDataDir(), "uploads", name))
      : null);
  if (!media)
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  const { file, size } = media;
  let body: ReadableStream<Uint8Array> | null = null;
  if (request.method === "HEAD") await file.close();
  else
    body = Readable.toWeb(
      file.createReadStream(),
    ) as ReadableStream<Uint8Array>;
  return new Response(body, {
    headers: {
      "Content-Type": name.endsWith(".pdf") ? "application/pdf" : "image/webp",
      "Content-Length": String(size),
      "Cache-Control": published
        ? "public, max-age=0, must-revalidate"
        : "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox",
    },
  });
};

export const GET = serveMedia;
export const HEAD = serveMedia;
