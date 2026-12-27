export type TimelineOverlayMode = "historical" | "modern" | "split" | "timeline";

export interface TimelineEpochCheckpoint {
  year: number;
  label: string;
  blendWeight: number;
  sensorTag: string;
  primaryMetricPct: number;
  secondaryReadout: string;
  note: string;
}

export interface TimelineAoiPin {
  id: string;
  code: string;
  label: string;
  xPct: number;
  yPct: number;
  coordLabel: string;
  category: "expansion" | "vegetation" | "coastline";
  historicalValue: string;
  modernValue: string;
  deltaLabel: string;
  firstVisibleYear: number;
}

export interface TimelineChangePolygon {
  id: string;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  label: string;
  deltaMetric: string;
  layer: "change" | "boundary";
  activeFromWeight: number;
}

export interface TimelineMapScenario {
  id: string;
  code: string;
  title: string;
  region: string;
  crs: string;
  centerLat: number;
  centerLon: number;
  latSpan: number;
  lonSpan: number;
  areaKm2: number;
  metricTitle: string;
  historicalLayer: {
    year: number;
    dateLabel: string;
    sensor: string;
    resolution: string;
    image: string;
    caption: string;
  };
  modernLayer: {
    year: number;
    dateLabel: string;
    sensor: string;
    resolution: string;
    image: string;
    caption: string;
  };
  epochs: TimelineEpochCheckpoint[];
  aoiPins: TimelineAoiPin[];
  changePolygons: TimelineChangePolygon[];
}

export const TIMELINE_MAP_SCENARIOS: TimelineMapScenario[] = [
  {
    id: "east-cairo-corridor",
    code: "TM-URB-01",
    title: "Eastern Cairo & New Capital Growth",
    region: "Greater Cairo Eastern Plateau, Egypt",
    crs: "WGS 84 / UTM Zone 36N · EPSG:32636",
    centerLat: 30.0154,
    centerLon: 31.6952,
    latSpan: 0.14,
    lonSpan: 0.22,
    areaKm2: 684,
    metricTitle: "Built-Up Impervious Area (NDBI)",
    historicalLayer: {
      year: 1998,
      dateLabel: "Oct 1998 Archive",
      sensor: "Landsat 5 TM",
      resolution: "30 m Archive",
      image: "https://images-assets.nasa.gov/image/STS106-701-025/STS106-701-025~medium.jpg",
      caption: "Untouched limestone escarpment with desert survey tracks prior to east-axis expansion.",
    },
    modernLayer: {
      year: 2026,
      dateLabel: "Mar 2026 Capture",
      sensor: "WorldView-3 + Sentinel-2",
      resolution: "30 cm Orthophoto",
      image: "https://images-assets.nasa.gov/image/iss073e0134628/iss073e0134628~medium.jpg",
      caption: "Full radial boulevard rings, institutional campuses, and central irrigated green spine.",
    },
    epochs: [
      {
        year: 1998,
        label: "1998 Baseline",
        blendWeight: 0,
        sensorTag: "Landsat 5 TM · 30 m",
        primaryMetricPct: 2.4,
        secondaryReadout: "NDVI 0.04 · Bare Plateau",
        note: "Arid plateau baseline before ring-road arterial grading.",
      },
      {
        year: 2006,
        label: "2006 Grading",
        blendWeight: 0.24,
        sensorTag: "Landsat 7 ETM+ · 15 m",
        primaryMetricPct: 11.8,
        secondaryReadout: "210 km Arterial Cuts",
        note: "Primary east-west expressway alignments and initial foundation pads appear.",
      },
      {
        year: 2015,
        label: "2015 Corridors",
        blendWeight: 0.52,
        sensorTag: "SPOT-6 · 1.5 m",
        primaryMetricPct: 34.6,
        secondaryReadout: "NDBI +0.29 Urban Shift",
        note: "District sub-grid roads and utility trunk trenches span the eastern basin.",
      },
      {
        year: 2021,
        label: "2021 Core Ring",
        blendWeight: 0.82,
        sensorTag: "Pleiades · 50 cm",
        primaryMetricPct: 68.2,
        secondaryReadout: "48,900 Roof Footprints",
        note: "Central green corridor irrigation and solar arrays become visible from orbit.",
      },
      {
        year: 2026,
        label: "2026 Digital Twin",
        blendWeight: 1,
        sensorTag: "WorldView-3 · 30 cm",
        primaryMetricPct: 86.5,
        secondaryReadout: "LoD-2 Massing Verified",
        note: "Complete smart-district morphology synced to GIS CAD and subsurface utilities.",
      },
    ],
    aoiPins: [
      {
        id: "cairo-1",
        code: "AOI-01",
        label: "Central Green Axis",
        xPct: 56,
        yPct: 64,
        coordLabel: "30.0158° N, 31.6950° E",
        category: "vegetation",
        historicalValue: "NDVI 0.03 (Barren Rock)",
        modernValue: "NDVI 0.64 (Irrigated Park)",
        deltaLabel: "+6.4 km Linear Canopy",
        firstVisibleYear: 2015,
      },
      {
        id: "cairo-2",
        code: "AOI-02",
        label: "Radial Boulevard Sector",
        xPct: 29,
        yPct: 48,
        coordLabel: "30.0294° N, 31.6681° E",
        category: "expansion",
        historicalValue: "Unpaved Survey Track",
        modernValue: "2,140 Institutional Parcels",
        deltaLabel: "+84.1% Built Cover",
        firstVisibleYear: 2006,
      },
      {
        id: "cairo-3",
        code: "AOI-03",
        label: "Eastern Solar Annex",
        xPct: 71,
        yPct: 36,
        coordLabel: "30.0271° N, 31.7240° E",
        category: "expansion",
        historicalValue: "Zero Energy Infrastructure",
        modernValue: "1.8 MWp Rooftop PV Arrays",
        deltaLabel: "-3.1 °C Roof Albedo Cooling",
        firstVisibleYear: 2021,
      },
    ],
    changePolygons: [
      {
        id: "cp-1",
        xPct: 16,
        yPct: 11,
        wPct: 68,
        hPct: 77,
        label: "Urban Zoning Perimeter",
        deltaMetric: "684 km²",
        layer: "boundary",
        activeFromWeight: 0,
      },
      {
        id: "cp-2",
        xPct: 47,
        yPct: 18,
        wPct: 17,
        hPct: 60,
        label: "Green Spine",
        deltaMetric: "NDVI +0.61",
        layer: "change",
        activeFromWeight: 0.45,
      },
      {
        id: "cp-3",
        xPct: 21,
        yPct: 28,
        wPct: 20,
        hPct: 26,
        label: "NDBI Core",
        deltaMetric: "+19.4 km²",
        layer: "change",
        activeFromWeight: 0.2,
      },
    ],
  },
  {
    id: "toshka-desert-reclamation",
    code: "TM-AGR-02",
    title: "Western Desert Reclamation Pivots",
    region: "Toshka & New Valley Oasis Belt, Egypt",
    crs: "WGS 84 / UTM Zone 36N · EPSG:32636",
    centerLat: 22.9124,
    centerLon: 31.2648,
    latSpan: 0.18,
    lonSpan: 0.28,
    areaKm2: 1420,
    metricTitle: "Irrigated Arable Land (SAVI / NDVI)",
    historicalLayer: {
      year: 2000,
      dateLabel: "Nov 2000 Archive",
      sensor: "Landsat 7 ETM+",
      resolution: "30 m Archive",
      image: "https://images-assets.nasa.gov/image/sts054-152-189/sts054-152-189~medium.jpg",
      caption: "Hyper-arid Nubian sandstone plain dissected only by dry Pleistocene wadi channels.",
    },
    modernLayer: {
      year: 2026,
      dateLabel: "Feb 2026 Capture",
      sensor: "Sentinel-2 L2A + PlanetScope",
      resolution: "3 m Multi-Spectral",
      image: "/assets/images/real-crop-monitoring.jpg",
      caption: "Feddan-scale center-pivot wheat and alfalfa blocks fed by concrete conveyor canals.",
    },
    epochs: [
      {
        year: 2000,
        label: "2000 Arid Basin",
        blendWeight: 0,
        sensorTag: "Landsat 7 · 30 m",
        primaryMetricPct: 0.5,
        secondaryReadout: "SAVI 0.02 · Hyper-Arid",
        note: "Zero active cultivation prior to main carrier canal excavation.",
      },
      {
        year: 2008,
        label: "2008 Canal Spine",
        blendWeight: 0.22,
        sensorTag: "Landsat 5 · 30 m",
        primaryMetricPct: 8.4,
        secondaryReadout: "42 km Conveyor Filled",
        note: "Primary concrete irrigation canal fills and first test pivots germinate.",
      },
      {
        year: 2016,
        label: "2016 Pivot Grid",
        blendWeight: 0.5,
        sensorTag: "Sentinel-2A · 10 m",
        primaryMetricPct: 29.5,
        secondaryReadout: "184 Active Pivots",
        note: "North-south lateral feeder grids unlock systematic multi-crop rotations.",
      },
      {
        year: 2022,
        label: "2022 Scale-Up",
        blendWeight: 0.8,
        sensorTag: "PlanetScope · 3 m",
        primaryMetricPct: 58.9,
        secondaryReadout: "NDWI 0.48 Optimal",
        note: "Double-cropping expansion tracked every 5 days for salinity anomaly control.",
      },
      {
        year: 2026,
        label: "2026 Full Harvest",
        blendWeight: 1,
        sensorTag: "PlanetScope + Sentinel-2",
        primaryMetricPct: 78.4,
        secondaryReadout: "265,000 Feddans Active",
        note: "Automated variable-rate irrigation dashboards cut evaporation losses across all blocks.",
      },
    ],
    aoiPins: [
      {
        id: "toshka-1",
        code: "AOI-01",
        label: "Central Canal Junction",
        xPct: 58,
        yPct: 50,
        coordLabel: "22.9120° N, 31.2642° E",
        category: "coastline",
        historicalValue: "Dry Sandstone Ridge",
        modernValue: "NDWI +0.72 Open Canal",
        deltaLabel: "2.4B m³/yr Flow Corridor",
        firstVisibleYear: 2008,
      },
      {
        id: "toshka-2",
        code: "AOI-02",
        label: "North-Central Pivot Cluster",
        xPct: 62,
        yPct: 26,
        coordLabel: "22.9410° N, 31.2495° E",
        category: "vegetation",
        historicalValue: "SAVI 0.02 (Sand)",
        modernValue: "NDVI 0.82 (Winter Wheat)",
        deltaLabel: "+48,500 Reclaimed Acres",
        firstVisibleYear: 2016,
      },
      {
        id: "toshka-3",
        code: "AOI-03",
        label: "West Reclamation Frontier",
        xPct: 26,
        yPct: 65,
        coordLabel: "22.8864° N, 31.1980° E",
        category: "vegetation",
        historicalValue: "Untilled Desert Sheet",
        modernValue: "MSAVI2 Soil Calibration",
        deltaLabel: "-22% Moisture Waste",
        firstVisibleYear: 2022,
      },
    ],
    changePolygons: [
      {
        id: "tp-1",
        xPct: 16,
        yPct: 16,
        wPct: 68,
        hPct: 72,
        label: "Command Block",
        deltaMetric: "1,420 km²",
        layer: "boundary",
        activeFromWeight: 0,
      },
      {
        id: "tp-2",
        xPct: 28,
        yPct: 24,
        wPct: 50,
        hPct: 24,
        label: "Pivot Biomass Belt",
        deltaMetric: "SAVI +0.69",
        layer: "change",
        activeFromWeight: 0.45,
      },
      {
        id: "tp-3",
        xPct: 20,
        yPct: 49,
        wPct: 60,
        hPct: 7,
        label: "Carrier Canal",
        deltaMetric: "NDWI +0.71",
        layer: "change",
        activeFromWeight: 0.2,
      },
    ],
  },
  {
    id: "red-sea-mangrove-reserve",
    code: "TM-BIO-03",
    title: "Red Sea Mangrove & Biosphere Reserve",
    region: "Wadi El-Gemal National Protectorate, Egypt",
    crs: "WGS 84 / UTM Zone 36N · EPSG:32636",
    centerLat: 24.3652,
    centerLon: 35.3418,
    latSpan: 0.11,
    lonSpan: 0.16,
    areaKm2: 390,
    metricTitle: "Mangrove Canopy & Blue Carbon Stock (EVI)",
    historicalLayer: {
      year: 2004,
      dateLabel: "Aug 2004 Archive",
      sensor: "QuickBird + Landsat 5",
      resolution: "2.4 m Multispectral",
      image: "https://images-assets.nasa.gov/image/s31-79-015/s31-79-015~medium.jpg",
      caption: "Exposed coastal sabkha mudflats and fragmented intertidal shrubs following grazing pressure.",
    },
    modernLayer: {
      year: 2026,
      dateLabel: "Mar 2026 Capture",
      sensor: "WorldView-3 + Sentinel-2",
      resolution: "30 cm Coastal EO",
      image: "https://images-assets.nasa.gov/image/iss073e0768775/iss073e0768775~medium.jpg",
      caption: "Dense restored Avicennia marina mangrove belts, clear tidal channels, and protected fringing reefs.",
    },
    epochs: [
      {
        year: 2004,
        label: "2004 Sabkha Baseline",
        blendWeight: 0,
        sensorTag: "QuickBird · 2.4 m",
        primaryMetricPct: 18.2,
        secondaryReadout: "EVI 0.19 · Fragmented",
        note: "Coastal buffer boundary drawn to curb off-road trespass and camel overgrazing.",
      },
      {
        year: 2011,
        label: "2011 Nursery Replant",
        blendWeight: 0.26,
        sensorTag: "RapidEye · 5 m",
        primaryMetricPct: 29.4,
        secondaryReadout: "+42 ha Juvenile Stands",
        note: "Initial intertidal nursery grids establish along sheltered south lagoon shoals.",
      },
      {
        year: 2017,
        label: "2017 Tidal Recovery",
        blendWeight: 0.55,
        sensorTag: "Sentinel-2 · 10 m",
        primaryMetricPct: 48.7,
        secondaryReadout: "0 Off-Road Breaches",
        note: "Bi-weekly SAR & 3 m optical patrols eliminate coastal buffer encroachment.",
      },
      {
        year: 2022,
        label: "2022 Blue Carbon",
        blendWeight: 0.82,
        sensorTag: "PlanetScope · 3 m",
        primaryMetricPct: 67.3,
        secondaryReadout: "412 tCO2e/ha Stored",
        note: "Dense continuous canopy sequesters blue carbon while filtering upland wadi runoff.",
      },
      {
        year: 2026,
        label: "2026 Sanctuary Watch",
        blendWeight: 1,
        sensorTag: "WorldView-3 · 30 cm",
        primaryMetricPct: 79.8,
        secondaryReadout: "98.4% Habitat Integrity",
        note: "Protected reserve feeds automated ranger alerts and UNESCO ecological scorecards.",
      },
    ],
    aoiPins: [
      {
        id: "redsea-1",
        code: "AOI-01",
        label: "Inner Mangrove Lagoon",
        xPct: 46,
        yPct: 44,
        coordLabel: "24.3658° N, 35.3390° E",
        category: "vegetation",
        historicalValue: "18% Patchy Scrub",
        modernValue: "80% Dense Mangrove Belt",
        deltaLabel: "+4.4x Canopy Density",
        firstVisibleYear: 2011,
      },
      {
        id: "redsea-2",
        code: "AOI-02",
        label: "Offshore Coral Shelf",
        xPct: 24,
        yPct: 72,
        coordLabel: "24.3490° N, 35.3510° E",
        category: "coastline",
        historicalValue: "Sediment Plume Turbidity",
        modernValue: "Clear Reef Signature",
        deltaLabel: "94% Sediment Drop",
        firstVisibleYear: 2017,
      },
      {
        id: "redsea-3",
        code: "AOI-03",
        label: "North Dune Buffer Gate",
        xPct: 68,
        yPct: 26,
        coordLabel: "24.3802° N, 35.3244° E",
        category: "expansion",
        historicalValue: "Unmonitored Tire Tracks",
        modernValue: "Zero Buffer Intrusion",
        deltaLabel: "24/7 SAR Trespass AI",
        firstVisibleYear: 2017,
      },
    ],
    changePolygons: [
      {
        id: "rp-1",
        xPct: 14,
        yPct: 14,
        wPct: 72,
        hPct: 72,
        label: "UNESCO Biosphere Sanctuary Boundary",
        deltaMetric: "390 km² Patrolled",
        layer: "boundary",
        activeFromWeight: 0,
      },
      {
        id: "rp-2",
        xPct: 22,
        yPct: 26,
        wPct: 48,
        hPct: 36,
        label: "Restored Blue-Carbon Canopy",
        deltaMetric: "EVI +0.52",
        layer: "change",
        activeFromWeight: 0.25,
      },
    ],
  },
  {
    id: "nile-delta-coastal-resilience",
    code: "TM-HYD-04",
    title: "Nile Delta Coastline & Agricultural Mosaic",
    region: "Damietta & Rosetta Coastal Zone, Egypt",
    crs: "WGS 84 / UTM Zone 36N · EPSG:32636",
    centerLat: 31.4175,
    centerLon: 31.8144,
    latSpan: 0.16,
    lonSpan: 0.24,
    areaKm2: 910,
    metricTitle: "Flood Resilience & Parcel Integrity",
    historicalLayer: {
      year: 2005,
      dateLabel: "Dec 2005 Archive",
      sensor: "Landsat 5 + ENVISAT",
      resolution: "15 m / 30 m",
      image: "https://images-assets.nasa.gov/image/sts41g-120-175/sts41g-120-175~medium.jpg",
      caption: "Baseline shoreline erosion exposure and seasonal storm-surge inundation vulnerability.",
    },
    modernLayer: {
      year: 2026,
      dateLabel: "Mar 2026 Capture",
      sensor: "Sentinel-1 SAR + Sentinel-2",
      resolution: "10 m Multi-Sensor Fusion",
      image: "https://images-assets.nasa.gov/image/iss072e905240/iss072e905240~medium.jpg",
      caption: "Protected coastal embankments, high-yield delta parcel zoning, and early-warning hydrology grids.",
    },
    epochs: [
      {
        year: 2005,
        label: "2005 Coast Baseline",
        blendWeight: 0,
        sensorTag: "Landsat 5 TM · 30 m",
        primaryMetricPct: 31.0,
        secondaryReadout: "High Storm Exposure",
        note: "Pre-revetment vulnerability audit mapped shoreline recession rates at 3.8 m/yr.",
      },
      {
        year: 2012,
        label: "2012 Surge Model",
        blendWeight: 0.28,
        sensorTag: "ALOS + Landsat 7",
        primaryMetricPct: 49.5,
        secondaryReadout: "LiDAR Breakwall Tier 1",
        note: "Hydro-conditioned coastal DTM identifies drainage choke points before seawall build.",
      },
      {
        year: 2018,
        label: "2018 LULC Audit",
        blendWeight: 0.58,
        sensorTag: "Sentinel-1 & 2 · 10 m",
        primaryMetricPct: 71.2,
        secondaryReadout: "NDSI Salinity Tracked",
        note: "Subsurface tile drainage and parcel-level salinity indices stabilize soil productivity.",
      },
      {
        year: 2023,
        label: "2023 SAR Guard",
        blendWeight: 0.85,
        sensorTag: "Sentinel-1 C-SAR",
        primaryMetricPct: 86.0,
        secondaryReadout: "< 6 Hr Flood Warning",
        note: "Automated storm-surge masking feeds governorate civil protection consoles.",
      },
      {
        year: 2026,
        label: "2026 Delta Twin",
        blendWeight: 1,
        sensorTag: "Sentinel + WorldView-3",
        primaryMetricPct: 94.6,
        secondaryReadout: "94.6% Protected Parcels",
        note: "Continuous coastline stability and agricultural classification updated every pass.",
      },
    ],
    aoiPins: [
      {
        id: "delta-1",
        code: "AOI-01",
        label: "Shoreline Revetment Zone",
        xPct: 35,
        yPct: 30,
        coordLabel: "31.4512° N, 31.7840° E",
        category: "coastline",
        historicalValue: "-3.8 m/yr Erosion",
        modernValue: "+0.2 m/yr Accretion",
        deltaLabel: "Shoreline Stabilized",
        firstVisibleYear: 2012,
      },
      {
        id: "delta-2",
        code: "AOI-02",
        label: "Delta Parcel Mosaic",
        xPct: 58,
        yPct: 56,
        coordLabel: "31.4041° N, 31.8325° E",
        category: "vegetation",
        historicalValue: "High Salinity Intrusion",
        modernValue: "NDSI Low · 96% Yield",
        deltaLabel: "-41% Soil Salinity",
        firstVisibleYear: 2018,
      },
    ],
    changePolygons: [
      {
        id: "dp-1",
        xPct: 14,
        yPct: 16,
        wPct: 72,
        hPct: 68,
        label: "Delta Coastal Watch Zone",
        deltaMetric: "910 km² Active",
        layer: "boundary",
        activeFromWeight: 0,
      },
      {
        id: "dp-2",
        xPct: 24,
        yPct: 24,
        wPct: 52,
        hPct: 48,
        label: "LULC & Embankment Stabilization",
        deltaMetric: "+63.6% Protected",
        layer: "change",
        activeFromWeight: 0.5,
      },
    ],
  },
];

export interface InterpolatedEpochState {
  year: number;
  eraTag: "Historical Baseline" | "Mid-Epoch Transition" | "Modern Satellite";
  blendWeight: number;
  sensorTag: string;
  primaryMetricPct: number;
  secondaryReadout: string;
  note: string;
  activeCheckpointIndex: number;
}

export function interpolateTimelineEpoch(
  scenario: TimelineMapScenario,
  targetYear: number
): InterpolatedEpochState {
  const sorted = [...scenario.epochs].sort((a, b) => a.year - b.year);
  if (sorted.length === 0) {
    return {
      year: targetYear,
      eraTag: "Modern Satellite",
      blendWeight: 1,
      sensorTag: scenario.modernLayer.sensor,
      primaryMetricPct: 100,
      secondaryReadout: scenario.modernLayer.resolution,
      note: scenario.modernLayer.caption,
      activeCheckpointIndex: 0,
    };
  }

  const minY = sorted[0].year;
  const maxY = sorted[sorted.length - 1].year;
  const clampedYear = Math.max(minY, Math.min(maxY, Math.round(targetYear)));

  let lowerIdx = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i].year <= clampedYear) {
      lowerIdx = i;
    }
  }
  const upperIdx = Math.min(sorted.length - 1, lowerIdx + 1);
  const lower = sorted[lowerIdx];
  const upper = sorted[upperIdx];

  const span = upper.year - lower.year;
  const t = span === 0 ? 0 : (clampedYear - lower.year) / span;
  const blendWeight = Number(
    (lower.blendWeight + (upper.blendWeight - lower.blendWeight) * t).toFixed(3)
  );
  const primaryMetricPct = Number(
    (lower.primaryMetricPct + (upper.primaryMetricPct - lower.primaryMetricPct) * t).toFixed(1)
  );

  const eraTag: InterpolatedEpochState["eraTag"] =
    blendWeight <= 0.2
      ? "Historical Baseline"
      : blendWeight >= 0.85
      ? "Modern Satellite"
      : "Mid-Epoch Transition";

  const nearestIdx = t >= 0.5 ? upperIdx : lowerIdx;
  const nearest = sorted[nearestIdx];

  return {
    year: clampedYear,
    eraTag,
    blendWeight,
    sensorTag: nearest.sensorTag,
    primaryMetricPct,
    secondaryReadout: nearest.secondaryReadout,
    note: nearest.note,
    activeCheckpointIndex: nearestIdx,
  };
}

export interface OverlayRenderState {
  historicalOpacity: number;
  modernOpacity: number;
  splitPercent: number;
  showSplitDivider: boolean;
  effectiveYear: number;
}

export function computeOverlayRenderState(
  mode: TimelineOverlayMode,
  scenario: TimelineMapScenario,
  timelineEpoch: InterpolatedEpochState,
  splitPercent: number
): OverlayRenderState {
  const clampedSplit = Math.max(8, Math.min(92, splitPercent));

  if (mode === "historical") {
    return {
      historicalOpacity: 1,
      modernOpacity: 0,
      splitPercent: 100,
      showSplitDivider: false,
      effectiveYear: scenario.historicalLayer.year,
    };
  }

  if (mode === "modern") {
    return {
      historicalOpacity: 0,
      modernOpacity: 1,
      splitPercent: 0,
      showSplitDivider: false,
      effectiveYear: scenario.modernLayer.year,
    };
  }

  if (mode === "split") {
    return {
      historicalOpacity: 1,
      modernOpacity: 1,
      splitPercent: clampedSplit,
      showSplitDivider: true,
      effectiveYear: timelineEpoch.year,
    };
  }

  return {
    historicalOpacity: 1,
    modernOpacity: timelineEpoch.blendWeight,
    splitPercent: 0,
    showSplitDivider: false,
    effectiveYear: timelineEpoch.year,
  };
}

export interface ClampedMapViewport {
  zoom: number;
  panX: number;
  panY: number;
}

export function clampMapViewport(
  zoomInput: number,
  panXInput: number,
  panYInput: number
): ClampedMapViewport {
  const zoom = Number(Math.max(1, Math.min(2.8, zoomInput)).toFixed(2));
  const maxPan = Math.round((zoom - 1) * 190);
  const panX = Math.max(-maxPan, Math.min(maxPan, Math.round(panXInput))) || 0;
  const panY = Math.max(-maxPan, Math.min(maxPan, Math.round(panYInput))) || 0;
  return { zoom, panX, panY };
}

export function formatCursorCoordinates(
  scenario: TimelineMapScenario,
  relX: number,
  relY: number
): string {
  const nx = Math.max(0, Math.min(1, relX));
  const ny = Math.max(0, Math.min(1, relY));
  const lat = scenario.centerLat + (0.5 - ny) * scenario.latSpan;
  const lon = scenario.centerLon + (nx - 0.5) * scenario.lonSpan;
  return `${lat.toFixed(4)}° N, ${lon.toFixed(4)}° E`;
}
