export type ContentCollection = "projects" | "posts";
export type ContentLocale = "zh" | "en";

export function isContentSlug(value: string) {
  return (
    value.length <= 100 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) &&
    !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(value)
  );
}

export interface ContentSummary {
  collection: ContentCollection;
  locale: ContentLocale;
  slug: string;
  title: string;
  published: boolean;
  hasDraft: boolean;
  revision: string;
}

export interface ContentEntry extends ContentSummary {
  demoPackage?: { id: string; name: string } | null;
  description: string;
  bodyHtml: string;
  category: string;
  tags: string[];
  repository: string;
  website: string;
  stack: string[];
  status: string;
  order: number | null;
  year: number | null;
  cover: string;
  coverAlt: string;
  poster: string;
  inGallery: boolean;
  screenshots: { file: string; alt: string; caption: string }[];
  publishedAt: string;
  featured: boolean;
}
