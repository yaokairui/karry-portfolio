import type { APIRoute } from "astro";
import { adminGuard } from "../../../lib/server/admin-auth";
import { uploadDemoPackage } from "../../../lib/server/demo-packages";

export const prerender = false;
export const POST: APIRoute = async ({ request }) => {
  const denied = adminGuard(request, true);
  if (denied) return denied;
  const headers = { "Cache-Control": "no-store" };
  try {
    return Response.json(
      { package: await uploadDemoPackage(request) },
      { status: 201, headers },
    );
  } catch (error) {
    const known =
      error instanceof Error &&
      "status" in error &&
      typeof error.status === "number";
    return Response.json(
      {
        error: known ? error.message : "无法读取试玩文件。",
      },
      { status: known ? Number(error.status) : 400, headers },
    );
  }
};
