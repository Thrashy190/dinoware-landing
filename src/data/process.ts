import type { Localized } from "@/i18n/config";

/**
 * The four steps, drawn from what the contact form and the FAQ already
 * promise: the intro meeting (scope, timing and budget), early prototypes,
 * a roadmap built in short cycles and support after launch.
 */
export const processSteps: { name: Localized; body: Localized; result: Localized }[] = [
  {
    name: { es: "Aproximación", en: "Intro meeting" },
    body: {
      es: "Una reunión para conocer tu negocio, el problema que quieres resolver y lo que ya tienes. Ahí hablamos de alcance, tiempos y presupuesto.",
      en: "A meeting to learn about your business, the problem you want to solve and what you already have. That’s where we talk scope, timing and budget.",
    },
    result: { es: "Una propuesta a la medida", en: "A proposal built for you" },
  },
  {
    name: { es: "Diseño y prototipo", en: "Design & prototype" },
    body: {
      es: "Convertimos la idea en flujos y pantallas, y armamos un prototipo para validarla antes de invertir en el desarrollo completo.",
      en: "We turn the idea into flows and screens, then build a prototype to validate it before investing in full development.",
    },
    result: { es: "Un prototipo que puedes probar", en: "A prototype you can try" },
  },
  {
    name: { es: "Desarrollo iterativo", en: "Iterative build" },
    body: {
      es: "Construimos en ciclos cortos sobre un roadmap claro. En cada ciclo ves avances funcionando y puedes ajustar el rumbo.",
      en: "We build in short cycles on a clear roadmap. Every cycle you see working progress and can adjust course.",
    },
    result: { es: "Versiones funcionales en cada ciclo", en: "Working releases every cycle" },
  },
  {
    name: { es: "Lanzamiento y evolución", en: "Launch & evolve" },
    body: {
      es: "Publicamos, medimos cómo se usa y seguimos contigo con mantenimiento, mejoras y escalamiento.",
      en: "We ship, measure how it’s used and stay with you for maintenance, improvements and scaling.",
    },
    result: { es: "Un producto que crece contigo", en: "A product that grows with you" },
  },
];
