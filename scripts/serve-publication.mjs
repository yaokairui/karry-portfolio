import send from "send";
import { cwd } from "node:process";
import { join } from "node:path";
import { activeSnapshotRoot } from "./admin-paths.mjs";

// Only public build output is served here. The original Node handler owns sessions and live routes.
export function servePublication(req, res, next, dev = false) {
  const original = req.url?.split("?")[0] || "/";
  let path;
  try {
    path = decodeURIComponent(original);
    if (
      !path.startsWith("/") ||
      path.includes("\\") ||
      path.includes("\0") ||
      /%2f/i.test(original) ||
      /(?:^|\/)\.{1,2}(?:\/|$)/.test(path)
    )
      throw new Error();
  } catch {
    res.writeHead(400, { "Cache-Control": "no-store" });
    return res.end();
  }
  if (
    /^\/(?:admin|media)(?:\/|$)|^\/(?:en|zh)\/guestbook(?:\/feed\.json)?\/?$/.test(
      path,
    )
  )
    return next();
  if (
    dev &&
    !/^\/(?:$|en(?:\/|$)|zh(?:\/|$)|work(?:\/|$)|_astro\/|resume\/|sitemap\.xml$|robots\.txt$)/.test(
      path,
    )
  )
    return next();
  let root;
  try {
    root = activeSnapshotRoot();
  } catch {
    res.writeHead(503, { "Cache-Control": "no-store" });
    return res.end();
  }
  if (root === cwd()) return next();
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD", "Cache-Control": "no-store" });
    return res.end();
  }
  const client = join(root, "dist", "client");
  const name = original.endsWith("/") ? original + "index.html" : original;
  function transmit(pathname, base, status, onMissing) {
    const stream = send(req, pathname, {
      root: base,
      dotfiles: "deny",
      index: ["index.html"],
      acceptRanges: status === 200,
    });
    stream.on("directory", () =>
      transmit(pathname + "/index.html", base, status, onMissing),
    );
    stream.on("error", (error) => {
      if (res.headersSent) {
        res.destroy();
        return;
      }
      if (error.status === 404) return onMissing();
      res.writeHead(error.status || 500, { "Cache-Control": "no-store" });
      res.end();
    });
    stream.on("headers", () => {
      res.statusCode = status;
      res.setHeader(
        "Cache-Control",
        status === 200 && path.startsWith("/_astro/")
          ? "public, max-age=31536000, immutable"
          : "no-cache",
      );
      res.setHeader("X-Content-Type-Options", "nosniff");
    });
    stream.pipe(res);
  }
  transmit(name, client, 200, () => {
    if (path.startsWith("/_astro/")) return next();
    const missing = () => {
      res.writeHead(404, { "Cache-Control": "no-store" });
      res.end();
    };
    const fallback = () => transmit("/404.html", client, 404, missing);
    if (/^\/en(?:\/|$)/.test(path))
      return transmit("/en/404/index.html", client, 404, fallback);
    return fallback();
  });
}
