export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];

/** Spanish lives at the root; English under /en. */
export const defaultLocale: Locale = "es";

/** A value written once per language. */
export type Localized<T = string> = Record<Locale, T>;

export const localeNames: Localized = { es: "Español", en: "English" };
export const htmlLang: Localized = { es: "es-MX", en: "en" };
export const ogLocale: Localized = { es: "es_MX", en: "en_US" };

export function isLocale(value: unknown): value is Locale {
  return locales.includes(value as Locale);
}

/** The page's language, from Astro's i18n routing. */
export function getLocale(astro: { currentLocale?: string | undefined }): Locale {
  return isLocale(astro.currentLocale) ? astro.currentLocale : defaultLocale;
}

export function otherLocale(locale: Locale): Locale {
  return locale === "es" ? "en" : "es";
}
