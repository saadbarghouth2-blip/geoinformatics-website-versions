export type InspectorScenarioId =
  | "corridor-encroachment"
  | "maritime-sar"
  | "precision-ag"
  | "urban-subsurface";

export type SpectralModeId = "optical" | "ai-mask" | "elevation";

export interface OverlayLayerConfig {
  id: "assets" | "risk" | "grid";
  label: string;
  color: string;
}

export interface InspectorScenario {
  id: InspectorScenarioId;
  code: string;
  title: string;
  sector: string;
  location: string;
  coords: string;
  sensorFeed: string;
  image: string;
  aiImage?: string;
  description: string;
  baseStats: {
    areaKm2: number;
    detectedFeatures: number;
    highRiskZones: number;
    confidencePct: number;
    turnaroundHours: number;
  };
  spectralModes: {
    id: SpectralModeId;
    label: string;
    filterCss: string;
    badgeText: string;
  }[];
  vectorAnnotations: {
    id: string;
    layer: "assets" | "risk" | "grid";
    x: number;
    y: number;
    w: number;
    h: number;
    label: string;
    metric: string;
  }[];
}

export const INSPECTOR_SCENARIOS: InspectorScenario[] = [
  {
    id: "corridor-encroachment",
    code: "EO-ROW-01",
    title: "Highway & Corridor ROW Encroachment AI",
    sector: "Transportation & Utilities",
    location: "El-Dabaa & Ring Road Corridors, Egypt",
    coords: "30.8418° N, 28.4452° E",
    sensorFeed: "WorldView-3 (30 cm) + UAV L2 LiDAR",
    image: "/assets/images/real-utility-networks-detail.jpg",
    aiImage: "/assets/images/real-dem-models.jpg",
    description:
      "Dual-epoch change detection and airborne LiDAR ground classification identify unpermitted structures, earthwork encroachments, and slope erosion inside strategic transport rights-of-way.",
    baseStats: {
      areaKm2: 412,
      detectedFeatures: 1840,
      highRiskZones: 27,
      confidencePct: 96.4,
      turnaroundHours: 14,
    },
    spectralModes: [
      {
        id: "optical",
        label: "True Color Optical",
        filterCss: "contrast(1.04) saturate(1.05)",
        badgeText: "RGB VHR 30 cm",
      },
      {
        id: "ai-mask",
        label: "GeoAI Encroachment Mask",
        filterCss: "contrast(1.14) saturate(1.12) brightness(0.95)",
        badgeText: "Mask R-CNN Inference",
      },
      {
        id: "elevation",
        label: "LiDAR nDSM Contours",
        filterCss: "contrast(1.2) saturate(1.05) brightness(0.94)",
        badgeText: "450 pts/m² DTM",
      },
    ],
    vectorAnnotations: [
      { id: "c1", layer: "risk", x: 18, y: 42, w: 18, h: 16, label: "ROW Buffer Breach", metric: "1.4m Setback" },
      { id: "c2", layer: "assets", x: 46, y: 34, w: 22, h: 20, label: "Bridge Pier Deck", metric: "RMSE ±1.2 cm" },
      { id: "c3", layer: "assets", x: 64, y: 58, w: 19, h: 15, label: "Slip-Ramp Grade", metric: "2.1% Crossfall" },
      { id: "c4", layer: "risk", x: 31, y: 63, w: 16, h: 14, label: "Stormwater Culvert", metric: "Slope Alert" },
    ],
  },
  {
    id: "maritime-sar",
    code: "EO-SAR-02",
    title: "All-Weather SAR Marine Oil Spill & Rig Watch",
    sector: "Oil & Gas / Maritime",
    location: "Red Sea & Gulf Maritime Terminal Zone",
    coords: "27.8912° N, 33.7614° E",
    sensorFeed: "Sentinel-1 C-Band SAR + X-Band Radar + AIS",
    image: "/assets/images/real-oil-spill-detection.jpg",
    aiImage: "/assets/images/real-gis-app-dev-detail.jpg",
    description:
      "Cloud-penetrating Synthetic Aperture Radar detects hydrocarbon surface damping day or night, separating genuine bilge/rig spills from natural wind slicks via live AIS vessel track correlation.",
    baseStats: {
      areaKm2: 2850,
      detectedFeatures: 64,
      highRiskZones: 4,
      confidencePct: 94.8,
      turnaroundHours: 2,
    },
    spectralModes: [
      {
        id: "optical",
        label: "Raw Backscatter Sigma0",
        filterCss: "contrast(1.05) saturate(0.98)",
        badgeText: "VV/VH Polarization",
      },
      {
        id: "ai-mask",
        label: "Dark-Spot Plume AI",
        filterCss: "grayscale(0.75) contrast(1.24) brightness(0.92)",
        badgeText: "Slick Segmentation",
      },
      {
        id: "elevation",
        label: "Wind & Drift Vector Grid",
        filterCss: "contrast(1.16) saturate(1.08) brightness(0.95)",
        badgeText: "48h Trajectory",
      },
    ],
    vectorAnnotations: [
      { id: "m1", layer: "assets", x: 30, y: 47, w: 15, h: 16, label: "Offshore Platform", metric: "Exclusion 500m" },
      { id: "m2", layer: "risk", x: 48, y: 50, w: 18, h: 14, label: "Candidate Slick", metric: "2.4 km² · 95%" },
      { id: "m3", layer: "assets", x: 56, y: 31, w: 16, h: 12, label: "VLCC AIS Target", metric: "14.2 kn NNW" },
    ],
  },
  {
    id: "precision-ag",
    code: "EO-AGR-03",
    title: "Multi-Spectral Crop Vigor & Irrigation AI",
    sector: "Agriculture & Land Resources",
    location: "West Upper Egypt & MEDAR Reclamation Belt",
    coords: "27.1809° N, 30.8211° E",
    sensorFeed: "Sentinel-2 L2A (10 m) + PlanetScope (3 m)",
    image: "/assets/images/real-crop-monitoring.jpg",
    aiImage: "/assets/images/real-digital-maps-detail.jpg",
    description:
      "Automated center-pivot and smallholder parcel segmentation computes weekly NDVI/NDWI anomalies, identifying salinity zones and irrigation nozzle failures days before crop wilting appears.",
    baseStats: {
      areaKm2: 1240,
      detectedFeatures: 960,
      highRiskZones: 38,
      confidencePct: 95.2,
      turnaroundHours: 6,
    },
    spectralModes: [
      {
        id: "optical",
        label: "Natural Color L2A",
        filterCss: "contrast(1.05) saturate(1.08)",
        badgeText: "B4-B3-B2 Surface Refl",
      },
      {
        id: "ai-mask",
        label: "NDVI Chlorophyll Stress",
        filterCss: "contrast(1.14) saturate(1.22) brightness(0.96)",
        badgeText: "NDVI (NIR-Red)/(NIR+Red)",
      },
      {
        id: "elevation",
        label: "NDWI Soil Moisture Index",
        filterCss: "contrast(1.18) saturate(1.14) brightness(0.95)",
        badgeText: "Water Stress Zones",
      },
    ],
    vectorAnnotations: [
      { id: "a1", layer: "assets", x: 38, y: 20, w: 16, h: 18, label: "Pivot Unit #14", metric: "NDVI 0.81 Optimal" },
      { id: "a2", layer: "risk", x: 40, y: 52, w: 16, h: 17, label: "Pivot Moisture Drop", metric: "NDVI 0.34 Alert" },
      { id: "a3", layer: "assets", x: 12, y: 38, w: 18, h: 20, label: "Canal Basin Parcels", metric: "Crop: Wheat · 96%" },
    ],
  },
  {
    id: "urban-subsurface",
    code: "EO-URB-04",
    title: "3D Urban Massing (nDSM) & Subsurface Utility Clash",
    sector: "Smart Cities & Government",
    location: "New Obour & NUCA Smart Districts",
    coords: "30.2412° N, 31.4820° E",
    sensorFeed: "Tri-Stereo VHR + Revit BIM + GPR Utility Scan",
    image: "/assets/images/real-building-heights.jpg",
    aiImage: "/assets/images/real-utility-networks.jpg",
    description:
      "Normalized Surface Models (nDSM = DSM - DTM) extract citywide building heights, rooftop solar capacity, and LoD-2 massing—linked directly to subsurface Utility Network clash corridors.",
    baseStats: {
      areaKm2: 185,
      detectedFeatures: 14200,
      highRiskZones: 19,
      confidencePct: 97.1,
      turnaroundHours: 18,
    },
    spectralModes: [
      {
        id: "optical",
        label: "True Oblique Capture",
        filterCss: "contrast(1.04) saturate(1.06)",
        badgeText: "Stereo VHR + BIM",
      },
      {
        id: "ai-mask",
        label: "LoD-2 Building Extraction",
        filterCss: "contrast(1.14) saturate(1.12) brightness(0.95)",
        badgeText: "14,200 Rooflines",
      },
      {
        id: "elevation",
        label: "nDSM Height & RF Clutter",
        filterCss: "contrast(1.18) saturate(1.08) brightness(0.94)",
        badgeText: "Height ±0.35 m RMSE",
      },
    ],
    vectorAnnotations: [
      { id: "u1", layer: "assets", x: 20, y: 24, w: 16, h: 36, label: "Tower Block A", metric: "H: 118.4 m · LoD-2" },
      { id: "u2", layer: "risk", x: 35, y: 66, w: 22, h: 14, label: "Subsurface MV Clash", metric: "Depth 1.8m Trench" },
      { id: "u3", layer: "assets", x: 52, y: 36, w: 20, h: 24, label: "Commercial District", metric: "Solar 4.2 MWp" },
    ],
  },
];

export interface ArchitectureFlowStage {
  step: string;
  id: string;
  connectorVerb: string;
  title: string;
  subtitle: string;
  image: string;
  imageCaption: string;
  items: { name: string; detail: string }[];
}

export const ARCHITECTURE_FLOW_STAGES: ArchitectureFlowStage[] = [
  {
    step: "01",
    id: "acquisition",
    connectorVerb: "FUELS",
    title: "Multi-Sensor Ingestion",
    subtitle: "Orbital-to-Field Reality Capture",
    image: "/assets/images/real-drone-mapping.jpg",
    imageCaption: "Landsat & Earth Observation orbital and UAV payload acquisition",
    items: [
      { name: "VHR & SAR Satellites", detail: "30 cm optical + 24/7 cloud-free radar" },
      { name: "UAV LiDAR & Oblique", detail: "450 pts/m² RTK/PPK aerial sweeps" },
      { name: "Mobile & GNSS CORS", detail: "Sub-2 cm geodetic highway control" },
    ],
  },
  {
    step: "02",
    id: "datamoat",
    connectorVerb: "TRAINS",
    title: "Spatial Data Lake",
    subtitle: "ISO 19115 Governed Geodatabases",
    image: "/assets/images/real-enterprise-gis-detail.jpg",
    imageCaption: "Partitioned spatial data cluster & PostGIS server array",
    items: [
      { name: "PostGIS & SDE Partitioned", detail: "Sub-second billion-row spatial joins" },
      { name: "Historical Epoch Archive", detail: "Multi-year change baselines Y1 -> Y7+" },
      { name: "BIM / SCADA Telemetry", detail: "Live IFC, AMI, and AVL broker streams" },
    ],
  },
  {
    step: "03",
    id: "geoai",
    connectorVerb: "POWERS",
    title: "GeoAI Inference Engines",
    subtitle: "Domain Deep Learning Pipelines",
    image: "/assets/images/real-digital-maps.jpg",
    imageCaption: "High-density GPU compute nodes training geospatial AI",
    items: [
      { name: "Encroachment & Footprint AI", detail: "Mask R-CNN & Vision Transformers" },
      { name: "SAR Slick & Flood AI", detail: "All-weather marine & hydrology detectors" },
      { name: "Crop & Utility Topology", detail: "NDVI stress + upstream/downstream traces" },
    ],
  },
  {
    step: "04",
    id: "platforms",
    connectorVerb: "DELIVERS",
    title: "Enterprise Platform Suite",
    subtitle: "Role-Based Operational Consoles",
    image: "/assets/images/real-enterprise-gis.jpg",
    imageCaption: "Multi-panel Earth Observation command & telemetry wall",
    items: [
      { name: "GeoCore & GeoFlow BPM", detail: "National SDI & permitting automation" },
      { name: "GeoTwin 3D & GeoGuard", detail: "BIM-IoT twins & incident command (ICS)" },
      { name: "GeoWatch & GeoInspect", detail: "SAR surveillance & offline RTK mobile" },
    ],
  },
  {
    step: "05",
    id: "outcomes",
    connectorVerb: "VERIFIED",
    title: "Operational ROI",
    subtitle: "Audited Sector Outcomes",
    image: "/assets/images/real-dem-models.jpg",
    imageCaption: "Audited highway corridor & regional infrastructure network",
    items: [
      { name: "60% Faster Approval Cycles", detail: "Automated parcel overlap & QA checks" },
      { name: "45% Quicker Outage Recovery", detail: "Utility network isolation tracing" },
      { name: "15x Field Survey Speed", detail: "UAV/SAR fusion vs manual crews" },
    ],
  },
];

export interface InspectorMetricsOutput {
  visibleFeatures: number;
  visibleRiskZones: number;
  effectiveConfidence: number;
  scanProgressLabel: string;
}

export function computeInspectorMetrics(
  scenario: InspectorScenario,
  splitPercent: number,
  enabledLayers: Set<"assets" | "risk" | "grid">,
  spectralMode: SpectralModeId
): InspectorMetricsOutput {
  const clampedSplit = Math.max(0, Math.min(100, splitPercent));
  const aiCoverageRatio = (100 - clampedSplit) / 100;
  const assetMultiplier = enabledLayers.has("assets") ? 1 : 0;
  const riskMultiplier = enabledLayers.has("risk") ? 1 : 0;
  const modeBonus = spectralMode === "ai-mask" ? 1.0 : spectralMode === "elevation" ? 0.94 : 0.86;

  const visibleFeatures = Math.round(
    scenario.baseStats.detectedFeatures * assetMultiplier * (0.25 + 0.75 * aiCoverageRatio)
  );
  const visibleRiskZones = Math.round(
    scenario.baseStats.highRiskZones * riskMultiplier * (0.3 + 0.7 * aiCoverageRatio)
  );
  const effectiveConfidence = Number(
    Math.min(99.5, scenario.baseStats.confidencePct * modeBonus + aiCoverageRatio * 1.4).toFixed(1)
  );

  const scanProgressLabel =
    clampedSplit <= 20
      ? "Full GeoAI Vector Overlay"
      : clampedSplit >= 80
      ? "Raw Orbital Sensor Capture"
      : `${Math.round((1 - clampedSplit / 100) * 100)}% AI Analyzed`;

  return {
    visibleFeatures,
    visibleRiskZones,
    effectiveConfidence,
    scanProgressLabel,
  };
}

export interface DataMoatYearStats {
  year: number;
  corridorKm: number;
  satelliteSqKm: number;
  precisionPct: number;
  falsePositiveDropPct: number;
}

export function computeDataMoatMetrics(yearInput: number): DataMoatYearStats {
  const year = Math.max(1, Math.min(7, Math.round(yearInput)));
  const corridorKm = 1800 * year + (year - 1) * 450;
  const satelliteSqKm = 18000 * year + (year - 1) * 5200;
  const precisionPct = Number((88.5 + year * 1.55).toFixed(1));
  const falsePositiveDropPct = Math.min(82, 22 + year * 8);

  return {
    year,
    corridorKm,
    satelliteSqKm,
    precisionPct,
    falsePositiveDropPct,
  };
}
