import type { Localized } from "@/i18n/config";

/**
 * DUMMY CONTENT. Four placeholder people to show the layout; replace names,
 * roles and bios with the real team. A LinkedIn link only renders once it
 * has an href, and there are no photos: each person gets a monogram tile.
 */
export interface TeamMember {
  dummy: true;
  name: string;
  role: Localized;
  bio: Localized;
  linkedin: string;
}

export const team: TeamMember[] = [
  {
    dummy: true,
    name: "Ana Torres",
    role: { es: "Dirección de proyectos", en: "Project lead" },
    bio: {
      es: "Traduce objetivos de negocio en un roadmap claro y cuida que cada entrega llegue a tiempo.",
      en: "Turns business goals into a clear roadmap and keeps every release on schedule.",
    },
    linkedin: "",
  },
  {
    dummy: true,
    name: "Luis Méndez",
    role: { es: "Arquitectura de software", en: "Software architect" },
    bio: {
      es: "Diseña sistemas que aguantan el crecimiento y revisa que el código se pueda mantener.",
      en: "Designs systems that hold up as they grow and keeps the code maintainable.",
    },
    linkedin: "",
  },
  {
    dummy: true,
    name: "Sofía Ramírez",
    role: { es: "Diseño de producto", en: "Product designer" },
    bio: {
      es: "Convierte procesos complicados en interfaces que la gente entiende a la primera.",
      en: "Turns complicated processes into interfaces people understand the first time.",
    },
    linkedin: "",
  },
  {
    dummy: true,
    name: "Carlos Vega",
    role: { es: "Nube y DevOps", en: "Cloud & DevOps" },
    bio: {
      es: "Automatiza despliegues y mantiene la infraestructura estable, segura y a buen costo.",
      en: "Automates deployments and keeps infrastructure stable, secure and cost-effective.",
    },
    linkedin: "",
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
