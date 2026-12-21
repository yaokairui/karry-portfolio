import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { env } from "node:process";

const sessions = new Map<string, number>();
const failures = new Map<string, { count: number; until: number }>();
const lifetime = 12 * 60 * 60 * 1000;
const maxSessions = 16;
const failureWindow = 10 * 60 * 1000;
const maxTrackedAddresses = 512;
const digest = (value: string) => createHash("sha256").update(value).digest();
function siteOrigin(request: Request) {
  return (
    env.ADMIN_SITE_ORIGIN ||
    env.GUESTBOOK_SITE_ORIGIN ||
    new URL(request.url).origin
  );
}
function cookieName(request: Request) {
  return siteOrigin(request).startsWith("https:")
    ? "__Host-karry_admin"
    : "karry_admin";
}
function sessionId(request: Request) {
  const name = cookieName(request);
  const value = (request.headers.get("cookie") || "")
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(name + "="))
    ?.slice(name.length + 1);
  return value && /^[0-9a-f]{64}$/.test(value) ? value : "";
}
export function sameOrigin(request: Request) {
  return request.headers.get("origin") === siteOrigin(request);
}
export function authenticated(request: Request) {
  return configured() && (sessions.get(sessionId(request)) ?? 0) > Date.now();
}
export function adminGuard(request: Request, mutation = false) {
  if (!authenticated(request)) {
    const path = new URL(request.url).pathname;
    if (!path.includes("/api/") && request.method === "GET")
      return new Response(null, {
        status: 303,
        headers: { Location: "/admin/login/", "Cache-Control": "no-store" },
      });
    return Response.json(
      { error: "请重新登录。" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (mutation && !sameOrigin(request))
    return Response.json({ error: "请求来源无效。" }, { status: 403 });
}
export function configured() {
  return (env.ADMIN_PASSWORD?.length ?? 0) >= 12;
}
function cookie(request: Request, value: string, seconds: number) {
  const https = siteOrigin(request).startsWith("https:");
  return (
    cookieName(request) +
    "=" +
    value +
    "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" +
    seconds +
    (https ? "; Secure" : "")
  );
}
export function login(
  request: Request,
  password: string,
  address: string,
): Response {
  const now = Date.now();
  if (!configured())
    return new Response("管理员密码尚未配置。", { status: 503 });
  if (!sameOrigin(request))
    return new Response("请求来源无效。", { status: 403 });
  for (const [key, item] of failures)
    if (item.until <= now) failures.delete(key);
  const attempts = failures.get(address);
  if (
    (attempts?.count ?? 0) >= 8 ||
    (!attempts && failures.size >= maxTrackedAddresses)
  )
    return new Response("尝试次数过多，请稍后再试。", {
      status: 429,
      headers: {
        "Retry-After": String(
          Math.ceil(((attempts?.until ?? now + failureWindow) - now) / 1000),
        ),
      },
    });
  if (!timingSafeEqual(digest(password), digest(env.ADMIN_PASSWORD!))) {
    failures.set(address, {
      count: (attempts?.count ?? 0) + 1,
      until: attempts?.until ?? now + failureWindow,
    });
    return new Response("密码不正确。", { status: 401 });
  }
  failures.delete(address);
  for (const [key, expiry] of sessions) if (expiry <= now) sessions.delete(key);
  sessions.delete(sessionId(request));
  if (sessions.size >= maxSessions) {
    const oldest = sessions.keys().next().value;
    if (oldest) sessions.delete(oldest);
  }
  const token = randomBytes(32).toString("hex");
  sessions.set(token, now + lifetime);
  return new Response(null, {
    status: 303,
    headers: {
      "Set-Cookie": cookie(request, token, lifetime / 1000),
      Location: "/admin/",
      "Cache-Control": "no-store",
    },
  });
}
export function logout(request: Request) {
  const denied = adminGuard(request, true);
  if (denied) return denied;
  sessions.delete(sessionId(request));
  return new Response(null, {
    status: 303,
    headers: {
      "Set-Cookie": cookie(request, "", 0),
      Location: "/admin/login/",
      "Cache-Control": "no-store",
    },
  });
}
