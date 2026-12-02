import type { Locale, Localized } from "./config";

/** Every page, in both languages. The language switch maps one to the other. */
export const paths = {
  home: { es: "/", en: "/en/" },
  about: { es: "/nosotros/", en: "/en/about/" },
  privacy: { es: "/privacidad/", en: "/en/privacy/" },
  thanks: { es: "/gracias/", en: "/en/thanks/" },
} satisfies Record<string, Localized>;

export function servicePath(slug: Localized, locale: Locale) {
  return locale === "es" ? `/servicios/${slug.es}/` : `/en/services/${slug.en}/`;
}

export function servicePaths(slug: Localized): Localized {
  return { es: servicePath(slug, "es"), en: servicePath(slug, "en") };
}

/** Section ids on the home page, so links read naturally in each language. */
export const anchors = {
  home: { es: "inicio", en: "home" },
  services: { es: "servicios", en: "services" },
  process: { es: "proceso", en: "process" },
  work: { es: "casos", en: "work" },
  stack: { es: "tecnologias", en: "stack" },
  team: { es: "equipo", en: "team" },
  faq: { es: "preguntas", en: "faq" },
  contact: { es: "contacto", en: "contact" },
} satisfies Record<string, Localized>;

export type AnchorKey = keyof typeof anchors;

/** A home section, from any page. */
export function homeAnchor(key: AnchorKey, locale: Locale) {
  return `${paths.home[locale]}#${anchors[key][locale]}`;
}
