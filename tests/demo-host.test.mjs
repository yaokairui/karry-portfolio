import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { access, mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { createServer, request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { env } from "node:process";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import {
  createPreviewCapability,
  demoPublicUrl,
  serveDemoHost,
} from "../scripts/demo-host.mjs";

test("isolated host serves only published packages and authorized previews", async (t) => {
  const data = await mkdtemp(join(tmpdir(), "karry-demo-test-"));
  env.ADMIN_DATA_DIR = data;
  const server = createServer((req, res) => {
    serveDemoHost(req, res, () => res.end("portfolio service"));
  }).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const port = server.address().port;
  env.GUESTBOOK_SITE_ORIGIN = "http://127.0.0.1:" + port;
  env.DEMO_ORIGIN = "http://localhost:" + port;
  const privateId = "99999999-3333-4ccc-8000-111111111111";
  const publicId = "99999999-3333-4ccc-8000-222222222222";
  function get(path, demoHost = true, method = "GET", headers = {}) {
    return new Promise((resolve, reject) => {
      const sent = request(
        {
          hostname: "127.0.0.1",
          port,
          path,
          method,
          headers: {
            host: (demoHost ? "localhost:" : "127.0.0.1:") + port,
            ...headers,
          },
        },
        async (response) => {
          try {
            let body = "";
            for await (const chunk of response.setEncoding("utf8"))
              body += chunk;
            resolve({
              body,
              status: response.statusCode,
              headers: response.headers,
            });
          } catch (error) {
            reject(error);
          }
        },
      );
      sent.on("error", reject);
      sent.end();
    });
  }
  for (const [id, html] of [
    [privateId, "<h1>Private</h1>"],
    [publicId, "<h1>Published</h1>"],
  ]) {
    const files = join(data, "demo-packages", id, "files");
    await mkdir(join(files, "images"), { recursive: true });
    await writeFile(join(files, "index.html"), html);
    await writeFile(join(files, "draw.mjs"), "export const color = 'blue';");
  }
  const release = "99999999-3333-4ccc-8000-333333333333";
  const client = join(data, "releases", release, "dist", "client");
  await mkdir(client, { recursive: true });
  await writeFile(join(data, "current"), release);
  await writeFile(
    join(client, "demo-manifest.json"),
    JSON.stringify({ "zh/sketch": publicId }),
  );
  assert.equal(
    demoPublicUrl("zh", "sketch"),
    env.DEMO_ORIGIN + "/play/zh/sketch/index.html",
  );
  const published = await get("/play/zh/sketch/index.html");
  assert.equal(published.status, 200);
  assert.match(published.body, /Published/);
  assert.match(
    published.headers["content-security-policy"],
    /sandbox allow-scripts;/,
  );
  assert.match(
    published.headers["content-security-policy"],
    /script-src http:\/\/localhost:\d+\/play\/zh\/sketch\/ 'unsafe-inline'/,
  );
  assert.equal(published.headers["content-type"], "text/html; charset=utf-8");
  assert.equal(published.headers["cache-control"], "no-store");
  const module = await get("/play/zh/sketch/draw.mjs");
  assert.match(module.body, /export const/);
  assert.equal(module.headers["access-control-allow-origin"], "*");
  assert.equal(
    module.headers["content-type"],
    "text/javascript; charset=utf-8",
  );
  assert.equal((await get("/play/en/sketch/index.html")).status, 404);
  assert.equal((await get("/admin/login/")).status, 404);
  assert.equal(
    (await get("/admin/login/", true, "GET", { host: "localhost.:" + port }))
      .status,
    404,
  );
  assert.equal((await get("/admin/login/", false)).body, "portfolio service");
  const unavailableRange = await get(
    "/play/zh/sketch/index.html",
    true,
    "GET",
    {
      Range: "bytes=1000-",
    },
  );
  assert.equal(unavailableRange.status, 416);
  assert.equal(unavailableRange.headers["cache-control"], "no-store");
  assert.equal(
    (await get("/play/zh/sketch/index.html", true, "POST")).status,
    405,
  );
  const { URL } = globalThis;
  const previewDbPath = join(data, "demo-preview.sqlite");
  assert.equal(
    (await get("/preview/" + "1".repeat(64) + "/index.html")).status,
    404,
  );
  await assert.rejects(access(previewDbPath), { code: "ENOENT" });

  const tokenUrl = createPreviewCapability(privateId, env.DEMO_ORIGIN);
  const previewPath = new URL(tokenUrl).pathname;
  assert.match((await get(previewPath)).body, /Private/);
  assert.match(
    (await get(previewPath.replace("index.html", "draw.mjs"))).body,
    /export const/,
  );
  assert.equal(
    (await get("/preview/" + "1".repeat(64) + "/index.html")).status,
    404,
  );
  const db = new DatabaseSync(previewDbPath);
  const digest = createHash("sha256")
    .update(previewPath.split("/")[2])
    .digest("hex");
  assert.equal(
    db.prepare("SELECT token FROM demo_previews").get().token,
    digest,
  );
  db.exec("UPDATE demo_previews SET expires_at=0");
  db.close();
  assert.equal((await get(previewPath)).status, 404);
  await writeFile(join(client, "demo-manifest.json"), "{}");
  assert.equal((await get("/play/zh/sketch/index.html")).status, 404);
  env.GUESTBOOK_SITE_ORIGIN = "https://portfolio.example.com";
  env.DEMO_ORIGIN = "https://portfolio.example.com.";
  assert.equal(demoPublicUrl("en", "sketch"), null);
});
