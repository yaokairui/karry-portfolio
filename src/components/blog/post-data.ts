import { getCollection, type CollectionEntry } from "astro:content";
import { languages, pageUrl, type Locale } from "../../i18n";

export async function listPosts(
  locale: Locale,
): Promise<CollectionEntry<"posts">[]> {
  return (
    await getCollection(
      "posts",
      ({ id, data }) => id.startsWith(`${locale}/`) && !data.draft,
    )
  ).sort(
    (first, second) =>
      second.data.publishedAt.getTime() - first.data.publishedAt.getTime(),
  );
}

export function postUrl(locale: Locale, id: string) {
  return pageUrl(locale, `writing/${id.slice(locale.length + 1)}`);
}

export function postDate(locale: Locale, date: Date) {
  return new Intl.DateTimeFormat(languages[locale].tag, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}
