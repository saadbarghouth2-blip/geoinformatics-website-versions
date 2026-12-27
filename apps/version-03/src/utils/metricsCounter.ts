export type MetricScopeId = "all" | "eo" | "engineering";

export type MetricImageKey =
  | "satellite-delta"
  | "territory-reclamation"
  | "ops-command-cairo"
  | "gnss-corridor-field"
  | "sar-maritime"
  | "lulc-mosaic"
  | "thermal-uhi"
  | "nature-reserve"
  | "drone-lidar"
  | "urban-district"
  | "ops-studio"
  | "corridor-lidar";

export interface AtAGlanceMetric {
  id: string;
  index: string;
  title: string;
  value: number;
  suffix: string;
  unit: string;
  decimals?: number;
  categoryNote: string;
  detail: string;
  benchmark: string;
  fillRatio: number;
  imageKey: MetricImageKey;
  imageAlt: string;
  captureDatum: string;
}

export interface RegionalFootprintStat {
  region: string;
  mandates: string;
  focus: string;
  imageKey: MetricImageKey;
  imageAlt: string;
  coords: string;
}

export interface MetricScopeDataset {
  id: MetricScopeId;
  label: string;
  summary: string;
  metrics: AtAGlanceMetric[];
  regions: RegionalFootprintStat[];
}

export const METRIC_SCOPES: MetricScopeDataset[] = [
  {
    id: "all",
    label: "Combined Scale",
    summary:
      "Verified cumulative output across Earth Observation constellations, RTK/LiDAR corridors, and enterprise spatial platforms backed by 30+ years of experience.",
    metrics: [
      {
        id: "satellite-images",
        index: "01",
        title: "Satellite Images Processed",
        value: 14800,
        suffix: "+",
        unit: "scenes",
        categoryNote: "Sentinel-2 · SAR · VHR",
        detail:
          "Radiometrically calibrated optical, thermal, and all-weather SAR frames ingested into automated GeoAI pipelines.",
        benchmark: "5-day revisit cadence · L2A atmospheric correction",
        fillRatio: 0.92,
        imageKey: "satellite-delta",
        imageAlt: "True-color satellite orthophoto of the Nile Delta watershed and coastal corridor",
        captureDatum: "Nile Delta Swath · 30.8° N, 31.1° E",
      },
      {
        id: "territory-mapped",
        index: "02",
        title: "Territory Mapped",
        value: 185000,
        suffix: "+",
        unit: "km²",
        categoryNote: "Egypt · Saudi Arabia · Oman",
        detail:
          "Agricultural reclamation belts, urban masterplans, coastal corridors, and protected reserves digitized to survey tolerances.",
        benchmark: "EPSG:32636–32640 & ETM national datums",
        fillRatio: 0.88,
        imageKey: "territory-reclamation",
        imageAlt: "Overhead aerial mosaic comparing desert reclamation pivot farms and cultivated river basins",
        captureDatum: "Reclamation Belt · UTM 36N",
      },
      {
        id: "active-clients",
        index: "03",
        title: "Active Clients",
        value: 42,
        suffix: "+",
        unit: "agencies",
        categoryNote: "Ministries · Utilities",
        detail:
          "Government authorities, new city administrations, infrastructure ministries, and private developers running live spatial platforms.",
        benchmark: "99.4% SLA spatial topology compliance",
        fillRatio: 0.84,
        imageKey: "ops-command-cairo",
        imageAlt: "Senior geospatial engineers reviewing live Nile watershed GIS datasets in Cairo operations studio",
        captureDatum: "Giza GIS Studio · Live SDI",
      },
      {
        id: "corridors-surveyed",
        index: "04",
        title: "Corridors Surveyed",
        value: 4200,
        suffix: "+",
        unit: "linear km",
        categoryNote: "Highways · Bridges · Pipelines",
        detail:
          "Strategic transport axes, Nile bridge crossings, and subsurface utility networks captured via UAV LiDAR and CORS GNSS.",
        benchmark: "±1.5 cm RTK/PPK engineering alignment",
        fillRatio: 0.86,
        imageKey: "gnss-corridor-field",
        imageAlt: "Field survey engineers operating a GNSS RTK rover tripod above a desert concrete highway corridor",
        captureDatum: "RTK Control · ±1.5 cm Grade",
      },
    ],
    regions: [
      {
        region: "Egypt",
        mandates: "24 Active Mandates",
        focus: "NUCA New Cities, Ministry of Transport & Delta Reclamation",
        imageKey: "urban-district",
        imageAlt: "Modern Middle Eastern urban district and multi-lane infrastructure corridor",
        coords: "30.04° N, 31.21° E",
      },
      {
        region: "Saudi Arabia",
        mandates: "12 Active Mandates",
        focus: "Red Sea SAR Watch, Municipal Waste & Tuwaik Reserve",
        imageKey: "sar-maritime",
        imageAlt: "C-Band synthetic aperture radar scan of the Red Sea coastline and shipping lane",
        coords: "24.71° N, 46.68° E",
      },
      {
        region: "Oman",
        mandates: "6 Active Mandates",
        focus: "IHO Hydrography, Coastal Dredging & Resort Digital Twins",
        imageKey: "nature-reserve",
        imageAlt: "Omani mountain wadi oasis and mangrove coastal corridor mapped from orbital imagery",
        coords: "23.59° N, 58.38° E",
      },
    ],
  },
  {
    id: "eo",
    label: "Earth Observation",
    summary:
      "Multi-spectral radiometry, SAR maritime surveillance, and Vision Transformer feature extraction across regional orbital corridors.",
    metrics: [
      {
        id: "satellite-images",
        index: "01",
        title: "Satellite Images Processed",
        value: 14800,
        suffix: "+",
        unit: "scenes",
        categoryNote: "Optical · Thermal · SAR",
        detail:
          "Multi-epoch Sentinel-2, Landsat TIRS, PlanetScope, and WorldView-3 scenes calibrated for spectral and change analytics.",
        benchmark: "7 calibrated spectral indices (NDVI through EVI)",
        fillRatio: 0.94,
        imageKey: "sar-maritime",
        imageAlt: "C-Band synthetic aperture radar frame tracking offshore traffic and coastal bathymetry",
        captureDatum: "C-Band Sentinel-1 · All-Weather Pass",
      },
      {
        id: "territory-mapped",
        index: "02",
        title: "Territory Mapped",
        value: 142000,
        suffix: "+",
        unit: "km²",
        categoryNote: "LULC · Crop Vigor · Carbon",
        detail:
          "Continuous satellite monitoring across Nile Delta farmland, Eastern Cairo growth rings, and Arabian Peninsula coastlines.",
        benchmark: "> 94.5% validated thematic LULC accuracy",
        fillRatio: 0.85,
        imageKey: "lulc-mosaic",
        imageAlt: "High-resolution land cover border mosaic between arid plateau and irrigated river valley",
        captureDatum: "LULC Segmentation · 94.5% Overall",
      },
      {
        id: "active-clients",
        index: "03",
        title: "Active Clients",
        value: 19,
        suffix: "+",
        unit: "programs",
        categoryNote: "Env · Agri · Marine",
        detail:
          "Environmental compliance centers, reclamation directorates, and offshore maritime operators receiving automated EO alerts.",
        benchmark: "< 6 hr emergency SAR flood & spill turnaround",
        fillRatio: 0.78,
        imageKey: "thermal-uhi",
        imageAlt: "Surface thermal anomaly heat map calibrated across urban districts and river corridors",
        captureDatum: "Thermal UHI & Flood Alerts",
      },
      {
        id: "corridors-surveyed",
        index: "04",
        title: "Coastal & Reserve Belts",
        value: 1850,
        suffix: "+",
        unit: "km",
        categoryNote: "Coast · Reserve Belts",
        detail:
          "Dedicated mangrove, reef lagoon, and nature reserve perimeter surveillance corridors tracked via weekly orbital passes.",
        benchmark: "30 cm – 3 m bi-temporal encroachment detection",
        fillRatio: 0.81,
        imageKey: "nature-reserve",
        imageAlt: "Protected coastal lagoon, mangrove estuaries, and desert canyon reserve corridor",
        captureDatum: "VHR Encroachment Monitoring",
      },
    ],
    regions: [
      {
        region: "Egypt",
        mandates: "1.4M Ha Monitored",
        focus: "MEDAR Delta Agriculture & West Upper Egypt Reclamation",
        imageKey: "territory-reclamation",
        imageAlt: "Irrigated pivot farming plots bordering desert plateau",
        coords: "30.79° N, 30.99° E",
      },
      {
        region: "Saudi Arabia",
        mandates: "Red Sea & Riyadh",
        focus: "Coastal SAR Slick Tracking & Desertification Indices",
        imageKey: "sar-maritime",
        imageAlt: "Coastal SAR backscatter monitoring marine corridor",
        coords: "21.48° N, 39.19° E",
      },
      {
        region: "Oman",
        mandates: "Batinah Coastline",
        focus: "Shoreline Morphology & Bathymetric Satellite Calibration",
        imageKey: "nature-reserve",
        imageAlt: "Coastal estuary and mountain reserve terrain",
        coords: "23.61° N, 58.54° E",
      },
    ],
  },
  {
    id: "engineering",
    label: "Spatial Engineering",
    summary:
      "High-availability Enterprise SDI databases, BIM-GIS digital twins, utility networks, and centimeter-grade UAV LiDAR surveying.",
    metrics: [
      {
        id: "satellite-images",
        index: "01",
        title: "UAV & Stereo Orthomosaics",
        value: 3400,
        suffix: "+",
        unit: "blocks",
        categoryNote: "UAV RTK · LAS/LAZ",
        detail:
          "High-overlap drone survey blocks and true-scale stereo orthophoto tiles compiled into engineering-grade DTM/DSM rasters.",
        benchmark: "1.5 cm – 5 cm GSD · ASPRS Class I LiDAR",
        fillRatio: 0.89,
        imageKey: "drone-lidar",
        imageAlt: "Multi-rotor UAV equipped with LiDAR payload flying above highway bridge construction",
        captureDatum: "ASPRS Class I · 1.5 cm GSD",
      },
      {
        id: "territory-mapped",
        index: "02",
        title: "Territory Mapped",
        value: 43000,
        suffix: "+",
        unit: "km²",
        categoryNote: "Cities · Utilities",
        detail:
          "City-scale parcel fabrics, LoD-2/LoD-3 3D building massing, and rule-enforced water, power, and gas utility networks.",
        benchmark: "Partitioned PostGIS & ArcGIS Enterprise SDE",
        fillRatio: 0.82,
        imageKey: "urban-district",
        imageAlt: "Aerial view of smart city urban towers and coastal road corridors",
        captureDatum: "LoD-2/LoD-3 Urban Digital Twin",
      },
      {
        id: "active-clients",
        index: "03",
        title: "Active Clients",
        value: 28,
        suffix: "+",
        unit: "enterprises",
        categoryNote: "Transport · NUCA · Utilities",
        detail:
          "Public works agencies, municipal urban authorities, and private real estate groups operating production SDI portals.",
        benchmark: "40% faster cross-agency permitting cycles",
        fillRatio: 0.87,
        imageKey: "ops-studio",
        imageAlt: "Spatial architects collaborating beside large topographic contour monitors in modern engineering studio",
        captureDatum: "Federated SDI Architecture",
      },
      {
        id: "corridors-surveyed",
        index: "04",
        title: "Corridors Surveyed",
        value: 2350,
        suffix: "+",
        unit: "linear km",
        categoryNote: "Ring Roads · Rail · Bridges",
        detail:
          "El-Dabaa Axis, Regional Ring Road, Kalabsha & Qous Nile corridors delivered with unified geodetic control.",
        benchmark: "IHO S-44 Special Order & ±8 mm GNSS control",
        fillRatio: 0.91,
        imageKey: "corridor-lidar",
        imageAlt: "Illuminated highway interchange overlaid with topographic elevation contours at twilight",
        captureDatum: "El-Dabaa & Ring Road Axes",
      },
    ],
    regions: [
      {
        region: "Egypt",
        mandates: "15+ City SDIs",
        focus: "New Obour, New Suez, 15th of May & Regional Ring Road",
        imageKey: "gnss-corridor-field",
        imageAlt: "Field survey crew calibrating RTK GNSS rover on Egyptian highway axis",
        coords: "30.22° N, 31.46° E",
      },
      {
        region: "Saudi Arabia",
        mandates: "TLS & Utility BIM",
        focus: "Tuwaik 3D Laser Scanning & Municipal Spatial Portals",
        imageKey: "corridor-lidar",
        imageAlt: "Corridor topographic elevation survey over highway interchange",
        coords: "24.64° N, 46.71° E",
      },
      {
        region: "Oman",
        mandates: "Marine & Resort",
        focus: "Multibeam Dredging Isopach Charts & Plot Staking",
        imageKey: "drone-lidar",
        imageAlt: "Aerial LiDAR drone survey over coastal infrastructure",
        coords: "23.59° N, 58.38° E",
      },
    ],
  },
];

export function getAtAGlanceScope(scopeId: MetricScopeId): MetricScopeDataset {
  return METRIC_SCOPES.find((scope) => scope.id === scopeId) ?? METRIC_SCOPES[0];
}

export function interpolateMetricValue(
  from: number,
  to: number,
  progress: number,
  decimals = 0
): number {
  const clamped = Math.min(1, Math.max(0, progress));
  const eased = 1 - Math.pow(1 - clamped, 3);
  const current = from + (to - from) * eased;
  const factor = Math.pow(10, decimals);
  return Math.round(current * factor) / factor;
}

export function formatCounterDisplay(value: number, decimals = 0): string {
  const factor = Math.pow(10, decimals);
  const rounded = Math.round(value * factor) / factor;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(rounded);
}
