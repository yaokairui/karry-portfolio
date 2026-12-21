import { createHash, randomBytes } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import { join, extname } from "node:path";
import { env } from "node:process";
import { DatabaseSync } from "node:sqlite";
import { URL } from "node:url";
import send from "send";
import { activeSnapshotRoot, adminDataDir } from "./admin-paths.mjs";

export const packageIdPattern =
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const previewTokenPattern = /^[a-f0-9]{64}$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const previewDuration = 15 * 60 * 1000;
const mediaTypes = new Map(
  Object.entries({
    ".html": "text/html; charset=utf-8",
    ".htm": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json",
    ".txt": "text/plain; charset=utf-8",
    ".wasm": "application/wasm",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".avif": "image/avif",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".otf": "font/otf",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".ogg": "audio/ogg",
    ".oga": "audio/ogg",
    ".mp4": "video/mp4",
    ".ogv": "video/ogg",
    ".webm": "video/webm",
  }),
);

export function demoMediaType(asset) {
  return mediaTypes.get(extname(asset).toLowerCase());
}

export function validDemoPath(path) {
  return (
    path.length <= 350 &&
    path
      .split("/")
      .every(
        (segment) =>
          segment.length > 0 &&
          segment.length <= 110 &&
          !segment.startsWith(".") &&
          !/[. ]$/.test(segment) &&
          !/[<>:"\\|?*#%\p{Cc}\p{Cf}]/u.test(segment) &&
          !/^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(
            segment,
          ),
      )
  );
}

function parseOrigin(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.pathname !== "/"
    )
      return null;
    return url;
  } catch {
    return null;
  }
}

const loopback = (hostname) =>
  hostname === "localhost" || hostname === "127.0.0.1";
const dnsName = (url) => url?.hostname.replace(/\.$/, "");
export function demoOrigins() {
  const demo = parseOrigin(env.DEMO_ORIGIN);
  const main = parseOrigin(env.ADMIN_SITE_ORIGIN || env.GUESTBOOK_SITE_ORIGIN);
  const publicSite = parseOrigin(env.GUESTBOOK_SITE_ORIGIN);
  if (
    !main ||
    !demo ||
    dnsName(main) === dnsName(demo) ||
    dnsName(publicSite) === dnsName(demo)
  )
    return null;
  if (
    !(main.protocol === "https:" && demo.protocol === "https:") &&
    !(
      main.protocol === "http:" &&
      demo.protocol === "http:" &&
      loopback(main.hostname) &&
      loopback(demo.hostname)
    )
  )
    return null;
  return { main, demo, publicSite };
}

export function demoPublicUrl(locale, slug) {
  const origins = demoOrigins();
  return origins &&
    (locale === "zh" || locale === "en") &&
    typeof slug === "string" &&
    slug.length <= 100 &&
    slugPattern.test(slug)
    ? new URL("/play/" + locale + "/" + slug + "/index.html", origins.demo).href
    : null;
}

export function demoStorage() {
  return join(adminDataDir(), "demo-packages");
}

function previewDatabase() {
  const directory = adminDataDir();
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const database = new DatabaseSync(join(directory, "demo-preview.sqlite"));
  database.exec(`
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS demo_previews (
      token TEXT PRIMARY KEY,
      package_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );
  `);
  return database;
}

const previewTokenHash = (token) =>
  createHash("sha256").update(token).digest("hex");

export function createPreviewCapability(id, origin) {
  const token = randomBytes(32).toString("hex");
  const now = Date.now();
  const database = previewDatabase();
  try {
    database
      .prepare("DELETE FROM demo_previews WHERE expires_at <= ?")
      .run(now);
    database
      .prepare("INSERT INTO demo_previews VALUES (?, ?, ?)")
      .run(previewTokenHash(token), id, now + previewDuration);
  } finally {
    database.close();
  }
  return new URL("/preview/" + token + "/index.html", origin).href;
}

function previewPackage(token) {
  const database = new DatabaseSync(
    join(adminDataDir(), "demo-preview.sqlite"),
    {
      readOnly: true,
    },
  );
  try {
    return database
      .prepare(
        "SELECT package_id FROM demo_previews WHERE token = ? AND expires_at > ?",
      )
      .get(previewTokenHash(token), Date.now())?.package_id;
  } finally {
    database.close();
  }
}

function publishedPackage(locale, slug) {
  try {
    const manifest = JSON.parse(
      readFileSync(
        join(activeSnapshotRoot(), "dist", "client", "demo-manifest.json"),
        "utf8",
      ),
    );
    return manifest[locale + "/" + slug];
  } catch {
    return undefined;
  }
}

function responseHeaders(res, origins, scope) {
  const resource = origins.demo.origin + scope + "/";
  const ancestors = new Set(
    [origins.main.origin, origins.publicSite?.origin].filter(Boolean),
  );
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.setHeader(
    "Content-Security-Policy",
    [
      "sandbox allow-scripts",
      "default-src 'none'",
      "script-src " + resource + " 'unsafe-inline' 'wasm-unsafe-eval'",
      "style-src " + resource + " 'unsafe-inline'",
      "img-src " + resource + " data: blob:",
      "font-src " + resource + " data:",
      "media-src " + resource + " blob:",
      "connect-src " + resource,
      "base-uri 'none'",
      "form-action 'none'",
      "frame-ancestors " + [...ancestors].join(" "),
    ].join("; "),
  );
}

// This middleware owns the entire demo host. Uploaded files never reach Astro.
export function serveDemoHost(req, res, next) {
  const configured = parseOrigin(env.DEMO_ORIGIN);
  const main = parseOrigin(env.ADMIN_SITE_ORIGIN || env.GUESTBOOK_SITE_ORIGIN);
  const publicSite = parseOrigin(env.GUESTBOOK_SITE_ORIGIN);
  if (
    !configured ||
    dnsName(configured) === dnsName(main) ||
    dnsName(configured) === dnsName(publicSite)
  )
    return next();
  let host;
  try {
    host = new URL(configured.protocol + "//" + req.headers.host);
  } catch {
    return next();
  }
  if (dnsName(host) !== dnsName(configured)) return next();
  const notFound = () => {
    res.writeHead(404, {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end("Not found");
  };
  const origins = demoOrigins();
  if (!origins || origins.demo.host !== host.host) return notFound();
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD", "Cache-Control": "no-store" });
    return res.end();
  }
  const path = (req.url || "").split("?")[0];
  const publicRoute = /^\/play\/(zh|en)\/([a-z0-9-]{1,100})\/(.*)$/.exec(path);
  const privateRoute = /^\/preview\/([a-f0-9]{64})\/(.*)$/.exec(path);
  if (!publicRoute && !privateRoute) return notFound();
  let scope, id, asset;
  try {
    if (publicRoute) {
      const [, locale, slug, filename] = publicRoute;
      if (!slugPattern.test(slug)) return notFound();
      scope = "/play/" + locale + "/" + slug;
      id = publishedPackage(locale, slug);
      asset = filename;
    } else {
      const [, token, filename] = privateRoute;
      if (!previewTokenPattern.test(token)) return notFound();
      scope = "/preview/" + token;
      id = previewPackage(token);
      asset = filename;
    }
    asset = asset
      ? asset
          .split("/")
          .map((segment) => {
            const value = decodeURIComponent(segment);
            if (value.includes("/")) throw new Error("Invalid segment");
            return value;
          })
          .join("/")
      : "index.html";
  } catch {
    return notFound();
  }
  const type = validDemoPath(asset) && demoMediaType(asset);
  if (!type || typeof id !== "string" || !packageIdPattern.test(id))
    return notFound();
  const relative = "/" + asset.split("/").map(encodeURIComponent).join("/");
  const file = send(req, relative, {
    root: join(demoStorage(), id, "files"),
    dotfiles: "deny",
    index: false,
    cacheControl: false,
    etag: false,
    lastModified: false,
  });
  file.on("directory", notFound);
  file.on("error", (error) => {
    if (res.headersSent) res.destroy();
    else if (error.status === 416 || error.status === 412) {
      res.writeHead(error.status, { "Cache-Control": "no-store" });
      res.end();
    } else notFound();
  });
  file.on("headers", () => {
    responseHeaders(res, origins, scope);
    res.setHeader("Content-Type", type);
  });
  file.pipe(res);
}
