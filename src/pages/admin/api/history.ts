import type { APIRoute } from "astro";
import { adminGuard } from "../../../lib/server/admin-auth";
import { listContentHistory } from "../../../lib/server/content-history";

export const prerender = false;
export const GET: APIRoute = ({ request, url }) => {
  const denied = adminGuard(request);
  if (denied) return denied;
  const { searchParams } = url;
  const collection = searchParams.get("collection");
  const locale = searchParams.get("locale");
  const slug = searchParams.get("slug");
  const headers = { "Cache-Control": "private, no-store" };
  if (
    (collection !== "projects" && collection !== "posts") ||
    (locale !== "zh" && locale !== "en") ||
    !slug
  )
    return Response.json({ error: "内容地址无效。" }, { status: 400, headers });
  try {
    return Response.json(listContentHistory({ collection, locale, slug }), {
      headers,
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      error.status === 400
    )
      return Response.json(
        { error: "内容地址无效。" },
        { status: 400, headers },
      );
    console.error("History read failed", error);
    return Response.json(
      { error: "目前无法读取版本历史。" },
      { status: 500, headers },
    );
  }
};
