import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

// The demo host resolves stable project URLs against the active static release.
export const GET: APIRoute = async () => {
  const projects = await getCollection("projects", ({ data }) => !data.draft);
  return Response.json(
    Object.fromEntries(
      projects.flatMap(({ id, data }) =>
        data.demoPackage ? [[id, data.demoPackage.id]] : [],
      ),
    ),
  );
};
