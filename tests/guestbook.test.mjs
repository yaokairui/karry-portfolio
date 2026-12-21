import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { env } from "node:process";
import test from "node:test";
import { URLSearchParams } from "node:url";

const { fetch } = globalThis;

test("the built guestbook accepts valid notes and shares them across locales", async (t) => {
  env.ASTRO_NODE_AUTOSTART = "disabled";
  env.GUESTBOOK_DB_PATH = ":memory:";
  const { handler } = await import("../dist/server/entry.mjs");
  const server = createServer(handler).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());

  const origin = `http://127.0.0.1:${server.address().port}`;
  const zh = `${origin}/zh/guestbook/`;
  const en = `${origin}/en/guestbook/`;
  const feed = await fetch(`${zh}feed.json`);
  assert.equal(feed.status, 200);
  assert.equal(feed.headers.get("cache-control"), "no-store");
  assert.deepEqual(await feed.json(), { entries: [] });
  const post = (data, requestOrigin = origin) =>
    fetch(zh, {
      method: "POST",
      headers: { Origin: requestOrigin },
      body: new URLSearchParams(data),
      redirect: "manual",
    });

  assert.match(await (await fetch(zh)).text(), /黑板旁还没有留言/);
  const invalid = await post({ nickname: "  ", message: "未发布" });
  assert.equal(invalid.status, 400);
  assert.match(await invalid.text(), /请填写昵称和内容/);
  assert.equal(
    (await post({ nickname: "too long", message: "a".repeat(501) })).status,
    400,
  );
  assert.equal(
    (
      await post(
        { nickname: "cross-site", message: "blocked" },
        "https://example.com",
      )
    ).status,
    403,
  );

  const published = await post({
    nickname: "访客小布",
    message: "<b>以纯文本显示</b>\n下一行",
  });
  assert.equal(published.status, 303);
  assert.equal(
    published.headers.get("location"),
    "/zh/guestbook/?posted=1#recent",
  );

  const list = await fetch(en);
  assert.equal(list.status, 200);
  assert.equal(list.headers.get("cache-control"), "no-store");
  const html = await list.text();
  assert.match(html, /<html[^>]* lang="en"/);
  assert.match(html, /访客小布/);
  assert.match(html, /&lt;b&gt;以纯文本显示&lt;\/b&gt;\n下一行/);
  assert.doesNotMatch(html, /<b>以纯文本显示<\/b>/);
  const rateLimit = await post({ nickname: "访客小布", message: "太快" });
  assert.equal(rateLimit.status, 429);
  assert.equal(rateLimit.headers.get("retry-after"), "30");

  const submitFromHome = (values, client) =>
    fetch(`${zh}feed.json`, {
      method: "POST",
      headers: { Origin: origin, "X-Forwarded-For": client },
      body: new URLSearchParams(values),
    });
  const rejected = await submitFromHome(
    { nickname: "　", message: "空昵称" },
    "192.0.2.2",
  );
  assert.equal(rejected.status, 400);
  assert.deepEqual(await rejected.json(), { error: "invalid" });
  const cloud = await submitFromHome(
    { nickname: "首页访客", message: "天空很好看" },
    "192.0.2.2",
  );
  assert.equal(cloud.status, 201);
  const { entry } = await cloud.json();
  assert.equal(entry.message, "天空很好看");
  const shared = await (await fetch(`${en}feed.json`)).json();
  assert.deepEqual(
    shared.entries.map(({ nickname }) => nickname),
    ["首页访客", "访客小布"],
  );
  assert.deepEqual(shared.entries[0], entry);
  assert.match(await (await fetch(en)).text(), /首页访客/);
});
