import type { APIRoute } from "astro";
import { adminGuard } from "../../../lib/server/admin-auth";
import { boundedBody } from "../../../lib/server/admin-media";
import { createDemoPreviewUrl } from "../../../lib/server/demo-packages";

export const prerender = false;
export const POST: APIRoute = async ({ request }) => {
  const denied = adminGuard(request, true);
  if (denied) return denied;
  const headers = { "Cache-Control": "no-store" };
  try {
    const { id } = JSON.parse(
      (await boundedBody(request, 4096)).toString("utf8"),
    );
    return Response.json({ url: createDemoPreviewUrl(id) }, { headers });
  } catch (error) {
    const known =
      error instanceof Error &&
      "status" in error &&
      typeof error.status === "number";
    return Response.json(
      {
        error: known ? error.message : "无法打开试玩预览。",
      },
      { status: known ? Number(error.status) : 400, headers },
    );
  }
};
