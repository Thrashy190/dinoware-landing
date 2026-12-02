import type { APIRoute } from "astro";
import { allTech, techSlug } from "@/data/technologies";

/**
 * One sprite with every technology icon. Pages reference icons with
 * <use href="/tech-icons.svg#slug">, so the paths download once, in their
 * own cached file, instead of inside every page's HTML.
 */
export const GET: APIRoute = () => {
  const symbols = allTech
    .map(
      (tech) =>
        `<symbol id="${techSlug(tech.name)}" viewBox="0 0 ${tech.size} ${tech.size}"><path d="${tech.path}"/></symbol>`,
    )
    .join("");
  const body = `<svg xmlns="http://www.w3.org/2000/svg">${symbols}</svg>`;
  return new Response(body, { headers: { "Content-Type": "image/svg+xml; charset=utf-8" } });
};
