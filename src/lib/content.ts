import { getCollection } from "astro:content";

export const contentSections = { projects: "work", posts: "writing" } as const;

export async function publishedEntries(
  collection: keyof typeof contentSections,
) {
  return getCollection(collection, (entry) => !entry.data.draft);
}
