import {
  cartesianToLatLon,
  latLonToCartesian,
  type LatLon,
} from "./orbitalGlobe";

export type HeatmapMetric = "population" | "density" | "growth";
export type HeatmapPalette = "thermal" | "viridis";
export type ClusterResolutionId = "local" | "regional" | "continental";

export interface DemographicHubNode {
  id: string;
  name: string;
  country: string;
  region: string;
  coords: LatLon;
  populationMillions: number;
  densityPerKm2: number;
  growthPct: number;
  sector: "Urban Metro" | "Coastal Port" | "Infrastructure Axis" | "Agrarian Basin";
}

export interface SpatialCluster {
  id: string;
  label: string;
  leadNodeId: string;
  leadName: string;
  centroid: LatLon;
  memberCount: number;
  memberIds: string[];
  memberCoords: LatLon[];
  totalPopulationM: number;
  avgDensityPerKm2: number;
  avgGrowthPct: number;
  dominantSector: DemographicHubNode["sector"];
  weightScore: number;
  spreadKm: number;
}

export interface DemographicSurfaceReading {
  intensity: number;
  estimatedValue: number;
  formattedValue: string;
  nearestHubName: string;
  nearestDistanceKm: number;
}

export const CLUSTER_RESOLUTIONS: readonly {
  id: ClusterResolutionId;
  label: string;
  radiusKm: number;
  caption: string;
}[] = [
  { id: "local", label: "650 km", radiusKm: 650, caption: "Local Metro" },
  { id: "regional", label: "1,400 km", radiusKm: 1400, caption: "Regional Belt" },
  { id: "continental", label: "2,600 km", radiusKm: 2600, caption: "Continental" },
];

export const HEATMAP_METRICS: readonly {
  id: HeatmapMetric;
  label: string;
  shortLabel: string;
  unit: string;
  bandwidthKm: number;
  lowLabel: string;
  peakLabel: string;
}[] = [
  {
    id: "population",
    label: "Metro Population",
    shortLabel: "Population",
    unit: "M residents",
    bandwidthKm: 1150,
    lowLabel: "0.5M",
    peakLabel: "37M+",
  },
  {
    id: "density",
    label: "Urban Density",
    shortLabel: "Density",
    unit: "ppl/km²",
    bandwidthKm: 820,
    lowLabel: "600/km²",
    peakLabel: "22k/km²",
  },
  {
    id: "growth",
    label: "Corridor Growth",
    shortLabel: "Growth",
    unit: "% YoY",
    bandwidthKm: 980,
    lowLabel: "0.4%/yr",
    peakLabel: "4.6%/yr",
  },
];

export const SPATIAL_DEMOGRAPHIC_NODES: readonly DemographicHubNode[] = [
  {
    id: "cairo-giza",
    name: "Greater Cairo & Giza",
    country: "Egypt",
    region: "Nile Delta",
    coords: { lat: 30.04, lon: 31.21 },
    populationMillions: 22.6,
    densityPerKm2: 19300,
    growthPct: 2.3,
    sector: "Urban Metro",
  },
  {
    id: "alexandria-delta",
    name: "Alexandria Littoral",
    country: "Egypt",
    region: "Nile Delta",
    coords: { lat: 31.2, lon: 29.92 },
    populationMillions: 5.7,
    densityPerKm2: 8900,
    growthPct: 1.9,
    sector: "Coastal Port",
  },
  {
    id: "riyadh-central",
    name: "Riyadh Urban Axis",
    country: "Saudi Arabia",
    region: "Arabian Peninsula",
    coords: { lat: 24.71, lon: 46.67 },
    populationMillions: 7.9,
    densityPerKm2: 4300,
    growthPct: 3.6,
    sector: "Infrastructure Axis",
  },
  {
    id: "jeddah-redsea",
    name: "Jeddah & Red Sea Corridor",
    country: "Saudi Arabia",
    region: "Arabian Peninsula",
    coords: { lat: 21.49, lon: 39.19 },
    populationMillions: 4.9,
    densityPerKm2: 5400,
    growthPct: 2.8,
    sector: "Coastal Port",
  },
  {
    id: "muscat-oman",
    name: "Muscat Coastal Belt",
    country: "Oman",
    region: "Arabian Peninsula",
    coords: { lat: 23.59, lon: 58.41 },
    populationMillions: 1.7,
    densityPerKm2: 1950,
    growthPct: 3.1,
    sector: "Coastal Port",
  },
  {
    id: "dubai-abu-dhabi",
    name: "Dubai – Abu Dhabi Strip",
    country: "UAE",
    region: "Arabian Peninsula",
    coords: { lat: 25.2, lon: 55.27 },
    populationMillions: 5.4,
    densityPerKm2: 4800,
    growthPct: 3.4,
    sector: "Infrastructure Axis",
  },
  {
    id: "amman-levant",
    name: "Amman & Levant Basin",
    country: "Jordan",
    region: "Eastern Mediterranean",
    coords: { lat: 31.95, lon: 35.91 },
    populationMillions: 4.4,
    densityPerKm2: 6100,
    growthPct: 2.2,
    sector: "Urban Metro",
  },
  {
    id: "istanbul-bosphorus",
    name: "Istanbul Strait Metro",
    country: "Turkey",
    region: "Eastern Mediterranean",
    coords: { lat: 41.01, lon: 28.98 },
    populationMillions: 15.9,
    densityPerKm2: 11200,
    growthPct: 1.5,
    sector: "Coastal Port",
  },
  {
    id: "casablanca-maghreb",
    name: "Casablanca – Rabat Axis",
    country: "Morocco",
    region: "North Africa",
    coords: { lat: 33.57, lon: -7.59 },
    populationMillions: 6.1,
    densityPerKm2: 9600,
    growthPct: 1.8,
    sector: "Coastal Port",
  },
  {
    id: "lagos-bight",
    name: "Lagos Lagoon Metro",
    country: "Nigeria",
    region: "West Africa",
    coords: { lat: 6.52, lon: 3.38 },
    populationMillions: 16.5,
    densityPerKm2: 18400,
    growthPct: 4.1,
    sector: "Urban Metro",
  },
  {
    id: "nairobi-rift",
    name: "Nairobi Highland Hub",
    country: "Kenya",
    region: "East Africa",
    coords: { lat: -1.29, lon: 36.82 },
    populationMillions: 5.5,
    densityPerKm2: 7800,
    growthPct: 4.2,
    sector: "Infrastructure Axis",
  },
  {
    id: "kinshasa-congo",
    name: "Kinshasa – Brazzaville Basin",
    country: "DR Congo",
    region: "Central Africa",
    coords: { lat: -4.32, lon: 15.31 },
    populationMillions: 17.1,
    densityPerKm2: 14900,
    growthPct: 4.5,
    sector: "Agrarian Basin",
  },
  {
    id: "johannesburg-gauteng",
    name: "Gauteng Industrial Belt",
    country: "South Africa",
    region: "Southern Africa",
    coords: { lat: -26.2, lon: 28.05 },
    populationMillions: 11.4,
    densityPerKm2: 3900,
    growthPct: 2.1,
    sector: "Infrastructure Axis",
  },
  {
    id: "london-thames",
    name: "Greater London Basin",
    country: "United Kingdom",
    region: "Western Europe",
    coords: { lat: 51.51, lon: -0.13 },
    populationMillions: 9.7,
    densityPerKm2: 5700,
    growthPct: 1.1,
    sector: "Urban Metro",
  },
  {
    id: "paris-seine",
    name: "Île-de-France Datum Hub",
    country: "France",
    region: "Western Europe",
    coords: { lat: 48.86, lon: 2.35 },
    populationMillions: 11.2,
    densityPerKm2: 8100,
    growthPct: 0.7,
    sector: "Urban Metro",
  },
  {
    id: "rhine-ruhr",
    name: "Rhine – Ruhr Corridor",
    country: "Germany",
    region: "Central Europe",
    coords: { lat: 51.23, lon: 6.78 },
    populationMillions: 10.6,
    densityPerKm2: 3200,
    growthPct: 0.5,
    sector: "Infrastructure Axis",
  },
  {
    id: "delhi-ncr",
    name: "Delhi NCR Conurbation",
    country: "India",
    region: "South Asia",
    coords: { lat: 28.61, lon: 77.21 },
    populationMillions: 33.8,
    densityPerKm2: 21500,
    growthPct: 3.1,
    sector: "Agrarian Basin",
  },
  {
    id: "mumbai-konkan",
    name: "Mumbai Metropolitan Coast",
    country: "India",
    region: "South Asia",
    coords: { lat: 19.08, lon: 72.88 },
    populationMillions: 21.7,
    densityPerKm2: 22400,
    growthPct: 2.0,
    sector: "Coastal Port",
  },
  {
    id: "dhaka-bengal",
    name: "Dhaka Delta Agglomeration",
    country: "Bangladesh",
    region: "South Asia",
    coords: { lat: 23.81, lon: 90.41 },
    populationMillions: 23.9,
    densityPerKm2: 23200,
    growthPct: 3.5,
    sector: "Agrarian Basin",
  },
  {
    id: "singapore-strait",
    name: "Malacca Maritime Corridor",
    country: "Singapore",
    region: "Southeast Asia",
    coords: { lat: 1.35, lon: 103.82 },
    populationMillions: 6.1,
    densityPerKm2: 8400,
    growthPct: 1.3,
    sector: "Coastal Port",
  },
  {
    id: "jakarta-java",
    name: "Jabodetabek Urban Basin",
    country: "Indonesia",
    region: "Southeast Asia",
    coords: { lat: -6.21, lon: 106.85 },
    populationMillions: 31.6,
    densityPerKm2: 16200,
    growthPct: 2.4,
    sector: "Coastal Port",
  },
  {
    id: "shanghai-yangtze",
    name: "Yangtze Delta Megaregion",
    country: "China",
    region: "East Asia",
    coords: { lat: 31.23, lon: 121.47 },
    populationMillions: 29.8,
    densityPerKm2: 13800,
    growthPct: 1.9,
    sector: "Coastal Port",
  },
  {
    id: "guangzhou-prd",
    name: "Pearl River Delta",
    country: "China",
    region: "East Asia",
    coords: { lat: 23.13, lon: 113.26 },
    populationMillions: 35.4,
    densityPerKm2: 14600,
    growthPct: 2.6,
    sector: "Infrastructure Axis",
  },
  {
    id: "tokyo-kanto",
    name: "Greater Tokyo Kanto",
    country: "Japan",
    region: "East Asia",
    coords: { lat: 35.68, lon: 139.69 },
    populationMillions: 37.1,
    densityPerKm2: 15200,
    growthPct: 0.4,
    sector: "Urban Metro",
  },
  {
    id: "seoul-capital",
    name: "Seoul Capital Metro",
    country: "South Korea",
    region: "East Asia",
    coords: { lat: 37.57, lon: 126.98 },
    populationMillions: 25.8,
    densityPerKm2: 16100,
    growthPct: 0.6,
    sector: "Urban Metro",
  },
  {
    id: "new-york-boswash",
    name: "Northeast Atlantic Corridor",
    country: "United States",
    region: "North America",
    coords: { lat: 40.71, lon: -74.01 },
    populationMillions: 19.6,
    densityPerKm2: 11300,
    growthPct: 0.6,
    sector: "Urban Metro",
  },
  {
    id: "denver-front-range",
    name: "Front Range Survey Axis",
    country: "United States",
    region: "North America",
    coords: { lat: 39.74, lon: -104.99 },
    populationMillions: 3.1,
    densityPerKm2: 1900,
    growthPct: 1.7,
    sector: "Infrastructure Axis",
  },
  {
    id: "mexico-valley",
    name: "Valley of Mexico Basin",
    country: "Mexico",
    region: "North America",
    coords: { lat: 19.43, lon: -99.13 },
    populationMillions: 22.3,
    densityPerKm2: 12900,
    growthPct: 1.2,
    sector: "Urban Metro",
  },
  {
    id: "sao-paulo-atlantic",
    name: "São Paulo – Santos Axis",
    country: "Brazil",
    region: "South America",
    coords: { lat: -23.55, lon: -46.63 },
    populationMillions: 22.8,
    densityPerKm2: 13400,
    growthPct: 1.1,
    sector: "Urban Metro",
  },
  {
    id: "sydney-pacific",
    name: "Sydney Coastal Corridor",
    country: "Australia",
    region: "Oceania",
    coords: { lat: -33.87, lon: 151.21 },
    populationMillions: 5.4,
    densityPerKm2: 2450,
    growthPct: 1.4,
    sector: "Coastal Port",
  },
];

const EARTH_MEAN_RADIUS_KM = 6371;
const DEG_TO_RAD = Math.PI / 180;

export function haversineDistanceKm(a: LatLon, b: LatLon): number {
  const lat1 = a.lat * DEG_TO_RAD;
  const lat2 = b.lat * DEG_TO_RAD;
  const dLat = (b.lat - a.lat) * DEG_TO_RAD;
  const dLon = (b.lon - a.lon) * DEG_TO_RAD;

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  const clamped = Math.max(0, Math.min(1, h));
  return 2 * EARTH_MEAN_RADIUS_KM * Math.asin(Math.sqrt(clamped));
}

export function getNodeMetricValue(
  node: DemographicHubNode,
  metric: HeatmapMetric
): number {
  if (metric === "population") return node.populationMillions;
  if (metric === "density") return node.densityPerKm2;
  return node.growthPct;
}

export function getNormalizedNodeMetric(
  node: DemographicHubNode,
  metric: HeatmapMetric
): number {
  if (metric === "population") {
    return Math.min(1, Math.max(0.08, node.populationMillions / 37.5));
  }
  if (metric === "density") {
    return Math.min(1, Math.max(0.08, node.densityPerKm2 / 23500));
  }
  return Math.min(1, Math.max(0.08, node.growthPct / 4.6));
}

/**
 * Deterministic spherical greedy-centroid spatial clustering on the WGS 84 globe.
 * Aggregates hubs within `radiusKm` of weighted cluster centers using 3D unit-sphere
 * centroid averaging so clusters never split or distort across poles or the antimeridian.
 */
export function computeSpatialClusters(
  nodes: readonly DemographicHubNode[],
  radiusKm: number,
  metric: HeatmapMetric = "population"
): SpatialCluster[] {
  if (nodes.length === 0) return [];

  const sorted = [...nodes].sort(
    (a, b) => getNodeMetricValue(b, metric) - getNodeMetricValue(a, metric)
  );

  interface WorkingBucket {
    lead: DemographicHubNode;
    members: DemographicHubNode[];
    sumX: number;
    sumY: number;
    sumZ: number;
    totalWeight: number;
    centroid: LatLon;
  }

  const buckets: WorkingBucket[] = [];

  for (const node of sorted) {
    const unitVec = latLonToCartesian(node.coords.lat, node.coords.lon, 1);
    const weight = Math.max(0.1, getNormalizedNodeMetric(node, metric));

    let bestBucket: WorkingBucket | null = null;
    let bestDist = Infinity;

    for (const bucket of buckets) {
      const dist = haversineDistanceKm(node.coords, bucket.centroid);
      if (dist <= radiusKm && dist < bestDist) {
        bestDist = dist;
        bestBucket = bucket;
      }
    }

    if (bestBucket) {
      bestBucket.members.push(node);
      bestBucket.sumX += unitVec.x * weight;
      bestBucket.sumY += unitVec.y * weight;
      bestBucket.sumZ += unitVec.z * weight;
      bestBucket.totalWeight += weight;
      const avgLen =
        Math.hypot(bestBucket.sumX, bestBucket.sumY, bestBucket.sumZ) || 1;
      bestBucket.centroid = cartesianToLatLon(
        {
          x: bestBucket.sumX / avgLen,
          y: bestBucket.sumY / avgLen,
          z: bestBucket.sumZ / avgLen,
        },
        0
      );
    } else {
      buckets.push({
        lead: node,
        members: [node],
        sumX: unitVec.x * weight,
        sumY: unitVec.y * weight,
        sumZ: unitVec.z * weight,
        totalWeight: weight,
        centroid: { ...node.coords },
      });
    }
  }

  const rawClusters = buckets.map((bucket) => {
    const memberCount = bucket.members.length;
    const totalPopulationM = Number(
      bucket.members.reduce((acc, m) => acc + m.populationMillions, 0).toFixed(1)
    );
    const avgDensityPerKm2 = Math.round(
      bucket.members.reduce((acc, m) => acc + m.densityPerKm2, 0) / memberCount
    );
    const avgGrowthPct = Number(
      (
        bucket.members.reduce((acc, m) => acc + m.growthPct, 0) / memberCount
      ).toFixed(2)
    );

    const sectorPop = new Map<DemographicHubNode["sector"], number>();
    for (const m of bucket.members) {
      sectorPop.set(
        m.sector,
        (sectorPop.get(m.sector) || 0) + m.populationMillions
      );
    }
    let dominantSector = bucket.lead.sector;
    let maxSectorPop = -1;
    for (const [sector, pop] of sectorPop.entries()) {
      if (pop > maxSectorPop) {
        maxSectorPop = pop;
        dominantSector = sector;
      }
    }

    let maxSpread = 0;
    for (const m of bucket.members) {
      const d = haversineDistanceKm(bucket.centroid, m.coords);
      if (d > maxSpread) maxSpread = d;
    }

    const rawMetricSum =
      metric === "population"
        ? totalPopulationM
        : metric === "density"
        ? avgDensityPerKm2
        : avgGrowthPct;

    return {
      id: `cluster-${bucket.lead.id}`,
      label:
        memberCount > 1
          ? `${bucket.lead.name} (+${memberCount - 1})`
          : bucket.lead.name,
      leadNodeId: bucket.lead.id,
      leadName: bucket.lead.name,
      centroid: bucket.centroid,
      memberCount,
      memberIds: bucket.members.map((m) => m.id),
      memberCoords: bucket.members.map((m) => m.coords),
      totalPopulationM,
      avgDensityPerKm2,
      avgGrowthPct,
      dominantSector,
      rawScore: rawMetricSum,
      spreadKm: Math.round(maxSpread),
    };
  });

  const maxScore = Math.max(
    1e-5,
    ...rawClusters.map((c) => c.rawScore)
  );

  return rawClusters
    .map(({ rawScore, ...rest }) => ({
      ...rest,
      weightScore: Number(Math.min(1, Math.max(0.12, rawScore / maxScore)).toFixed(3)),
    }))
    .sort((a, b) => b.weightScore - a.weightScore);
}

/**
 * Evaluates smooth geodesic Gaussian kernel demographic intensity at any surface coordinate.
 */
export function evaluateDemographicHeatAtCoord(
  coords: LatLon,
  nodes: readonly DemographicHubNode[],
  metric: HeatmapMetric = "population",
  bandwidthKm?: number
): DemographicSurfaceReading {
  const meta =
    HEATMAP_METRICS.find((m) => m.id === metric) || HEATMAP_METRICS[0];
  const sigma = bandwidthKm ?? meta.bandwidthKm;
  const twoSigmaSq = 2 * sigma * sigma;

  let accumHeat = 0;
  let weightedSum = 0;
  let weightTotal = 0;
  let nearestHubName = nodes[0]?.name || "Reference Grid";
  let nearestDistanceKm = Infinity;

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const dist = haversineDistanceKm(coords, node.coords);
    if (dist < nearestDistanceKm) {
      nearestDistanceKm = dist;
      nearestHubName = node.name;
    }
    // Truncate kernel evaluation cleanly beyond ~3.5 sigma for performance
    if (dist > sigma * 3.5) continue;

    const kernel = Math.exp(-(dist * dist) / twoSigmaSq);
    const normVal = getNormalizedNodeMetric(node, metric);
    accumHeat += kernel * normVal;
    weightedSum += kernel * getNodeMetricValue(node, metric);
    weightTotal += kernel;
  }

  // Smooth saturation curve so dense mega-belts peak near 1.0 cleanly
  const intensity = Number(Math.min(1, 1 - Math.exp(-accumHeat * 1.45)).toFixed(3));
  const estimatedValue = weightTotal > 1e-4 ? weightedSum / weightTotal : 0;

  let formattedValue = "Low Signal";
  if (intensity >= 0.04) {
    if (metric === "population") {
      formattedValue = `${(estimatedValue * intensity).toFixed(1)}M eq.`;
    } else if (metric === "density") {
      formattedValue = `${Math.round(estimatedValue * (0.4 + 0.6 * intensity)).toLocaleString()}/km²`;
    } else {
      formattedValue = `+${estimatedValue.toFixed(1)}%/yr`;
    }
  }

  return {
    intensity,
    estimatedValue: Number(estimatedValue.toFixed(2)),
    formattedValue,
    nearestHubName,
    nearestDistanceKm: Number.isFinite(nearestDistanceKm)
      ? Math.round(nearestDistanceKm)
      : 0,
  };
}

const THERMAL_STOPS: readonly [number, number, number, number][] = [
  [0.0, 14, 165, 233],
  [0.32, 20, 184, 166],
  [0.62, 245, 158, 11],
  [0.86, 239, 68, 68],
  [1.0, 254, 240, 138],
];

const VIRIDIS_STOPS: readonly [number, number, number, number][] = [
  [0.0, 30, 58, 138],
  [0.35, 13, 148, 136],
  [0.68, 132, 204, 22],
  [1.0, 253, 224, 71],
];

export function sampleHeatColorRgba(
  intensity: number,
  palette: HeatmapPalette = "thermal"
): [number, number, number, number] {
  const clamped = Math.max(0, Math.min(1, intensity));
  if (clamped < 0.035) return [0, 0, 0, 0];

  const stops = palette === "viridis" ? VIRIDIS_STOPS : THERMAL_STOPS;
  let low = stops[0];
  let high = stops[stops.length - 1];

  for (let i = 0; i < stops.length - 1; i++) {
    if (clamped >= stops[i][0] && clamped <= stops[i + 1][0]) {
      low = stops[i];
      high = stops[i + 1];
      break;
    }
  }

  const span = Math.max(1e-5, high[0] - low[0]);
  const t = (clamped - low[0]) / span;
  const r = Math.round(low[1] + (high[1] - low[1]) * t);
  const g = Math.round(low[2] + (high[2] - low[2]) * t);
  const b = Math.round(low[3] + (high[3] - low[3]) * t);
  const alpha = Math.round(Math.min(235, Math.pow(clamped, 0.72) * 225));

  return [r, g, b, alpha];
}

/**
 * Generates an equirectangular RGBA pixel buffer matching Three.js SphereGeometry UV layout:
 * u = (lon + 180) / 360 across [0..width), v_top_down = (90 - lat) / 180 across [0..height).
 */
export function buildHeatmapImageBuffer(
  width: number,
  height: number,
  nodes: readonly DemographicHubNode[],
  metric: HeatmapMetric,
  palette: HeatmapPalette
): Uint8ClampedArray {
  const data = new Uint8ClampedArray(width * height * 4);
  const meta =
    HEATMAP_METRICS.find((m) => m.id === metric) || HEATMAP_METRICS[0];
  const sigma = meta.bandwidthKm;
  const twoSigmaSq = 2 * sigma * sigma;

  // Precompute unit Cartesian vectors + normalized weights for fast spherical dot distance
  const prepared = nodes.map((n) => {
    const v = latLonToCartesian(n.coords.lat, n.coords.lon, 1);
    return {
      x: v.x,
      y: v.y,
      z: v.z,
      w: getNormalizedNodeMetric(n, metric),
    };
  });

  const maxChordAngle = Math.min(Math.PI, (sigma * 3.4) / EARTH_MEAN_RADIUS_KM);
  const minCosAngle = Math.cos(maxChordAngle);

  for (let y = 0; y < height; y++) {
    const lat = 90 - ((y + 0.5) / height) * 180;
    const theta = ((90 - lat) * Math.PI) / 180;
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);

    for (let x = 0; x < width; x++) {
      const lon = ((x + 0.5) / width) * 360 - 180;
      const phi = ((lon + 180) * Math.PI) / 180;
      const px = -Math.cos(phi) * sinTheta;
      const py = cosTheta;
      const pz = Math.sin(phi) * sinTheta;

      let accumHeat = 0;
      for (let i = 0; i < prepared.length; i++) {
        const node = prepared[i];
        const dot = px * node.x + py * node.y + pz * node.z;
        if (dot < minCosAngle) continue;

        const clampedDot = dot > 1 ? 1 : dot < -1 ? -1 : dot;
        const arcKm = Math.acos(clampedDot) * EARTH_MEAN_RADIUS_KM;
        const kernel = Math.exp(-(arcKm * arcKm) / twoSigmaSq);
        accumHeat += kernel * node.w;
      }

      const intensity = Math.min(1, 1 - Math.exp(-accumHeat * 1.45));
      const [r, g, b, a] = sampleHeatColorRgba(intensity, palette);
      const offset = (y * width + x) * 4;
      data[offset] = r;
      data[offset + 1] = g;
      data[offset + 2] = b;
      data[offset + 3] = a;
    }
  }

  return data;
}
