import type { APIRoute } from "astro";
import { sections } from "../config/site";
import { locales, pageUrl } from "../i18n";
import { contentSections, publishedEntries } from "../lib/content";

export const GET: APIRoute = async ({ site }) => {
  const routes: string[] = [];
  if (site) {
    routes.push(
      ...locales.flatMap((locale) =>
        ["", ...sections].map((path) => pageUrl(locale, path)),
      ),
    );
    const entries = [
      ...(await publishedEntries("projects")),
      ...(await publishedEntries("posts")),
    ];
    for (const entry of entries) {
      const locale = locales.find((candidate) =>
        entry.id.startsWith(`${candidate}/`),
      );
      if (locale)
        routes.push(
          pageUrl(
            locale,
            `${contentSections[entry.collection]}/${entry.id.slice(locale.length + 1)}`,
          ),
        );
    }
  }
  const urls = site
    ? routes.map(
        (path) =>
          `<url><loc>${new URL(path, site).href.replaceAll("&", "&amp;")}</loc></url>`,
      )
    : [];
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls.join("") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
