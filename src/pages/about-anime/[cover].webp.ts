import type { APIRoute } from "astro";
import { readAnimeCover } from "../../lib/about-anime-preview";

// The supplied artwork is for local previews. Keep it out of static exports.
export const prerender = false;
const loopback = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

export const GET: APIRoute = async ({ params, url, clientAddress }) => {
  if (
    !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname) ||
    !loopback.has(clientAddress)
  )
    return new Response(null, { status: 404 });
  const image = params.cover && (await readAnimeCover(params.cover));
  if (!image) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private, max-age=300",
    },
  });
};
