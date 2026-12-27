import { PARTNERS, type ProjectItem } from "../data/companyData";
import { inferProjectJurisdiction } from "./pageInteractiveHelpers";

export type PartnerRecord = (typeof PARTNERS)[number];

export interface GeodeticHubNode {
  officeId: number;
  label: string;
  city: string;
  lat: number;
  lon: number;
  svgX: number;
  svgY: number;
  epsgCode: string;
  ellipsoid: string;
  centralMeridian: string;
  scaleFactor: string;
  corsStatus: string;
}

export const MENA_GEODETIC_HUBS: GeodeticHubNode[] = [
  {
    officeId: 1,
    label: "Giza Command HQ",
    city: "Dokki, Giza",
    lat: 30.0384,
    lon: 31.2115,
    svgX: 165,
    svgY: 112,
    epsgCode: "EPSG:22992 (ETM Egypt)",
    ellipsoid: "Helmert 1906 / WGS 84",
    centralMeridian: "31° 00' 00\" E",
    scaleFactor: "1.0000",
    corsStatus: "Online · 4 Primary Base Stations",
  },
  {
    officeId: 2,
    label: "New Capital BIM Desk",
    city: "New Cairo / NAC",
    lat: 30.0131,
    lon: 31.7351,
    svgX: 215,
    svgY: 132,
    epsgCode: "EPSG:32636 (UTM 36N)",
    ellipsoid: "WGS 84 (ITRF2014)",
    centralMeridian: "33° 00' 00\" E",
    scaleFactor: "0.9996",
    corsStatus: "Synced · RTK Dual-Band VRS",
  },
  {
    officeId: 3,
    label: "Riyadh Operations",
    city: "Riyadh, KSA",
    lat: 24.7136,
    lon: 46.6753,
    svgX: 435,
    svgY: 214,
    epsgCode: "EPSG:9375 (MTRF-2000)",
    ellipsoid: "GRS 1980 (ITRF2000)",
    centralMeridian: "45° 00' 00\" E",
    scaleFactor: "0.9996",
    corsStatus: "Active · KSA-CORS Differential",
  },
  {
    officeId: 4,
    label: "Muscat Coastal Hub",
    city: "Muscat, Oman",
    lat: 23.588,
    lon: 58.3829,
    svgX: 625,
    svgY: 244,
    epsgCode: "EPSG:3440 (PSD93 / UTM 40N)",
    ellipsoid: "Clarke 1880 / WGS 84",
    centralMeridian: "57° 00' 00\" E",
    scaleFactor: "0.9996",
    corsStatus: "Active · Coastal Tide Telemetry",
  },
];

export function computeGeodesicBaselineKm(
  a: { lat: number; lon: number },
  b: { lat: number; lon: number }
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLon * sinLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
  return Math.round(R * c);
}

export type PipelineSensorInput = "uav-lidar" | "vhr-optical" | "sentinel-sar" | "bim-ifc";
export type PipelineEngineTarget = "arcgis-un" | "postgis-ogc" | "cesium-3d" | "pytorch-geoai";

export interface DeliveryPipelineSpec {
  sensorLabel: string;
  targetLabel: string;
  stages: { step: string; title: string; detail: string }[];
  rmseTolerance: string;
  formats: string[];
  qaGate: string;
  throughputNote: string;
  recommendedService: string;
}

const SENSOR_LABELS: Record<PipelineSensorInput, { label: string; ingest: string; rmse: string; service: string }> = {
  "uav-lidar": {
    label: "UAV LiDAR + RTK/PPK Corridor",
    ingest: "Raw LAS 1.4 / 450 pts/m² Trajectory",
    rmse: "±1.5 cm Horizontal · ±2.0 cm Vertical",
    service: "Precision Drone Mapping & LiDAR",
  },
  "vhr-optical": {
    label: "WorldView-3 / Pléiades VHR Optical",
    ingest: "30 cm Multispectral + RPC Pan-Sharpen",
    rmse: "CE90 <= 1.2 m Orthorectified",
    service: "High-Resolution Digital Maps",
  },
  "sentinel-sar": {
    label: "Sentinel-1 C-Band Radar (SAR)",
    ingest: "Dual-Pol VV/VH All-Weather IW Swaths",
    rmse: "10 m Ground-Range · < 6 Hr Latency",
    service: "Marine & Coastal Oil Spill Detection",
  },
  "bim-ifc": {
    label: "Revit / IFC & CAD Utility As-Builts",
    ingest: "IFC 4.3 / Civil 3D Coordinated Models",
    rmse: "LoD-3 Semantic + Zero Subsurface Clash",
    service: "3D Digital Twins & Smart Cities",
  },
};

const TARGET_LABELS: Record<PipelineEngineTarget, { label: string; schema: string; formats: string[]; qa: string; rate: string }> = {
  "arcgis-un": {
    label: "ArcGIS Utility Network & SDE",
    schema: "Branch-Versioned Subnetwork Connectivity",
    formats: ["FileGDB", "ArcGIS REST Feature", "Utility Subnetwork JSON"],
    qa: "Zero Dangle Nodes + Automated Trace Validation",
    rate: "150,000+ Network Junctions Indexed",
  },
  "postgis-ogc": {
    label: "PostGIS HA & OGC Vector Tiles",
    schema: "Partitioned GiST / BRIN Spatial Cluster",
    formats: ["PostGIS Dump", "MVT Vector Tiles", "OGC API Features GeoJSON"],
    qa: "ST_IsValid Topology Audit + ISO 19115 XML",
    rate: "100M+ Polygons · Sub-120 ms Tile Latency",
  },
  "cesium-3d": {
    label: "Cesium OGC 3D Tiles & Digital Twin",
    schema: "CityGML LoD-3 + Batched 3D Mesh Scene",
    formats: ["OGC 3D Tiles 1.1", "I3S SceneLayer", "LAZ Point Cloud"],
    qa: "Vertical Datum Offset Zeroing + Mesh Closure",
    rate: "60 FPS WebGL Streaming Across 45+ Districts",
  },
  "pytorch-geoai": {
    label: "PyTorch Mask R-CNN GeoAI Pipeline",
    schema: "Chip-Tiled Inference + Temporal Change Diff",
    formats: ["GeoParquet", "COG GeoTIFF", "Vector Encroachment Alerts"],
    qa: "> 94% Validation F1 Score + False-Positive Filter",
    rate: "1.8M+ Hectares Processed Per Cycle",
  },
};

export function buildDeliveryPipelineSpec(
  sensor: PipelineSensorInput,
  target: PipelineEngineTarget
): DeliveryPipelineSpec {
  const s = SENSOR_LABELS[sensor];
  const t = TARGET_LABELS[target];

  return {
    sensorLabel: s.label,
    targetLabel: t.label,
    stages: [
      { step: "01", title: "Sensor Ingest", detail: s.ingest },
      { step: "02", title: "Geodetic Tie-In", detail: "CORS Base & National EPSG Datum Lock" },
      { step: "03", title: "QA/QC Gate", detail: t.qa },
      { step: "04", title: "Engine Load", detail: t.schema },
    ],
    rmseTolerance: s.rmse,
    formats: t.formats,
    qaGate: t.qa,
    throughputNote: t.rate,
    recommendedService: s.service,
  };
}

export interface PortfolioScopeSummary {
  total: number;
  byJurisdiction: { Egypt: number; KSA: number; Oman: number };
  uniqueEntities: number;
  sensorsList: string[];
}

export function summarizeFilteredPortfolio(projects: ProjectItem[]): PortfolioScopeSummary {
  const byJurisdiction = { Egypt: 0, KSA: 0, Oman: 0 };
  const entities = new Set<string>();
  const sensors = new Set<string>();

  for (const p of projects) {
    const jur = inferProjectJurisdiction(p);
    byJurisdiction[jur] += 1;
    entities.add(p.entity);
    if (p.sensor) sensors.add(p.sensor);
  }

  return {
    total: projects.length,
    byJurisdiction,
    uniqueEntities: entities.size,
    sensorsList: Array.from(sensors).slice(0, 4),
  };
}

export interface GalleryBandMode {
  id: "natural" | "nir-contrast" | "thermal-ramp" | "sar-mono";
  label: string;
  filterCss: string;
  note: string;
}

export const GALLERY_BAND_MODES: GalleryBandMode[] = [
  {
    id: "natural",
    label: "True RGB",
    filterCss: "none",
    note: "Calibrated natural optical composite",
  },
  {
    id: "nir-contrast",
    label: "Canopy Contrast",
    filterCss: "contrast(1.14) saturate(1.22) brightness(0.97)",
    note: "Enhanced chlorophyll & surface contrast",
  },
  {
    id: "thermal-ramp",
    label: "Radiometric Relief",
    filterCss: "contrast(1.2) saturate(1.12) brightness(0.94)",
    note: "High-relief surface structural gradient",
  },
  {
    id: "sar-mono",
    label: "SAR Backscatter",
    filterCss: "grayscale(1) contrast(1.28) brightness(1.02)",
    note: "Monochrome radar edge intensity",
  },
];

export interface PartnerPortfolioSummary {
  count: number;
  totalPrograms: number;
  earliestYear: number;
  locations: string[];
}

export function computePartnerPortfolioSummary(partners: readonly PartnerRecord[]): PartnerPortfolioSummary {
  const totalPrograms = partners.reduce((acc, p) => acc + p.projectsCount, 0);
  const earliestYear = partners.reduce(
    (min, p) => Math.min(min, p.since),
    partners[0]?.since ?? 2026
  );
  const locations = Array.from(new Set(partners.map((p) => p.location)));
  return {
    count: partners.length,
    totalPrograms,
    earliestYear,
    locations,
  };
}

export type IndustryLayoutMode =
  | "orbital-telemetry"
  | "sticky-network"
  | "spectral-calibration"
  | "command-stepper"
  | "nsdi-governance"
  | "corridor-panoramic";

export interface IndustryInteractiveLayer {
  id: string;
  label: string;
  specCode: string;
  metricLabel: string;
  metricValue: string;
  protocol: string;
  detail: string;
  readinessPct: number;
}

export interface IndustryChapterSpec {
  sectorId: string;
  layoutMode: IndustryLayoutMode;
  eyebrow: string;
  headlineEmphasis: string;
  regionalScope: string;
  interactiveHeading: string;
  layers: IndustryInteractiveLayer[];
  kpis: { label: string; value: string; unit: string }[];
}

export const INDUSTRY_CHAPTER_SPECS: readonly IndustryChapterSpec[] = [
  {
    sectorId: "oil-gas",
    layoutMode: "orbital-telemetry",
    eyebrow: "Chapter 01 · Hydrocarbon & Maritime Corridor Watch",
    headlineEmphasis: "All-Weather SAR & Pipeline Integrity",
    regionalScope: "Red Sea Offshore · Suez Canal · Eastern Desert Pipelines",
    interactiveHeading: "Inspect Pipeline & Maritime Surveillance Layers",
    layers: [
      {
        id: "pods-lrs",
        label: "PODS 7.0 Linear Graph",
        specCode: "UPDM / PODS",
        metricLabel: "Asset Traceability",
        metricValue: "100% Stationed",
        protocol: "IOGP EPSG:32636 · Smart Pigging Sync",
        detail:
          "Station-calibrated midstream centerline tying weld logs, inline inspection runs, valve chambers, and cathodic stations into a single versioned register.",
        readinessPct: 98,
      },
      {
        id: "row-encroachment",
        label: "ROW Encroachment AI",
        specCode: "30 cm VHR + UAV",
        metricLabel: "Intervention Lead",
        metricValue: "< 48 Hours",
        protocol: "Bi-Weekly Orthomosaic Diff · GeoAI Mask",
        detail:
          "Automated corridor buffer scanning along 30m–100m right-of-way easements to intercept unauthorized excavation, earthworks, and heavy vehicle intrusion.",
        readinessPct: 95,
      },
      {
        id: "sar-oil-watch",
        label: "Sentinel-1 SAR Slick",
        specCode: "C-Band VV/VH",
        metricLabel: "Slick Recall Rate",
        metricValue: "94.2% Validated",
        protocol: "ESA SNAP · Wind-Mask Drift Trajectory",
        detail:
          "Day/night cloud-penetrating radar detection isolating hydrocarbon dampened capillary waves from biogenic look-alikes across offshore loading terminals.",
        readinessPct: 94,
      },
    ],
    kpis: [
      { label: "ROW Alert Turnaround", value: "< 48", unit: "hrs" },
      { label: "SAR Slick Recall", value: "94.2", unit: "%" },
      { label: "Linear Precision", value: "±2.5", unit: "cm" },
    ],
  },
  {
    sectorId: "utilities",
    layoutMode: "sticky-network",
    eyebrow: "Chapter 02 · Subsurface Utility & Grid Engineering",
    headlineEmphasis: "True-Topology Multi-Utility Twins",
    regionalScope: "New Administrative Capital · New Obour · New Suez",
    interactiveHeading: "Trace Subsurface Utility Domains & SCADA Bindings",
    layers: [
      {
        id: "water-mains",
        label: "Potable Water & NRW",
        specCode: "UT-WATER",
        metricLabel: "Isolation Speed",
        metricValue: "45% Faster",
        protocol: "ArcGIS Utility Network · DMA Pressure",
        detail:
          "Subnetwork valve-trace modeling tying District Metered Area flow sensors to pressurized trunk mains to pinpoint bursts and non-revenue water loss.",
        readinessPct: 96,
      },
      {
        id: "power-22kv",
        label: "22 kV Power Feeders",
        specCode: "UT-ELEC",
        metricLabel: "Phase Continuity",
        metricValue: "0 Unchecked",
        protocol: "Terminal Containment · Ring-Main Switchgear",
        detail:
          "Full three-phase feeder connectivity from primary substations down to ring-main units, transformers, and street-lighting cabinets.",
        readinessPct: 97,
      },
      {
        id: "gas-fiber",
        label: "Gas & Fiber Conduits",
        specCode: "UT-CORRIDOR",
        metricLabel: "Clash Prevention",
        metricValue: "3D LoD-3 BIM",
        protocol: "IFC 4.3 · CityGML · Trench Clearance",
        detail:
          "3D vertical clearance envelopes protecting high-pressure gas sleeves and municipal fiber ducts from blind excavation strikes.",
        readinessPct: 93,
      },
    ],
    kpis: [
      { label: "Outage Trace Speed", value: "< 400", unit: "ms" },
      { label: "Incident Isolation", value: "-45", unit: "%" },
      { label: "Subsurface Accuracy", value: "±1.5", unit: "cm" },
    ],
  },
  {
    sectorId: "agriculture",
    layoutMode: "spectral-calibration",
    eyebrow: "Chapter 03 · Reclamation, Crop AI & Soil Informatics",
    headlineEmphasis: "Multi-Spectral Crop & Salinity Intelligence",
    regionalScope: "Toshka · Nile Delta · Upper Egypt Reclamation Belts",
    interactiveHeading: "Calibrate Multi-Spectral & Soil Monitoring Bands",
    layers: [
      {
        id: "ndvi-vigor",
        label: "NDVI Canopy Vigor",
        specCode: "B4 Red / B8 NIR",
        metricLabel: "Parcel Coverage",
        metricValue: "1.8M+ Hectares",
        protocol: "Sentinel-2 L2A · 5-Day Revisit",
        detail:
          "Seasonal crop classification and chlorophyll vigor anomalies across center-pivot reclamation blocks and fragmented Delta parcels.",
        readinessPct: 97,
      },
      {
        id: "ndwi-moisture",
        label: "NDWI Irrigation Stress",
        specCode: "B8A / B11 SWIR",
        metricLabel: "Water Savings",
        metricValue: "40% Runoff Cut",
        protocol: "Thermal ET · Aquifer Quota Sync",
        detail:
          "Early canopy water-stress detection days before visual wilting, guiding variable-rate pivot scheduling and canal allocation.",
        readinessPct: 92,
      },
      {
        id: "soil-salinity",
        label: "Soil Salinity ECe",
        specCode: "Geostatistical Kriging",
        metricLabel: "Sampling Grid",
        metricValue: "±3 cm RTK",
        protocol: "Lab Assay Join · VRA Prescription",
        detail:
          "Field-calibrated soil electrical conductivity rasters identifying salinity accumulation zones for targeted leaching and amendment.",
        readinessPct: 90,
      },
    ],
    kpis: [
      { label: "Runoff Reduction", value: "40", unit: "%" },
      { label: "Mapped Territory", value: "1.8M+", unit: "ha" },
      { label: "Revisit Cadence", value: "5", unit: "days" },
    ],
  },
  {
    sectorId: "public-safety",
    layoutMode: "command-stepper",
    eyebrow: "Chapter 04 · Tactical Dispatch & Hazard Preparedness",
    headlineEmphasis: "Sub-20s Incident Command & Wadi Flood Twins",
    regionalScope: "Civil Defense Operations · Industrial Perimeters · Arid Wadis",
    interactiveHeading: "Step Through Live CAD Incident Response Stages",
    layers: [
      {
        id: "cad-ingest",
        label: "01 Call & Geofence",
        specCode: "CAD-INGEST",
        metricLabel: "Geocode Match",
        metricValue: "< 1.2 sec",
        protocol: "OGC SOS · Perimeter Alert Broker",
        detail:
          "Instant caller geolocation snapped to verified building footprints, critical facility perimeters, and hazardous material inventories.",
        readinessPct: 99,
      },
      {
        id: "avl-routing",
        label: "02 Closest-Unit AVL",
        specCode: "1 Hz TELEMETRY",
        metricLabel: "Dispatch Cycle",
        metricValue: "< 18 sec",
        protocol: "Dijkstra Impedance · Live Roadblocks",
        detail:
          "Real-time emergency fleet routing factoring bridge clearances, live traffic friction, and flash-flooded road closures.",
        readinessPct: 96,
      },
      {
        id: "flood-sim",
        label: "03 Wadi Flood Overlay",
        specCode: "HEC-RAS + DEM",
        metricLabel: "Elevation RMSE",
        metricValue: "±5.0 cm LiDAR",
        protocol: "Hydrological Runoff · Evacuation Axis",
        detail:
          "High-resolution UAV terrain models forecasting wadi flash-flood inundation depths and safe arterial evacuation paths.",
        readinessPct: 94,
      },
    ],
    kpis: [
      { label: "Dispatch Turnaround", value: "< 18", unit: "sec" },
      { label: "AVL Refresh", value: "1", unit: "Hz" },
      { label: "Command Uptime", value: "99.95", unit: "%" },
    ],
  },
  {
    sectorId: "government",
    layoutMode: "nsdi-governance",
    eyebrow: "Chapter 05 · Sovereign Land Administration & Permitting",
    headlineEmphasis: "Zero-Overlap Cadastral & GeoFlow Hubs",
    regionalScope: "45+ Smart Communities · Ministerial Directorates",
    interactiveHeading: "Audit Automated GeoFlow Permitting & LADM Gates",
    layers: [
      {
        id: "parcel-topology",
        label: "Parcel Overlap Gate",
        specCode: "ISO 19152 LADM",
        metricLabel: "Unchecked Overlaps",
        metricValue: "0% Allowed",
        protocol: "PostGIS Topology · ST_IsValid",
        detail:
          "Mathematical parcel boundary validation preventing overlapping land allocations, deed conflicts, and unindexed subdivisions.",
        readinessPct: 100,
      },
      {
        id: "zoning-setback",
        label: "Zoning & Setback BPM",
        specCode: "BPMN 2.0",
        metricLabel: "Approval Cycle",
        metricValue: "-60% Lead Time",
        protocol: "Automated Buffer & Height Rules",
        detail:
          "Self-checking building permit submission against municipal zoning envelopes, road setbacks, and subsurface utility clearances.",
        readinessPct: 95,
      },
      {
        id: "urban-change-ai",
        label: "Informal Growth AI",
        specCode: "VHR Change Mask",
        metricLabel: "Audit Cadence",
        metricValue: "Quarterly",
        protocol: "30 cm Optical · Tax Roll Sync",
        detail:
          "City-wide automated rooftop extraction comparing new structures against active building permits and municipal tax rolls.",
        readinessPct: 93,
      },
    ],
    kpis: [
      { label: "Approval Speedup", value: "60+", unit: "%" },
      { label: "Parcel Overlap Errors", value: "0", unit: "%" },
      { label: "Urban Deployments", value: "45+", unit: "cities" },
    ],
  },
  {
    sectorId: "transportation",
    layoutMode: "corridor-panoramic",
    eyebrow: "Chapter 06 · Strategic Highway, Rail & Bridge Corridors",
    headlineEmphasis: "Mega-Corridor Geodesy, Mobile LiDAR & Bathymetry",
    regionalScope: "El-Dabaa · Kalabsha · Qous · Ring Road · Sohar Port",
    interactiveHeading: "Explore Corridor Surveying & Linear Asset Modalities",
    layers: [
      {
        id: "cors-geodesy",
        label: "CORS Primary Control",
        specCode: "EPSG:32636 / ETM",
        metricLabel: "Network Closure",
        metricValue: "±1.5 cm RTK",
        protocol: "Dual-Frequency GNSS · Static Closure",
        detail:
          "Continuous geodetic backbone tying multi-hundred-kilometer highway contractors and interchange ramps onto a single zero-drift datum.",
        readinessPct: 99,
      },
      {
        id: "mobile-lidar",
        label: "Mobile & UAV LiDAR",
        specCode: "450 pts/m²",
        metricLabel: "Capture Speed",
        metricValue: "15x Faster",
        protocol: "ASPRS Class I · Zero Lane Closures",
        detail:
          "Vehicle-mounted and aerial laser scanning capturing pavement rutting, bridge clearances, signage, and earthwork cut/fill volumes safely.",
        readinessPct: 97,
      },
      {
        id: "nile-bathymetry",
        label: "Bridge & Port Sonar",
        specCode: "IHO S-44 Special",
        metricLabel: "Depth Precision",
        metricValue: "±5.0 cm Sonar",
        protocol: "Multibeam Echosounder · Scour TIN",
        detail:
          "High-density underwater pier scour profiling across Nile crossings and coastal marinas integrated with Linear Referencing BI.",
        readinessPct: 95,
      },
    ],
    kpis: [
      { label: "Capture Speedup", value: "15x", unit: "faster" },
      { label: "Surveyed Axes", value: "900+", unit: "km" },
      { label: "Fleet Fuel Savings", value: "15", unit: "%" },
    ],
  },
];

export function getIndustryChapterSpec(sectorId: string): IndustryChapterSpec {
  return (
    INDUSTRY_CHAPTER_SPECS.find((s) => s.sectorId === sectorId) ||
    INDUSTRY_CHAPTER_SPECS[0]
  );
}

export interface ServiceLifecycleGate {
  step: string;
  title: string;
  metric: string;
  summary: string;
  deliverable: string;
}

export const SERVICE_LIFECYCLE_GATES: readonly ServiceLifecycleGate[] = [
  {
    step: "01",
    title: "CORS Geodetic Lock",
    metric: "±8 mm + 1 ppm",
    summary: "Establish primary GNSS control & national datum parameters (ETM, UTM 35–40N, MTRF-2000).",
    deliverable: "Adjusted Control Network Report",
  },
  {
    step: "02",
    title: "Multi-Sensor Capture",
    metric: "450 pts/m² · 30 cm",
    summary: "Deploy UAV LiDAR, mobile mapping, multibeam sonar, or tasked optical/SAR constellations.",
    deliverable: "Calibrated LAS 1.4 & L2A Rasters",
  },
  {
    step: "03",
    title: "ISO 19115 / 19157 QA",
    metric: "0% Topology Errors",
    summary: "Run automated Python & Data Reviewer checks for sliver removal, connectivity, and vertical closure.",
    deliverable: "Signed QA/QC Lineage Dossier",
  },
  {
    step: "04",
    title: "Sovereign Publishing",
    metric: "< 120 ms MVT",
    summary: "Stream governed PostGIS, ArcGIS Enterprise, and OGC 3D Tiles into live operational dashboards.",
    deliverable: "Production Web/3D GIS Cutover",
  },
];

export interface PlatformStackTier {
  tier: string;
  code: string;
  title: string;
  summary: string;
  components: string[];
  sla: string;
}

export const PLATFORM_STACK_TIERS: readonly PlatformStackTier[] = [
  {
    tier: "Layer 01",
    code: "SOVEREIGN DATA CORE",
    title: "Spatial Persistence & OGC Security Gateway",
    summary: "Federated PostGIS and ArcGIS Enterprise repositories enforcing row-level permissions and branch versioning.",
    components: ["GeoCore SDI & Portal", "PostGIS GiST Partitioning", "ISO 19115 Lineage Vault"],
    sla: "< 120 ms Tile Latency · 99.95% HA",
  },
  {
    tier: "Layer 02",
    code: "WORKFLOW & COMMAND",
    title: "Location BPM, Dispatch & 3D Utility Digital Twins",
    summary: "Operational engines turning static parcels and underground networks into real-time permitting and dispatch consoles.",
    components: ["GeoFlow Permitting & BPM", "GeoGuard Command (ICS)", "GeoTwin Command 3D"],
    sla: "-65% Permit Cycle · < 18s Dispatch",
  },
  {
    tier: "Layer 03",
    code: "ORBITAL & FIELD EDGE",
    title: "Autonomous Satellite GeoAI & Offline RTK Roaming",
    summary: "Continuous field-to-cloud synchronization combining centimeter-grade rovers with automated Sentinel-1/2 PyTorch inference.",
    components: ["GeoInspect & Field Tracker", "GeoWatch SAR Monitor", "10,000 km²/Hr GeoAI"],
    sla: "±1.5 cm RTK · 24/7 Cloud-Free SAR",
  },
];

