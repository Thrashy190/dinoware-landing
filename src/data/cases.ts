import type { Localized } from "@/i18n/config";
import type { ServiceId } from "./services";

/**
 * DUMMY CONTENT. These cases are placeholders that show the layout; none of
 * them is a real client or project. Replace them before relying on the page.
 * Outcomes stay qualitative on purpose: no invented metrics.
 */
export interface CaseStudy {
  id: string;
  dummy: true;
  client: Localized;
  sector: Localized;
  year: number;
  title: Localized;
  problem: Localized;
  solution: Localized;
  outcome: Localized;
  services: ServiceId[];
  techs: string[];
}

export const cases: CaseStudy[] = [
  {
    id: "fleet-tracking",
    dummy: true,
    client: { es: "Distribuidora regional", en: "Regional distributor" },
    sector: { es: "Logística", en: "Logistics" },
    year: 2025,
    title: { es: "Rastreo de flotas en tiempo real", en: "Real-time fleet tracking" },
    problem: {
      es: "El despacho coordinaba más de cien rutas por teléfono y hojas de cálculo.",
      en: "Dispatch coordinated over a hundred routes by phone and spreadsheets.",
    },
    solution: {
      es: "Un panel web con la ubicación de cada unidad, alertas de retraso y reportes por ruta, conectado a los GPS de los camiones.",
      en: "A web dashboard with every truck's location, delay alerts and per-route reports, connected to the trucks' GPS units.",
    },
    outcome: {
      es: "El equipo de despacho dejó de llamar a los choferes para saber dónde estaban.",
      en: "Dispatch stopped calling drivers to find out where they were.",
    },
    services: ["custom-software", "iot", "cloud-services"],
    techs: ["React", "NestJS", "PostgreSQL", "Kafka", "AWS"],
  },
  {
    id: "clinic-app",
    dummy: true,
    client: { es: "Red de clínicas", en: "Clinic network" },
    sector: { es: "Salud", en: "Healthcare" },
    year: 2025,
    title: { es: "Citas y expediente en una sola app", en: "Appointments and records in one app" },
    problem: {
      es: "Las citas se agendaban en papel y los expedientes vivían en carpetas por sucursal.",
      en: "Appointments were booked on paper and records lived in folders at each branch.",
    },
    solution: {
      es: "Una app para pacientes con recordatorios automáticos y un panel para recepción con el expediente de cada paciente.",
      en: "A patient app with automatic reminders and a front-desk dashboard with each patient's record.",
    },
    outcome: {
      es: "Menos citas perdidas y un expediente que se consulta en segundos desde cualquier sucursal.",
      en: "Fewer missed appointments and records anyone can pull up in seconds at any branch.",
    },
    services: ["mobile-apps", "custom-software"],
    techs: ["Flutter", "Firebase", "FastAPI", "PostgreSQL"],
  },
  {
    id: "support-assistant",
    dummy: true,
    client: { es: "Tienda en línea", en: "Online retailer" },
    sector: { es: "Retail", en: "Retail" },
    year: 2026,
    title: { es: "Asistente de soporte con IA", en: "AI support assistant" },
    problem: {
      es: "El equipo de soporte respondía a mano las mismas preguntas sobre pedidos y envíos.",
      en: "The support team answered the same order and shipping questions by hand.",
    },
    solution: {
      es: "Un asistente basado en Claude conectado al catálogo y a los pedidos, que pasa la conversación a una persona cuando hace falta.",
      en: "A Claude-based assistant connected to the catalog and orders that hands the conversation to a person when needed.",
    },
    outcome: {
      es: "El equipo de soporte se enfoca en los casos que de verdad necesitan a una persona.",
      en: "The support team now focuses on the cases that really need a person.",
    },
    services: ["artificial-intelligence", "data-analytics"],
    techs: ["Claude", "Python", "FastAPI", "PostgreSQL", "Redis"],
  },
];

export function getCase(id: string) {
  return cases.find((c) => c.id === id);
}
