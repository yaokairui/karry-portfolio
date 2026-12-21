import type { APIRoute } from "astro";
import { site as config } from "../config/site";

export const GET: APIRoute = ({ site }) => {
  const indexable = Boolean(config.indexable && site);
  const rules = indexable
    ? `User-agent: *\nAllow: /\nSitemap: ${new URL("sitemap.xml", site)}\n`
    : "User-agent: *\nDisallow: /\n";
  return new Response(rules, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
