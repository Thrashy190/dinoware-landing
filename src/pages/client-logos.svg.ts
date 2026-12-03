import type { APIRoute } from "astro";
import { clients } from "@/data/clients";

/**
 * One sprite with every client logo, referenced with
 * <use href="/client-logos.svg#id"> like the technology icons, so the
 * paths download once in their own cached file.
 */
export const GET: APIRoute = () => {
  const symbols = clients
    .map((logo) => `<symbol id="${logo.id}" viewBox="${logo.viewBox}">${logo.body}</symbol>`)
    .join("");
  const body = `<svg xmlns="http://www.w3.org/2000/svg">${symbols}</svg>`;
  return new Response(body, { headers: { "Content-Type": "image/svg+xml; charset=utf-8" } });
};
