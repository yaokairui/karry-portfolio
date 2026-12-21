import type { ContentEntry } from "../../lib/server/admin-content-types";

export type Collection = ContentEntry["collection"];
export type Locale = ContentEntry["locale"];
export type Release = {
  state: "building" | "published" | "failed" | "idle";
  message: string;
  id?: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function request<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...options });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    throw new ApiError(
      result?.error ||
        (response.status === 401
          ? "登录已过期，请在新标签页中重新登录，再回来保存。"
          : "请求失败，请检查网络连接后重试。"),
      response.status,
    );
  }
  return result;
}

export function postJson(data: unknown): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  };
}

export function contentUrl(
  collection: Collection,
  locale: Locale,
  slug?: string,
) {
  const query = new URLSearchParams({ collection, locale });
  if (slug) query.set("slug", slug);
  return "/admin/api/content/?" + query;
}

export async function uploadImage(file: File) {
  if (file.size > 16 * 1024 * 1024) throw new Error("图片超过 16 MB。");
  const form = new FormData();
  form.set("file", file);
  const { url } = await request<{ url: string }>(
    "/admin/api/upload/?kind=image",
    {
      method: "POST",
      body: form,
    },
  );
  return url;
}

export function messageOf(error: unknown) {
  return error instanceof Error ? error.message : "操作失败，请重试。";
}

export function newEntry(
  collection: Collection,
  locale: Locale,
  slug: string,
  title = "",
): ContentEntry {
  const now = new Date();
  const date = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  return {
    collection,
    locale,
    slug,
    title,
    description: "",
    bodyHtml: "",
    category: "",
    tags: [],
    repository: "",
    website: "",
    stack: [],
    status: "",
    order: null,
    year: collection === "projects" ? now.getFullYear() : null,
    cover: "",
    coverAlt: "",
    poster: "",
    inGallery: false,
    screenshots: [],
    publishedAt: date,
    featured: false,
    revision: "",
    published: false,
    hasDraft: false,
  };
}
