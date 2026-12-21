import assert from "node:assert/strict";
import { env } from "node:process";
import test from "node:test";
import { privateDataDenyList } from "../scripts/admin-paths.mjs";
import { proxyHeaders } from "../scripts/request-proxy.mjs";

test("direct connections use their socket address and trusted proxies retain the client address", () => {
  const headers = {
    "x-forwarded-for": "192.0.2.10",
    "x-forwarded-proto": "https",
  };
  const direct = {
    socket: { remoteAddress: "192.0.2.11" },
    headers: { ...headers },
  };
  proxyHeaders("")(direct);
  assert.deepEqual(direct.headers, {});
  const proxied = {
    socket: { remoteAddress: "::ffff:127.0.0.1" },
    headers: {
      ...headers,
      "x-forwarded-for": "192.0.2.12, 192.0.2.10, 192.0.2.2",
    },
  };
  proxyHeaders("127.0.0.1,192.0.2.2")(proxied);
  assert.deepEqual(proxied.headers, headers);
});

test("private database paths are checked before serving or building", (t) => {
  const previous = env.GUESTBOOK_DB_PATH;
  t.after(() => {
    if (previous === undefined) delete env.GUESTBOOK_DB_PATH;
    else env.GUESTBOOK_DB_PATH = previous;
  });
  env.GUESTBOOK_DB_PATH = "public/notes.sqlite";
  assert.throws(privateDataDenyList, /Private data/);
  env.GUESTBOOK_DB_PATH = "local-storage/notes.sqlite";
  const patterns = privateDataDenyList();
  assert.ok(
    patterns.some((value) => value.endsWith("/local-storage/notes.sqlite")),
  );
  assert.ok(
    patterns.some((value) => value.endsWith("/local-storage/notes.sqlite-*")),
  );
});
