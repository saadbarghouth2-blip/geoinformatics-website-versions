import { COMPANY_INFO, PROJECTS, SERVICES, TECHNOLOGIES } from "../data/companyData";
import { TRAINING_CONTACT_INFO } from "../data/coursesData";
import { FAQ_ITEMS } from "../data/faqData";
import { REMOTE_SENSING_MODULES, SPECTRAL_INDICES } from "../data/remoteSensingData";
import { INDUSTRY_SOLUTIONS } from "../data/solutionsData";
import { normalizeText, scoreFaqMatch, tokenize, validateEmail } from "./spatialSearch";

export type SupportChatMode = "support" | "consultation";

export type RouteContextId =
  | "home"
  | "remote-sensing"
  | "services"
  | "industries"
  | "projects"
  | "platforms"
  | "academy"
  | "company"
  | "contact";

export interface ChatRouteContext {
  id: RouteContextId;
  label: string;
  activeEntityTitle?: string;
  recommendedServiceTitle: string;
  greeting: string;
  supportPrompts: string[];
  consultationPrompts: string[];
}

export interface ChatReferenceLink {
  label: string;
  to: string;
  meta: string;
}

export interface SupportChatReply {
  answer: string;
  references: ChatReferenceLink[];
  recommendedService: string;
  followUpPrompts: string[];
  suggestIntake: boolean;
}

export interface QuickConsultationInput {
  name: string;
  email: string;
  scope: string;
  discipline: string;
}

export interface QuickConsultationErrors {
  name?: string;
  email?: string;
  scope?: string;
}

export function resolveRouteContext(pathname: string, search: string = ""): ChatRouteContext {
  const path = pathname.toLowerCase();
  const params = new URLSearchParams(search);

  if (path.startsWith("/remote-sensing")) {
    return {
      id: "remote-sensing",
      label: "Remote Sensing & Spectral Atlas",
      activeEntityTitle: "EO & Spectral Analytics",
      recommendedServiceTitle: "GeoAI & Deep Learning Extraction",
      greeting:
        "You are viewing our Remote Sensing & Earth Observation Lab. Ask about NDVI/NDWI/NDBI indices, thermal UHI, Sentinel-1 SAR oil/flood detection, LAS terrain rasters, or tasking turnaround.",
      supportPrompts: [
        "Explain NDVI vs MSAVI & EVI formulas",
        "What accuracy does LAS to DTM/DSM achieve?",
        "How does SAR disaster impact mapping work?",
      ],
      consultationPrompts: [
        "Request WorldView-3 & Sentinel-2 tasking quote",
        "Scope automated LULC & GeoAI monitoring",
        "Schedule Earth Observation demo",
      ],
    };
  }

  if (path.startsWith("/services")) {
    const focusId = params.get("focus");
    const categoryParam = params.get("category");
    const focused = SERVICES.find((s) => s.id === focusId);
    const activeTitle = focused?.title || (categoryParam ? `${categoryParam} Services` : undefined);
    return {
      id: "services",
      label: "GIS & EO Services Catalog",
      activeEntityTitle: activeTitle,
      recommendedServiceTitle: focused?.title || SERVICES[0].title,
      greeting: focused
        ? `Viewing specifications for ${focused.title}. Ask about architecture requirements, sensor tolerances, OGC deliverables, or request a tailored proposal.`
        : "Exploring our GIS Engineering and Remote Sensing disciplines. Ask about PostGIS/ArcGIS architectures, UAV LiDAR specs, Utility Networks, or project timelines.",
      supportPrompts: [
        "ArcGIS Enterprise HA vs PostGIS cluster?",
        "UAV RTK/PPK LiDAR point density specs?",
        "How do you migrate CAD into Utility Networks?",
      ],
      consultationPrompts: [
        `Scope ${focused?.title || "Enterprise GIS SDI"} deployment`,
        "Estimate timeline for a 25–500 km² corridor",
        "Connect with Giza / GCC solution architects",
      ],
    };
  }

  if (path.startsWith("/industries") || path.startsWith("/solutions")) {
    const sectorId = params.get("sector");
    const activeIndustry = INDUSTRY_SOLUTIONS.find((i) => i.id === sectorId);
    return {
      id: "industries",
      label: "Industry Solutions",
      activeEntityTitle: activeIndustry?.name,
      recommendedServiceTitle: "3D Digital Twins & Smart Cities",
      greeting: activeIndustry
        ? `Focused on ${activeIndustry.name}. Ask about sector deliverables, compliance gates, or deployment blueprints across Egypt and the GCC.`
        : "Exploring industry blueprints across Utilities, Transport, Agriculture, Urban Authorities, and Environment. How can our spatial engineers assist?",
      supportPrompts: [
        "What EPSG datums do you support in Egypt & KSA?",
        "How does SCADA integrate with Utility Network GIS?",
        "How do you ensure ISO 19115 QA/QC compliance?",
      ],
      consultationPrompts: [
        `Request ${activeIndustry?.name || "sector"} reference architecture`,
        "Scope multi-agency Web GIS portal",
        "Book discovery call with sector lead",
      ],
    };
  }

  if (path.startsWith("/projects") || path.startsWith("/gallery")) {
    const projectId = params.get("project");
    const activeProj = PROJECTS.find((p) => p.id === projectId || p.slug === projectId);
    return {
      id: "projects",
      label: "Delivered Case Studies",
      activeEntityTitle: activeProj?.shortTitle,
      recommendedServiceTitle: "Enterprise GIS & Web Mapping",
      greeting: activeProj
        ? `Inspecting the ${activeProj.title} (${activeProj.entity}) case study. Ask about the instrumentation, EPSG datum, or comparable project scopes.`
        : "Browsing delivered national corridors, NUCA cities, and Red Sea/GCC programs. Ask about project methodologies, survey tolerances, or similar deliverables.",
      supportPrompts: [
        "How was El Dabaa 340 km corridor surveyed?",
        "What IHO standard applies to Oman Marina bathymetry?",
        "New Obour Utility Network GIS deliverables?",
      ],
      consultationPrompts: [
        "Request similar corridor/urban case dossier",
        "Scope comparable survey + SDI rollout",
        "Speak with delivery lead",
      ],
    };
  }

  if (path.startsWith("/training") || path.startsWith("/faq")) {
    return {
      id: "academy",
      label: "Academy & Standards",
      activeEntityTitle: path.startsWith("/training")
        ? "2026 Geospatial Training Catalogue"
        : "Engineering Standards & FAQ",
      recommendedServiceTitle: "Corporate GIS Training",
      greeting:
        "Exploring GeoInformatics Training Academy (2026 Catalogue) and Engineering FAQ. Ask about GIS Core, QGIS & PostGIS, SAR Oil Spill Detection, Google Earth Engine, Python/ModelBuilder automation, or GIS Electricity Fundamentals.",
      supportPrompts: [
        "Which courses fit a Remote Sensing Analyst path?",
        "What does GIS Electricity Fundamentals cover?",
        "Where is the Dokki Academy & WhatsApp enrollment desk?",
      ],
      consultationPrompts: [
        "How do I register via the Academy Google Form?",
        "Scope a custom corporate team cohort",
        "Check prerequisites for GEE & SAR courses",
      ],
    };
  }

  if (path.startsWith("/platforms") || path.startsWith("/products")) {
    return {
      id: "platforms",
      label: "Enterprise Spatial Platforms",
      recommendedServiceTitle: "GIS Application Development & Location BI",
      greeting:
        "Reviewing our COTS and enterprise spatial platform deployments. Ask about SSO security, OGC interoperability, or custom Web GIS portal extensions.",
      supportPrompts: [
        "How are OGC WMS/WFS & 3D Tiles secured?",
        "Can portals deploy fully air-gapped on-premise?",
        "Do mobile apps support offline RTK delta sync?",
      ],
      consultationPrompts: [
        "Schedule live enterprise platform walkthrough",
        "Scope multi-tier cloud or on-prem SDI",
        "Request licensing & deployment brief",
      ],
    };
  }

  if (path.startsWith("/about") || path.startsWith("/locations") || path.startsWith("/timeline")) {
    return {
      id: "company",
      label: "Company & Regional Offices",
      activeEntityTitle: "Giza HQ · Cairo · Riyadh · Muscat",
      recommendedServiceTitle: "Enterprise GIS & Web Mapping",
      greeting:
        "Welcome to GeoInformatics with 30+ years of engineering heritage. Ask about our multidisciplinary divisions, Giza/Riyadh/Muscat engineering offices, or ISO credentials.",
      supportPrompts: [
        "Where are your Giza and GCC offices located?",
        "What ISO and ASPRS standards do you hold?",
        "What field hardware fleet do you operate?",
      ],
      consultationPrompts: [
        "Schedule executive discovery session",
        "Request company capability statement",
        "Connect with regional office lead",
      ],
    };
  }

  if (path.startsWith("/contact")) {
    return {
      id: "contact",
      label: "Consultation & Technical Intake",
      recommendedServiceTitle: SERVICES[0].title,
      greeting:
        "Ready to scope your engagement. Ask here if you want help choosing the right sensor suite, EPSG projection, or service category before submitting your inquiry.",
      supportPrompts: [
        "Which service fits LiDAR vs VHR satellite?",
        "What details help speed up RFP scoping?",
        "Direct phone & email for Dokki HQ?",
      ],
      consultationPrompts: [
        "Help me estimate timeline & crew size",
        "Recommend stack for smart city utilities",
        "Submit quick callback brief here",
      ],
    };
  }

  return {
    id: "home",
    label: "Home & Spatial Overview",
    recommendedServiceTitle: "Enterprise GIS & Web Mapping",
    greeting:
      "Welcome to the GeoInformatics Engineering Desk. Ask a technical GIS/Remote Sensing question or start a project consultation—our guidance adapts to every page you visit.",
    supportPrompts: [
      "What Enterprise GIS & PostGIS stacks do you build?",
      "Which Remote Sensing indices & SAR tools do you offer?",
      "How do I reach Giza HQ or regional offices?",
    ],
    consultationPrompts: [
      "Scope an Enterprise GIS or Digital Twin project",
      "Request UAV LiDAR or Satellite EO quote",
      "Book a discovery call with an architect",
    ],
  };
}

export function generateSupportReply(params: {
  query: string;
  mode: SupportChatMode;
  routeContext: ChatRouteContext;
}): SupportChatReply {
  const { query, mode, routeContext } = params;
  const qNorm = normalizeText(query);
  const tokens = tokenize(query);

  // Direct HQ / contact intent
  if (
    tokens.some((t) => ["phone", "email", "office", "address", "giza", "riyadh", "muscat", "reach", "location", "contact"].includes(t))
  ) {
    return {
      answer: `GeoInformatics operates from our headquarters at ${COMPANY_INFO.address} (${COMPANY_INFO.coords}), with regional delivery desks in New Administrative Capital, Riyadh, and Muscat. Reach our technical desk directly at ${COMPANY_INFO.phone} or ${COMPANY_INFO.email}—our architects respond within one business day.`,
      references: [
        { label: "Regional Offices", to: "/locations", meta: "Egypt · KSA · Oman" },
        { label: "Consultation Intake Page", to: "/contact", meta: "1-Business-Day SLA" },
      ],
      recommendedService: routeContext.recommendedServiceTitle,
      followUpPrompts: [
        "Schedule a technical discovery call",
        "What ISO standards do you certify?",
      ],
      suggestIntake: mode === "consultation",
    };
  }

  // Training / academy intent
  if (
    tokens.some((t) =>
      [
        "training",
        "course",
        "courses",
        "academy",
        "workshop",
        "arcpy",
        "syllabus",
        "syllabi",
        "certify",
        "qgis",
        "modelbuilder",
        "electricity",
        "snap",
        "enroll",
        "registration",
        "career",
      ].includes(t)
    )
  ) {
    return {
      answer: `Our 2026 Training Catalogue delivers hands-on courses across GIS (GIS Core Techniques, Spatial Analysis & QA/QC, Applied QGIS & PostGIS), Remote Sensing (EO Integration, Digital Image Processing, SAR Oil Spill Detection in ESA SNAP, Google Earth Engine), Web & Automation (ArcGIS Online, ModelBuilder, Python for GIS), and GIS Electricity Fundamentals. Training runs at our Dokki Center (${TRAINING_CONTACT_INFO.address}) or corporate on-site. Enroll via our official form or message our Education WhatsApp Desk on ${TRAINING_CONTACT_INFO.phone} (${TRAINING_CONTACT_INFO.officeHours}).`,
      references: [
        { label: "Browse Full 2026 Course Catalogue", to: "/training", meta: "Syllabi & Career Paths" },
        {
          label: "Request Corporate / Institutional Cohort",
          to: "/contact?service=Corporate+GIS+Training",
          meta: "Dokki Center or On-Site",
        },
      ],
      recommendedService: "Corporate GIS Training",
      followUpPrompts: [
        "Compare GIS Specialist vs GIS Analyst paths",
        "What does SAR Oil Spill Detection cover?",
      ],
      suggestIntake: mode === "consultation",
    };
  }

  // Direct spectral index formula / EO question
  const matchedIndex = SPECTRAL_INDICES.find(
    (idx) => qNorm.includes(idx.code.toLowerCase()) || qNorm.includes(normalizeText(idx.name))
  );
  if (matchedIndex) {
    return {
      answer: `${matchedIndex.code} (${matchedIndex.name}) uses the band equation ${matchedIndex.formula} across ${matchedIndex.sensors}. Operational use: ${matchedIndex.idealUse}. ${matchedIndex.fieldInsight}`,
      references: [
        { label: "Interactive Spectral Engine", to: "/remote-sensing", meta: `${matchedIndex.code} · ${matchedIndex.rangeLabel}` },
        {
          label: "Request EO Tasking",
          to: "/contact?service=GeoAI+%26+Deep+Learning+Extraction",
          meta: "Multi-Spectral Analytics",
        },
      ],
      recommendedService: "GeoAI & Deep Learning Extraction",
      followUpPrompts: [
        "Compare optical Sentinel-2 with Sentinel-1 SAR",
        "Open Multi-Epoch Timeline Comparison Map",
      ],
      suggestIntake: mode === "consultation",
    };
  }

  // Score Remote Sensing Modules (with route boost when on /remote-sensing)
  let bestRs: (typeof REMOTE_SENSING_MODULES)[number] | null = null;
  let bestRsScore = 0;
  for (const mod of REMOTE_SENSING_MODULES) {
    const hay = normalizeText(
      `${mod.shortTitle} ${mod.title} ${mod.subtitle} ${mod.summary} ${mod.sensorSuite} ${mod.coreOutput} ${mod.deliverables.join(" ")}`
    );
    let score = routeContext.id === "remote-sensing" ? 6 : 0;
    for (const t of tokens) {
      if (hay.includes(t)) score += 18;
    }
    if (score > bestRsScore) {
      bestRsScore = score;
      bestRs = mod;
    }
  }

  // Score Services
  let bestSvc: (typeof SERVICES)[number] | null = null;
  let bestSvcScore = 0;
  for (const svc of SERVICES) {
    const hay = normalizeText(
      `${svc.title} ${svc.subtitle} ${svc.description} ${svc.extendedContent} ${svc.tags.join(" ")} ${svc.features.join(" ")}`
    );
    let score = routeContext.id === "services" ? 6 : 0;
    for (const t of tokens) {
      if (hay.includes(t)) score += 18;
    }
    if (score > bestSvcScore) {
      bestSvcScore = score;
      bestSvc = svc;
    }
  }

  // Score Projects
  let bestProj: (typeof PROJECTS)[number] | null = null;
  let bestProjScore = 0;
  for (const proj of PROJECTS) {
    const hay = normalizeText(
      `${proj.shortTitle} ${proj.title} ${proj.entity} ${proj.sensor || ""} ${proj.epsg || ""} ${proj.description} ${proj.highlights.join(" ")}`
    );
    let score = routeContext.id === "projects" ? 6 : 0;
    for (const t of tokens) {
      if (hay.includes(t)) score += 20;
    }
    if (score > bestProjScore) {
      bestProjScore = score;
      bestProj = proj;
    }
  }

  // Score FAQ knowledge
  let bestFaq: (typeof FAQ_ITEMS)[number] | null = null;
  let bestFaqScore = 0;
  for (const faq of FAQ_ITEMS) {
    const s = scoreFaqMatch(query, faq);
    if (s > bestFaqScore) {
      bestFaqScore = s;
      bestFaq = faq;
    }
  }

  // Score Technologies
  const matchedTech = TECHNOLOGIES.find((tech) =>
    tokens.some((t) => normalizeText(`${tech.name} ${tech.description}`).includes(t))
  );

  // Consultation / pricing / timeline intent
  const isConsultationIntent =
    mode === "consultation" ||
    tokens.some((t) =>
      ["quote", "price", "pricing", "cost", "scope", "timeline", "proposal", "demo", "rfp", "schedule", "book", "estimate", "discover"].includes(t)
    );

  // Choose strongest domain match
  if (bestProj && bestProjScore >= 36 && bestProjScore >= bestSvcScore && bestProjScore >= bestRsScore) {
    return {
      answer: `${bestProj.title} (${bestProj.entity}, ${bestProj.year || "Recent"}) covered ${bestProj.extent || "the program corridor"} using ${bestProj.sensor || "survey-grade instrumentation"} on ${bestProj.epsg || "national datum"}. Measured outcome: ${bestProj.outcome || bestProj.description}.`,
      references: [
        { label: `Case Study · ${bestProj.shortTitle}`, to: `/projects?project=${bestProj.id}`, meta: bestProj.entity },
        {
          label: "Scope a Comparable Program",
          to: `/contact?service=${encodeURIComponent(routeContext.recommendedServiceTitle)}`,
          meta: "Architecture Consultation",
        },
      ],
      recommendedService: routeContext.recommendedServiceTitle,
      followUpPrompts: [
        "What QA/QC standards governed this delivery?",
        "Submit quick consultation brief",
      ],
      suggestIntake: isConsultationIntent,
    };
  }

  if (bestRs && bestRsScore >= 36 && bestRsScore >= bestSvcScore) {
    return {
      answer: `${bestRs.title}: ${bestRs.summary} Sensor stack: ${bestRs.sensorSuite} (${bestRs.resolution}, ${bestRs.cadence}). Typical impact: ${bestRs.impactMetric}.`,
      references: [
        { label: `Open ${bestRs.shortTitle} in RS Atlas`, to: "/remote-sensing", meta: bestRs.resolution },
        {
          label: "Request EO Tasking Proposal",
          to: "/contact?service=GeoAI+%26+Deep+Learning+Extraction",
          meta: "EO & SAR Desk",
        },
      ],
      recommendedService: "GeoAI & Deep Learning Extraction",
      followUpPrompts: [
        "What deliverables are included (COG/GeoJSON)?",
        "Request timeline & tasking quote",
      ],
      suggestIntake: isConsultationIntent,
    };
  }

  if (bestSvc && bestSvcScore >= 24) {
    return {
      answer: `${bestSvc.title} — ${bestSvc.extendedContent} Primary impact: ${bestSvc.businessValue}`,
      references: [
        { label: `Service Brief · ${bestSvc.title}`, to: `/services?focus=${bestSvc.id}`, meta: bestSvc.tags.slice(0, 2).join(" · ") },
        {
          label: `Request ${bestSvc.title} Proposal`,
          to: `/contact?service=${encodeURIComponent(bestSvc.title)}`,
          meta: "1-Business-Day Turnaround",
        },
      ],
      recommendedService: bestSvc.title,
      followUpPrompts: [
        `What is the typical timeline for ${bestSvc.title}?`,
        "Start quick consultation intake",
      ],
      suggestIntake: isConsultationIntent,
    };
  }

  if (bestFaq && bestFaqScore >= 28) {
    return {
      answer: `${bestFaq.answer} (Engineering Knowledge Ref #${bestFaq.id} · ${bestFaq.category}).`,
      references: [
        { label: "Browse Engineering FAQs", to: "/faq", meta: bestFaq.category },
        {
          label: "Discuss With an Architect",
          to: `/contact?service=${encodeURIComponent(routeContext.recommendedServiceTitle)}`,
          meta: "Technical Support Desk",
        },
      ],
      recommendedService: routeContext.recommendedServiceTitle,
      followUpPrompts: [
        "What EPSG projections & QA standards apply?",
        "Scope a consultation with Giza HQ",
      ],
      suggestIntake: isConsultationIntent,
    };
  }

  if (matchedTech) {
    return {
      answer: `We deploy ${matchedTech.name} (${matchedTech.level}) in production for ${matchedTech.description} Our architecture team supports both cloud-native (AWS/Azure Kubernetes) and air-gapped on-premise deployments.`,
      references: [
        { label: "Explore GIS Engineering Services", to: "/services", meta: matchedTech.category },
        {
          label: "Architecture Consultation",
          to: `/contact?service=${encodeURIComponent(routeContext.recommendedServiceTitle)}`,
          meta: matchedTech.name,
        },
      ],
      recommendedService: routeContext.recommendedServiceTitle,
      followUpPrompts: [
        "How do you handle PostGIS & ArcGIS HA?",
        "Request architecture review",
      ],
      suggestIntake: isConsultationIntent,
    };
  }

  // Context-aware consultation or fallback response
  if (isConsultationIntent) {
    return {
      answer: `For ${routeContext.activeEntityTitle || routeContext.label}, typical site pilots run 3–6 weeks while municipal or national SDI rollouts span 12–28 weeks depending on corridor coverage and field CORS/UAV control needs. Share your geographic extent and target deliverable below to generate a ticket with our ${routeContext.recommendedServiceTitle} lead.`,
      references: [
        {
          label: `Open Consultation Form (${routeContext.recommendedServiceTitle})`,
          to: `/contact?service=${encodeURIComponent(routeContext.recommendedServiceTitle)}`,
          meta: "Pre-Filled Scope",
        },
        { label: "Explore Core Services", to: "/services", meta: "GIS & Remote Sensing" },
      ],
      recommendedService: routeContext.recommendedServiceTitle,
      followUpPrompts: [
        "Open inline consultation intake form",
        "Compare UAV LiDAR vs VHR satellite",
      ],
      suggestIntake: true,
    };
  }

  return {
    answer: `Based on your current view (${routeContext.label}), our engineers can advise on ${routeContext.recommendedServiceTitle}, PostGIS/ArcGIS Enterprise HA, UAV RTK/PPK LiDAR (±1.5 cm tolerance), Sentinel-1/2 & WorldView-3 remote sensing, or ISO 19115 QA/QC pipelines. Tell us your datum, area extent (km²), or integration stack for tailored guidance.`,
    references: [
      { label: "View Relevant Services", to: "/services", meta: "Full Service Suite" },
      { label: "Technical FAQ Hub", to: "/faq", meta: "Technical Answers" },
    ],
    recommendedService: routeContext.recommendedServiceTitle,
    followUpPrompts: routeContext.supportPrompts.slice(0, 2),
    suggestIntake: false,
  };
}

export function validateQuickConsultation(input: QuickConsultationInput): {
  valid: boolean;
  errors: QuickConsultationErrors;
} {
  const errors: QuickConsultationErrors = {};
  if (!input.name || input.name.trim().length < 2) {
    errors.name = "Enter your full name (min 2 characters).";
  }
  if (!validateEmail(input.email)) {
    errors.email = "Enter a valid business email address.";
  }
  if (!input.scope || input.scope.trim().length < 8) {
    errors.scope = "Briefly describe your area, sensor, or GIS scope (min 8 chars).";
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
