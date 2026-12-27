import type { BlogPost } from "../data/blogData";
import { INDUSTRY_SOLUTIONS } from "../data/solutionsData";

export type IndustrySolutionItem = (typeof INDUSTRY_SOLUTIONS)[number];

export interface SensorPrecisionProfile {
  id: string;
  label: string;
  horizontalRmseCm: number;
  displayRmse: string;
  typicalDensity: string;
  idealCorridor: string;
  isoStandard: string;
}

export const SENSOR_PRECISION_PROFILES: SensorPrecisionProfile[] = [
  {
    id: "tls-scan",
    label: "Terrestrial 3D Laser",
    horizontalRmseCm: 0.1,
    displayRmse: "±1.0 mm",
    typicalDensity: "10,000+ pts/m²",
    idealCorridor: "Heritage façades & MEP plants",
    isoStandard: "ASTME E2807 / BIM LoD-4",
  },
  {
    id: "static-gnss",
    label: "CORS Static GNSS",
    horizontalRmseCm: 0.8,
    displayRmse: "±8.0 mm + 1 ppm",
    typicalDensity: "Primary Geodetic Control",
    idealCorridor: "National datum grids & GCP tie-ins",
    isoStandard: "FGDC Geodetic Order B",
  },
  {
    id: "uav-lidar",
    label: "UAV LiDAR + PPK",
    horizontalRmseCm: 1.5,
    displayRmse: "±1.5 cm",
    typicalDensity: "450+ pts/m²",
    idealCorridor: "Highways, rail & coastal dunes",
    isoStandard: "ASPRS Class I Topographic",
  },
  {
    id: "multibeam-sonar",
    label: "Multibeam Hydrography",
    horizontalRmseCm: 5,
    displayRmse: "±5.0 cm Depth",
    typicalDensity: "Sub-decimeter Swath Grid",
    idealCorridor: "Ports, marinas & Nile dredging",
    isoStandard: "IHO S-44 Special Order",
  },
  {
    id: "vhr-satellite",
    label: "VHR Optical Satellite",
    horizontalRmseCm: 120,
    displayRmse: "1.2 m CE90",
    typicalDensity: "30 cm Pixel GSD",
    idealCorridor: "Mega-city LULC & urban planning",
    isoStandard: "OGC GeoTIFF & RPC Bundle",
  },
  {
    id: "sentinel-sar",
    label: "Sentinel-1 C-Band SAR",
    horizontalRmseCm: 1000,
    displayRmse: "10 m Ground-Range",
    typicalDensity: "All-Weather 6-Day Revisit",
    idealCorridor: "Offshore oil sheen & subsidence",
    isoStandard: "ESA SNAP Calibrated GRD",
  },
];

export interface QaGateStep {
  step: string;
  title: string;
  gateOwner: string;
  rule: string;
  artifact: string;
}

export const QA_VERIFICATION_GATES: QaGateStep[] = [
  {
    step: "01",
    title: "CORS Datum Lock",
    gateOwner: "Field Geodesy Lead",
    rule: "Zero baseline occupation proceeds without redundant dual-frequency CORS station closure.",
    artifact: "Adjusted Network Residuals Report",
  },
  {
    step: "02",
    title: "Flight & Swath Calibration",
    gateOwner: "Aerial / Marine Crew",
    rule: "Boresight calibration strips verified across overlapping cross-lines before full block acquisition.",
    artifact: "Boresight & Swath Overlap Log",
  },
  {
    step: "03",
    title: "Topology & Classification",
    gateOwner: "GIS Data Engineer",
    rule: "Automated ST_IsValid geometry rules, subnetwork trace continuity, and ASPRS class audits run at 100%.",
    artifact: "Topologic Error-Zero Certificate",
  },
  {
    step: "04",
    title: "ISO 19115 Lineage",
    gateOwner: "QA/QC Custodian",
    rule: "Every raster COG, LAS tile, and PostGIS table is tagged with sensor epoch, projection, and RMSE.",
    artifact: "Signed ISO 19115 XML Package",
  },
  {
    step: "05",
    title: "OGC API Publish Gate",
    gateOwner: "Platform Architect",
    rule: "Vector tiles and 3D Tiles undergo load benchmarking (< 120 ms p95) prior to client cutover.",
    artifact: "Production Cutover Sign-Off",
  },
];

export interface PlatformApiSample {
  id: "ogc-features" | "sar-webhook" | "geoflow-permit" | "ut-trace";
  label: string;
  protocol: string;
  endpoint: string;
  latencySla: string;
  payloadJson: string;
}

export const PLATFORM_API_SAMPLES: PlatformApiSample[] = [
  {
    id: "ogc-features",
    label: "OGC API Features",
    protocol: "REST / GeoJSON · EPSG:4326",
    endpoint: "GET /ogc/collections/nac_utilities/items?limit=1",
    latencySla: "42 ms p95 (PostGIS GiST)",
    payloadJson: `{
  "type": "FeatureCollection",
  "crs": "EPSG:32636",
  "numberMatched": 148204,
  "features": [{
    "id": "hv-feeder-0921",
    "properties": {
      "network": "NAC District R3",
      "voltage_kv": 22,
      "depth_m": 1.65,
      "iso_verified": true
    }
  }]
}`,
  },
  {
    id: "sar-webhook",
    label: "SAR Alert Webhook",
    protocol: "Sentinel-1 PyTorch · MQTT / HTTPS",
    endpoint: "POST /geoai/alerts/maritime-oil-watch",
    latencySla: "< 5.2 Hr From Orbit Overpass",
    payloadJson: `{
  "event": "SAR_HYDROCARBON_CANDIDATE",
  "orbit": "Sentinel-1A · IW_GRDH_1S",
  "region": "Red Sea Offshore Block-4",
  "confidence": 0.942,
  "area_km2": 1.84,
  "coordinates": [27.4128, 33.8904]
}`,
  },
  {
    id: "geoflow-permit",
    label: "GeoFlow Permit",
    protocol: "Spatial BPM · ArcGIS Enterprise",
    endpoint: "POST /geoflow/v2/excavation/clearance",
    latencySla: "180 ms Auto-Intersection",
    payloadJson: `{
  "permit_id": "GF-2026-4418",
  "parcel": "Al-Alamein Corridor S-14",
  "clash_detected": false,
  "utilities_checked": ["Water", "22kV", "Fiber"],
  "clearance_status": "APPROVED_WITH_INSPECTOR"
}`,
  },
  {
    id: "ut-trace",
    label: "Subsurface Trace",
    protocol: "ArcGIS Utility Network · CityGML",
    endpoint: "GET /twin/trace/upstream?valveId=WV-308",
    latencySla: "95 ms Connectivity Graph",
    payloadJson: `{
  "origin_asset": "Main Isolation Valve WV-308",
  "isolated_segments": 19,
  "affected_parcels": 412,
  "scada_pressure_bar": 4.85,
  "lod3_tile": "cesium://nac/district4/tileset.json"
}`,
  },
];

export interface EvolutionCurvePoint {
  eraId: string;
  yearLabel: string;
  shortTitle: string;
  capabilityScore: number;
  datumTech: string;
  svgX: number;
  svgY: number;
}

export const TIMELINE_EVOLUTION_CURVE: EvolutionCurvePoint[] = [
  {
    eraId: "geodesy-foundations",
    yearLabel: "1995–2010",
    shortTitle: "Field Geodesy",
    capabilityScore: 28,
    datumTech: "Total Stations & ETM",
    svgX: 90,
    svgY: 165,
  },
  {
    eraId: "corridors-gulf",
    yearLabel: "2013–2016",
    shortTitle: "Corridors & GCC",
    capabilityScore: 54,
    datumTech: "RTK & Multibeam",
    svgX: 280,
    svgY: 122,
  },
  {
    eraId: "geoai-twins",
    yearLabel: "2019–2022",
    shortTitle: "GeoAI & 3D Twins",
    capabilityScore: 78,
    datumTech: "UAV LiDAR & CityGML",
    svgX: 470,
    svgY: 74,
  },
  {
    eraId: "cloud-sdi-academy",
    yearLabel: "2023–2026",
    shortTitle: "Cloud SDI & SAR",
    capabilityScore: 98,
    datumTech: "K8s PostGIS & Academy",
    svgX: 670,
    svgY: 28,
  },
];

export interface IndustryBenchmarkRow {
  sectorId: string;
  name: string;
  primarySensor: string;
  targetDatum: string;
  updateCadence: string;
  impactMetric: string;
}

export function buildIndustryBenchmarkMatrix(
  solutions: readonly IndustrySolutionItem[]
): IndustryBenchmarkRow[] {
  return solutions.map((s) => ({
    sectorId: s.id,
    name: s.name,
    primarySensor: s.platformsUsed.slice(0, 2).join(" + "),
    targetDatum: s.complianceStandards || "OGC ISO 19115",
    updateCadence: s.deploymentCadence || "Quarterly Cycle",
    impactMetric: s.outcomes[0] || "Production Commissioned",
  }));
}

export function computeBlogReadingStats(posts: BlogPost[]): {
  count: number;
  totalMinutes: number;
  categoriesCount: number;
} {
  const categories = new Set<string>();
  let totalMinutes = 0;
  for (const post of posts) {
    categories.add(post.category);
    const parsed = parseInt(post.readTime, 10);
    if (!Number.isNaN(parsed)) {
      totalMinutes += parsed;
    }
  }
  return {
    count: posts.length,
    totalMinutes,
    categoriesCount: categories.size,
  };
}
