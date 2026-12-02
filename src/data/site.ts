import type { Locale } from "@/i18n/config";
import { anchors, homeAnchor, paths, type AnchorKey } from "@/i18n/routes";
import { ui } from "@/i18n/ui";

export const site = {
  name: "Dinoware",
  formAction: "https://formsubmit.co/39feb51282cbd3f3f494ce1fc466ba98",
};

export interface NavItem {
  key: "services" | "process" | "work" | "about" | "faq";
  label: string;
  href: string;
  /** Home section the link scrolls to, for the scroll spy. */
  anchor?: string;
}

/** Primary navigation. "Services" also opens the services panel. */
export function getNavigation(locale: Locale): NavItem[] {
  const t = ui[locale].nav;
  const section = (key: AnchorKey & NavItem["key"]): NavItem => ({
    key,
    label: t[key],
    href: homeAnchor(key, locale),
    anchor: anchors[key][locale],
  });
  return [
    section("services"),
    section("process"),
    section("work"),
    { key: "about", label: t.about, href: paths.about[locale] },
    section("faq"),
  ];
}

/**
 * Social profiles. An entry is only rendered once it has an `href`,
 * so the footer never ships dead "#" links.
 */
export const socials: { label: string; href: string; icon: string }[] = [
  { label: "LinkedIn", href: "", icon: "linkedin-brands" },
  { label: "Instagram", href: "", icon: "instagram-brands" },
  { label: "Facebook", href: "", icon: "facebook-brands" },
  { label: "X", href: "", icon: "x-twitter-brands" },
].filter((social) => social.href !== "");
