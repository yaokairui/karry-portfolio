import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import { unified } from "@astrojs/markdown-remark";
import react from "@astrojs/react";
import node from "@astrojs/node";
import tailwindcss from "@tailwindcss/vite";
import { env } from "node:process";
import { URL } from "node:url";
import { privateDataDenyList } from "./scripts/admin-paths.mjs";
import { proxyHeaders } from "./scripts/request-proxy.mjs";
import { serveDemoHost } from "./scripts/demo-host.mjs";
import { servePublication } from "./scripts/serve-publication.mjs";

const publicOrigin = env.GUESTBOOK_SITE_ORIGIN
  ? new URL(env.GUESTBOOK_SITE_ORIGIN)
  : undefined;

export default defineConfig({
  redirects: { "/work": "/zh/work/" },
  output: "static",
  // Private publication builds share the dependency tree, but have separate content caches.
  cacheDir: "./.astro/cache",
  adapter: node({ mode: "standalone" }),
  security: {
    allowedDomains: [
      { hostname: "localhost", protocol: "http" },
      { hostname: "127.0.0.1", protocol: "http" },
      ...(publicOrigin
        ? [
            {
              hostname: publicOrigin.hostname,
              protocol: publicOrigin.protocol.slice(0, -1),
              port: publicOrigin.port,
            },
          ]
        : []),
    ],
  },
  integrations: [mdx(), react()],
  markdown: { processor: unified() },
  vite: {
    cacheDir: "./.astro/vite",
    plugins: [
      tailwindcss(),
      {
        name: "admin-published-pages",
        configureServer(server) {
          const filterHeaders = proxyHeaders();
          server.middlewares.use((req, res, next) => {
            filterHeaders(req);
            return serveDemoHost(req, res, () =>
              servePublication(req, res, next, true),
            );
          });
        },
      },
    ],
    server: {
      fs: {
        deny: [
          ".env",
          ".env.*",
          "*.{crt,pem}",
          "**/.git/**",
          "**/.data/**",
          ...privateDataDenyList(),
        ],
      },
    },
  },
  i18n: {
    defaultLocale: "zh",
    locales: ["zh", "en"],
    routing: "manual",
  },
  devToolbar: { enabled: false },
});
