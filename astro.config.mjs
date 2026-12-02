// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import icon from "astro-icon";

// https://astro.build/config
export default defineConfig({
  site: "https://dinoware-landing.pages.dev",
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
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [icon()],
});
