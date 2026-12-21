import assert from "node:assert/strict";
import { URLSearchParams } from "node:url";
const { FormData, Blob } = globalThis;
import test from "node:test";
import { mkdtemp } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { env } from "node:process";
import { createServer } from "node:http";
import { once } from "node:events";
import { randomUUID } from "node:crypto";

test("admin session, draft isolation, uploads and visual content editing", async (t) => {
  env.ADMIN_DATA_DIR = await mkdtemp(join(tmpdir(), "karry-admin-test-"));
  env.GUESTBOOK_DB_PATH = ":memory:";
  env.ADMIN_PASSWORD = randomUUID();
  env.ASTRO_NODE_AUTOSTART = "disabled";
  const { handler } = await import("../dist/server/entry.mjs");
  const server = createServer(handler).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const origin = "http://127.0.0.1:" + server.address().port;
  const fetch = globalThis.fetch;
  const endpoint = "/admin/api/content/?collection=posts&locale=zh";
  const anonymous = await fetch(origin + endpoint);
  assert.equal(anonymous.status, 401);
  assert.equal(anonymous.headers.get("cache-control"), "private, no-store");
  assert.equal(anonymous.headers.get("x-frame-options"), "SAMEORIGIN");
  assert.equal(anonymous.headers.get("referrer-policy"), "same-origin");
  const login = await fetch(origin + "/admin/login/", {
    method: "POST",
    body: new URLSearchParams({ password: env.ADMIN_PASSWORD }),
    headers: { Origin: origin },
    redirect: "manual",
  });
  assert.equal(login.status, 303);
  assert.match(login.headers.get("set-cookie"), /; HttpOnly; SameSite=Strict/);
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const headers = { Cookie: cookie, Origin: origin };
  const privateRequest = (path, options = {}) =>
    fetch(origin + path, {
      ...options,
      headers: { ...headers, ...options.headers },
    });
  assert.equal((await privateRequest("/admin/site/")).status, 200);
  const entries = await (await privateRequest(endpoint)).json();
  assert.ok(entries.items.length > 0);
  const source = await (
    await privateRequest(endpoint + "&slug=" + entries.items[0].slug)
  ).json();
  assert.ok(source.entry.bodyHtml);
  const draft = {
    ...source.entry,
    slug: "test-draft",
    title: "测试草稿",
    revision: "",
    bodyHtml: "<p>正文</p>",
  };
  const post = (value) => ({
    method: "POST",
    body: JSON.stringify(value),
    headers: { "Content-Type": "application/json" },
  });
  assert.equal(
    (
      await privateRequest("/admin/api/content/", {
        ...post(draft),
        headers: {
          Origin: "http://different.invalid",
          "Content-Type": "application/json",
        },
      })
    ).status,
    403,
  );
  const saved = await privateRequest("/admin/api/content/", post(draft));
  assert.equal(saved.status, 200, await saved.clone().text());
  const record = (await saved.json()).entry;
  assert.equal(record.title, draft.title);
  const previewPath =
    "/admin/preview/?collection=posts&locale=zh&slug=test-draft";
  assert.equal(
    (await fetch(origin + previewPath, { redirect: "manual" })).status,
    303,
  );
  const preview = await privateRequest(previewPath);
  assert.equal(preview.status, 200);
  assert.match(preview.headers.get("cache-control"), /no-store/);
  assert.equal(preview.headers.get("referrer-policy"), "no-referrer");
  const previewHtml = await preview.text();
  assert.match(previewHtml, /data-reading-body/);
  assert.match(previewHtml, /<p>正文<\/p>/);
  for (const slug of ["con", "a".repeat(101)]) {
    const invalidDraft = await privateRequest(
      "/admin/api/content/",
      post({ ...draft, slug }),
    );
    assert.equal(invalidDraft.status, 400);
    const invalidPreview = await privateRequest(
      "/admin/preview/?collection=posts&locale=zh&slug=" + slug,
    );
    assert.equal(invalidPreview.status, 400);
  }
  const legacy = (
    await (
      await privateRequest(endpoint + "&slug=astro-content-workflow")
    ).json()
  ).entry;
  assert.match(
    legacy.bodyHtml,
    /<img src="\/images\/writing\/content-flow.png"/,
  );
  assert.match(legacy.bodyHtml, /<table>/);
  assert.match(legacy.bodyHtml, /<pre><code>/);
  assert.doesNotMatch(legacy.bodyHtml, /import diagram/);
  assert.ok(record.revision);
  assert.equal(
    (await privateRequest("/admin/api/content/", post(draft))).status,
    409,
  );
  assert.equal((await fetch(origin + "/zh/writing/test-draft/")).status, 404);
  const file = new FormData();
  file.set(
    "file",
    new Blob(["%PDF-1.4\nfixture\n%%EOF"], { type: "application/pdf" }),
    "fixture.pdf",
  );
  const wrongKind = await privateRequest("/admin/api/upload/?kind=image", {
    method: "POST",
    body: file,
  });
  assert.equal(wrongKind.status, 400);
  assert.equal(existsSync(join(env.ADMIN_DATA_DIR, "uploads")), false);
  const uploaded = await privateRequest("/admin/api/upload/", {
    method: "POST",
    body: file,
  });
  assert.equal(uploaded.status, 201, await uploaded.clone().text());
  const { url } = await uploaded.json();
  assert.equal((await fetch(origin + url)).status, 404);
  assert.equal((await privateRequest(url)).status, 200);
  const site = "/admin/site/";
  const sitePage = async (tab) =>
    (await privateRequest(site + "?tab=" + tab)).text();
  const siteRevision = async (tab) => {
    const html = await sitePage(tab);
    return html.match(/name="revision" value="([a-f0-9]+)"/)?.[1];
  };
  const formPost = (path, data) =>
    privateRequest(path, {
      method: "POST",
      redirect: "manual",
      body: new URLSearchParams(data),
    });
  const note = await formPost("/zh/guestbook/feed.json", {
    nickname: "访客",
    message: "一条公开留言",
  });
  const {
    entry: { id },
  } = await note.json();
  const publicFeed = async () =>
    (await (await fetch(origin + "/en/guestbook/feed.json")).json()).entries;
  assert.equal((await publicFeed())[0].id, id);
  assert.equal((await formPost(site, { action: "hide", id })).status, 303);
  assert.equal((await publicFeed()).length, 0);
  assert.match(await sitePage("guestbook"), /一条公开留言/);
  assert.equal((await formPost(site, { action: "restore", id })).status, 303);
  assert.equal((await publicFeed())[0].id, id);
  const revision = await siteRevision("resume");
  assert.ok(revision);
  const resume = { revision, locale: "zh", action: "resume", pdf: url };
  assert.equal((await formPost(site, resume)).status, 303);
  assert.equal((await formPost(site, resume)).status, 400);
  assert.equal((await fetch(origin + "/resume/karry.pdf")).status, 404);
  const about = {
    revision: await siteRevision("about"),
    locale: "zh",
    action: "story",
    id: "games",
    title: "更新后的故事",
    label: "阅读",
    body: "第一段\n第二段",
  };
  assert.equal((await formPost(site, about)).status, 303);
  assert.match(await sitePage("about"), /更新后的故事/);
  assert.doesNotMatch(
    await (await fetch(origin + "/zh/about/")).text(),
    /更新后的故事/,
  );
  const loggedOut = await privateRequest("/admin/logout/", {
    method: "POST",
    redirect: "manual",
  });
  assert.equal(loggedOut.status, 303);
  assert.equal((await privateRequest(endpoint)).status, 401);

  const signIn = () =>
    fetch(origin + "/admin/login/", {
      method: "POST",
      body: new URLSearchParams({ password: "invalid" }),
      headers: { Origin: origin },
      redirect: "manual",
    });
  for (let attempt = 0; attempt < 8; attempt++)
    assert.equal((await signIn()).status, 401);
  const limited = await signIn();
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get("retry-after")) > 0);
});
