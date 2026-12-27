import type { ServiceCategory, ServiceItem } from "../data/companyData";

export type ServiceSubTrackId =
  | "sdi-platforms"
  | "geodesy-twins"
  | "orbital-geoai";

export interface ServiceTechnicalProfile {
  serviceId: string;
  subTrackId: ServiceSubTrackId;
  leadKpiValue: string;
  leadKpiLabel: string;
  tolerance: string;
  deliveryCadence: string;
  deliverableFormats: string[];
  standards: string[];
  targetSectors: string[];
}

export interface ServiceSubTrackMeta {
  id: ServiceSubTrackId;
  code: string;
  title: string;
  subtitle: string;
  accentNote: string;
}

export const SERVICE_SUB_TRACKS: ServiceSubTrackMeta[] = [
  {
    id: "sdi-platforms",
    code: "Practice Track A · Enterprise SDI & Spatial Apps",
    title: "Sovereign Geodatabases, Data QA/QC & Location Applications",
    subtitle:
      "Multi-agency Spatial Data Infrastructures, automated ISO 19157 topology pipelines, and mission-critical web & mobile GIS portals.",
    accentNote: "PostgreSQL / PostGIS · ArcGIS Enterprise · React / OGC APIs",
  },
  {
    id: "geodesy-twins",
    code: "Practice Track B · Utilities, Reality Capture & 3D Digital Twins",
    title: "Utility Networks, RTK/LiDAR Corridors & BIM-GIS City Replicas",
    subtitle:
      "True-connectivity utility tracing, UAV LiDAR corridor mapping anchored to national CORS networks, and LoD-2/LoD-3 digital twins.",
    accentNote: "±1.5 cm RTK · ArcGIS Utility Network · CityGML / 3D Tiles",
  },
  {
    id: "orbital-geoai",
    code: "Practice Track C · Orbital Remote Sensing, DEMs & GeoAI",
    title: "Earth Observation Pipelines, Terrain Models & Radar Surveillance",
    subtitle:
      "PyTorch computer-vision extraction, tri-stereo optical basemaps, hydrological DTMs, 3D building massing, crop vigor, and 24/7 SAR oil-spill alerts.",
    accentNote: "30 cm VHR · Sentinel-1 SAR · COG / STAC Inference",
  },
];

export const SERVICE_TECHNICAL_PROFILES: Record<string, ServiceTechnicalProfile> = {
  "enterprise-gis": {
    serviceId: "enterprise-gis",
    subTrackId: "sdi-platforms",
    leadKpiValue: "99.95%",
    leadKpiLabel: "Active-Active SDI Uptime",
    tolerance: "OGC / ISO 19115 Compliant",
    deliveryCadence: "6 – 14 Weeks Rollout",
    deliverableFormats: ["ArcGIS Enterprise Portal", "PostGIS Cluster", "OGC WMS/WFS/MVT"],
    standards: ["ISO 19115", "OGC API Features", "RBAC / SSO SAML"],
    targetSectors: ["Urban Authorities", "National Ministries", "Municipalities"],
  },
  "utility-networks": {
    serviceId: "utility-networks",
    subTrackId: "geodesy-twins",
    leadKpiValue: "-45%",
    leadKpiLabel: "Faster Outage Isolation",
    tolerance: "Sub-Decimeter Subsurface Tie",
    deliveryCadence: "8 – 16 Weeks Migration",
    deliverableFormats: ["Utility Network FileGDB", "PODS / UPDM Schema", "SCADA Trace API"],
    standards: ["Esri Utility Network", "PODS Pipeline", "Zero-Orphan Topology"],
    targetSectors: ["Water & Wastewater", "Power Grids", "Oil, Gas & Telecom"],
  },
  "digital-twins": {
    serviceId: "digital-twins",
    subTrackId: "geodesy-twins",
    leadKpiValue: "LoD-3",
    leadKpiLabel: "Semantic BIM-GIS Fidelity",
    tolerance: "±3 cm Urban Mesh Registration",
    deliveryCadence: "8 – 18 Weeks Deployment",
    deliverableFormats: ["OGC 3D Tiles", "CityGML 2.0/3.0", "Indexed I3S Scene"],
    standards: ["buildingSMART IFC", "OGC 3D Tiles", "MQTT Telemetry"],
    targetSectors: ["Smart New Cities", "Mega-Airports", "Commercial Campuses"],
  },
  "drone-mapping": {
    serviceId: "drone-mapping",
    subTrackId: "geodesy-twins",
    leadKpiValue: "±1.5 cm",
    leadKpiLabel: "RTK/PPK Horizontal RMSE",
    tolerance: "ASPRS Class I (±3 cm Vertical)",
    deliveryCadence: "5 – 15 Days Corridor Turnaround",
    deliverableFormats: ["Classified LAS/LAZ", "1.5 cm True Ortho", "Cut/Fill Surface XML"],
    standards: ["ASPRS Positional Class I", "ETM / UTM CORS Control", "ISO 19157"],
    targetSectors: ["Highway Corridors", "Bridges & Ports", "Mining & Quarries"],
  },
  "data-engineering": {
    serviceId: "data-engineering",
    subTrackId: "sdi-platforms",
    leadKpiValue: "99.4%+",
    leadKpiLabel: "Verified Topology Integrity",
    tolerance: "100% Rule-Checked Geometry",
    deliveryCadence: "4 – 10 Weeks Pipeline Setup",
    deliverableFormats: ["Partitioned PostGIS", "ArcGIS Data Reviewer Rules", "ISO 19115 Catalog"],
    standards: ["ISO 19157 Quality", "INSPIRE / NSDI", "GiST Spatial Indexing"],
    targetSectors: ["Cadastre & Land Registry", "Transport Authorities", "Environmental Agencies"],
  },
  "gis-app-dev": {
    serviceId: "gis-app-dev",
    subTrackId: "sdi-platforms",
    leadKpiValue: "< 180 ms",
    leadKpiLabel: "Vector Tile Query Latency",
    tolerance: "60 fps Client WebGL Render",
    deliveryCadence: "6 – 12 Weeks Agile Sprints",
    deliverableFormats: ["React + TypeScript WebGIS", "Offline Field App (iOS/Android)", "REST/GraphQL API"],
    standards: ["OWASP AppSec", "WCAG 2.1 AA", "CI/CD Containerized"],
    targetSectors: ["Permitting & E-Gov", "Logistics & Fleet", "Retail Expansion BI"],
  },
  "geo-ai": {
    serviceId: "geo-ai",
    subTrackId: "orbital-geoai",
    leadKpiValue: "< 72 hrs",
    leadKpiLabel: "Regional Vector Update Cycle",
    tolerance: "F1 >= 0.91 Extraction Score",
    deliveryCadence: "3 – 8 Weeks Model + Batch",
    deliverableFormats: ["GeoParquet / GeoJSON", "PostGIS Change Alerts", "Confidence-Scored Shapefiles"],
    standards: ["STAC / COG Compliant", "Human-in-the-Loop QA", "PyTorch Inference"],
    targetSectors: ["Urban Encroachment Watch", "National Mapping", "Defense & Security"],
  },
  "digital-maps": {
    serviceId: "digital-maps",
    subTrackId: "orbital-geoai",
    leadKpiValue: "30 cm",
    leadKpiLabel: "Pan-Sharpened GSD Mosaic",
    tolerance: "1:1,000 – 1:50,000 Topomap Spec",
    deliveryCadence: "2 – 6 Weeks Territory Block",
    deliverableFormats: ["Cloud-Optimized GeoTIFF", "Vector Topomap GDB", "Tile Cache Pyramid"],
    standards: ["RPC Block Triangulation", "FGDC Cartographic Spec", "EPSG Datum Rigor"],
    targetSectors: ["Energy & Mining Concessions", "Regional Governorates", "Coastal Authorities"],
  },
  "dem-models": {
    serviceId: "dem-models",
    subTrackId: "orbital-geoai",
    leadKpiValue: "±2 mm",
    leadKpiLabel: "InSAR Subsidence Sensitivity",
    tolerance: "0.5 m Grid / ASPRS Vertical QA",
    deliveryCadence: "2 – 6 Weeks Terrain Delivery",
    deliverableFormats: ["Bare-Earth DTM GeoTIFF", "Hydro-Conditioned Flow Nets", "Contour CAD / GDB"],
    standards: ["USGS 3DEP Spec", "HydroSHEDS Conditioning", "InSAR Coherence QA"],
    targetSectors: ["Flood Risk Engineering", "Hydropower & Dams", "Rail & Highway Alignment"],
  },
  "building-heights": {
    serviceId: "building-heights",
    subTrackId: "orbital-geoai",
    leadKpiValue: "±0.4 m",
    leadKpiLabel: "nDSM Rooftop Elevation RMSE",
    tolerance: "LoD-1 / LoD-2 City-Scale Massing",
    deliveryCadence: "3 – 7 Weeks Metro Inventory",
    deliverableFormats: ["nDSM Raster + Multipatch", "CityGML LoD-2", "5G RF Clutter Matrix"],
    standards: ["OGC CityGML", "AToll / RF Propagation Ready", "DSM-DTM Normalization"],
    targetSectors: ["5G Telecom Carriers", "Property Tax Registries", "Solar Rooftop Planning"],
  },
  "crop-monitoring": {
    serviceId: "crop-monitoring",
    subTrackId: "orbital-geoai",
    leadKpiValue: "5-Day",
    leadKpiLabel: "Cloud-Free Spectral Cadence",
    tolerance: "10 m Sentinel-2 / Sub-m UAV",
    deliveryCadence: "Continuous Seasonal Watch",
    deliverableFormats: ["NDVI / EVI / NDWI Grids", "Parcel Crop Classification", "Irrigation Deficit Alerts"],
    standards: ["L2A Bottom-of-Atmosphere", "FAO Evapotranspiration", "ISO Crop Codification"],
    targetSectors: ["Desert Reclamation Megafarms", "Agronomy Ministries", "Agri-Finance & Insurance"],
  },
  "oil-spill-detection": {
    serviceId: "oil-spill-detection",
    subTrackId: "orbital-geoai",
    leadKpiValue: "24 / 7",
    leadKpiLabel: "All-Weather SAR Radar Watch",
    tolerance: "Slicks >= 50 m via VV Polar",
    deliveryCadence: "< 45 Min Post-Pass Alert",
    deliverableFormats: ["GeoJSON Slick Polygons", "AIS Vessel Suspect Brief", "Drift Trajectory Forecast"],
    standards: ["IPIECA Spill Protocol", "Sentinel-1 IW / X-Band", "MARPOL Forensics"],
    targetSectors: ["Maritime Canal Authorities", "Offshore Oil & Gas", "Red Sea & Med Coast Guard"],
  },
};

const FALLBACK_PROFILE: ServiceTechnicalProfile = {
  serviceId: "default",
  subTrackId: "sdi-platforms",
  leadKpiValue: "99.4%",
  leadKpiLabel: "Spatial QA Compliance",
  tolerance: "ISO 19157 Validated",
  deliveryCadence: "4 – 12 Weeks",
  deliverableFormats: ["FileGDB", "PostGIS", "OGC Services"],
  standards: ["ISO 19115", "OGC Compliant"],
  targetSectors: ["Public Infrastructure", "Enterprise Operators"],
};

export function getServiceTechnicalProfile(
  serviceId: string
): ServiceTechnicalProfile {
  return (
    SERVICE_TECHNICAL_PROFILES[serviceId] ?? {
      ...FALLBACK_PROFILE,
      serviceId,
    }
  );
}

export function filterAndSearchServices(
  services: ServiceItem[],
  category: "All" | ServiceCategory | string,
  searchQuery: string,
  subTrackFilter: "all" | ServiceSubTrackId = "all"
): ServiceItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return services.filter((service) => {
    if (category !== "All" && service.category !== category) {
      return false;
    }

    const profile = getServiceTechnicalProfile(service.id);
    if (subTrackFilter !== "all" && profile.subTrackId !== subTrackFilter) {
      return false;
    }

    if (!normalizedQuery) return true;

    const haystack = [
      service.index,
      service.title,
      service.subtitle,
      service.description,
      service.extendedContent,
      service.category,
      ...service.tags,
      ...service.features,
      ...profile.standards,
      ...profile.deliverableFormats,
      ...profile.targetSectors,
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export interface GroupedServiceSubTrack {
  meta: ServiceSubTrackMeta;
  items: ServiceItem[];
}

export function groupServicesIntoSubTracks(
  services: ServiceItem[]
): GroupedServiceSubTrack[] {
  const groups: GroupedServiceSubTrack[] = [];

  for (const trackMeta of SERVICE_SUB_TRACKS) {
    const items = services.filter(
      (s) => getServiceTechnicalProfile(s.id).subTrackId === trackMeta.id
    );
    if (items.length > 0) {
      groups.push({ meta: trackMeta, items });
    }
  }

  return groups;
}

export interface ServiceComparisonRow {
  label: string;
  values: string[];
}

export interface ServiceComparisonMatrix {
  services: ServiceItem[];
  rows: ServiceComparisonRow[];
}

export function buildServiceComparisonMatrix(
  allServices: ServiceItem[],
  selectedIds: string[]
): ServiceComparisonMatrix {
  const uniqueCapped = Array.from(new Set(selectedIds)).slice(0, 3);
  const matched = uniqueCapped
    .map((id) => allServices.find((s) => s.id === id))
    .filter((s): s is ServiceItem => Boolean(s));

  if (matched.length === 0) {
    return { services: [], rows: [] };
  }

  const profiles = matched.map((s) => getServiceTechnicalProfile(s.id));

  const rows: ServiceComparisonRow[] = [
    {
      label: "Discipline & Lead Metric",
      values: matched.map(
        (s, idx) => `${s.category} · ${profiles[idx].leadKpiValue} ${profiles[idx].leadKpiLabel}`
      ),
    },
    {
      label: "Accuracy / Tolerance",
      values: profiles.map((p) => p.tolerance),
    },
    {
      label: "Delivery Cadence",
      values: profiles.map((p) => p.deliveryCadence),
    },
    {
      label: "Primary Deliverables",
      values: profiles.map((p) => p.deliverableFormats.join(" · ")),
    },
    {
      label: "Standards & Compliance",
      values: profiles.map((p) => p.standards.join(" · ")),
    },
    {
      label: "Target Sectors",
      values: profiles.map((p) => p.targetSectors.join(" · ")),
    },
    {
      label: "Operational Impact",
      values: matched.map((s) => s.businessValue),
    },
  ];

  return { services: matched, rows };
}
