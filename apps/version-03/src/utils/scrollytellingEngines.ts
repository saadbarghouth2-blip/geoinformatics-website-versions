export interface MultiActProgressState {
  /** Overall clamped progress [0..1] across the sticky container */
  progress: number;
  /** Smooth 0..1 curve for Act 01 stage elements */
  act1Progress: number;
  /** Smooth 0..1 curve for Act 02 transformation / scanning pass */
  act2Progress: number;
  /** Smooth 0..1 curve for Act 03 full reveal & lock-in */
  act3Progress: number;
  /** Discrete act index (1 | 2 | 3) for telemetry headers & active tabs */
  activeAct: 1 | 2 | 3;
  /** Periodic 0..1 sweep phase useful for gentle synchronized scanlines */
  scanPhase: number;
}

export const ACT_SCROLL_PROGRESS: readonly [number, number, number] = [0.06, 0.48, 0.86];

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function smoothstep(progress: number, start: number, end: number): number {
  const p = clamp01(progress);
  if (end <= start) return p >= end ? 1 : 0;
  const t = clamp01((p - start) / (end - start));
  return Number((t * t * (3 - 2 * t)).toFixed(4));
}

export function lerp(start: number, end: number, t: number): number {
  return Number((start + (end - start) * clamp01(t)).toFixed(3));
}

/**
 * Deterministic 3-Act scroll progression curve used by every pinned cinema stage.
 * Guarantees crisp visibility at entry (p = 0), rich progressive transformation across
 * 0.18..0.88, and static complete frame under `prefers-reduced-motion`.
 */
export function computeMultiActTransforms(
  progress: number,
  reducedMotion: boolean = false
): MultiActProgressState {
  if (reducedMotion) {
    return {
      progress: 1,
      act1Progress: 1,
      act2Progress: 1,
      act3Progress: 1,
      activeAct: 3,
      scanPhase: 0.65,
    };
  }

  const p = clamp01(progress);
  const act1Progress = smoothstep(p, 0.0, 0.28);
  const act2Progress = smoothstep(p, 0.24, 0.64);
  const act3Progress = smoothstep(p, 0.56, 0.92);
  const activeAct: 1 | 2 | 3 = p >= 0.6 ? 3 : p >= 0.26 ? 2 : 1;
  const scanPhase = Number((((p * 3.2) % 1) * 0.85 + 0.08).toFixed(3));

  return {
    progress: Number(p.toFixed(4)),
    act1Progress,
    act2Progress,
    act3Progress,
    activeAct,
    scanPhase,
  };
}

/** Computes crisp 2D coordinates for a N-axis competency radar polygon inside a circular SVG viewBox. */
export function computeRadarPolygonPoints(
  scores: readonly number[],
  cx: number,
  cy: number,
  maxRadius: number,
  scaleFactor: number = 1
): string {
  const count = scores.length;
  if (count === 0) return "";
  const clampedScale = clamp01(scaleFactor);
  return scores
    .map((score, i) => {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / count;
      const r = maxRadius * clamp01(score) * (0.28 + 0.72 * clampedScale);
      const x = (cx + Math.cos(angle) * r).toFixed(2);
      const y = (cy + Math.sin(angle) * r).toFixed(2);
      return `${x},${y}`;
    })
    .join(" ");
}

/* -------------------------------------------------------------------------- */
/*  Domain Datasets for Non-Globe Sticky Scrollytelling Cinemas               */
/* -------------------------------------------------------------------------- */

export interface ScrollyActCopy {
  index: "01" | "02" | "03";
  shortTitle: string;
  headline: string;
  detail: string;
  metric: string;
}

export const CORRIDOR_LIDAR_ACTS: readonly ScrollyActCopy[] = [
  {
    index: "01",
    shortTitle: "Aerial LiDAR Pass",
    headline: "Multi-Return Laser Swath & CORS Control",
    detail: "Low-altitude UAV LiDAR beams resolve rail beds, overhead pylons, and terrain breaklines at 450 pts/m².",
    metric: "450 pts/m² · ±3 cm RMSE",
  },
  {
    index: "02",
    shortTitle: "Surface Twin Mesh",
    headline: "BIM-GIS Corridor & Right-of-Way Alignment",
    detail: "Bridge piers, carriageways, and parcel boundaries align continuously along EPSG:22992 ETM datum.",
    metric: "340 km Corridor · LoD-3 Mesh",
  },
  {
    index: "03",
    shortTitle: "Subsurface Utilities",
    headline: "Underground Clash Isolation & Trench Depths",
    detail: "GPR & as-built vaults reveal 132 kV power, fiber ducts, water mains, and hydrocarbon trunks prior to excavation.",
    metric: "0 Clash Surprises · 4 Utility Strata",
  },
];

export interface SubsurfaceUtilityStratum {
  id: string;
  label: string;
  depthLabel: string;
  spec: string;
  color: string;
  yOffsetPx: number;
}

export const SUBSURFACE_UTILITY_STRATA: readonly SubsurfaceUtilityStratum[] = [
  {
    id: "fiber",
    label: "Backbone Fiber Conduits",
    depthLabel: "-1.2 m",
    spec: "Dual HDPE Ducts · Redundant Ring Telemetry",
    color: "#38bdf8",
    yOffsetPx: 14,
  },
  {
    id: "power",
    label: "132 kV Transmission Trunk",
    depthLabel: "-2.4 m",
    spec: "XLPE Armored Cables · Thermal SCADA Probes",
    color: "#f59e0b",
    yOffsetPx: 30,
  },
  {
    id: "water",
    label: "Pressurized Water Main (1,200 mm)",
    depthLabel: "-3.8 m",
    spec: "Ductile Iron · Acoustic Leak Isolation Valves",
    color: "#60a5fa",
    yOffsetPx: 46,
  },
  {
    id: "hydrocarbon",
    label: "High-Pressure Gas Feeder",
    depthLabel: "-5.5 m",
    spec: "Cathodic Protected Steel · Integrity Buffer",
    color: "#fb7185",
    yOffsetPx: 62,
  },
];

export interface ServiceAcquisitionMode {
  id: "cors" | "lidar" | "sonar" | "qaqc";
  label: string;
  instrument: string;
  tolerance: string;
  outputFormat: string;
  summary: string;
  svgHighlightIndex: number;
}

export const SERVICES_ACQUISITION_MODES: readonly ServiceAcquisitionMode[] = [
  {
    id: "cors",
    label: "CORS GNSS Control",
    instrument: "Trimble R12i Multi-Band Base & Rover",
    tolerance: "±1.5 cm Horizontal · ±2.0 cm Vertical",
    outputFormat: "EPSG:22992 ETM / WGS 84 UTM Control",
    summary: "Establishes invariant primary geodetic control monuments ahead of all corridor or parcel digitization.",
    svgHighlightIndex: 0,
  },
  {
    id: "lidar",
    label: "UAV LiDAR Corridor",
    instrument: "Full-Waveform Aerial Laser + IMU PPK",
    tolerance: "±3.0 cm ASPRS Class I Terrain RMSE",
    outputFormat: "Classified LAS/LAZ + Hydro Breaklines",
    summary: "Captures dense bare-earth topography, vegetation canopy encroachment, and overhead conductor clearances.",
    svgHighlightIndex: 1,
  },
  {
    id: "sonar",
    label: "Multibeam Bathymetry",
    instrument: "IHO S-44 Special Order Vessel Sonar",
    tolerance: "±2.5 cm Sub-Surface Bed Profile",
    outputFormat: "Scour Contours + Dredging Volumes",
    summary: "Maps submerged bridge scour zones, navigation channels, and port berths in single synchronized sweeps.",
    svgHighlightIndex: 2,
  },
  {
    id: "qaqc",
    label: "ISO 19115 QA/QC",
    instrument: "Automated Topology & Rule Validator",
    tolerance: "0 Unresolved Overlaps or Gaps",
    outputFormat: "Verified PostGIS / ArcGIS Utility Network",
    summary: "Enforces strict network connectivity, domain subtype rules, and compliance certificates prior to handover.",
    svgHighlightIndex: 3,
  },
];

export interface SpectralPrismProfile {
  id: "ndvi" | "hydrocarbon" | "sar-spill" | "urban-thermal";
  label: string;
  bandRange: string;
  sensor: string;
  primaryMetric: string;
  wavelengthPts: readonly [number, number, number, number, number, number];
  accentColor: string;
  insight: string;
}

export const SPECTRAL_PRISM_SIGNATURES: readonly SpectralPrismProfile[] = [
  {
    id: "ndvi",
    label: "Crop Stress & NDVI",
    bandRange: "0.49 – 0.84 µm (Visible + NIR)",
    sensor: "Sentinel-2 L2A · 10 m Red-Edge",
    primaryMetric: "NDVI 0.78 · Evapotranspiration Mapped",
    wavelengthPts: [0.16, 0.24, 0.14, 0.72, 0.88, 0.42],
    accentColor: "#34d399",
    insight: "Chlorophyll red absorption paired with crisp NIR plateau isolates irrigation deficits 10 days early.",
  },
  {
    id: "hydrocarbon",
    label: "Mineral & SWIR Alteration",
    bandRange: "1.61 – 2.20 µm (SWIR-1 / SWIR-2)",
    sensor: "WorldView-3 SWIR + Landsat-9 OLI",
    primaryMetric: "Clay & Iron Oxide Ratio 1.94",
    wavelengthPts: [0.28, 0.36, 0.44, 0.56, 0.91, 0.84],
    accentColor: "#f59e0b",
    insight: "Short-wave infrared absorption troughs pinpoint hydrocarbon seepage haloes and mineral quarries.",
  },
  {
    id: "sar-spill",
    label: "Maritime C-SAR Slicks",
    bandRange: "5.405 GHz Active Microwave (VV/VH)",
    sensor: "Sentinel-1 IW GRD · Day/Night All-Weather",
    primaryMetric: "-22.4 dB Dampening · Drift Vector Locked",
    wavelengthPts: [0.78, 0.66, 0.52, 0.32, 0.18, 0.14],
    accentColor: "#38bdf8",
    insight: "Bragg scattering attenuation suppresses sea roughness, delineating oil slick boundaries through dense clouds.",
  },
  {
    id: "urban-thermal",
    label: "Urban Heat & Impervious",
    bandRange: "10.6 – 12.5 µm (Thermal IR + Optical)",
    sensor: "Landsat TIRS-2 · Fusion 10 m",
    primaryMetric: "+4.8°C Canopy Cooling Delta",
    wavelengthPts: [0.46, 0.42, 0.58, 0.49, 0.67, 0.92],
    accentColor: "#fb7185",
    insight: "Sub-district radiant skin temperature fused with roof footprints directs municipal green corridor siting.",
  },
];

export interface PlatformClusterPreset {
  id: "onprem" | "national-cloud" | "hybrid-edge";
  label: string;
  latencyMs: string;
  uptime: string;
  concurrency: string;
  securityPosture: string;
  summary: string;
}

export const PLATFORM_TOPOLOGY_PRESETS: readonly PlatformClusterPreset[] = [
  {
    id: "onprem",
    label: "Sovereign Air-Gapped",
    latencyMs: "38 ms LAN",
    uptime: "99.99% HA",
    concurrency: "2,400 Editors",
    securityPosture: "Zero Egress · PKI + HSM Key Vault",
    summary: "Runs wholly inside ministry or defense data centers on hardened PostGIS + Kubernetes clusters.",
  },
  {
    id: "national-cloud",
    label: "National Spatial Cloud",
    latencyMs: "72 ms CDN",
    uptime: "99.98% Multi-AZ",
    concurrency: "18,000+ Citizens",
    securityPosture: "ISO 27001 · WAF + OGC Token Auth",
    summary: "Horizontally autoscales MVT vector tile caching for national permitting portals and municipal dashboards.",
  },
  {
    id: "hybrid-edge",
    label: "Hybrid Field Edge",
    latencyMs: "110 ms Sync",
    uptime: "Offline Resilient",
    concurrency: "850 Field Tablets",
    securityPosture: "Encrypted GeoPackage Delta Merge",
    summary: "Allows utility inspection crews in desert corridors to capture offline and reconcile branch versions cleanly.",
  },
];

export interface IndustryStrataPreset {
  id: "energy" | "utilities" | "smart-cities" | "transport";
  label: string;
  datum: string;
  kpi: string;
  surfaceLayer: string;
  subsurfaceLayer: string;
  alertMessage: string;
}

export const INDUSTRY_STRATA_PRESETS: readonly IndustryStrataPreset[] = [
  {
    id: "energy",
    label: "Oil & Gas Pipelines",
    datum: "WGS 84 UTM 36N · KP Chainage",
    kpi: "60% Faster Integrity Audits",
    surfaceLayer: "SAR Right-of-Way Encroachment & Flare Thermal Grid",
    subsurfaceLayer: "-5.5 m Transmission Mainline + Valve Pit Telemetry",
    alertMessage: "Zero unpermitted trenching detections across 1,420 km corridor",
  },
  {
    id: "utilities",
    label: "Power & Water Grids",
    datum: "ArcGIS Utility Network UN-4",
    kpi: "45% Quicker Outage Isolation",
    surfaceLayer: "MV Transformer Substations & Smart Meter Sectors",
    subsurfaceLayer: "-2.4 m 132 kV Conduits & -3.8 m Ductile Water Mains",
    alertMessage: "Upstream breaker trace isolates fault to 3 downstream service nodes",
  },
  {
    id: "smart-cities",
    label: "NUCA New Cities",
    datum: "BIM IFC 4.3 + CityGML LoD-3",
    kpi: "100% Permit Parcel Reconciliation",
    surfaceLayer: "3D Urban Massing, Parcels & Solar Roof Potential",
    subsurfaceLayer: "Shared Multi-Utility Tunnel & District Cooling Loops",
    alertMessage: "Automated parcel overlap validation passed across 42,000 plots",
  },
  {
    id: "transport",
    label: "High-Speed & Ring Roads",
    datum: "EPSG:22992 ETM · LRS Milepost",
    kpi: "±3 cm Vertical Design Accuracy",
    surfaceLayer: "Elevated Viaducts, Interchanges & Rail Overhead Catenery",
    subsurfaceLayer: "Culvert Hydrology Drainage & Foundation Pile Clearances",
    alertMessage: "Cut/fill earthwork balanced within 0.8% design tolerance",
  },
];

export interface ProjectCorridorProfile {
  id: string;
  label: string;
  lengthKm: string;
  totalKm: number;
  datum: string;
  cutVolume: string;
  fillVolume: string;
  sensorStack: string;
  minElevM: number;
  maxElevM: number;
  designGradeElevM: number;
  /** Y percentages (18..76) along 7 sampled stations */
  elevationPts: readonly [number, number, number, number, number, number, number];
}

export interface CorridorStationTelemetry {
  stationKm: number;
  stationLabel: string;
  groundElevM: number;
  designElevM: number;
  deltaM: number;
  earthworkMode: "CUT" | "FILL" | "GRADE";
  caliperPct: number;
}

export const PROJECT_CHAINAGE_CORRIDORS: readonly ProjectCorridorProfile[] = [
  {
    id: "dabaa",
    label: "El Dabaa Axis · 340 km",
    lengthKm: "0+000 → 340+000 km",
    totalKm: 340,
    datum: "EPSG:22992 ETM Egypt",
    cutVolume: "4.82M m³",
    fillVolume: "4.65M m³",
    sensorStack: "UAV LiDAR · CORS RTK GNSS · Ortho 5 cm",
    minElevM: 42,
    maxElevM: 148,
    designGradeElevM: 94,
    elevationPts: [64, 52, 34, 41, 26, 38, 56],
  },
  {
    id: "kalabsha",
    label: "Kalabsha Nile Axis · 23 km",
    lengthKm: "0+000 → 23+400 km",
    totalKm: 23.4,
    datum: "WGS 84 UTM 36N + IHO S-44",
    cutVolume: "1.14M m³",
    fillVolume: "1.22M m³",
    sensorStack: "Multibeam Sonar · Robotic Total Station",
    minElevM: 76,
    maxElevM: 136,
    designGradeElevM: 108,
    elevationPts: [42, 46, 72, 22, 70, 44, 38],
  },
  {
    id: "ring",
    label: "Regional Ring · 400 km",
    lengthKm: "0+000 → 400+000 km",
    totalKm: 400,
    datum: "PostGIS LRS + Mobile MMS",
    cutVolume: "7.35M m³",
    fillVolume: "7.18M m³",
    sensorStack: "Mobile Laser Mapping · GPR Subsurface",
    minElevM: 28,
    maxElevM: 112,
    designGradeElevM: 68,
    elevationPts: [58, 44, 38, 28, 34, 49, 41],
  },
];

/** Smooth Catmull-Rom 1D spline interpolation with clamped boundary tangents. */
export function sampleCatmullRomValue(pts: readonly number[], t: number): number {
  const n = pts.length;
  if (n === 0) return 0;
  if (n === 1) return pts[0];
  const u = clamp01(t) * (n - 1);
  const idx = Math.min(n - 2, Math.floor(u));
  const s = u - idx;

  const p0 = pts[Math.max(0, idx - 1)];
  const p1 = pts[idx];
  const p2 = pts[Math.min(n - 1, idx + 1)];
  const p3 = pts[Math.min(n - 1, idx + 2)];

  const s2 = s * s;
  const s3 = s2 * s;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * s +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * s2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * s3)
  );
}

/** Deterministic corridor geological micro-variation that vanishes cleanly at corridor endpoints. */
function sampleCorridorTopographyPct(t: number, corridor: ProjectCorridorProfile): number {
  const clamped = clamp01(t);
  const basePct = sampleCatmullRomValue(corridor.elevationPts, clamped);
  const seed = corridor.id.charCodeAt(0) * 0.73 + corridor.totalKm * 0.05;
  const endFade = Math.sin(clamped * Math.PI);
  const microWave =
    (Math.sin(clamped * Math.PI * 7 + seed) * 1.15 +
      Math.cos(clamped * Math.PI * 15 + seed * 1.4) * 0.55 +
      Math.sin(clamped * Math.PI * 37 + seed * 0.7) * 0.22 +
      Math.sin(clamped * Math.PI * 71 + seed * 1.2) * 0.09) *
    endFade;
  return Math.max(12, Math.min(86, basePct + microWave));
}

/** Engineered vertical grade alignment (PGL) with gentle realistic corridor slope & sag/crest curve. */
export function sampleCorridorDesignGradeM(t: number, corridor: ProjectCorridorProfile): number {
  const clamped = clamp01(t);
  const spanM = Math.max(1, corridor.maxElevM - corridor.minElevM);
  const slopeDelta = (clamped - 0.5) * (-0.06 * spanM);
  const crestCurve = Math.sin(clamped * Math.PI) * (0.018 * spanM);
  return Number((corridor.designGradeElevM + slopeDelta + crestCurve).toFixed(1));
}

/** Computes live interpolated elevation & cut/fill balance at a scroll progress along a project corridor. */
export function computeCorridorStationTelemetry(
  progress: number,
  corridor: ProjectCorridorProfile
): CorridorStationTelemetry {
  const p = clamp01(progress);
  const pct = sampleCorridorTopographyPct(p, corridor);

  const groundElevM = Number(
    (corridor.minElevM + ((pct - 18) / 62) * (corridor.maxElevM - corridor.minElevM)).toFixed(1)
  );
  const designElevM = sampleCorridorDesignGradeM(p, corridor);
  const deltaM = Number((groundElevM - designElevM).toFixed(1));
  const earthworkMode: "CUT" | "FILL" | "GRADE" =
    deltaM > 0.4 ? "CUT" : deltaM < -0.4 ? "FILL" : "GRADE";

  const stationKm = Number((p * corridor.totalKm).toFixed(1));
  const wholeKm = Math.floor(stationKm);
  const meters = Math.round((stationKm - wholeKm) * 1000)
    .toString()
    .padStart(3, "0");

  return {
    stationKm,
    stationLabel: `KP ${wholeKm}+${meters}`,
    groundElevM,
    designElevM,
    deltaM,
    earthworkMode,
    caliperPct: Math.round(p * 100),
  };
}

export interface CorridorProfileSvgGeometry {
  dGroundLine: string;
  dSubsurfaceFill: string;
  dDesignGradeLine: string;
  dCutFillZone: string;
  dAbovePglClip: string;
  dBelowPglClip: string;
  crossingPts: { x: number; y: number }[];
  mapElevToY: (elevM: number) => number;
}

/**
 * Generates high-density smooth Catmull-Rom elevation contours, sloped vertical PGL tangent paths,
 * exact cut/fill clip masks, and natural grade-crossing pivot coordinates for Civil/DTM profile charts.
 */
export function buildCorridorProfileGeometry(
  corridor: ProjectCorridorProfile,
  bounds: { xStart: number; xEnd: number; yTop: number; yBottom: number; svgHeight: number },
  sampleCount: number = 65
): CorridorProfileSvgGeometry {
  const { xStart, xEnd, yTop, yBottom, svgHeight } = bounds;
  const steps = Math.max(16, sampleCount);
  const elevSpan = Math.max(1, corridor.maxElevM - corridor.minElevM);

  const mapElevToY = (elevM: number) =>
    Number((yBottom - ((elevM - corridor.minElevM) / elevSpan) * (yBottom - yTop)).toFixed(1));

  const groundPts: { x: number; y: number }[] = [];
  const designPts: { x: number; y: number }[] = [];
  const crossingPts: { x: number; y: number }[] = [];

  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const x = Number((xStart + t * (xEnd - xStart)).toFixed(1));
    const tel = computeCorridorStationTelemetry(t, corridor);
    const gy = mapElevToY(tel.groundElevM);
    const dy = mapElevToY(tel.designElevM);
    groundPts.push({ x, y: gy });
    designPts.push({ x, y: dy });

    if (i > 0) {
      const prevDiff = groundPts[i - 1].y - designPts[i - 1].y;
      const currDiff = gy - dy;
      if ((prevDiff <= 0 && currDiff > 0) || (prevDiff >= 0 && currDiff < 0)) {
        const ratio = Math.abs(prevDiff) / Math.max(0.001, Math.abs(prevDiff - currDiff));
        crossingPts.push({
          x: Number((groundPts[i - 1].x + (x - groundPts[i - 1].x) * ratio).toFixed(1)),
          y: Number((designPts[i - 1].y + (dy - designPts[i - 1].y) * ratio).toFixed(1)),
        });
      }
    }
  }

  const dGroundLine = groundPts
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
    .join(" ");
  const dDesignGradeLine = designPts
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
    .join(" ");
  const dSubsurfaceFill = `${dGroundLine} L ${xEnd} ${yBottom + 16} L ${xStart} ${yBottom + 16} Z`;

  const reversedDesign = [...designPts]
    .reverse()
    .map((pt) => `L ${pt.x} ${pt.y}`)
    .join(" ");
  const dCutFillZone = `${dGroundLine} ${reversedDesign} Z`;

  const dAbovePglClip = `M ${xStart} 0 L ${xEnd} 0 ${reversedDesign} Z`;
  const dBelowPglClip = `${dDesignGradeLine} L ${xEnd} ${svgHeight} L ${xStart} ${svgHeight} Z`;

  return {
    dGroundLine,
    dSubsurfaceFill,
    dDesignGradeLine,
    dCutFillZone,
    dAbovePglClip,
    dBelowPglClip,
    crossingPts,
    mapElevToY,
  };
}

export interface CareerRadarTrack {
  id: "gis-specialist" | "spatial-analyst" | "rs-sar-scientist" | "python-automation";
  label: string;
  hoursLabel: string;
  targetRole: string;
  axesLabels: readonly [string, string, string, string, string, string];
  scores: readonly [number, number, number, number, number, number];
  accentColor: string;
  capstone: string;
}

export const CAREER_RADAR_PROFILES: readonly CareerRadarTrack[] = [
  {
    id: "gis-specialist",
    label: "GIS Specialist",
    hoursLabel: "60 Lab Hours · 3 Core Courses",
    targetRole: "Geodatabase & Web Portal Production",
    axesLabels: ["CRS & Datum", "Spatial SQL", "QA Topology", "RS / SAR", "Python / PyQGIS", "Web GIS"],
    scores: [0.95, 0.72, 0.92, 0.42, 0.45, 0.88],
    accentColor: "#38bdf8",
    capstone: "Published Enterprise File Geodatabase + ArcGIS Online Field Dashboard",
  },
  {
    id: "spatial-analyst",
    label: "Spatial Analyst",
    hoursLabel: "75 Lab Hours · 4 Advanced Courses",
    targetRole: "Hydrology, Suitability & Automation",
    axesLabels: ["CRS & Datum", "Spatial SQL", "QA Topology", "RS / SAR", "Python / PyQGIS", "Web GIS"],
    scores: [0.9, 0.94, 0.95, 0.65, 0.86, 0.74],
    accentColor: "#60a5fa",
    capstone: "PostGIS + ModelBuilder Watershed & Multi-Criteria Site Selection Suite",
  },
  {
    id: "rs-sar-scientist",
    label: "RS & SAR Scientist",
    hoursLabel: "70 Lab Hours · EO & Cloud Track",
    targetRole: "Satellite Processing, SAR & Earth Engine",
    axesLabels: ["CRS & Datum", "Spatial SQL", "QA Topology", "RS / SAR", "Python / PyQGIS", "Web GIS"],
    scores: [0.86, 0.68, 0.78, 0.98, 0.82, 0.71],
    accentColor: "#f59e0b",
    capstone: "Automated Sentinel-1 Oil Spill Detector + Multi-Year GEE Change Portal",
  },
  {
    id: "python-automation",
    label: "Automation Engineer",
    hoursLabel: "60 Lab Hours · Scripting Track",
    targetRole: "GeoPandas, Rasterio & Enterprise Pipelines",
    axesLabels: ["CRS & Datum", "Spatial SQL", "QA Topology", "RS / SAR", "Python / PyQGIS", "Web GIS"],
    scores: [0.88, 0.95, 0.9, 0.76, 0.98, 0.84],
    accentColor: "#34d399",
    capstone: "Headless GeoPandas / Rasterio QA Engine & Automated Atlas Publisher",
  },
];

export interface AboutCaliperTier {
  id: "orbital" | "aerial" | "lidar" | "tls";
  label: string;
  scale: string;
  tolerance: string;
  division: string;
  gridCount: number;
}

export const ABOUT_CALIPER_TIERS: readonly AboutCaliperTier[] = [
  {
    id: "orbital",
    label: "Orbital 10 m",
    scale: "1:50,000 National Footprint",
    tolerance: "±2.5 m Absolute Planimetric",
    division: "DIV-03 · GeoAI & EO",
    gridCount: 4,
  },
  {
    id: "aerial",
    label: "Aerial 30 cm",
    scale: "1:2,500 Municipal Block",
    tolerance: "±15 cm Orthomosaic RMSE",
    division: "DIV-02 · Enterprise SDI",
    gridCount: 8,
  },
  {
    id: "lidar",
    label: "UAV LiDAR ±3 cm",
    scale: "1:500 Corridor & Utility",
    tolerance: "±3.0 cm ASPRS Class I",
    division: "DIV-01 · Field Geodesy",
    gridCount: 12,
  },
  {
    id: "tls",
    label: "TLS Laser ±1.5 mm",
    scale: "1:50 Structural Twin",
    tolerance: "±1.5 mm Bridge / Facade Lock",
    division: "DIV-04 · BIM-GIS Twins",
    gridCount: 16,
  },
];

export interface LocationBaselineHub {
  id: "giza" | "new-cairo" | "riyadh" | "muscat";
  label: string;
  distanceKm: number;
  azimuthDeg: number;
  dispatchWindow: string;
  datum: string;
  svgX: number;
  svgY: number;
}

export const LOCATION_BASELINES: readonly LocationBaselineHub[] = [
  {
    id: "giza",
    label: "Dokki Giza HQ",
    distanceKm: 0,
    azimuthDeg: 0,
    dispatchWindow: "Command Origin · UTC+2",
    datum: "EPSG:22992 ETM Primary Control",
    svgX: 250,
    svgY: 220,
  },
  {
    id: "new-cairo",
    label: "Eastern Cairo Studio",
    distanceKm: 24,
    azimuthDeg: 84,
    dispatchWindow: "45 min Field Mobilization",
    datum: "WGS 84 UTM 36N · NUCA Sector",
    svgX: 345,
    svgY: 208,
  },
  {
    id: "riyadh",
    label: "Riyadh GCC Desk",
    distanceKm: 1615,
    azimuthDeg: 109,
    dispatchWindow: "3.5 hr Regional Air Link",
    datum: "Ain El Abd 1970 / MTRF-2000",
    svgX: 525,
    svgY: 298,
  },
  {
    id: "muscat",
    label: "Muscat Marine & EO Hub",
    distanceKm: 2684,
    azimuthDeg: 106,
    dispatchWindow: "5 hr Coastal Dispatch",
    datum: "PSD93 UTM 40N · IHO S-44",
    svgX: 675,
    svgY: 345,
  },
];

export interface TimelineEraWaveform {
  id: "cad" | "sde" | "geoai";
  span: string;
  label: string;
  architecture: string;
  throughput: string;
  summary: string;
  amplitude: number;
}

export const TIMELINE_WAVEFORM_ERAS: readonly TimelineEraWaveform[] = [
  {
    id: "cad",
    span: "1995 – 2004",
    label: "Precision Geodesy & CAD",
    architecture: "Total Stations · Topographic DXF · Control Survey",
    throughput: "1:5,000 Vector Sheet Digitization",
    summary: "Laid physical CORS benchmarks and standardized CAD-to-topography drafting rules across Giza & Delta ministries.",
    amplitude: 0.45,
  },
  {
    id: "sde",
    span: "2005 – 2016",
    label: "Enterprise SDE & Utilities",
    architecture: "Oracle Spatial · PostGIS · ArcGIS Utility Enterprise",
    throughput: "Multi-Agency Concurrent Versioning",
    summary: "Engineered national cadastral portals, utility asset catalogs, and mobile inspection synchronization across MENA.",
    amplitude: 0.72,
  },
  {
    id: "geoai",
    span: "2017 – 2026",
    label: "GeoAI, SAR & BIM Twins",
    architecture: "PyTorch Vision · Sentinel-1 SAR · CityGML LoD-3",
    throughput: "72 hr Continental Change Detection",
    summary: "Automated orbital earth observation and full subsurface utility twins executing at continental infrastructure scale.",
    amplitude: 1.0,
  },
];

export interface FaqCompliancePreset {
  id: "gov-sdi" | "utility-net" | "eo-monitor";
  label: string;
  standards: readonly string[];
  scores: readonly [number, number, number, number];
  axes: readonly [string, string, string, string];
  note: string;
}

export const FAQ_COMPLIANCE_PROFILES: readonly FaqCompliancePreset[] = [
  {
    id: "gov-sdi",
    label: "Ministry Sovereign SDI",
    standards: ["ISO 19115 Metadata", "OGC API Features", "Zero-Egress On-Prem", "Branch Versioning"],
    axes: ["Metadata ISO", "OGC Interop", "QA Topology", "Security Audit"],
    scores: [100, 99, 100, 99],
    note: "Delivered ready for air-gapped government data centers with full bilingual Arabic/English reporting.",
  },
  {
    id: "utility-net",
    label: "Utility & Pipeline Network",
    standards: ["ArcGIS Utility Network", "IHO / GPR Subsurface", "SCADA REST Telemetry", "Field Offline Sync"],
    axes: ["Net Connectivity", "Subsurface QA", "SCADA Latency", "Field Sync"],
    scores: [100, 98, 97, 99],
    note: "Subnetwork valve isolation verified cleanly before SCADA operational commissioning.",
  },
  {
    id: "eo-monitor",
    label: "Satellite & SAR Monitoring",
    standards: ["Sentinel-1 GRD Cal", "Radiometric L2A", "Cloud COG / STAC", "Change F1 > 94%"],
    axes: ["Ortho RMSE", "SAR Denoise", "STAC Streaming", "GeoAI Recall"],
    scores: [99, 98, 100, 95],
    note: "Continuous optical and cloud-penetrating radar alerting delivered under 6 hours post-pass.",
  },
];

export interface ContactFlightArchetype {
  id: "enterprise-gis" | "corridor-survey" | "eo-monitoring";
  label: string;
  durationTotal: string;
  deliverable: string;
  phases: readonly { code: string; name: string; week: string; pctStart: number; pctSpan: number }[];
}

export const CONTACT_FLIGHT_ARCHETYPES: readonly ContactFlightArchetype[] = [
  {
    id: "enterprise-gis",
    label: "Enterprise GIS Portal",
    durationTotal: "6 Weeks to Live Pilot",
    deliverable: "HA PostGIS + OGC Web App + Admin RBAC",
    phases: [
      { code: "P1", name: "Schema & Security Audit", week: "Wk 1", pctStart: 4, pctSpan: 24 },
      { code: "P2", name: "PostGIS / SDE Migration", week: "Wk 2–3", pctStart: 22, pctSpan: 34 },
      { code: "P3", name: "Web Portal & Role Portals", week: "Wk 4–5", pctStart: 50, pctSpan: 32 },
      { code: "P4", name: "Team Certification Handover", week: "Wk 6", pctStart: 76, pctSpan: 20 },
    ],
  },
  {
    id: "corridor-survey",
    label: "UAV & Field Corridor",
    durationTotal: "4 Weeks Field-to-Twin",
    deliverable: "CORS Bench + ASPRS LAZ + 5 cm Ortho",
    phases: [
      { code: "P1", name: "CORS Control Network", week: "Wk 1", pctStart: 4, pctSpan: 26 },
      { code: "P2", name: "Aerial UAV / GPR Sweep", week: "Wk 2", pctStart: 24, pctSpan: 30 },
      { code: "P3", name: "Point-Cloud & CAD Classification", week: "Wk 3", pctStart: 48, pctSpan: 32 },
      { code: "P4", name: "Cut/Fill & DTM Sign-off", week: "Wk 4", pctStart: 74, pctSpan: 22 },
    ],
  },
  {
    id: "eo-monitoring",
    label: "GeoAI & SAR Pipeline",
    durationTotal: "5 Weeks Calibration",
    deliverable: "Automated Satellite Change Feed + Alerts",
    phases: [
      { code: "P1", name: "Constellation Archive Selection", week: "Wk 1", pctStart: 4, pctSpan: 22 },
      { code: "P2", name: "GCP Block & Radiometric Prep", week: "Wk 2", pctStart: 22, pctSpan: 28 },
      { code: "P3", name: "GeoAI / SAR Classifier Tuning", week: "Wk 3–4", pctStart: 44, pctSpan: 36 },
      { code: "P4", name: "Automated Alert Webhook Go-Live", week: "Wk 5", pctStart: 74, pctSpan: 22 },
    ],
  },
];
