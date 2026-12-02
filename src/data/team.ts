import type { ImageMetadata } from "astro";
import type { Localized } from "@/i18n/config";
import diegoPhoto from "@/assets/team/diego.jpg";

/**
 * The team. Photos, bios and LinkedIn links are optional: a member without
 * a photo gets a monogram tile, and the card only links out (and shows the
 * LinkedIn button) once `linkedin` has a URL.
 */
export interface TeamMember {
  name: string;
  role: Localized;
  bio?: Localized;
  photo?: ImageMetadata;
  /** Focus point for the photo crop, as CSS object-position. */
  photoPosition?: string;
  linkedin?: string;
}

const softwareEngineer: Localized = { es: "Ingeniero de software", en: "Software Engineer" };

export const team: TeamMember[] = [
  {
    name: "Magdiel",
    role: softwareEngineer,
  },
  {
    name: "Diego",
    role: { es: "Cloud Engineer", en: "Cloud Engineer" },
    bio: {
      es: "Construye plataformas internas, sistemas distribuidos e infraestructura en la nube a escala, sobre todo con AWS, Terraform, Python y Go.",
      en: "Builds internal developer platforms, distributed systems and cloud infrastructure at scale, mostly with AWS, Terraform, Python and Go.",
    },
    photo: diegoPhoto,
    photoPosition: "50% 30%",
    linkedin: "https://www.linkedin.com/in/diegoalopezm/",
  },
  {
    name: "Jorge",
    role: softwareEngineer,
  },
  {
    name: "Kevin",
    role: softwareEngineer,
  },
];

export function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}
