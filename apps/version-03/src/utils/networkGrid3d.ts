export type StratumId = "surface-grid" | "power-grid" | "water-grid" | "fiber-scada";

export type NetworkScrollActId = "act-1-datum" | "act-2-strata" | "act-3-isolation";

export type NetworkCameraPresetId = "scroll-auto" | "isometric" | "cross-section" | "plan-top";

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface UtilityStratumMeta {
  id: StratumId;
  index: string;
  title: string;
  shortLabel: string;
  color: string;
  standard: string;
  summary: string;
  baseY: number;
  explodedY: number;
}

export interface NetworkNode {
  id: string;
  name: string;
  stratumId: Exclude<StratumId, "surface-grid">;
  role: "source" | "valve" | "junction";
  x: number;
  z: number;
  capacityLabel: string;
  datumCoord: string;
  metricLabel: string;
  metricValue: string;
}

export interface NetworkSegment {
  id: string;
  stratumId: Exclude<StratumId, "surface-grid">;
  fromNodeId: string;
  toNodeId: string;
  specLabel: string;
  diameterOrVoltage: string;
  waypoints: readonly { x: number; z: number }[];
}

export interface NetworkScrollActSpec {
  id: NetworkScrollActId;
  index: string;
  label: string;
  headline: string;
  description: string;
  datumTag: string;
  sensorSpec: string;
  targetStratumNote: string;
  minProgress: number;
  maxProgress: number;
}

export interface NetworkActStepProgress {
  status: "completed" | "active" | "upcoming";
  fillPct: number;
}

export interface StrataExplosionOffsets {
  "surface-grid": number;
  "power-grid": number;
  "water-grid": number;
  "fiber-scada": number;
  explosionFactor: number;
  plumbVisibility: number;
}

export interface NetworkIsolationTrace {
  isolatedNodeId: string | null;
  activeNodeIds: string[];
  isolatedNodeIds: string[];
  activeSegmentIds: string[];
  isolatedSegmentIds: string[];
  activeFlowPct: number;
  impactedZonesCount: number;
}

export interface NetworkCameraPreset {
  id: NetworkCameraPresetId;
  label: string;
  position: Point3D;
  target: Point3D;
}

export const GRID_EXTENT = 14; // [-7 .. +7] meters normalized digital twin tile

export const UTILITY_STRATA: readonly UtilityStratumMeta[] = [
  {
    id: "surface-grid",
    index: "01",
    title: "Surface Geodetic & Parcel Grid",
    shortLabel: "Surface Grid",
    color: "#38bdf8",
    standard: "WGS 84 · UTM 36N · LOD2 Massing",
    summary:
      "Digital Elevation Model paired with GNSS benchmark monuments and parcel massing prisms.",
    baseY: 0.0,
    explodedY: 3.7,
  },
  {
    id: "power-grid",
    index: "02",
    title: "132 / 22 kV High-Voltage Feeder Ring",
    shortLabel: "132 kV Power",
    color: "#f59e0b",
    standard: "ArcGIS Utility Network · IEC 61850",
    summary:
      "Primary 132 kV substation transformers feeding redundant ring switchgear bays and distribution ties.",
    baseY: -0.75,
    explodedY: 1.0,
  },
  {
    id: "water-grid",
    index: "03",
    title: "Pressurized Water Mains & Isolation Valves",
    shortLabel: "Water Mains",
    color: "#0ea5e9",
    standard: "DN 1200 Ductile Iron · EPANET Hydraulic",
    summary:
      "District metered trunk corridors with motorized sectioning gate valves for rapid burst isolation.",
    baseY: -1.4,
    explodedY: -1.15,
  },
  {
    id: "fiber-scada",
    index: "04",
    title: "HDPE Fiber & SCADA Telemetry Backbone",
    shortLabel: "Fiber SCADA",
    color: "#a855f7",
    standard: "DWDM Optical Ring · DNP3 Telemetry",
    summary:
      "Subsurface fiber optic duct bank linking field RTU sensors directly to municipal operations centers.",
    baseY: -2.05,
    explodedY: -3.3,
  },
];

/** Stagger the illustrative networks as the viewer moves through the cutaway. */
export function computeNetworkLayerReveal(progress: number, id: StratumId, reducedMotion = false): number {
  if (id === "surface-grid" || reducedMotion) return 1;
  const start = id === "power-grid" ? 0.16 : id === "water-grid" ? 0.25 : 0.34;
  return smoothstep(start, start + 0.08, clamp01(progress));
}

export const NETWORK_SCROLL_ACTS: readonly NetworkScrollActSpec[] = [
  {
    id: "act-1-datum",
    index: "Act 01",
    label: "Surface Geodetic Datum",
    headline: "Calibrated Surface Grid & Parcel Fabric",
    description:
      "Centimeter-grade GNSS control anchors urban footprints and terrain relief directly to national ETM/UTM coordinates.",
    datumTag: "EPSG:22992 ETM · ±1.5 cm RTK",
    sensorSpec: "GNSS Base + LoD-2 Parcels",
    targetStratumNote: "Ground Relief & Parcel Alignment",
    minProgress: 0,
    maxProgress: 0.3,
  },
  {
    id: "act-2-strata",
    index: "Act 02",
    label: "Subsurface Strata Explosion",
    headline: "Scroll-Separated Multi-Utility Corridor Stack",
    description:
      "Power feeders, pressurized water mains, and optical SCADA trunks separate vertically along surveyor plumb shafts for clash detection.",
    datumTag: "4 Strata · ΔZ 7.0 m Spread",
    sensorSpec: "132 kV · DN1200 · 10G OTN",
    targetStratumNote: "0 Active Subsurface Clashes",
    minProgress: 0.3,
    maxProgress: 0.68,
  },
  {
    id: "act-3-isolation",
    index: "Act 03",
    label: "Network Trace & Isolation",
    headline: "Real-Time Valve Trace & Fault Isolation",
    description:
      "Click any substation or valve chamber in 3D to trace upstream supply, halt downstream flow, and quantify impacted service zones.",
    datumTag: "12 SCADA Nodes · Graph BFS",
    sensorSpec: "Gate Valves + Ring Breakers",
    targetStratumNote: "Live Flow Partition & Zones",
    minProgress: 0.68,
    maxProgress: 1,
  },
];

export const NETWORK_NODES: readonly NetworkNode[] = [
  // Power 132 kV stratum
  {
    id: "pwr-sub-north",
    name: "North 132/22 kV Primary Substation",
    stratumId: "power-grid",
    role: "source",
    x: -4.2,
    z: -3.6,
    capacityLabel: "160 MVA",
    datumCoord: "312,480 E · 3,324,910 N",
    metricLabel: "Bus Voltage",
    metricValue: "132.4 kV",
  },
  {
    id: "pwr-sw-west",
    name: "West Ring Switchgear Bay SW-04",
    stratumId: "power-grid",
    role: "valve",
    x: -4.1,
    z: 2.8,
    capacityLabel: "42 MW Tie",
    datumCoord: "312,492 E · 3,324,265 N",
    metricLabel: "Phase Load",
    metricValue: "74.2%",
  },
  {
    id: "pwr-sw-east",
    name: "East Corridor Feeder Breaker CB-09",
    stratumId: "power-grid",
    role: "valve",
    x: 3.9,
    z: -2.4,
    capacityLabel: "38 MW Tie",
    datumCoord: "313,290 E · 3,324,785 N",
    metricLabel: "Breaker Status",
    metricValue: "Closed · Sync",
  },
  {
    id: "pwr-hub-south",
    name: "Commercial District Transformer Pad T-12",
    stratumId: "power-grid",
    role: "junction",
    x: 4.1,
    z: 3.6,
    capacityLabel: "18 MVA",
    datumCoord: "313,310 E · 3,324,180 N",
    metricLabel: "Demand",
    metricValue: "11.6 MW",
  },

  // Water Main stratum
  {
    id: "wtr-pump-main",
    name: "Booster Pump Station & Reservoir Intake",
    stratumId: "water-grid",
    role: "source",
    x: -4.8,
    z: 0.4,
    capacityLabel: "4,800 m³/h",
    datumCoord: "312,420 E · 3,324,505 N",
    metricLabel: "Head Pressure",
    metricValue: "6.4 bar",
  },
  {
    id: "wtr-valve-core",
    name: "Trunk Sectioning Gate Valve GV-102",
    stratumId: "water-grid",
    role: "valve",
    x: 0.1,
    z: 0.2,
    capacityLabel: "DN 1200 DI",
    datumCoord: "312,910 E · 3,324,485 N",
    metricLabel: "Flow Velocity",
    metricValue: "1.85 m/s",
  },
  {
    id: "wtr-dmz-east",
    name: "East District Metered Zone DMZ-07",
    stratumId: "water-grid",
    role: "junction",
    x: 4.8,
    z: 0.8,
    capacityLabel: "2,150 m³/h",
    datumCoord: "313,380 E · 3,324,425 N",
    metricLabel: "Residual Cl₂",
    metricValue: "0.78 mg/L",
  },
  {
    id: "wtr-dmz-south",
    name: "South Industrial Loop Chamber IC-03",
    stratumId: "water-grid",
    role: "junction",
    x: 0.6,
    z: 4.5,
    capacityLabel: "1,420 m³/h",
    datumCoord: "312,960 E · 3,324,090 N",
    metricLabel: "Leak Index",
    metricValue: "0.4% Nominal",
  },

  // Fiber SCADA stratum
  {
    id: "fib-core-dc",
    name: "Municipal SCADA Fiber Core OLT-01",
    stratumId: "fiber-scada",
    role: "source",
    x: 0.0,
    z: -4.4,
    capacityLabel: "400 Gbps DWDM",
    datumCoord: "312,900 E · 3,324,990 N",
    metricLabel: "Ring Latency",
    metricValue: "0.84 ms",
  },
  {
    id: "fib-rtu-mid",
    name: "Corridor Telemetry Splice Node RTU-05",
    stratumId: "fiber-scada",
    role: "valve",
    x: -0.2,
    z: 0.2,
    capacityLabel: "96-Core SM",
    datumCoord: "312,880 E · 3,324,485 N",
    metricLabel: "Optical Margin",
    metricValue: "-14.2 dBm",
  },
  {
    id: "fib-rtu-se",
    name: "South-East Field Gateway GW-11",
    stratumId: "fiber-scada",
    role: "junction",
    x: 4.2,
    z: 3.4,
    capacityLabel: "24 SCADA Feeds",
    datumCoord: "313,320 E · 3,324,200 N",
    metricLabel: "Packet Loss",
    metricValue: "0.00%",
  },
  {
    id: "fib-rtu-sw",
    name: "West Utility Telemetry Hub GW-08",
    stratumId: "fiber-scada",
    role: "junction",
    x: -4.1,
    z: 3.1,
    capacityLabel: "18 SCADA Feeds",
    datumCoord: "312,490 E · 3,324,230 N",
    metricLabel: "Polling Rate",
    metricValue: "250 ms",
  },
];

export const NETWORK_SEGMENTS: readonly NetworkSegment[] = [
  // Power 132 kV feeders
  {
    id: "seg-pwr-north-west",
    stratumId: "power-grid",
    fromNodeId: "pwr-sub-north",
    toNodeId: "pwr-sw-west",
    specLabel: "132 kV XLPE West Feeder A",
    diameterOrVoltage: "132 kV · 800 mm²",
    waypoints: [
      { x: -4.2, z: -3.6 },
      { x: -4.6, z: -0.4 },
      { x: -4.1, z: 2.8 },
    ],
  },
  {
    id: "seg-pwr-north-east",
    stratumId: "power-grid",
    fromNodeId: "pwr-sub-north",
    toNodeId: "pwr-sw-east",
    specLabel: "132 kV XLPE East Trunk B",
    diameterOrVoltage: "132 kV · 800 mm²",
    waypoints: [
      { x: -4.2, z: -3.6 },
      { x: -0.2, z: -3.1 },
      { x: 3.9, z: -2.4 },
    ],
  },
  {
    id: "seg-pwr-west-south",
    stratumId: "power-grid",
    fromNodeId: "pwr-sw-west",
    toNodeId: "pwr-hub-south",
    specLabel: "22 kV South Tie Conduit",
    diameterOrVoltage: "22 kV · 400 mm²",
    waypoints: [
      { x: -4.1, z: 2.8 },
      { x: 0.0, z: 3.4 },
      { x: 4.1, z: 3.6 },
    ],
  },
  {
    id: "seg-pwr-east-south",
    stratumId: "power-grid",
    fromNodeId: "pwr-sw-east",
    toNodeId: "pwr-hub-south",
    specLabel: "22 kV East Lateral Tie",
    diameterOrVoltage: "22 kV · 400 mm²",
    waypoints: [
      { x: 3.9, z: -2.4 },
      { x: 4.4, z: 0.6 },
      { x: 4.1, z: 3.6 },
    ],
  },

  // Water mains
  {
    id: "seg-wtr-intake-core",
    stratumId: "water-grid",
    fromNodeId: "wtr-pump-main",
    toNodeId: "wtr-valve-core",
    specLabel: "DN 1200 Primary Transmission Header",
    diameterOrVoltage: "DN 1200 · 6.4 bar",
    waypoints: [
      { x: -4.8, z: 0.4 },
      { x: -2.4, z: 0.3 },
      { x: 0.1, z: 0.2 },
    ],
  },
  {
    id: "seg-wtr-core-east",
    stratumId: "water-grid",
    fromNodeId: "wtr-valve-core",
    toNodeId: "wtr-dmz-east",
    specLabel: "DN 900 East Distribution Main",
    diameterOrVoltage: "DN 900 · 5.1 bar",
    waypoints: [
      { x: 0.1, z: 0.2 },
      { x: 2.5, z: 0.5 },
      { x: 4.8, z: 0.8 },
    ],
  },
  {
    id: "seg-wtr-core-south",
    stratumId: "water-grid",
    fromNodeId: "wtr-valve-core",
    toNodeId: "wtr-dmz-south",
    specLabel: "DN 800 South Industrial Spur",
    diameterOrVoltage: "DN 800 · 4.8 bar",
    waypoints: [
      { x: 0.1, z: 0.2 },
      { x: 0.4, z: 2.4 },
      { x: 0.6, z: 4.5 },
    ],
  },

  // Fiber SCADA backbone
  {
    id: "seg-fib-core-mid",
    stratumId: "fiber-scada",
    fromNodeId: "fib-core-dc",
    toNodeId: "fib-rtu-mid",
    specLabel: "96-Core Optical Spine North-Center",
    diameterOrVoltage: "DWDM 400G",
    waypoints: [
      { x: 0.0, z: -4.4 },
      { x: -0.1, z: -2.1 },
      { x: -0.2, z: 0.2 },
    ],
  },
  {
    id: "seg-fib-mid-sw",
    stratumId: "fiber-scada",
    fromNodeId: "fib-rtu-mid",
    toNodeId: "fib-rtu-sw",
    specLabel: "West Subnetwork SCADA Spur",
    diameterOrVoltage: "10G OTN",
    waypoints: [
      { x: -0.2, z: 0.2 },
      { x: -2.3, z: 1.7 },
      { x: -4.1, z: 3.1 },
    ],
  },
  {
    id: "seg-fib-mid-se",
    stratumId: "fiber-scada",
    fromNodeId: "fib-rtu-mid",
    toNodeId: "fib-rtu-se",
    specLabel: "South-East Field RTU Trunk",
    diameterOrVoltage: "10G OTN",
    waypoints: [
      { x: -0.2, z: 0.2 },
      { x: 2.0, z: 1.8 },
      { x: 4.2, z: 3.4 },
    ],
  },
];

export const NETWORK_FAULT_PRESETS: readonly {
  id: string;
  label: string;
  nodeId: string | null;
}[] = [
  { id: "nominal", label: "Nominal Flow", nodeId: null },
  { id: "water-valve", label: "Isolate Water GV-102", nodeId: "wtr-valve-core" },
  { id: "power-west", label: "Trip Breaker SW-04", nodeId: "pwr-sw-west" },
  { id: "fiber-rtu", label: "Mute Splice RTU-05", nodeId: "fib-rtu-mid" },
];

export const NETWORK_CAMERA_PRESETS: readonly NetworkCameraPreset[] = [
  {
    id: "scroll-auto",
    label: "Scroll Auto",
    position: { x: 13.8, y: 9.8, z: 14.4 },
    target: { x: 0, y: 0.1, z: 0 },
  },
  {
    id: "isometric",
    label: "Isometric",
    position: { x: 15.2, y: 9.4, z: 15.2 },
    target: { x: 0, y: 0.1, z: 0 },
  },
  {
    id: "cross-section",
    label: "Strata Profile",
    position: { x: 16.5, y: 2.2, z: 9.8 },
    target: { x: 0, y: -0.1, z: 0 },
  },
  {
    id: "plan-top",
    label: "Plan Top",
    position: { x: 0.2, y: 20.5, z: 4.2 },
    target: { x: 0, y: 0, z: 0 },
  },
];

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Deterministic topographic height function over normalized grid coords [-7..+7].
 * Building footprints, benchmark monuments, and corridor pylons sample this directly
 * so everything rests flush on terrain without floating or sinking.
 */
export function computeTerrainHeightAt(x: number, z: number): number {
  const safeX = Number.isFinite(x) ? x : 0;
  const safeZ = Number.isFinite(z) ? z : 0;
  const ridge = Math.sin(safeX * 0.42 + 0.5) * Math.cos(safeZ * 0.36 - 0.3) * 0.38;
  const dune = Math.sin((safeX + safeZ) * 0.25) * 0.22;
  const basin = Math.exp(-((safeX - 0.5) ** 2 + (safeZ + 0.5) ** 2) * 0.045) * 0.32;
  return Number((0.46 + ridge + dune + basin).toFixed(4));
}

export function resolveNetworkScrollAct(scrollProgress: number): NetworkScrollActSpec {
  const p = clamp01(scrollProgress);
  if (p < NETWORK_SCROLL_ACTS[0].maxProgress) {
    return NETWORK_SCROLL_ACTS[0];
  }
  if (p < NETWORK_SCROLL_ACTS[1].maxProgress) {
    return NETWORK_SCROLL_ACTS[1];
  }
  return NETWORK_SCROLL_ACTS[2];
}

export function computeNetworkActStepProgress(
  scrollProgress: number,
  act: NetworkScrollActSpec
): NetworkActStepProgress {
  const p = clamp01(scrollProgress);
  const span = Math.max(0.01, act.maxProgress - act.minProgress);
  if (p >= act.maxProgress) {
    return { status: "completed", fillPct: 100 };
  }
  if (p < act.minProgress) {
    return { status: "upcoming", fillPct: 0 };
  }
  const fillPct = Math.max(4, Math.min(100, Math.round(((p - act.minProgress) / span) * 100)));
  return { status: "active", fillPct };
}

/**
 * Computes vertical Y offsets for the 4 engineering strata across scroll progress [0..1],
 * with optional highlight lift when a user inspects a single utility discipline.
 */
export function computeStrataExplodeOffsets(
  scrollProgress: number,
  focusedStratumId: StratumId | "all" = "all",
  reducedMotion: boolean = false
): StrataExplosionOffsets {
  const factor = reducedMotion ? 0.85 : smoothstep(0.08, 0.31, clamp01(scrollProgress));

  const interpolate = (baseY: number, explodedY: number, focusBoost: number) =>
    Number((baseY + (explodedY - baseY) * factor + focusBoost).toFixed(4));

  const boostFor = (id: StratumId) => {
    if (focusedStratumId === "all") return 0;
    if (focusedStratumId === id) return 0.35;
    return -0.2;
  };

  return {
    "surface-grid": interpolate(
      UTILITY_STRATA[0].baseY,
      UTILITY_STRATA[0].explodedY,
      boostFor("surface-grid")
    ),
    "power-grid": interpolate(
      UTILITY_STRATA[1].baseY,
      UTILITY_STRATA[1].explodedY,
      boostFor("power-grid")
    ),
    "water-grid": interpolate(
      UTILITY_STRATA[2].baseY,
      UTILITY_STRATA[2].explodedY,
      boostFor("water-grid")
    ),
    "fiber-scada": interpolate(
      UTILITY_STRATA[3].baseY,
      UTILITY_STRATA[3].explodedY,
      boostFor("fiber-scada")
    ),
    explosionFactor: Number(factor.toFixed(4)),
    plumbVisibility: Number(smoothstep(0.14, 0.31, reducedMotion ? 0.85 : scrollProgress).toFixed(4)),
  };
}

/**
 * Computes scroll-driven camera orbital glide across Act 01 (Surface) -> Act 02 (Exploded Stack)
 * -> Act 03 (Cross-Section Telemetry), or returns explicit user preset coordinates.
 */
export function computeNetworkScrollCameraPose(
  scrollProgress: number,
  presetId: NetworkCameraPresetId = "scroll-auto",
  reducedMotion: boolean = false
): { position: Point3D; target: Point3D } {
  if (presetId !== "scroll-auto") {
    const preset =
      NETWORK_CAMERA_PRESETS.find((item) => item.id === presetId) || NETWORK_CAMERA_PRESETS[1];
    return {
      position: { ...preset.position },
      target: { ...preset.target },
    };
  }

  const p = reducedMotion ? 0.65 : clamp01(scrollProgress);

  // Smooth orbital sweep descending early into an unobstructed architectural cutaway angle
  const azimuth = 0.72 + p * 0.62;
  const descent = smoothstep(0.07, 0.27, p);
  const radius = 18.8 + descent * 2.8;
  const camY = 11.4 - descent * 9.3 - smoothstep(0.62, 1.0, p) * 0.55;

  return {
    position: {
      x: Number((Math.sin(azimuth) * radius).toFixed(3)),
      y: Number(camY.toFixed(3)),
      z: Number((Math.cos(azimuth) * radius).toFixed(3)),
    },
    target: {
      x: 0,
      y: Number((0.45 - descent * 0.85).toFixed(3)),
      z: 0,
    },
  };
}

/**
 * BFS downstream network trace starting from every healthy source node (`role === "source"`).
 * When an isolation valve/breaker/splice node is closed (`isolatedNodeId`), traversal halts
 * at that node, cleanly partitioning reachable active conduits vs isolated downstream legs.
 */
export function traceSubnetworkIsolation(
  isolatedNodeId: string | null,
  nodes: readonly NetworkNode[] = NETWORK_NODES,
  segments: readonly NetworkSegment[] = NETWORK_SEGMENTS
): NetworkIsolationTrace {
  const validIsolation =
    isolatedNodeId && nodes.some((node) => node.id === isolatedNodeId) ? isolatedNodeId : null;

  if (!validIsolation) {
    return {
      isolatedNodeId: null,
      activeNodeIds: nodes.map((n) => n.id),
      isolatedNodeIds: [],
      activeSegmentIds: segments.map((s) => s.id),
      isolatedSegmentIds: [],
      activeFlowPct: 100,
      impactedZonesCount: 0,
    };
  }

  const reachableNodes = new Set<string>();
  const activeSegments = new Set<string>();
  const queue: string[] = [];

  for (const node of nodes) {
    if (node.role === "source" && node.id !== validIsolation) {
      reachableNodes.add(node.id);
      queue.push(node.id);
    }
  }

  while (queue.length > 0) {
    const curr = queue.shift() as string;
    for (const seg of segments) {
      if (seg.fromNodeId !== curr) continue;
      if (seg.toNodeId === validIsolation) {
        // Flow terminates cleanly at the closed valve/breaker
        continue;
      }
      activeSegments.add(seg.id);
      if (!reachableNodes.has(seg.toNodeId)) {
        reachableNodes.add(seg.toNodeId);
        queue.push(seg.toNodeId);
      }
    }
  }

  const isolatedNodeIds = nodes
    .map((n) => n.id)
    .filter((id) => id === validIsolation || !reachableNodes.has(id));
  const isolatedSegmentIds = segments
    .map((s) => s.id)
    .filter((id) => !activeSegments.has(id));

  const activeFlowPct = Math.round((activeSegments.size / Math.max(1, segments.length)) * 100);

  return {
    isolatedNodeId: validIsolation,
    activeNodeIds: Array.from(reachableNodes),
    isolatedNodeIds,
    activeSegmentIds: Array.from(activeSegments),
    isolatedSegmentIds,
    activeFlowPct,
    impactedZonesCount: isolatedNodeIds.length,
  };
}

/**
 * Samples a smooth linear point along a 3D polyline for flow packet streaming.
 */
export function samplePolylinePoint(points: readonly Point3D[], t: number): Point3D {
  if (points.length === 0) return { x: 0, y: 0, z: 0 };
  if (points.length === 1) return { ...points[0] };

  const clamped = clamp01(t);
  const exact = clamped * (points.length - 1);
  const idx = Math.min(points.length - 2, Math.floor(exact));
  const alpha = exact - idx;
  const a = points[idx];
  const b = points[idx + 1];

  return {
    x: a.x + (b.x - a.x) * alpha,
    y: a.y + (b.y - a.y) * alpha,
    z: a.z + (b.z - a.z) * alpha,
  };
}
