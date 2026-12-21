import { createServer } from "node:http";
import console from "node:console";
import { env } from "node:process";
import { privateDataDenyList } from "./admin-paths.mjs";
import { proxyHeaders } from "./request-proxy.mjs";
import { serveDemoHost } from "./demo-host.mjs";
import { servePublication } from "./serve-publication.mjs";

privateDataDenyList();
env.ASTRO_NODE_AUTOSTART = "disabled";
const { handler } = await import("../dist/server/entry.mjs");
const host = env.HOST || "127.0.0.1";
const filterHeaders = proxyHeaders();
const server = createServer((req, res) => {
  filterHeaders(req);
  return serveDemoHost(req, res, () =>
    servePublication(req, res, () => handler(req, res)),
  );
});
server.listen(Number(env.PORT || 4321), host, () =>
  console.log("Listening on http://" + host + ":" + server.address().port),
);
