export const site = {
  name: "Dinoware",
  description:
    "Dinoware is a software consultancy. We blend history, science, and technology to create digital experiences with real impact.",
  tagline: "Building the future with reliable and modern tech solutions.",
  formAction: "https://formsubmit.co/39feb51282cbd3f3f494ce1fc466ba98",
};

export const navigation = [
  { label: "Home", href: "/#home" },
  { label: "Services", href: "/#services" },
  { label: "Technologies", href: "/#tech-stack" },
  { label: "About Us", href: "/about-us" },
  { label: "Contact Us", href: "/#contact" },
];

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
