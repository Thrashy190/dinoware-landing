// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import icon from "astro-icon";
import sitemap from "@astrojs/sitemap";

// The public address. Change it here when the custom domain is ready: the
// canonical URLs, hreflang links, sitemap, robots.txt and share images all
// derive from it.
const SITE = "https://dinoware-landing.pages.dev";

/** Pages that exist for people but shouldn't appear in search results. */
const NOT_INDEXED = ["/gracias/", "/en/thanks/", "/about-us/"];

// https://astro.build/config
export default defineConfig({
  site: SITE,
  trailingSlash: "ignore",
  i18n: {
    locales: ["es", "en"],
    defaultLocale: "es",
    routing: { prefixDefaultLocale: false },
  },
  // The old English About page keeps working.
  redirects: {
    "/about-us": "/nosotros/",
  },
  build: {
    // The whole stylesheet is small; inlining it removes a render-blocking
    // request before the first paint.
    inlineStylesheets: "always",
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    icon(),
    // Language alternates are declared with hreflang in each page's <head>
    // (the Spanish and English slugs differ, so the sitemap can't pair them).
    sitemap({
      filter: (page) => !NOT_INDEXED.some((path) => new URL(page).pathname === path),
    }),
  ],
});
