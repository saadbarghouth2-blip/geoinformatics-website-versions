import companyPhotos from "../data/companyPhotos.json";
import type { ProjectItem } from "../data/companyData";
import { filterProjects } from "./spatialSearch";

export type ProjectJurisdiction = "All" | "Egypt" | "KSA" | "Oman";
export type DeploymentTopologyMode = "sovereign-onprem" | "cloud-k8s" | "airgapped-command";
export type SectorCadence = "monthly-eo" | "weekly-uav" | "realtime-iot";

export interface TimelineEraSpec {
  id: string;
  range: string;
  title: string;
  yearsMatched: string[];
  accuracyBenchmark: string;
  coverageScale: string;
  primarySensors: string[];
  flagshipProgram: string;
  summary: string;
  image: string;
}

export const TIMELINE_ERAS: TimelineEraSpec[] = [
  {
    id: "geodesy-foundations",
    range: "1995 – 2010",
    title: "Geodesy & Enterprise Foundations",
    yearsMatched: ["1995", "2010"],
    accuracyBenchmark: "±1.5 cm Static Control · ETM-Egypt",
    coverageScale: "National Control Baseline",
    primarySensors: ["Dual-Frequency GNSS", "Robotic Total Stations", "ArcSDE Geodatabase"],
    flagshipProgram: "Delta Cadastral & Primary Control Grid",
    summary:
      "Established primary geodetic control networks and consolidated multi-user spatial database architectures in Dokki, Giza.",
    image: companyPhotos.reception,
  },
  {
    id: "corridors-gulf",
    range: "2013 – 2016",
    title: "Mega-Corridors & GCC Operations",
    yearsMatched: ["2013", "2016"],
    accuracyBenchmark: "ASPRS Class I · IHO S-44 Special Order",
    coverageScale: "900+ Linear km · 3 Countries",
    primarySensors: ["RTK/PPK Rover Fleet", "Multibeam Sonar", "Mobile Road Profiling"],
    flagshipProgram: "El-Dabaa & Kalabsha Axes · KSA & Oman Expansion",
    summary:
      "Scaled engineering surveys across Egypt's national transport corridors while launching Riyadh environmental and Muscat coastal divisions.",
    image: "/assets/images/real-utility-networks-detail.jpg",
  },
  {
    id: "geoai-twins",
    range: "2019 – 2022",
    title: "GeoAI Extraction & 3D Digital Twins",
    yearsMatched: ["2019", "2022"],
    accuracyBenchmark: "> 94% Automated Recall · LoD-3 BIM",
    coverageScale: "1.8M+ Hectares · 45+ Cities",
    primarySensors: ["UAV LiDAR 450 pts/m²", "Sentinel-2 L2A", "CityGML & Utility Network"],
    flagshipProgram: "New Obour & New Suez Utility Digital Twins",
    summary:
      "Combined PyTorch deep-learning feature extraction with subsurface 3D BIM-GIS Utility Networks across NUCA smart cities.",
    image: "/assets/images/real-building-heights.jpg",
  },
  {
    id: "cloud-sdi-academy",
    range: "2023 – 2026",
    title: "Cloud SDI, SAR & Technical Academy",
    yearsMatched: ["2025"],
    accuracyBenchmark: "Sub-120 ms MVT · 24/7 C-Band SAR",
    coverageScale: "6 Enterprise Platforms · 12 Courses",
    primarySensors: ["Sentinel-1 C-SAR", "WorldView-3 30 cm", "Kubernetes PostGIS Cluster"],
    flagshipProgram: "GeoCore Sovereign SDI & Certified Engineering Academy",
    summary:
      "Unified Kubernetes-orchestrated PostGIS clusters, all-weather maritime SAR analytics, and certified enterprise training programs.",
    image: "/assets/images/real-digital-maps-detail.jpg",
  },
];

export interface TopologyEstimate {
  modeLabel: string;
  clusterNodes: number;
  postgisRamGb: number;
  tileThroughputRps: number;
  slaTarget: string;
  backupRpo: string;
  orchestrationStack: string;
}

export function estimatePlatformTopology(
  mode: DeploymentTopologyMode,
  concurrentUsers: number
): TopologyEstimate {
  const safeUsers = Math.max(50, Math.min(10000, Math.round(concurrentUsers)));
  const tierFactor = Math.ceil(safeUsers / 750);

  if (mode === "airgapped-command") {
    return {
      modeLabel: "Air-Gapped Command Cluster",
      clusterNodes: Math.max(3, tierFactor + 2),
      postgisRamGb: Math.max(64, tierFactor * 48),
      tileThroughputRps: Math.round(safeUsers * 1.45),
      slaTarget: "99.95% Active-Active HA",
      backupRpo: "< 15 sec Synchronous WAL",
      orchestrationStack: "Bare-Metal HA Pair · Local Tile Vault · Hardware HSM",
    };
  }

  if (mode === "cloud-k8s") {
    return {
      modeLabel: "Elastic Kubernetes Spatial Cloud",
      clusterNodes: Math.max(4, tierFactor + 3),
      postgisRamGb: Math.max(48, tierFactor * 32),
      tileThroughputRps: Math.round(safeUsers * 2.1),
      slaTarget: "99.95% Multi-AZ Autoscale",
      backupRpo: "< 60 sec Cross-Region Snapshot",
      orchestrationStack: "EKS / AKS Workers · PgBouncer · Redis MVT Edge Cache",
    };
  }

  return {
    modeLabel: "Sovereign On-Premise SDI",
    clusterNodes: Math.max(3, tierFactor + 1),
    postgisRamGb: Math.max(48, tierFactor * 36),
    tileThroughputRps: Math.round(safeUsers * 1.65),
    slaTarget: "99.9% Ministerial Private Cloud",
    backupRpo: "< 5 min Point-in-Time Recovery",
    orchestrationStack: "PostGIS HA · ArcGIS Enterprise Federated · SAML 2.0",
  };
}

export interface SectorEstimate {
  deliveryWeeks: string;
  fieldCrewSize: string;
  qaAccuracyTarget: string;
  primaryPipeline: string;
  refreshRate: string;
}

export function buildSectorDeploymentEstimate(
  sectorId: string,
  areaScaleKm2: number,
  cadence: SectorCadence
): SectorEstimate {
  const safeArea = Math.max(10, Math.min(2500, Math.round(areaScaleKm2)));
  const baseWeeks = safeArea > 600 ? 14 : safeArea > 150 ? 10 : 6;
  const crewCount = safeArea > 600 ? 8 : safeArea > 150 ? 5 : 3;

  const accuracyMap: Record<string, string> = {
    "oil-gas": "±2.5 cm ROW + 24/7 SAR Slick Recall > 94%",
    utilities: "±1.5 cm Subsurface + Zero Clash Topology",
    agriculture: "10 m L2A Multi-Spectral + ±3 cm Soil Sampling",
    "public-safety": "Sub-20s AVL Dispatch + Flash-Flood DEM ±5 cm",
    government: "ISO 19152 LADM + 0% Parcel Overlap Gate",
    transportation: "ASPRS Class I (±1.5 cm RTK / 450 pts/m²)",
  };

  const pipelineMap: Record<SectorCadence, { label: string; refresh: string; weekDelta: number }> = {
    "monthly-eo": {
      label: "Sentinel-2 L2A + VHR Optical Automated GeoAI",
      refresh: "Every 15–30 Days",
      weekDelta: 0,
    },
    "weekly-uav": {
      label: "CORS-Synced UAV LiDAR + Weekly Delta Orthomosaic",
      refresh: "Every 7 Days",
      weekDelta: 2,
    },
    "realtime-iot": {
      label: "Kafka SCADA/AVL Telemetry + Live 3D Digital Twin",
      refresh: "1 Hz Streaming (< 1s)",
      weekDelta: 4,
    },
  };

  const chosen = pipelineMap[cadence];
  const minW = baseWeeks + chosen.weekDelta;
  const maxW = minW + 4;

  return {
    deliveryWeeks: `${minW}–${maxW} weeks`,
    fieldCrewSize: `${crewCount} Engineers + QA Lead`,
    qaAccuracyTarget: accuracyMap[sectorId] || "ISO 19115 / 19157 Certified QA/QC",
    primaryPipeline: chosen.label,
    refreshRate: chosen.refresh,
  };
}

export function inferProjectJurisdiction(project: ProjectItem): Exclude<ProjectJurisdiction, "All"> {
  const haystack = `${project.entity} ${project.title} ${project.description} ${project.coords}`.toLowerCase();
  if (
    haystack.includes("ksa") ||
    haystack.includes("saudi") ||
    haystack.includes("aramco") ||
    haystack.includes("tuwaiq") ||
    haystack.includes("marafi") ||
    haystack.includes("red sea")
  ) {
    return "KSA";
  }
  if (haystack.includes("oman") || haystack.includes("muscat") || haystack.includes("batinah") || haystack.includes("sohar")) {
    return "Oman";
  }
  return "Egypt";
}

export function filterProjectsByScope(
  projects: ProjectItem[],
  category: string,
  jurisdiction: ProjectJurisdiction,
  query: string
): ProjectItem[] {
  const byCategoryAndQuery = filterProjects(projects, category, query);
  if (!jurisdiction || jurisdiction === "All") {
    return byCategoryAndQuery;
  }
  return byCategoryAndQuery.filter((p) => inferProjectJurisdiction(p) === jurisdiction);
}

export const RFP_CHECKLIST_OPTIONS = [
  {
    id: "sovereign-onprem",
    label: "Sovereign On-Premise / Air-Gapped Hosting",
    specText: "Requires full sovereign on-premise deployment with role-based OGC API access controls.",
  },
  {
    id: "field-cors",
    label: "CORS / RTK Field Control & UAV LiDAR",
    specText: "Includes geodetic control network (RMSE <= 1.5 cm) and classified LAS/LAZ point clouds.",
  },
  {
    id: "postgis-sdi",
    label: "Enterprise PostGIS & ArcGIS Federation",
    specText: "Multi-user branch-versioned geodatabase with ISO 19115 metadata governance.",
  },
  {
    id: "eo-sar-ai",
    label: "Automated Sentinel-1 SAR / VHR GeoAI",
    specText: "Continuous satellite change detection, spectral indexing, or maritime monitoring.",
  },
  {
    id: "bim-3d-twin",
    label: "BIM-GIS 3D Digital Twin & Utility Trace",
    specText: "CityGML LoD-3 conversion paired with subsurface clash protection and telemetry.",
  },
  {
    id: "staff-academy",
    label: "Staff Knowledge Transfer & Academy Cohort",
    specText: "Post-handover technical training workshops and SOP playbooks for client GIS teams.",
  },
] as const;

export function buildRfpChecklistScope(selectedIds: string[]): {
  summaryText: string;
  contactUrl: string;
} {
  const chosen = RFP_CHECKLIST_OPTIONS.filter((opt) => selectedIds.includes(opt.id));
  if (chosen.length === 0) {
    return {
      summaryText: "Select one or more architectural requirements above to compile a ready-to-send RFP scope.",
      contactUrl: "/contact",
    };
  }
  const summaryText = `Technical RFP Scope (${chosen.length} Priorities): ${chosen
    .map((c) => c.label)
    .join(" · ")}. Details: ${chosen.map((c) => c.specText).join(" ")}`;
  return {
    summaryText,
    contactUrl: `/contact?scope=${encodeURIComponent(summaryText)}`,
  };
}

export interface ConsultationReadiness {
  leadTeam: string;
  kickoffWindow: string;
  deliverables: string[];
  qaStandard: string;
}

export function computeConsultationReadiness(
  serviceName: string,
  addons: string[]
): ConsultationReadiness {
  const lower = serviceName.toLowerCase();
  let leadTeam = "Enterprise SDI & PostGIS Architecture Desk";
  let deliverables = [
    "System Architecture Blueprint & EPSG Matrix",
    "Phased Rollout Schedule & SLA Definition",
    "OGC API & Schema Integration Assessment",
  ];
  let qaStandard = "ISO 19115 Metadata + ISO 19157 Topology Audit";

  if (lower.includes("drone") || lower.includes("lidar") || lower.includes("hydro")) {
    leadTeam = "Geomatics Field Operations & UAV LiDAR Crew";
    deliverables = [
      "CORS Control & Flight Grid Plan",
      "ASPRS Class I LAS/LAZ & True-Ortho Spec",
      "Cut/Fill & Datum Calibration Methodology",
    ];
    qaStandard = "ASPRS Class I (±1.5 cm RTK/PPK)";
  } else if (lower.includes("geoai") || lower.includes("sar") || lower.includes("remote") || lower.includes("geowatch")) {
    leadTeam = "Orbital Earth Observation & GeoAI Lab";
    deliverables = [
      "Constellation Tasking & Revisit Matrix",
      "PyTorch Feature Extraction Sample AOI",
      "Spectral Index (NDVI/NDWI/SAR) Validation",
    ];
    qaStandard = "Sentinel-2 L2A + >94% F1 Validation Gate";
  } else if (lower.includes("twin") || lower.includes("utility")) {
    leadTeam = "BIM-GIS Digital Twin & Utility Network Lead";
    deliverables = [
      "IFC/Revit-to-CityGML Semantic Mapping",
      "Utility Network Connectivity & Clash Rules",
      "SCADA / MQTT Telemetry Schema",
    ];
    qaStandard = "CityGML LoD-3 + Zero Subsurface Clash";
  } else if (lower.includes("training")) {
    leadTeam = "GeoInformatics Training Academy Faculty";
    deliverables = [
      "Pre-Training Skill & Schema Gap Audit",
      "Customized Hands-On Syllabus & Lab Datasets",
      "Post-Cohort Capstone Assessment & Certificates",
    ];
    qaStandard = "2026 Official Academy Curriculum Standard";
  }

  const kickoffDays = addons.length >= 3 ? "5–7 Business Days (Multi-Divisional)" : "2–4 Business Days";
  return {
    leadTeam,
    kickoffWindow: kickoffDays,
    deliverables,
    qaStandard,
  };
}
