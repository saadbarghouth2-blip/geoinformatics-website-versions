export type MetricScopeId = "all" | "eo" | "engineering";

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
}

export interface RegionalFootprintStat {
  region: string;
  mandates: string;
  focus: string;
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
      },
    ],
    regions: [
      { region: "Egypt", mandates: "24 Active Mandates", focus: "NUCA New Cities, Ministry of Transport & Delta Reclamation" },
      { region: "Saudi Arabia", mandates: "12 Active Mandates", focus: "Red Sea SAR Watch, Municipal Waste & Tuwaik Reserve" },
      { region: "Oman", mandates: "6 Active Mandates", focus: "IHO Hydrography, Coastal Dredging & Resort Digital Twins" },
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
      },
    ],
    regions: [
      { region: "Egypt", mandates: "1.4M Ha Monitored", focus: "MEDAR Delta Agriculture & West Upper Egypt Reclamation" },
      { region: "Saudi Arabia", mandates: "Red Sea & Riyadh", focus: "Coastal SAR Slick Tracking & Desertification Indices" },
      { region: "Oman", mandates: "Batinah Coastline", focus: "Shoreline Morphology & Bathymetric Satellite Calibration" },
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
      },
    ],
    regions: [
      { region: "Egypt", mandates: "15+ City SDIs", focus: "New Obour, New Suez, 15th of May & Regional Ring Road" },
      { region: "Saudi Arabia", mandates: "TLS & Utility BIM", focus: "Tuwaik 3D Laser Scanning & Municipal Spatial Portals" },
      { region: "Oman", mandates: "Marine & Resort", focus: "Multibeam Dredging Isopach Charts & Plot Staking" },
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
