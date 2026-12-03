import jlPropiedades from "@/assets/clients/jl-propiedades.svg?raw";
import lade from "@/assets/clients/lade.svg?raw";
import nasa from "@/assets/clients/nasa.svg?raw";
import valleDeYellowstone from "@/assets/clients/valle-de-yellowstone.svg?raw";

/**
 * Companies we've worked with, for the logo bar under the hero.
 *
 * Every logo is a one-color SVG in src/assets/clients that takes the text
 * color, so the bar reads as one set on the dark background:
 * - JL Propiedades: traced from the client's horizontal wordmark (flat-logo.png).
 * - Valle de Yellowstone: traced from the dark ink of the client's badge;
 *   the cream sticker backing is dropped.
 * - LADE: the client's mark plus "LADE/SOFTWARE" in JetBrains Mono Bold,
 *   laid out like the lockup in the client's own header.
 * - NASA: the "worm" logotype from Simple Icons, cropped to its bounds.
 */
export interface Client {
  id: string;
  name: string;
  viewBox: string;
  /** Inner markup of the SVG, for the sprite. */
  body: string;
  /** Logo height in rem. Lockups of different shapes get different heights
      so each one carries about the same visual weight in the bar. */
  height: number;
}

function client(id: string, name: string, svg: string, height: number): Client {
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1];
  const body = svg.match(/<svg[^>]*>([\s\S]*)<\/svg>/)?.[1];
  if (!viewBox || !body) throw new Error(`Client logo for ${name} is not a plain SVG`);
  return { id, name, viewBox, body: body.trim(), height };
}

export const clients: Client[] = [
  client("lade", "LADE", lade, 1.5),
  client("valle-de-yellowstone", "Valle de Yellowstone", valleDeYellowstone, 3),
  client("jl-propiedades", "JL Propiedades", jlPropiedades, 0.9),
  client("nasa", "NASA", nasa, 1.6),
];

/** Width in rem that keeps the logo's proportions at its height. */
export function logoWidth(logo: Client) {
  const [, , width, height] = logo.viewBox.split(/\s+/).map(Number);
  return (logo.height * width) / height;
}

/** Where pages reference a client's logo (see src/pages/client-logos.svg.ts). */
export function clientLogoHref(id: string) {
  return `/client-logos.svg#${id}`;
}
