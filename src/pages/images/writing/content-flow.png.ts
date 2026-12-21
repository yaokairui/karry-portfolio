import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { APIRoute } from "astro";

export const GET: APIRoute = async () => {
  const bytes = await readFile(resolve("src/assets/blog/content-flow.png"));
  return new Response(new Uint8Array(bytes), {
    headers: { "Content-Type": "image/png" },
  });
};
