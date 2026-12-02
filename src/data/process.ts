import type { Localized } from "@/i18n/config";

/** The four steps, drawn from what the FAQ already promises. */
export const processSteps: { name: Localized; body: Localized; result: Localized }[] = [
  {
    name: { es: "Descubrimiento", en: "Discovery" },
    body: {
      es: "Sesiones de descubrimiento para explorar y dar forma a tu idea contigo.",
      en: "Discovery sessions to explore and shape your idea with you.",
    },
    result: { es: "Un concepto claro y priorizado", en: "A clear, prioritized concept" },
  },
  {
    name: { es: "Prototipo", en: "Prototype" },
    body: {
      es: "Prototipos rápidos que validan la visión antes del desarrollo completo.",
      en: "Rapid prototypes that validate the vision before full development.",
    },
    result: { es: "Algo que puedes probar", en: "Something you can try" },
  },
  {
    name: { es: "Roadmap y desarrollo", en: "Roadmap & build" },
    body: {
      es: "Un roadmap claro y ejecución constante, sin juntas interminables.",
      en: "A clear roadmap and steady execution, without endless meetings.",
    },
    result: { es: "Entregas que ves avanzar", en: "Releases you can watch progress" },
  },
  {
    name: { es: "Lanzamiento y evolución", en: "Launch & evolve" },
    body: {
      es: "Seguimos después del lanzamiento con actualizaciones, mantenimiento y escalamiento.",
      en: "We stay after launch with updates, maintenance and scaling.",
    },
    result: { es: "Un producto que sigue creciendo", en: "A product that keeps growing" },
  },
];
