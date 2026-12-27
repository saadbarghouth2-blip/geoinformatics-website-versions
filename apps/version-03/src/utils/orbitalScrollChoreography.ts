export interface OrbitalCorridorNode {
  id: "egypt" | "ksa" | "oman";
  label: string;
  sublabel: string;
  coords: string;
  sensor: string;
  scopeMetric: string;
  projectLink: string;
  /** Pin coordinates inside the right-flank polar swath SVG (viewBox 1200x640) */
  svgX: number;
  svgY: number;
  labelX: number;
}

export interface SpatialStackTier {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  techSpec: string;
  accentColor: string;
}

export const SPATIAL_STACK_TIERS: readonly SpatialStackTier[] = [
  {
    id: "imagery",
    index: "L01",
    title: "Multi-Spectral & SAR Capture",
    subtitle: "30 cm Optical · C-Band Radar · UAV LiDAR",
    techSpec: "Radiometric L2A + Sub-Pixel Orthorectification",
    accentColor: "#38bdf8",
  },
  {
    id: "topology",
    index: "L02",
    title: "Sovereign PostGIS & Utility Graph",
    subtitle: "Branch Versioning · ISO 19115 QA/QC",
    techSpec: "GiST Partitioned Spatial Schema · OGC WFS",
    accentColor: "#60a5fa",
  },
  {
    id: "twin",
    index: "L03",
    title: "Live 3D Decision Twin",
    subtitle: "BIM-GIS Fusion · Corridor Analytics",
    techSpec: "3D Tiles · Telemetry Dashboards · GeoAI Alerts",
    accentColor: "#f59e0b",
  },
];

export const REGIONAL_ORBITAL_CORRIDORS: readonly OrbitalCorridorNode[] = [
  {
    id: "egypt",
    label: "Egypt",
    sublabel: "Giza HQ · New Capital & Nile Corridors",
    coords: "30.04° N, 31.21° E",
    sensor: "WorldView-3 · 30 cm Optical · Enterprise PostGIS",
    scopeMetric: "110+ National Corridors & Smart City Twins",
    projectLink: "/projects?region=Egypt",
    svgX: 694,
    svgY: 204,
    labelX: 548,
  },
  {
    id: "ksa",
    label: "KSA",
    sublabel: "Riyadh · Red Sea Urban & Utility Grids",
    coords: "24.71° N, 46.68° E",
    sensor: "UAV L2 LiDAR · Sentinel-2 · ArcGIS Utility Network",
    scopeMetric: "55+ Municipal SDI & Infrastructure Mandates",
    projectLink: "/projects?region=KSA",
    svgX: 738,
    svgY: 318,
    labelX: 576,
  },
  {
    id: "oman",
    label: "Oman",
    sublabel: "Muscat · Sohar Coastal & Marine SAR",
    coords: "23.59° N, 58.38° E",
    sensor: "Sentinel-1 C-SAR · IHO S-44 Multibeam Bathymetry",
    scopeMetric: "35+ Port Digital Twins & Marine Environmental Grids",
    projectLink: "/projects?region=Oman",
    svgX: 702,
    svgY: 432,
    labelX: 556,
  },
];

export interface OrbitalScrollState {
  /** Docks Earth rightward (+45vw) so left/center hold the exploded spatial twin stack & polar track */
  earthXVw: number;
  earthScale: number;
  earthSpinOffsetRad: number;
  milestoneOpacity: number;
  milestoneY: number;
  azimuthRingOpacity: number;
  outerRingDeg: number;
  innerRingDeg: number;
  radarPulseScale: number;
  polarTrackProgress: number;
  swathBeamOpacity: number;
  scanSweepYRatio: number;
  stackSpreadProgress: number;
  activeStackLayer: number;
  nodeRevealProgress: [number, number, number];
  activeCorridorIndex: number;
  actIndex: 1 | 2 | 3;
  actLabel: string;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function smoothstep(progress: number, start: number, end: number): number {
  const p = clamp01(progress);
  if (end <= start) return p >= end ? 1 : 0;
  const t = clamp01((p - start) / (end - start));
  return Number((t * t * (3 - 2 * t)).toFixed(4));
}

function lerp(a: number, b: number, t: number): number {
  return Number((a + (b - a) * clamp01(t)).toFixed(3));
}

/**
 * Computes GeoInformatics' original 3-Act scroll-scrubbed orbital choreography:
 * Act 1 (0..0.24): Centered Earth + meridian azimuth framing + milestone callouts.
 * Act 2 (0.14..0.52): Earth glides RIGHT (+45vw); upper polar orbit arc traces down with push-broom swath.
 * Act 3 (0.36..0.76): Left-side 3-layer isometric spatial stack expands while Egypt/KSA/Oman pins lock.
 */
export function computeOrbitalStageTransforms(
  progress: number,
  reducedMotion: boolean = false
): OrbitalScrollState {
  if (reducedMotion) {
    return {
      earthXVw: 45,
      earthScale: 1.05,
      earthSpinOffsetRad: 0.9,
      milestoneOpacity: 0,
      milestoneY: 0,
      azimuthRingOpacity: 0.14,
      outerRingDeg: 18,
      innerRingDeg: -24,
      radarPulseScale: 1,
      polarTrackProgress: 1,
      swathBeamOpacity: 1,
      scanSweepYRatio: 0.65,
      stackSpreadProgress: 1,
      activeStackLayer: 2,
      nodeRevealProgress: [1, 1, 1],
      activeCorridorIndex: 0,
      actIndex: 3,
      actLabel: "Act 03 · 3-Tier Spatial Twin Stack",
    };
  }

  const p = clamp01(progress);
  const dockT = smoothstep(p, 0.12, 0.42);
  const milestoneEnter = smoothstep(p, 0.0, 0.1);
  const milestoneExit = smoothstep(p, 0.18, 0.32);
  const milestoneOpacity = Number(
    Math.max(0, Math.min(1, milestoneEnter * (1 - milestoneExit))).toFixed(3)
  );

  const polarTrackProgress = smoothstep(p, 0.24, 0.52);
  const swathBeamOpacity = smoothstep(p, 0.34, 0.54);
  const stackSpreadProgress = smoothstep(p, 0.36, 0.68);
  const scanSweepYRatio = lerp(0.15, 0.92, smoothstep(p, 0.38, 0.78));

  const n0 = smoothstep(p, 0.4, 0.55);
  const n1 = smoothstep(p, 0.48, 0.63);
  const n2 = smoothstep(p, 0.56, 0.72);

  const actIndex: 1 | 2 | 3 = p >= 0.48 ? 3 : p >= 0.2 ? 2 : 1;
  const actLabel =
    actIndex === 1
      ? "Act 01 · Global Datum Lock"
      : actIndex === 2
      ? "Act 02 · Polar Push-Broom Swath"
      : "Act 03 · 3-Tier Spatial Twin Stack";

  return {
    earthXVw: lerp(0, 45, dockT),
    earthScale: lerp(0.95, 1.06, dockT),
    earthSpinOffsetRad: Number((p * Math.PI * 1.45).toFixed(4)),
    milestoneOpacity,
    milestoneY: lerp(14, -18, smoothstep(p, 0.02, 0.32)),
    azimuthRingOpacity: lerp(0.75, 0.14, dockT),
    outerRingDeg: Number((p * 34).toFixed(2)),
    innerRingDeg: Number((-p * 48).toFixed(2)),
    radarPulseScale: Number((0.75 + ((p * 4) % 1) * 0.75).toFixed(3)),
    polarTrackProgress,
    swathBeamOpacity,
    scanSweepYRatio,
    stackSpreadProgress,
    activeStackLayer: p >= 0.62 ? 2 : p >= 0.5 ? 1 : 0,
    nodeRevealProgress: [n0, n1, n2],
    activeCorridorIndex: p >= 0.6 ? 2 : p >= 0.5 ? 1 : 0,
    actIndex,
    actLabel,
  };
}

export interface OrbitalScrollActSpec {
  id: 1 | 2 | 3;
  code: string;
  label: string;
  shortTitle: string;
  scrollStart: number;
  scrollEnd: number;
  scrollTarget: number;
  datumTag: string;
  sensorSpec: string;
}

export const ORBITAL_SCROLL_ACTS: readonly OrbitalScrollActSpec[] = [
  {
    id: 1,
    code: "Act 01",
    label: "Global Datum Lock",
    shortTitle: "Meridian & Horizon Dock",
    scrollStart: 0.0,
    scrollEnd: 0.2,
    scrollTarget: 0.08,
    datumTag: "WGS 84 · ITRF2020",
    sensorSpec: "30+ Yrs · 200+ Mandates",
  },
  {
    id: 2,
    code: "Act 02",
    label: "Polar Push-Broom Swath",
    shortTitle: "98° Sun-Sync Trajectory",
    scrollStart: 0.2,
    scrollEnd: 0.48,
    scrollTarget: 0.36,
    datumTag: "705 km SSO · 290 km",
    sensorSpec: "13-Band VNIR / SWIR",
  },
  {
    id: 3,
    code: "Act 03",
    label: "3-Tier Spatial Twin",
    shortTitle: "Egypt · KSA · Oman Grid",
    scrollStart: 0.48,
    scrollEnd: 1.0,
    scrollTarget: 0.72,
    datumTag: "PostGIS · 3D Tiles",
    sensorSpec: "BIM-GIS · GeoAI Alerts",
  },
] as const;

export function computeOrbitalActProgress(
  scrollProgress: number,
  act: OrbitalScrollActSpec
): {
  status: "completed" | "active" | "upcoming";
  fillPct: number;
} {
  const p = clamp01(scrollProgress);
  if (p >= act.scrollEnd) {
    return { status: "completed", fillPct: 100 };
  }
  if (p < act.scrollStart) {
    return { status: "upcoming", fillPct: 0 };
  }
  const span = Math.max(0.001, act.scrollEnd - act.scrollStart);
  const ratio = clamp01((p - act.scrollStart) / span);
  return {
    status: "active",
    fillPct: Math.round(ratio * 100),
  };
}

