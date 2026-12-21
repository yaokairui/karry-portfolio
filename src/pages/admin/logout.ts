import type { APIRoute } from "astro";
import { logout } from "../../lib/server/admin-auth";
export const prerender = false;
export const POST: APIRoute = ({ request }) => logout(request);
