import type { ProjectItem } from "../data/companyData";
import { inferProjectJurisdiction } from "./pageInteractiveHelpers";

export interface SensorAltitudeTier {
  id: string;
  index: string;
  platform: string;
  sensorName: string;
  altitudeLabel: string;
  altitudeKm: number;
  gsdLabel: string;
  swathLabel: string;
  spectrum: string;
  revisitOrSpeed: string;
  primaryUse: string;
  accentColor: string;
}

export const RS_ALTITUDE_TIERS: readonly SensorAltitudeTier[] = [
  {
    id: "sentinel-1-sar",
    index: "L5",
    platform: "Orbital Radar",
    sensorName: "Sentinel-1A/C C-Band SAR",
    altitudeLabel: "693 km Sun-Sync Orbit",
    altitudeKm: 693,
    gsdLabel: "10 m Ground-Range",
    swathLabel: "250 km IW Swath",
    spectrum: "5.405 GHz Microwave · VV/VH",
    revisitOrSpeed: "6-Day All-Weather Day/Night",
    primaryUse: "Marine oil slick screening, vessel wake tracking & millimetric InSAR ground deformation.",
    accentColor: "#06b6d4",
  },
  {
    id: "landsat-tirs",
    index: "L4",
    platform: "Thermal Constellation",
    sensorName: "Landsat-9 OLI-2 & TIRS-2",
    altitudeLabel: "705 km Polar Orbit",
    altitudeKm: 705,
    gsdLabel: "30 m MS · 100 m Thermal",
    swathLabel: "185 km Nadir Swath",
    spectrum: "Visible → SWIR → 10.9 µm LWIR",
    revisitOrSpeed: "8-Day Constellation Cadence",
    primaryUse: "Urban Heat Island (LST) anomalies, evapotranspiration (ET) deficits & quarry albedo audits.",
    accentColor: "#f59e0b",
  },
  {
    id: "worldview-3",
    index: "L3",
    platform: "VHR Optical Orbit",
    sensorName: "WorldView-3 / Pléiades Neo",
    altitudeLabel: "617 km Low Earth Orbit",
    altitudeKm: 617,
    gsdLabel: "30 cm Pan · 1.2 m 8-Band",
    swathLabel: "13.1 km Agile Tasking",
    spectrum: "Coastal Blue → Red-Edge → NIR2",
    revisitOrSpeed: "< 1 Day Agile Off-Nadir",
    primaryUse: "Urban rooftop GeoAI segmentation, formal/informal growth audits & cadastral base orthos.",
    accentColor: "#3b82f6",
  },
  {
    id: "uav-lidar",
    index: "L2",
    platform: "Tactical UAV Corridor",
    sensorName: "Multi-Return UAV LiDAR + RTK",
    altitudeLabel: "120 m AGL Corridor",
    altitudeKm: 0.12,
    gsdLabel: "±1.5 cm · 450 pts/m²",
    swathLabel: "180 m Laser Fan Swath",
    spectrum: "905 nm / 1550 nm Active Pulse",
    revisitOrSpeed: "45 Linear km / Day",
    primaryUse: "Expressway rutting, canopy-penetrated bare-earth DTM & bridge girder clearance checks.",
    accentColor: "#10b981",
  },
  {
    id: "terrestrial-tls",
    index: "L1",
    platform: "Ground & Subsurface",
    sensorName: "Terrestrial 3D Laser & Bathymetry",
    altitudeLabel: "1.8 m Tripod / Vessel Draft",
    altitudeKm: 0.002,
    gsdLabel: "±1.0 mm Scan · ±5 cm Sonar",
    swathLabel: "360° Dome · 120° Swath",
    spectrum: "High-Freq Phase Shift + 400 kHz Sonar",
    revisitOrSpeed: "1M Points/Sec Static + MBES",
    primaryUse: "BIM LoD-4 mechanical rooms, heritage facades, harbor seawalls & bridge pier scour.",
    accentColor: "#8b5cf6",
  },
];

export function computeSensorAltitudeBarPct(altitudeKm: number): number {
  if (altitudeKm <= 0) return 8;
  // Logarithmic compression so 0.002 km -> 786 km stays visually comparable
  const logVal = Math.log10(altitudeKm * 1000 + 1);
  const maxLog = Math.log10(750000);
  const pct = Math.round((logVal / maxLog) * 100);
  return Math.max(10, Math.min(100, pct));
}

export interface GeodeticToleranceTier {
  id: string;
  label: string;
  badge: string;
  rmseDisplay: string;
  rmseMeters: number;
  gridCellsPerHectare: string;
  parcelFootprintError: string;
  recommendedFor: string;
  boxRadiusSvg: number;
}

export const GEODETIC_TOLERANCE_TIERS: readonly GeodeticToleranceTier[] = [
  {
    id: "tls",
    label: "Terrestrial 3D Scan",
    badge: "±1.0 mm",
    rmseDisplay: "±1.0 mm",
    rmseMeters: 0.001,
    gridCellsPerHectare: "100,000,000 pts / ha",
    parcelFootprintError: "0.04 m² uncertainty over 100 m lot",
    recommendedFor: "MEP plants, structural deformation, heritage BIM LoD-4",
    boxRadiusSvg: 2,
  },
  {
    id: "uav-rtk",
    label: "UAV LiDAR + CORS",
    badge: "±1.5 cm",
    rmseDisplay: "±1.5 cm",
    rmseMeters: 0.015,
    gridCellsPerHectare: "4,500,000 pts / ha",
    parcelFootprintError: "0.60 m² uncertainty over 100 m lot",
    recommendedFor: "Highway cut/fill earthworks, drainage corridors, railways",
    boxRadiusSvg: 7,
  },
  {
    id: "vhr-30cm",
    label: "WorldView-3 VHR",
    badge: "30 cm",
    rmseDisplay: "1.2 m CE90",
    rmseMeters: 0.3,
    gridCellsPerHectare: "111,100 pixels / ha",
    parcelFootprintError: "12.0 m² envelope at urban block scale",
    recommendedFor: "City-wide base orthomosaics, rooftop AI & smart governance",
    boxRadiusSvg: 18,
  },
  {
    id: "sentinel-10m",
    label: "Sentinel-1/2 EO",
    badge: "10 m",
    rmseDisplay: "10 m GSD",
    rmseMeters: 10,
    gridCellsPerHectare: "100 pixels / ha",
    parcelFootprintError: "National environmental & reclamation monitoring",
    recommendedFor: "1.8M+ hectare agricultural indices & offshore SAR slicks",
    boxRadiusSvg: 34,
  },
];

export interface HubTimezoneSpec {
  officeId: number;
  tzLabel: string;
  utcOffsetHours: number;
  mobilizationHours: number;
  fleetReadiness: string;
  corridorRange: string;
}

export const HUB_TIMEZONE_SPECS: readonly HubTimezoneSpec[] = [
  {
    officeId: 1,
    tzLabel: "EET · Africa/Cairo",
    utcOffsetHours: 2,
    mobilizationHours: 6,
    fleetReadiness: "4 CORS Vans · 3 UAV LiDAR Crews · 24/7 NOC",
    corridorRange: "Greater Cairo · Nile Delta · Upper Egypt",
  },
  {
    officeId: 2,
    tzLabel: "EET · Africa/Cairo",
    utcOffsetHours: 2,
    mobilizationHours: 4,
    fleetReadiness: "BIM-GIS Subsurface Squad · Utility Twin Desk",
    corridorRange: "New Capital · Suez Canal · Red Sea Coast",
  },
  {
    officeId: 3,
    tzLabel: "AST · Asia/Riyadh",
    utcOffsetHours: 3,
    mobilizationHours: 12,
    fleetReadiness: "KSA Environmental & Oil Corridor Mobile Unit",
    corridorRange: "Central Province · Eastern Pipelines · Red Sea",
  },
  {
    officeId: 4,
    tzLabel: "GST · Asia/Muscat",
    utcOffsetHours: 4,
    mobilizationHours: 18,
    fleetReadiness: "Multibeam Hydrography & Coastal Tide Team",
    corridorRange: "Batinah Coast · Sohar Port · Arabian Sea",
  },
];

export function formatHubLocalTime(utcMillis: number, utcOffsetHours: number): string {
  const shifted = new Date(utcMillis + utcOffsetHours * 3600 * 1000);
  const hh = String(shifted.getUTCHours()).padStart(2, "0");
  const mm = String(shifted.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function computeCorridorMobilization(
  officeId: number,
  distanceFromHqKm: number
): { mobilizationHours: number; transportMode: string; hubSpec: HubTimezoneSpec } {
  const hubSpec =
    HUB_TIMEZONE_SPECS.find((h) => h.officeId === officeId) || HUB_TIMEZONE_SPECS[0];
  const transportMode =
    distanceFromHqKm <= 100
      ? "Direct Ground Survey Van"
      : distanceFromHqKm <= 1200
      ? "Regional Field Dispatch + Local CORS"
      : "Airborne Crew + Partner Sovereign Host";
  return {
    mobilizationHours: hubSpec.mobilizationHours,
    transportMode,
    hubSpec,
  };
}

export type ProjectSortMode = "default" | "year-desc" | "year-asc" | "title-asc";

export function sortProjectsList(
  projects: ProjectItem[],
  sortBy: ProjectSortMode
): ProjectItem[] {
  if (sortBy === "default") return projects;
  const copy = [...projects];
  if (sortBy === "title-asc") {
    return copy.sort((a, b) => a.title.localeCompare(b.title));
  }
  const parseYear = (y?: string) => {
    if (!y) return 2020;
    const match = y.match(/\d{4}/);
    return match ? Number(match[0]) : 2020;
  };
  if (sortBy === "year-desc") {
    return copy.sort((a, b) => parseYear(b.year) - parseYear(a.year));
  }
  return copy.sort((a, b) => parseYear(a.year) - parseYear(b.year));
}

export interface FlagshipMandateStory {
  id: string;
  chapter: string;
  title: string;
  jurisdiction: string;
  datum: string;
  sensorStack: string;
  headlineMetric: string;
  narrative: string;
  image: string;
  targetProjectId: string;
}

export const FLAGSHIP_MANDATE_STORIES: readonly FlagshipMandateStory[] = [
  {
    id: "mandate-corridor",
    chapter: "Flagship 01 · Strategic Highway & River Axes",
    title: "El-Dabaa, Kalabsha & Greater Cairo Corridor Datum",
    jurisdiction: "Egypt",
    datum: "ETM-Egypt · EPSG:22992 · ±1.5 cm RTK",
    sensorStack: "CORS Static + UAV LiDAR (450 pts/m²) + Mobile Road Profiler",
    headlineMetric: "900+ Linear km Surveyed at 15x Speedup",
    narrative:
      "Harmonized primary GNSS geodetic networks across 900+ kilometers of multi-contract expressways and Nile bridge crossings, delivering zero-drift cut/fill surfaces and clash-free interchange models.",
    image: "/assets/images/real-utility-networks-detail.jpg",
    targetProjectId: "dabaa-corridor-control",
  },
  {
    id: "mandate-utility-twin",
    chapter: "Flagship 02 · Subsurface Utility Digital Twin",
    title: "New Obour & New Suez 3D BIM-GIS City Infrastructure",
    jurisdiction: "Egypt",
    datum: "UTM Zone 36N · CityGML LoD-3 + ArcGIS UN",
    sensorStack: "IFC/Revit Ingest + GPR Subsurface Trace + SCADA MQTT",
    headlineMetric: "45% Quicker Network Outage Isolation",
    narrative:
      "Unified potable water, 22 kV medium-voltage feeders, and municipal fiber ducts into a branch-versioned ArcGIS Utility Network with automated clash clearance and hydraulic tracing.",
    image: "/assets/images/real-utility-networks.jpg",
    targetProjectId: "new-obour-utility-network",
  },
  {
    id: "mandate-coastal-sar",
    chapter: "Flagship 03 · Maritime Oil Watch & Oman Bathymetry",
    title: "Red Sea All-Weather SAR & Batinah Multibeam Coastline",
    jurisdiction: "KSA & Oman",
    datum: "ITRF2014 / PSD93 · IHO S-44 Special Order",
    sensorStack: "Sentinel-1 C-Band SAR + Multibeam Sonar + Tidal Gauge",
    headlineMetric: "94.2% SAR Recall · < 6 Hr Coastal Alert",
    narrative:
      "Paired automated PyTorch hydrocarbon slick segmentation across offshore Red Sea shipping lanes with sub-decimeter multibeam bathymetry across Oman's Batinah port approaches.",
    image: "/assets/images/real-oil-spill-detection.jpg",
    targetProjectId: "red-sea-oil-watch",
  },
];

export interface KickoffRoadmapStep {
  phase: string;
  window: string;
  title: string;
  deliverable: string;
}

export function computeIntakeCompletionScore(fields: {
  name: string;
  organization: string;
  email: string;
  service: string;
  message: string;
  addonsCount: number;
}): { pct: number; completedCount: number; totalCount: number } {
  const checks = [
    fields.name.trim().length >= 2,
    fields.organization.trim().length >= 2,
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim()),
    fields.service.trim().length > 0,
    fields.message.trim().length >= 12,
    fields.addonsCount >= 1,
  ];
  const completedCount = checks.filter(Boolean).length;
  const pct = Math.round((completedCount / checks.length) * 100);
  return { pct, completedCount, totalCount: checks.length };
}

export function buildKickoffRoadmap(
  serviceName: string,
  addonsCount: number
): KickoffRoadmapStep[] {
  const isField = /drone|lidar|hydro|bathym|sar|remote/i.test(serviceName);
  return [
    {
      phase: "Phase 01",
      window: "Days 1–3",
      title: isField ? "CORS & Flight/Swath Clearance" : "Schema & Datum Audit",
      deliverable: isField ? "AOI KML & Airspace/Marine Plan" : "EPSG Alignment & Schema Map",
    },
    {
      phase: "Phase 02",
      window: "Weeks 1–2",
      title: isField ? "Primary Capture & Calibrated Pass" : "Core Pipeline & Staging Setup",
      deliverable: isField ? "Raw LAS / L2A & Checkpoints" : "PostGIS / ArcGIS Staging Cluster",
    },
    {
      phase: "Phase 03",
      window: addonsCount >= 3 ? "Weeks 3–6" : "Weeks 3–4",
      title: "ISO 19115 / 19157 QA Gate",
      deliverable: "Topology & RMSE Residual Sign-off",
    },
    {
      phase: "Phase 04",
      window: addonsCount >= 3 ? "Week 7+" : "Week 5+",
      title: "Production Cutover & Team Transfer",
      deliverable: "Live Web/3D GIS + SOP Playbooks",
    },
  ];
}

export interface BlogArchitectureSnippet {
  id: "postgis-partition" | "pytorch-chip" | "ifc-citygml";
  title: string;
  stackLabel: string;
  summary: string;
  code: string;
}

export const BLOG_ARCHITECTURE_SNIPPETS: readonly BlogArchitectureSnippet[] = [
  {
    id: "postgis-partition",
    title: "PostGIS Spatial Partitioning & GiST Index",
    stackLabel: "PostgreSQL 16 + PostGIS 3.4 · MVT",
    summary: "Sub-120 ms national parcel vector tile generation using governorate hash partitioning and strict OGC validity checks.",
    code: `CREATE INDEX CONCURRENTLY idx_parcels_geom_gist
  ON spatial_cadastre.parcels USING GIST (geom);

SELECT ST_AsMVT(tile, 'nac_parcels', 4096, 'mvt_geom')
FROM (
  SELECT parcel_id, zoning_code,
         ST_AsMVTGeom(geom, ST_TileEnvelope($1, $2, $3)) AS mvt_geom
  FROM spatial_cadastre.parcels
  WHERE ST_IsValid(geom) AND geom && ST_TileEnvelope($1, $2, $3)
) AS tile;`,
  },
  {
    id: "pytorch-chip",
    title: "Automated EO Sentinel-2 / VHR GeoAI Chip Tiler",
    stackLabel: "PyTorch + Rasterio · GeoParquet",
    summary: "Extracts overlapping 512x512 multispectral tensors anchored to world coordinates with NMS edge deduplication.",
    code: `with rasterio.open(cog_uri) as src:
    for window in generate_chip_windows(src.width, src.height, size=512, overlap=64):
        tensor = normalize_l2a(src.read([2, 3, 4, 8], window=window))
        probs = model(tensor.unsqueeze(0)).sigmoid()
        polygons = vectorize_mask(probs > 0.62, transform=src.window_transform(window))
        emit_geoparquet(polygons, crs="EPSG:32636")`,
  },
  {
    id: "ifc-citygml",
    title: "BIM IFC 4.3 Subsurface Clash Envelope Transform",
    stackLabel: "IfcOpenShell + CityGML 3.0 · Cesium 3D Tiles",
    summary: "Reprojects Revit local station coordinates into UTM 36N and generates vertical clearance buffers around buried conduits.",
    code: `const utilityEnvelope = projectIfcToUtm(ifcEntity, {
  sourceLocalOrigin: [614200.5, 3321940.2, 241.8],
  targetEpsg: "EPSG:32636",
  clearanceRadiusMeters: 0.75,
  lodLevel: "LoD-3",
});
publishBatched3dTiles(utilityEnvelope, "cesium://nac/district4/tileset.json");`,
  },
];

export function toggleReadingBookmark(list: string[], slug: string): string[] {
  return list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug];
}

export function computeRfpReadinessScore(selectedCount: number, totalCount: number): number {
  if (totalCount <= 0) return 0;
  return Math.min(100, Math.round((selectedCount / totalCount) * 100));
}

export function computeJurisdictionSharePct(
  projects: ProjectItem[],
  jurisdiction: "Egypt" | "KSA" | "Oman"
): number {
  if (projects.length === 0) return 0;
  const count = projects.filter((p) => inferProjectJurisdiction(p) === jurisdiction).length;
  return Math.round((count / projects.length) * 100);
}
