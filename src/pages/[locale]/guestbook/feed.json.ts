import type { APIRoute } from "astro";
import {
  formErrorStatus,
  guestbookOriginAllowed,
  listEntries,
  submitEntry,
} from "../../../lib/server/guestbook";

export const prerender = false;

function json(body: unknown, status = 200) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (status === 429) headers.set("Retry-After", "30");
  return Response.json(body, { status, headers });
}

export const GET: APIRoute = ({ params }) => {
  if (params.locale !== "zh" && params.locale !== "en") return json(null, 404);
  try {
    return json({ entries: listEntries(null).entries.slice(0, 8) });
  } catch (error) {
    console.error("Guestbook feed read failed", error);
    return json({ error: "unavailable" }, 503);
  }
};

export const POST: APIRoute = async ({ params, request, clientAddress }) => {
  if (params.locale !== "zh" && params.locale !== "en") return json(null, 404);
  if (!guestbookOriginAllowed(request))
    return json({ error: "forbidden" }, 403);
  const result = await submitEntry(request, clientAddress);
  if (result.error)
    return json({ error: result.error }, formErrorStatus[result.error]);
  return json({ entry: result.entry ?? null }, 201);
};
