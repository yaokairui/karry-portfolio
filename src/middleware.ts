import { middleware } from "astro:i18n";
import { defineMiddleware } from "astro:middleware";

const publicRouting = middleware({
  prefixDefaultLocale: true,
  redirectToDefaultLocale: false,
  fallbackType: "redirect",
});

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  if (!/^\/admin(?:\/|$)/.test(context.url.pathname))
    return (await publicRouting(context, async () => response)) ?? response;

  const result = new Response(response.body, response);
  result.headers.set("Cache-Control", "private, no-store");
  // Keep same-origin form requests eligible for the Origin check in Chromium.
  if (!result.headers.has("Referrer-Policy"))
    result.headers.set("Referrer-Policy", "same-origin");
  result.headers.set("X-Content-Type-Options", "nosniff");
  result.headers.set("X-Frame-Options", "SAMEORIGIN");
  result.headers.set("X-Robots-Tag", "noindex, nofollow");
  return result;
});
