import type { APIRoute } from "astro";
import { adminGuard } from "../../../lib/server/admin-auth";
import { boundedBody, uploadMedia } from "../../../lib/server/admin-media";
import {
  listContent,
  readContent,
  saveContent,
} from "../../../lib/server/admin-content";
import {
  getPublicationStatus,
  startPublication,
} from "../../../lib/server/admin-publish";
export const prerender = false;
function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
export const ALL: APIRoute = async ({ request, params, url }) => {
  const post = request.method === "POST";
  const denied = adminGuard(request, post);
  if (denied) return denied;
  try {
    if (params.action === "status" && request.method === "GET")
      return json(getPublicationStatus());
    if (params.action === "upload" && post)
      return json(
        await uploadMedia(request, url.searchParams.get("kind")),
        201,
      );
    if (params.action === "content" && request.method === "GET") {
      const collection = url.searchParams.get("collection"),
        locale = url.searchParams.get("locale"),
        slug = url.searchParams.get("slug");
      if (
        (collection !== "posts" && collection !== "projects") ||
        (locale !== "zh" && locale !== "en")
      )
        return json({ error: "无效的内容类型或语言。" }, 400);
      if (!slug) return json({ items: listContent(collection, locale) });
      const entry = readContent(collection, locale, slug);
      return entry ? json({ entry }) : json({ error: "内容不存在。" }, 404);
    }
    if (post && ["publish", "content"].includes(params.action || "")) {
      const data = JSON.parse(
        (await boundedBody(request, 2 * 1024 * 1024)).toString(),
      );
      return params.action === "content"
        ? json({ entry: saveContent(data) })
        : json(startPublication(data), 202);
    }
    return json({ error: "找不到这个接口。" }, 404);
  } catch (error) {
    const status =
      error && typeof error === "object" && "status" in error
        ? Number(error.status)
        : 400;
    return json(
      { error: error instanceof Error ? error.message : "请求失败。" },
      status >= 400 && status <= 599 ? status : 400,
    );
  }
};
