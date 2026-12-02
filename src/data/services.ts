import type { ImageMetadata } from "astro";
import type { Localized } from "@/i18n/config";
import customSoftware from "@/assets/services/custom-software.jpg";
import mobileApps from "@/assets/services/mobile-apps.jpg";
import cloudServices from "@/assets/services/cloud-services.jpg";
import dataAnalytics from "@/assets/services/data-analytics.jpg";
import iot from "@/assets/services/iot.jpg";
import artificialIntelligence from "@/assets/services/artificial-intelligence.jpg";

export type ServiceId =
  | "custom-software"
  | "mobile-apps"
  | "cloud-services"
  | "data-analytics"
  | "iot"
  | "artificial-intelligence";

export interface Service {
  id: ServiceId;
  slug: Localized;
  name: Localized;
  /** One line for menus. */
  short: Localized;
  /** Two lines for the services grid. */
  summary: Localized;
  tagline: Localized;
  intro: Localized;
  capabilities: { title: Localized; body: Localized }[];
  /** "You call us when…": situations a client recognises. */
  signals: Localized[];
  /** Names from the technology catalog. */
  techs: string[];
  caseId: string;
  image: ImageMetadata;
  alt: Localized;
  /** Where the photo came from. All are CC0 or Public Domain Mark. */
  credit: string;
}

export const services: Service[] = [
  {
    id: "custom-software",
    slug: { es: "software-a-la-medida", en: "custom-software" },
    name: { es: "Software a la medida", en: "Custom Software" },
    short: {
      es: "Sistemas web, de escritorio y empresariales",
      en: "Web, desktop and enterprise systems",
    },
    summary: {
      es: "Portales, paneles internos, integraciones y automatización, construidos alrededor de cómo trabaja tu equipo.",
      en: "Portals, internal dashboards, integrations and automation, built around how your team works.",
    },
    tagline: {
      es: "Software que se adapta a tu operación, no al revés.",
      en: "Software that fits your operation, not the other way around.",
    },
    intro: {
      es: "Cuando las herramientas genéricas ya no alcanzan, diseñamos y construimos el sistema que tu negocio necesita: desde un panel interno hasta la plataforma central de tu operación, conectada con lo que ya usas.",
      en: "When off-the-shelf tools stop fitting, we design and build the system your business needs: from an internal dashboard to the platform your operation runs on, connected to what you already use.",
    },
    capabilities: [
      {
        title: { es: "Aplicaciones web y portales", en: "Web apps and portals" },
        body: {
          es: "Paneles internos, portales para clientes y proveedores, y sistemas de gestión con permisos por rol.",
          en: "Internal dashboards, customer and supplier portals, and management systems with role-based access.",
        },
      },
      {
        title: { es: "Software de escritorio", en: "Desktop software" },
        body: {
          es: "Aplicaciones para Windows, macOS y Linux cuando la operación necesita trabajar fuera del navegador.",
          en: "Apps for Windows, macOS and Linux when the work has to happen outside the browser.",
        },
      },
      {
        title: { es: "Integraciones y APIs", en: "Integrations and APIs" },
        body: {
          es: "Conectamos tu ERP, CRM, pasarelas de pago y servicios externos para que los datos dejen de capturarse a mano.",
          en: "We connect your ERP, CRM, payment gateways and outside services so nobody re-types data by hand.",
        },
      },
      {
        title: { es: "Modernización de sistemas", en: "Legacy modernization" },
        body: {
          es: "Migramos sistemas heredados por etapas, sin detener la operación mientras cambia.",
          en: "We migrate legacy systems in stages, without stopping the operation while it changes.",
        },
      },
      {
        title: { es: "Automatización de procesos", en: "Process automation" },
        body: {
          es: "Reemplazamos tareas repetitivas y hojas de cálculo por flujos que corren solos y avisan cuando algo falla.",
          en: "We replace repetitive tasks and spreadsheets with workflows that run on their own and flag problems.",
        },
      },
    ],
    signals: [
      {
        es: "Tu operación vive en hojas de cálculo que ya no escalan.",
        en: "Your operation runs on spreadsheets that no longer scale.",
      },
      {
        es: "Tus sistemas no se hablan entre sí.",
        en: "Your systems don't talk to each other.",
      },
      {
        es: "Ninguna herramienta del mercado se ajusta a tu proceso.",
        en: "No tool on the market fits the way you work.",
      },
    ],
    techs: [
      "TypeScript", "React", "Next.js", "Vue", "Angular", "Node.js",
      "NestJS", "Django", "Spring", ".NET", "Tauri", "PostgreSQL",
    ],
    caseId: "fleet-tracking",
    image: customSoftware,
    alt: {
      es: "Teclado de laptop retroiluminado en la oscuridad",
      en: "Backlit laptop keyboard glowing in the dark",
    },
    credit:
      "rawpixel (CC0): https://www.rawpixel.com/image/6035764/photo-image-light-public-domain-black",
  },
  {
    id: "mobile-apps",
    slug: { es: "apps-moviles", en: "mobile-apps" },
    name: { es: "Apps móviles", en: "Mobile Apps" },
    short: {
      es: "iOS y Android con una sola base de código",
      en: "iOS and Android from one codebase",
    },
    summary: {
      es: "Apps para iOS y Android con una sola base de código, desde el prototipo hasta su publicación en las tiendas.",
      en: "iOS and Android apps from a single codebase, from first prototype to store release.",
    },
    tagline: {
      es: "Apps que la gente sí vuelve a abrir.",
      en: "Apps people actually come back to.",
    },
    intro: {
      es: "Construimos apps multiplataforma que se sienten nativas y las conectamos a un backend sólido: cuentas de usuario, notificaciones, pagos y datos que se sincronizan aunque no haya señal.",
      en: "We build cross-platform apps that feel native and connect them to a solid backend: user accounts, notifications, payments and data that syncs even without signal.",
    },
    capabilities: [
      {
        title: { es: "Apps multiplataforma", en: "Cross-platform apps" },
        body: {
          es: "Una base de código para iOS y Android, con la interfaz y el rendimiento de una app nativa.",
          en: "One codebase for iOS and Android, with the interface and performance of a native app.",
        },
      },
      {
        title: { es: "Backend para móvil", en: "Mobile backends" },
        body: {
          es: "Autenticación, datos en tiempo real y sincronización para trabajar sin conexión.",
          en: "Authentication, real-time data and sync so the app keeps working offline.",
        },
      },
      {
        title: { es: "Notificaciones y pagos", en: "Notifications and payments" },
        body: {
          es: "Avisos push, compras dentro de la app e integración con pasarelas de pago.",
          en: "Push notifications, in-app purchases and payment gateway integration.",
        },
      },
      {
        title: { es: "Publicación en tiendas", en: "Store release" },
        body: {
          es: "Preparamos la publicación en App Store y Google Play y acompañamos cada revisión.",
          en: "We prepare the App Store and Google Play releases and see each review through.",
        },
      },
      {
        title: { es: "Mantenimiento y versiones", en: "Maintenance and updates" },
        body: {
          es: "Actualizaciones para cada nueva versión de iOS y Android, y mejoras con base en el uso real.",
          en: "Updates for every new iOS and Android release, and improvements based on real usage.",
        },
      },
    ],
    signals: [
      {
        es: "Tus clientes te piden una app y hoy solo tienes un sitio web.",
        en: "Your customers ask for an app and all you have is a website.",
      },
      {
        es: "Tu equipo en campo trabaja con papel o mensajes sueltos.",
        en: "Your field team works on paper or scattered messages.",
      },
      {
        es: "Tienes una app que se traba, falla o nadie actualiza.",
        en: "You have an app that freezes, crashes or nobody maintains.",
      },
    ],
    techs: ["Flutter", "Firebase", "TypeScript", "Node.js", "NestJS", "FastAPI", "PostgreSQL", "Google Cloud"],
    caseId: "clinic-app",
    image: mobileApps,
    alt: {
      es: "Acercamiento al módulo de cámara de un smartphone sobre una superficie oscura",
      en: "Close-up of a smartphone's camera module on a dark surface",
    },
    credit: "Retro 56, StockSnap (CC0): https://stocksnap.io/photo/iphone-studio-EKVPRXZ2YS",
  },
  {
    id: "cloud-services",
    slug: { es: "nube", en: "cloud" },
    name: { es: "Nube y DevOps", en: "Cloud Services" },
    short: {
      es: "AWS, Azure y Google Cloud como código",
      en: "AWS, Azure and Google Cloud as code",
    },
    summary: {
      es: "Infraestructura en AWS, Azure o Google Cloud definida como código, con despliegues automáticos y costos bajo control.",
      en: "Infrastructure on AWS, Azure or Google Cloud defined as code, with automated deploys and costs under control.",
    },
    tagline: {
      es: "Infraestructura que escala sin sustos.",
      en: "Infrastructure that scales without surprises.",
    },
    intro: {
      es: "Diseñamos, migramos y operamos infraestructura en la nube con prácticas de DevOps, para que publicar un cambio sea rutina y no un riesgo.",
      en: "We design, migrate and run cloud infrastructure with DevOps practices, so shipping a change is routine instead of a risk.",
    },
    capabilities: [
      {
        title: { es: "Migración a la nube", en: "Cloud migration" },
        body: {
          es: "Movemos aplicaciones y bases de datos desde servidores propios u hosting tradicional, por etapas.",
          en: "We move applications and databases off your own servers or traditional hosting, in stages.",
        },
      },
      {
        title: { es: "Infraestructura como código", en: "Infrastructure as code" },
        body: {
          es: "Todo el entorno definido en Terraform: reproducible, versionado y fácil de auditar.",
          en: "The whole environment defined in Terraform: reproducible, versioned and easy to audit.",
        },
      },
      {
        title: { es: "CI/CD", en: "CI/CD" },
        body: {
          es: "Pruebas y despliegues automáticos en cada cambio, con vuelta atrás inmediata si algo falla.",
          en: "Automated tests and deploys on every change, with instant rollback if something breaks.",
        },
      },
      {
        title: { es: "Contenedores y Kubernetes", en: "Containers and Kubernetes" },
        body: {
          es: "Servicios empaquetados en Docker y orquestados para crecer con la demanda.",
          en: "Services packaged in Docker and orchestrated to grow with demand.",
        },
      },
      {
        title: { es: "Costos y seguridad", en: "Cost and security" },
        body: {
          es: "Revisamos permisos, respaldos y facturación para que pagues solo por lo que usas.",
          en: "We review permissions, backups and billing so you only pay for what you use.",
        },
      },
    ],
    signals: [
      {
        es: "Publicar una actualización es un evento que nadie quiere hacer.",
        en: "Shipping an update is an event nobody wants to run.",
      },
      {
        es: "La factura de la nube crece y nadie sabe por qué.",
        en: "The cloud bill keeps growing and nobody knows why.",
      },
      {
        es: "Tu sistema corre en un servidor que solo una persona sabe manejar.",
        en: "Your system runs on a server only one person knows how to handle.",
      },
    ],
    techs: [
      "AWS", "Azure", "Google Cloud", "Cloudflare", "Vercel",
      "Terraform", "Docker", "Kubernetes", "GitHub Actions", "Jenkins",
    ],
    caseId: "fleet-tracking",
    image: cloudServices,
    alt: {
      es: "Filas de bahías de discos de servidores vistas en ángulo",
      en: "Rows of server drive bays seen at an angle",
    },
    credit:
      "comedy_nose, Flickr (Public Domain Mark): https://www.flickr.com/photos/23408922@N07/7048321621",
  },
  {
    id: "data-analytics",
    slug: { es: "analitica-de-datos", en: "data-analytics" },
    name: { es: "Analítica de datos", en: "Data Analytics" },
    short: {
      es: "Pipelines, tableros y pronósticos",
      en: "Pipelines, dashboards and forecasts",
    },
    summary: {
      es: "Juntamos tus datos en un solo lugar y construimos tableros que responden preguntas del negocio, no solo gráficas.",
      en: "We bring your data into one place and build dashboards that answer business questions, not just draw charts.",
    },
    tagline: {
      es: "Decisiones con datos en los que sí puedes confiar.",
      en: "Decisions on data you can actually trust.",
    },
    intro: {
      es: "Ordenamos datos dispersos en sistemas, archivos y APIs, los conectamos en un flujo confiable y construimos los indicadores y modelos que tu equipo de verdad usa.",
      en: "We organize data scattered across systems, files and APIs, connect it into a reliable flow and build the metrics and models your team actually uses.",
    },
    capabilities: [
      {
        title: { es: "Integración de datos", en: "Data integration" },
        body: {
          es: "Extraemos datos de tus sistemas, archivos y APIs y los unificamos en una sola fuente.",
          en: "We pull data from your systems, files and APIs into a single source.",
        },
      },
      {
        title: { es: "Pipelines y streaming", en: "Pipelines and streaming" },
        body: {
          es: "Procesos programados o en tiempo real para que la información llegue cuando se necesita.",
          en: "Scheduled or real-time processing so information arrives when it's needed.",
        },
      },
      {
        title: { es: "Tableros e indicadores", en: "Dashboards and KPIs" },
        body: {
          es: "Tableros a la medida con los indicadores que usan tus equipos para decidir.",
          en: "Custom dashboards with the metrics your teams use to make decisions.",
        },
      },
      {
        title: { es: "Modelos predictivos", en: "Forecasting" },
        body: {
          es: "Pronósticos de demanda, ventas o inventario a partir de tu historial.",
          en: "Demand, sales or inventory forecasts built from your own history.",
        },
      },
      {
        title: { es: "Calidad de datos", en: "Data quality" },
        body: {
          es: "Validaciones y limpieza para que dos reportes no digan cosas distintas.",
          en: "Validation and cleanup so two reports never tell different stories.",
        },
      },
    ],
    signals: [
      {
        es: "Cada reporte mensual toma días de copiar y pegar.",
        en: "Every monthly report takes days of copy and paste.",
      },
      {
        es: "Dos áreas presentan números distintos para lo mismo.",
        en: "Two departments present different numbers for the same thing.",
      },
      {
        es: "Tienes muchos datos y pocas respuestas.",
        en: "You have plenty of data and few answers.",
      },
    ],
    techs: ["Python", "PostgreSQL", "MongoDB", "Redis", "Kafka", "FastAPI", "Django", "Google Cloud", "AWS"],
    caseId: "support-assistant",
    image: dataAnalytics,
    alt: {
      es: "Hebras de fibra óptica con puntas rojas encendidas sobre fondo oscuro",
      en: "Strands of fiber optic cable with glowing red tips on a dark background",
    },
    credit: "rawpixel (CC0): https://www.rawpixel.com/image/5966166/fiber-optics-close-up",
  },
  {
    id: "iot",
    slug: { es: "iot", en: "iot" },
    name: { es: "IoT", en: "IoT" },
    short: {
      es: "Dispositivos conectados en tiempo real",
      en: "Connected devices in real time",
    },
    summary: {
      es: "Sensores y equipos conectados a una plataforma que recibe, guarda y muestra sus datos en tiempo real, con alertas y control remoto.",
      en: "Sensors and equipment connected to a platform that receives, stores and shows their data in real time, with alerts and remote control.",
    },
    tagline: {
      es: "Del sensor al tablero, en tiempo real.",
      en: "From sensor to dashboard, in real time.",
    },
    intro: {
      es: "Conectamos tus equipos físicos con software: recibimos su telemetría, la procesamos y la convertimos en alertas, reportes y acciones.",
      en: "We connect your physical equipment to software: we receive its telemetry, process it and turn it into alerts, reports and actions.",
    },
    capabilities: [
      {
        title: { es: "Ingesta de telemetría", en: "Telemetry ingestion" },
        body: {
          es: "Servicios que reciben miles de lecturas por minuto sin perder datos.",
          en: "Services that take in thousands of readings a minute without dropping data.",
        },
      },
      {
        title: { es: "Monitoreo en tiempo real", en: "Real-time monitoring" },
        body: {
          es: "Tableros con el estado de cada dispositivo y su historial.",
          en: "Dashboards with every device's status and history.",
        },
      },
      {
        title: { es: "Alertas y automatización", en: "Alerts and automation" },
        body: {
          es: "Reglas que avisan o actúan cuando una lectura sale de rango.",
          en: "Rules that notify or act when a reading goes out of range.",
        },
      },
      {
        title: { es: "Control remoto", en: "Remote control" },
        body: {
          es: "Envía comandos y configuraciones a tus dispositivos de forma segura.",
          en: "Send commands and settings to your devices securely.",
        },
      },
      {
        title: { es: "Integración con tu operación", en: "Integration with your operation" },
        body: {
          es: "Los datos de campo llegan a tu ERP, a tus reportes o a tus modelos de IA.",
          en: "Field data flows into your ERP, your reports or your AI models.",
        },
      },
    ],
    signals: [
      {
        es: "Tus equipos generan datos que nadie ve.",
        en: "Your equipment generates data nobody sees.",
      },
      {
        es: "Te enteras de una falla cuando ya pasó.",
        en: "You find out about failures after they happen.",
      },
      {
        es: "Revisar el estado de tus equipos requiere ir en persona.",
        en: "Checking on your equipment means going there in person.",
      },
    ],
    techs: ["Rust", "Go", "Elixir", "Kafka", "Redis", "PostgreSQL", "Docker", "AWS", "Azure", "Google Cloud"],
    caseId: "fleet-tracking",
    image: iot,
    alt: {
      es: "Macro de componentes sobre una tarjeta de circuito oscura",
      en: "Macro shot of components on a dark circuit board",
    },
    credit:
      "rawpixel (CC0): https://www.rawpixel.com/image/5920287/photo-image-background-public-domain-technology",
  },
  {
    id: "artificial-intelligence",
    slug: { es: "inteligencia-artificial", en: "artificial-intelligence" },
    name: { es: "Inteligencia artificial", en: "Artificial Intelligence" },
    short: {
      es: "Asistentes y automatización con Claude y ChatGPT",
      en: "Assistants and automation with Claude and ChatGPT",
    },
    summary: {
      es: "Asistentes, procesamiento de documentos y modelos predictivos conectados a tus sistemas, con Claude, ChatGPT o modelos propios.",
      en: "Assistants, document processing and predictive models wired into your systems, with Claude, ChatGPT or custom models.",
    },
    tagline: {
      es: "IA conectada a tu negocio, no un experimento aparte.",
      en: "AI wired into your business, not a side experiment.",
    },
    intro: {
      es: "Integramos modelos de lenguaje y aprendizaje automático en tus procesos: asistentes que consultan tu información, documentos que se procesan solos y predicciones dentro de tus sistemas.",
      en: "We bring language models and machine learning into your processes: assistants that look up your information, documents that process themselves and predictions inside your systems.",
    },
    capabilities: [
      {
        title: { es: "Asistentes y agentes", en: "Assistants and agents" },
        body: {
          es: "Asistentes con Claude o ChatGPT que consultan tu información y ejecutan tareas, y pasan el caso a una persona cuando hace falta.",
          en: "Assistants built on Claude or ChatGPT that look up your information and run tasks, and hand over to a person when needed.",
        },
      },
      {
        title: { es: "Búsqueda en tus documentos", en: "Search over your documents" },
        body: {
          es: "Respuestas basadas en tus manuales, contratos o base de conocimiento, citando la fuente.",
          en: "Answers grounded in your manuals, contracts or knowledge base, with the source cited.",
        },
      },
      {
        title: { es: "Procesamiento de documentos", en: "Document processing" },
        body: {
          es: "Extraemos datos de facturas, formularios y correos para que nadie los capture a mano.",
          en: "We extract data from invoices, forms and emails so nobody types it in by hand.",
        },
      },
      {
        title: { es: "Modelos predictivos", en: "Predictive models" },
        body: {
          es: "Clasificación, detección de anomalías y pronósticos entrenados con tus datos.",
          en: "Classification, anomaly detection and forecasts trained on your data.",
        },
      },
      {
        title: { es: "Evaluación y seguridad", en: "Evaluation and safety" },
        body: {
          es: "Medimos la calidad de las respuestas y definimos qué información puede ver cada modelo.",
          en: "We measure answer quality and decide what information each model can see.",
        },
      },
    ],
    signals: [
      {
        es: "Tu equipo responde las mismas preguntas todos los días.",
        en: "Your team answers the same questions every day.",
      },
      {
        es: "Hay información valiosa atrapada en PDFs y correos.",
        en: "Valuable information is stuck in PDFs and emails.",
      },
      {
        es: "Quieres usar IA, pero con seguridad y un objetivo claro.",
        en: "You want to use AI, safely and with a clear goal.",
      },
    ],
    techs: ["Claude", "ChatGPT", "Python", "TensorFlow", "FastAPI", "PostgreSQL", "Redis", "Docker"],
    caseId: "support-assistant",
    image: artificialIntelligence,
    alt: {
      es: "Chip de procesador gráfico sostenido con pinzas sobre fondo negro",
      en: "Graphics processor chip held by tweezers against a black background",
    },
    credit: "Fritzchens Fritz, Flickr (CC0): https://www.flickr.com/photos/130561288@N04/35468032003",
  },
];

export function getService(id: string) {
  const service = services.find((s) => s.id === id);
  if (!service) throw new Error(`Unknown service: ${id}`);
  return service;
}
