import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { access, mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { env } from "node:process";
import { DatabaseSync } from "node:sqlite";
import { setTimeout } from "node:timers/promises";
import { URL, URLSearchParams } from "node:url";
import test from "node:test";
import { servePublication } from "../scripts/serve-publication.mjs";

const { Blob, FormData, fetch } = globalThis;

test("the active snapshot owns static requests and preserves HTTP status", async (t) => {
  const data = await mkdtemp(join(tmpdir(), "karry-publication-routes-"));
  const previous = env.ADMIN_DATA_DIR;
  env.ADMIN_DATA_DIR = data;
  t.after(() => {
    if (previous === undefined) delete env.ADMIN_DATA_DIR;
    else env.ADMIN_DATA_DIR = previous;
  });
  const id = randomUUID();
  const client = join(data, "releases", id, "dist", "client");
  await mkdir(join(client, "en", "404"), { recursive: true });
  await mkdir(join(client, "_astro"));
  await writeFile(join(client, "en", "404", "index.html"), "Page not found");
  await writeFile(join(client, "_astro", "sample.css"), "body {}");
  await writeFile(join(data, "current"), id);
  const server = createServer((req, res) =>
    servePublication(req, res, () => res.end("original handler")),
  ).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const origin = "http://127.0.0.1:" + server.address().port;
  const missing = await fetch(origin + "/en/writing/missing/");
  assert.equal(missing.status, 404);
  assert.equal(await missing.text(), "Page not found");
  const unsupported = await fetch(origin + "/en/writing/", { method: "POST" });
  assert.equal(unsupported.status, 405);
  assert.equal(unsupported.headers.get("allow"), "GET, HEAD");
  const live = await fetch(origin + "/en/guestbook/", { method: "POST" });
  assert.equal(await live.text(), "original handler");
  const outOfRange = await fetch(origin + "/_astro/sample.css", {
    headers: { Range: "bytes=100-" },
  });
  assert.equal(outOfRange.status, 416);
  assert.equal(outOfRange.headers.get("cache-control"), "no-store");
  await writeFile(join(data, "current"), "");
  assert.equal((await fetch(origin + "/zh/")).status, 503);
  await writeFile(join(data, "current"), randomUUID());
  assert.equal((await fetch(origin + "/zh/")).status, 503);
  await writeFile(join(data, "current"), id);
  assert.equal((await fetch(origin + "/_astro/sample.css")).status, 200);
});

test(
  "content history restores the legacy page and preserves a pending draft",
  { timeout: 180_000 },
  async (t) => {
    env.ASTRO_NODE_AUTOSTART = "disabled";
    env.ADMIN_DATA_DIR = await mkdtemp(join(tmpdir(), "karry-history-test-"));
    env.ADMIN_PASSWORD = randomUUID();
    const { handler } = await import("../dist/server/entry.mjs");
    const server = createServer((request, response) =>
      servePublication(request, response, () => handler(request, response)),
    ).listen(0, "127.0.0.1");
    await once(server, "listening");
    t.after(() => server.close());
    const origin = "http://127.0.0.1:" + server.address().port;
    env.ADMIN_SITE_ORIGIN = origin;
    const slug = "astro-content-workflow";
    const query = "?collection=posts&locale=zh&slug=" + slug;
    const content = "/admin/api/content/" + query;
    const history = "/admin/api/history/" + query;
    const preview = "/admin/preview/" + query;
    const live = "/zh/writing/" + slug + "/";
    const english = "/en/writing/" + slug + "/";
    const login = await fetch(origin + "/admin/login/", {
      method: "POST",
      redirect: "manual",
      headers: { Origin: origin },
      body: new URLSearchParams({ password: env.ADMIN_PASSWORD }),
    });
    assert.equal(login.status, 303);
    const cookie = login.headers.get("set-cookie").split(";")[0];
    const get = (url) => fetch(origin + url, { headers: { Cookie: cookie } });
    const post = (url, value) =>
      fetch(origin + url, {
        method: "POST",
        headers: {
          Origin: origin,
          Cookie: cookie,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(value),
      });
    const text = async (url) => (await fetch(origin + url)).text();
    const article = (html) =>
      html.match(
        /<article[^>]*data-reading-body[^>]*>[\s\S]*?<\/article>/,
      )?.[0];
    const historyState = async () => (await get(history)).json();
    const save = async (entry) => {
      const response = await post("/admin/api/content/", entry);
      assert.equal(response.status, 200, await response.clone().text());
      return (await response.json()).entry;
    };
    const publish = async (
      { collection, locale, slug, revision },
      action,
      options = {},
    ) => {
      const response = await post("/admin/api/publish/", {
        kind: "content",
        collection,
        locale,
        slug,
        revision,
        action,
        ...options,
      });
      assert.equal(response.status, 202, await response.clone().text());
      const { id } = await response.json();
      for (let attempt = 0; attempt < 200; attempt++) {
        const result = await (await get("/admin/api/status/")).json();
        if (result.id === id && result.state !== "building") return result;
        await setTimeout(400);
      }
      assert.fail("Timed out waiting for publication");
    };
    assert.equal((await fetch(origin + history)).status, 401);
    const baseline = await historyState();
    assert.equal(baseline.versions[0].action, "baseline");
    assert.equal(baseline.versions[0].current, true);
    assert.equal(baseline.versions[0].createdAt, null);
    const legacy = (await (await get(content)).json()).entry;
    const before = article(await text(english));
    assert.ok(before);

    const occupied = new DatabaseSync(
      join(env.ADMIN_DATA_DIR, "publication-lock.sqlite"),
    );
    occupied.exec("BEGIN EXCLUSIVE");
    try {
      const concurrent = await post("/admin/api/publish/", {
        kind: "content",
        collection: legacy.collection,
        locale: legacy.locale,
        slug: legacy.slug,
        revision: legacy.revision,
        action: "publish",
      });
      assert.equal(concurrent.status, 409);
    } finally {
      occupied.close();
    }

    const invalid = await save({ ...legacy, bodyHtml: "" });
    const failed = await publish(invalid, "publish");
    assert.equal(failed.state, "failed");
    await assert.rejects(
      access(join(env.ADMIN_DATA_DIR, "releases", failed.id)),
      { code: "ENOENT" },
    );
    assert.deepEqual(await historyState(), baseline);
    assert.match(await text(live), /让 Astro 网站更容易发布/);

    const file = new Blob(
      [
        await readFile(
          new URL("../src/assets/blog/content-flow.png", import.meta.url),
        ),
      ],
      {
        type: "image/png",
      },
    );
    const form = new FormData();
    form.set("file", file, "diagram.png");
    const uploaded = await fetch(origin + "/admin/api/upload/", {
      method: "POST",
      headers: { Origin: origin, Cookie: cookie },
      body: form,
    });
    assert.equal(uploaded.status, 201, await uploaded.clone().text());
    const uploadedPath = (await uploaded.json()).url;
    assert.equal((await fetch(origin + uploadedPath)).status, 404);
    const samplePath = "/media/" + randomUUID() + ".webp";
    const first = await save({
      ...invalid,
      title: "历史测试版",
      bodyHtml: `<p>历史版本正文。示例路径 <code>${samplePath}</code></p><p><img src="${uploadedPath}" alt="正式配图"></p>`,
    });
    const published = await publish(first, "publish");
    assert.equal(published.state, "published", published.message);
    const historyAfterPublish = await historyState();
    assert.equal(historyAfterPublish.head, published.id);
    assert.deepEqual(
      historyAfterPublish.versions.map((version) => version.action),
      ["publish", "baseline"],
    );
    assert.match(await text(live), /历史版本正文/);
    assert.equal((await fetch(origin + uploadedPath)).status, 200);
    const baselinePreview = await get(preview + "&version=" + baseline.head);
    assert.equal(baselinePreview.status, 200);
    assert.match(await baselinePreview.text(), /让 Astro 网站更容易发布/);
    assert.equal((await get(preview + "&version=missing")).status, 404);

    const pending = await save({ ...first, title: "需要保留的草稿" });
    const rejected = await post("/admin/api/publish/", {
      kind: "content",
      collection: "posts",
      locale: "zh",
      slug,
      action: "restore",
      revision: pending.revision,
      version: baseline.head,
      head: baseline.head,
    });
    assert.equal(rejected.status, 409);
    const restored = await publish(pending, "restore", {
      version: baseline.head,
      head: published.id,
    });
    assert.equal(restored.state, "published", restored.message);
    const updatedHistory = await historyState();
    assert.equal(updatedHistory.head, restored.id);
    assert.equal(updatedHistory.versions[0].restoredFrom, baseline.head);
    assert.equal(updatedHistory.versions[0].action, "restore");
    const restoredHtml = await text(live);
    assert.match(restoredHtml, /让 Astro 网站更容易发布/);
    assert.match(restoredHtml, /content-flow\..*png/);
    assert.equal((await fetch(origin + uploadedPath)).status, 404);
    assert.equal(article(await text(english)), before);
    const { entry: after } = await (await get(content)).json();
    assert.equal(after.hasDraft, true);
    assert.equal(after.revision, pending.revision);
    assert.equal(after.title, pending.title);
  },
);
