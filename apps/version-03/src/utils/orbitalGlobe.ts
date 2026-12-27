export interface LatLon {
  lat: number;
  lon: number;
}

export interface Cartesian3 {
  x: number;
  y: number;
  z: number;
}

export interface SpatialIntelSite {
  id: string;
  name: string;
  region: string;
  country: string;
  coords: LatLon;
  sector: string;
  status: "ACTIVE STREAM" | "TASKED" | "MONITORED";
  resolution: string;
  sensor: string;
  summary: string;
  color: string;
  metrics: {
    coverage: string;
    cadence: string;
    accuracy: string;
  };
}

export interface SatelliteMission {
  id: string;
  name: string;
  agency: string;
  orbitType: string;
  sensorType: "C-Band SAR" | "Multispectral" | "VHR Optical" | "Thermal IR";
  altitudeKm: number;
  velocityKmS: number;
  swathKm: number;
  resolutionM: string;
  inclinationDeg: number;
  raanDeg: number;
  visualRadiusOffset: number;
  periodSec: number;
  phaseOffsetRad: number;
  color: string;
  bands: string;
  purpose: string;
}

export interface GlobeCameraPreset {
  id: string;
  label: string;
  coords: LatLon;
  distance: number;
  description: string;
}

export interface SatelliteKinematicState {
  position: Cartesian3;
  forward: Cartesian3;
  nadirPoint: Cartesian3;
  subSatellite: LatLon;
  phaseRad: number;
}

export interface SurveyDiscipline {
  id: string;
  code: string;
  title: string;
  shortLabel: string;
  instrument: string;
  datum: string;
  precision: string;
  swath: string;
  deliverable: string;
  explanation: string;
  pipeline: readonly [string, string, string];
  presetId: string;
  satelliteId?: string;
  siteId: string;
}

export const GLOBE_RADIUS = 10;

export const SPATIAL_INTEL_SITES: SpatialIntelSite[] = [
  {
    id: "gnss-datum-eu",
    name: "Prime Meridian Datum Ref",
    region: "ITRF2020 Reference Frame",
    country: "Global Datum",
    coords: { lat: 48.85, lon: 2.35 },
    sector: "Geodetic GNSS & CORS Control",
    status: "ACTIVE STREAM",
    resolution: "±1.5 cm RTK / PPP",
    sensor: "Dual-Frequency CORS GNSS",
    summary:
      "Continuously operating geodetic reference receivers anchoring continental coordinate frameworks to WGS 84 and ITRF2020 ellipsoids.",
    color: "#38bdf8",
    metrics: {
      coverage: "Global Ellipsoid",
      cadence: "1 Hz Epoch Stream",
      accuracy: "±1.5 cm Horizontal",
    },
  },
  {
    id: "lidar-corridor-na",
    name: "Cordillera Terrain Testbed",
    region: "Linear Corridor Bench",
    country: "Survey Cal-Val",
    coords: { lat: 39.73, lon: -104.99 },
    sector: "Aerial & UAV LiDAR Survey",
    status: "ACTIVE STREAM",
    resolution: "450 pts/m²",
    sensor: "Multi-Return Airborne LiDAR",
    summary:
      "Multi-return laser scanning penetrating canopy to map bare-earth contours, bridges, powerlines, and highway alignment grades.",
    color: "#60a5fa",
    metrics: {
      coverage: "180 m Fan Swath",
      cadence: "Mission Pass",
      accuracy: "±3.0 cm Vertical RMSE",
    },
  },
  {
    id: "agro-msi-delta",
    name: "Irrigated Basin Multispectral",
    region: "Arid Delta Cal-Val",
    country: "Optical Grid",
    coords: { lat: 30.85, lon: 31.02 },
    sector: "Multispectral Land & Crop Survey",
    status: "MONITORED",
    resolution: "10 m VNIR / 20 m Red-Edge",
    sensor: "Sentinel-2B MSI",
    summary:
      "Radiometrically calibrated 13-band optical swaths quantifying crop chlorophyll vigor, irrigation efficiency, and parcel boundaries.",
    color: "#34d399",
    metrics: {
      coverage: "290 km Swath",
      cadence: "5-Day Sun-Sync",
      accuracy: "Sub-Pixel Co-Reg",
    },
  },
  {
    id: "sar-maritime-ocean",
    name: "Open Ocean SAR & Wave Belt",
    region: "Maritime C-Band Zone",
    country: "Global Waters",
    coords: { lat: 18.2, lon: 59.4 },
    sector: "Radar (SAR) & InSAR Deformation",
    status: "ACTIVE STREAM",
    resolution: "5 × 20 m IW SAR",
    sensor: "Sentinel-1A C-Band SAR",
    summary:
      "All-weather day/night 5.4 GHz microwave backscatter screening marine slicks, vessel wakes, and millimeter ground shifts.",
    color: "#a78bfa",
    metrics: {
      coverage: "250 km IW Swath",
      cadence: "6-Day Orbit",
      accuracy: "mm-Level InSAR",
    },
  },
  {
    id: "urban-thermal-grid",
    name: "VHR Urban Photogrammetry",
    region: "Metro Calibration Block",
    country: "3D Geodesy",
    coords: { lat: 24.71, lon: 46.67 },
    sector: "High-Res Optical & Thermal Survey",
    status: "TASKED",
    resolution: "0.31 m Pan · 100 m TIRS",
    sensor: "WorldView-3 + Landsat-9",
    summary:
      "Sub-meter stereo pairs and thermal infrared radiance extracting LoD-3 building heights and surface heat island gradients.",
    color: "#fbbf24",
    metrics: {
      coverage: "13.1 km Agile Swath",
      cadence: "Sun-Sync Pass",
      accuracy: "LoD-2 / LoD-3 Mesh",
    },
  },
  {
    id: "hydro-shelf-pacific",
    name: "Equatorial Shelf Bathymetry",
    region: "Continental Littoral Zone",
    country: "IHO Hydrography",
    coords: { lat: 4.15, lon: 103.42 },
    sector: "Hydrographic & Bathymetric Survey",
    status: "MONITORED",
    resolution: "IHO Order 1a / S-100",
    sensor: "Multibeam Sonar + SDB",
    summary:
      "Acoustic seafloor sounding fused with blue-green orbital attenuation bands to chart shoals, harbor drafts, and sediment transport.",
    color: "#22d3ee",
    metrics: {
      coverage: "120° Acoustic Fan",
      cadence: "Survey Sweep",
      accuracy: "±5 cm Sounding",
    },
  },
];

export const SURVEY_DISCIPLINES: SurveyDiscipline[] = [
  {
    id: "geodetic-gnss",
    code: "01",
    title: "Geodetic GNSS & CORS Control",
    shortLabel: "GNSS Control",
    instrument: "Dual-Frequency RTK / PPP Receivers",
    datum: "WGS 84 / ITRF2020 Ellipsoid",
    precision: "±1.5 cm H · ±2.0 cm V",
    swath: "Global Reference Frame",
    deliverable: "Certified Benchmark Control Network",
    explanation:
      "Static and RTK satellite baselines tie local ground monuments to global earth-centered reference frames before any aerial or field survey begins.",
    pipeline: ["Epoch Signal Lock", "Baseline Network Adj.", "Datum Transformation"],
    presetId: "geodetic-meridians",
    siteId: "gnss-datum-eu",
  },
  {
    id: "aerial-lidar",
    code: "02",
    title: "Corridor LiDAR & Topographic Survey",
    shortLabel: "Aerial LiDAR",
    instrument: "Multi-Return UAV / Airborne LiDAR",
    datum: "Local Projected Grid + Orthometric",
    precision: "450 pts/m² · ±3.0 cm RMSE",
    swath: "180 m – 600 m Corridor",
    deliverable: "Classified LAS, Bare-Earth DTM & Contours",
    explanation:
      "High-frequency infrared laser pulses measure travel time to capture dense 3D terrain geometry even beneath dense foliage and powerlines.",
    pipeline: ["IMU/GNSS Trajectory", "Point Cloud Classification", "Hydro-Flattened DTM"],
    presetId: "polar-sun-sync",
    satelliteId: "worldview-3",
    siteId: "lidar-corridor-na",
  },
  {
    id: "hydrographic-sonar",
    code: "03",
    title: "Hydrographic & Bathymetric Survey",
    shortLabel: "Bathymetry",
    instrument: "Multibeam Echosounder + Optical SDB",
    datum: "Chart Datum / LAT Sounding",
    precision: "IHO S-44 Order 1a (±5 cm)",
    swath: "120° Seafloor Acoustic Fan",
    deliverable: "IHO S-57 / S-100 Bathymetric Charts",
    explanation:
      "Vessel-mounted acoustic sonar arrays sweep deep channels while blue-green orbital reflectance maps shallow coastal reefs and sediment drift.",
    pipeline: ["Sound Velocity Profile", "Tide & Heave Reduction", "Seamless Coastal DEM"],
    presetId: "marine-shelf",
    siteId: "hydro-shelf-pacific",
  },
  {
    id: "multispectral-eo",
    code: "04",
    title: "Multispectral Land & Precision Survey",
    shortLabel: "Multispectral",
    instrument: "Sentinel-2B VNIR & Landsat-9 TIRS",
    datum: "UTM Zones · Radiometric BOA",
    precision: "10 m – 30 m Calibrated",
    swath: "290 km Continuous Pass",
    deliverable: "NDVI / NDWI / Land-Cover Vector Layers",
    explanation:
      "Sun-synchronous optical sensors sample invisible near-infrared and shortwave bands to map vegetation health, minerals, and thermal anomalies.",
    pipeline: ["Atmospheric BOA Corr.", "Spectral Index Cube", "Boundary Change Alerts"],
    presetId: "equatorial-belt",
    satelliteId: "sentinel-2b",
    siteId: "agro-msi-delta",
  },
  {
    id: "insar-radar",
    code: "05",
    title: "C-Band SAR & Deformation Survey",
    shortLabel: "InSAR Radar",
    instrument: "Sentinel-1A Synthetic Aperture Radar",
    datum: "LOS Phase Interferometry",
    precision: "mm-Scale Displacement",
    swath: "250 km All-Weather Swath",
    deliverable: "Subsidence Heatmaps & Maritime Screening",
    explanation:
      "Coherent 5.4 GHz radar pulses penetrate cloud cover and darkness, comparing phase shifts across satellite passes to detect ground movement.",
    pipeline: ["Complex Burst Co-Reg", "Phase Unwrapping", "Displacement Time-Series"],
    presetId: "global-survey-grid",
    satelliteId: "sentinel-1a",
    siteId: "sar-maritime-ocean",
  },
];

export const SATELLITE_MISSIONS: SatelliteMission[] = [
  {
    id: "sentinel-1a",
    name: "Sentinel-1A",
    agency: "ESA Copernicus",
    orbitType: "Sun-Synchronous LEO",
    sensorType: "C-Band SAR",
    altitudeKm: 693,
    velocityKmS: 7.51,
    swathKm: 250,
    resolutionM: "5 × 20 m IW",
    inclinationDeg: 98.18,
    raanDeg: 28,
    visualRadiusOffset: 2.35,
    periodSec: 28,
    phaseOffsetRad: 0.45,
    color: "#38bdf8",
    bands: "5.405 GHz Dual-Pol (VV+VH)",
    purpose: "All-weather interferometric ground subsidence, flood boundaries, and offshore sea-surface radar surveys.",
  },
  {
    id: "sentinel-2b",
    name: "Sentinel-2B",
    agency: "ESA Copernicus",
    orbitType: "Sun-Synchronous LEO",
    sensorType: "Multispectral",
    altitudeKm: 786,
    velocityKmS: 7.46,
    swathKm: 290,
    resolutionM: "10 m VNIR",
    inclinationDeg: 98.62,
    raanDeg: 105,
    visualRadiusOffset: 2.85,
    periodSec: 32,
    phaseOffsetRad: 2.35,
    color: "#34d399",
    bands: "13 Spectral Bands (Coastal to SWIR)",
    purpose: "Global 5-day multispectral surveying for chlorophyll NDVI vigor, water balance, and cadastral land cover.",
  },
  {
    id: "worldview-3",
    name: "WorldView-3",
    agency: "Maxar VHR Tasking",
    orbitType: "Sun-Synchronous VHR",
    sensorType: "VHR Optical",
    altitudeKm: 617,
    velocityKmS: 7.55,
    swathKm: 13.1,
    resolutionM: "0.31 m Pan",
    inclinationDeg: 97.9,
    raanDeg: -38,
    visualRadiusOffset: 1.95,
    periodSec: 23,
    phaseOffsetRad: 4.1,
    color: "#fbbf24",
    bands: "Pan + 8 VNIR + 8 SWIR + 12 CAVIS",
    purpose: "Sub-meter stereo photogrammetry for 3D building footprints, mineral alteration bands, and engineering base maps.",
  },
  {
    id: "landsat-9",
    name: "Landsat-9",
    agency: "USGS / NASA",
    orbitType: "Sun-Synchronous LEO",
    sensorType: "Thermal IR",
    altitudeKm: 705,
    velocityKmS: 7.5,
    swathKm: 185,
    resolutionM: "30 m OLI / 100 m TIRS",
    inclinationDeg: 98.22,
    raanDeg: 162,
    visualRadiusOffset: 3.35,
    periodSec: 36,
    phaseOffsetRad: 5.5,
    color: "#a78bfa",
    bands: "OLI-2 (9 Bands) + TIRS-2 (2 Thermal)",
    purpose: "Calibrated Land Surface Temperature (LST) thermal surveying, water-resource balance, and multi-decadal baselines.",
  },
];

export const GLOBE_CAMERA_PRESETS: GlobeCameraPreset[] = [
  {
    id: "global-survey-grid",
    label: "Global Datum Grid",
    coords: { lat: 24.0, lon: 18.0 },
    distance: 37.5,
    description: "Planetary WGS 84 reference grid & multi-sensor sun-synchronous belts",
  },
  {
    id: "geodetic-meridians",
    label: "Prime Meridians",
    coords: { lat: 46.0, lon: 4.0 },
    distance: 33.5,
    description: "ITRF2020 continental GNSS baselines and high-latitude convergence",
  },
  {
    id: "polar-sun-sync",
    label: "Polar Orbit Swaths",
    coords: { lat: 39.5, lon: -96.0 },
    distance: 34.5,
    description: "High-inclination 98° LiDAR & stereo VHR optical survey corridors",
  },
  {
    id: "equatorial-belt",
    label: "Equatorial Swath",
    coords: { lat: 14.0, lon: 28.0 },
    distance: 35.0,
    description: "290 km continuous wide-swath multispectral land & thermal pass",
  },
  {
    id: "marine-shelf",
    label: "Marine & Littoral",
    coords: { lat: 12.0, lon: 84.0 },
    distance: 36.0,
    description: "Continental shelf bathymetry, coastal soundings & ocean radar",
  },
];

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

/**
 * Projects geographic coordinates (degrees latitude/longitude) onto 3D Cartesian
 * space aligned with Three.js SphereGeometry equirectangular UV mapping (Y-up).
 */
export function latLonToCartesian(
  lat: number,
  lon: number,
  radius: number = GLOBE_RADIUS
): Cartesian3 {
  const phi = ((lon + 180) * Math.PI) / 180;
  const theta = ((90 - lat) * Math.PI) / 180;
  return {
    x: -radius * Math.cos(phi) * Math.sin(theta),
    y: radius * Math.cos(theta),
    z: radius * Math.sin(phi) * Math.sin(theta),
  };
}

/**
 * Inverse projection from a Cartesian point on/around the globe (after undoing
 * any Y-axis Earth spin) back to geographic latitude/longitude in degrees.
 */
export function cartesianToLatLon(
  point: Cartesian3,
  earthRotationYRad: number = 0
): LatLon {
  const r = Math.hypot(point.x, point.y, point.z);
  if (r < 1e-8) return { lat: 0, lon: 0 };

  // Undo Earth Y rotation: local = R_y(-rotY) * world
  const cosR = Math.cos(-earthRotationYRad);
  const sinR = Math.sin(-earthRotationYRad);
  const lx = point.x * cosR + point.z * sinR;
  const ly = point.y;
  const lz = -point.x * sinR + point.z * cosR;

  const clampedY = Math.max(-1, Math.min(1, ly / r));
  const theta = Math.acos(clampedY);
  const lat = 90 - theta * RAD_TO_DEG;

  // Inverse of x = -r cos(phi) sin(theta), z = r sin(phi) sin(theta)
  let phi = Math.atan2(lz, -lx);
  if (phi < 0) phi += Math.PI * 2;
  let lon = phi * RAD_TO_DEG - 180;
  if (lon > 180) lon -= 360;
  if (lon < -180) lon += 360;

  return {
    lat: Number(lat.toFixed(2)),
    lon: Number(lon.toFixed(2)),
  };
}

/**
 * Computes an arched great-circle geodesic curve between two surface coordinates
 * suitable for optical/telemetry uplink arcs on the globe.
 */
export function computeGreatCircleArc(
  from: LatLon,
  to: LatLon,
  radius: number = GLOBE_RADIUS,
  segments: number = 40,
  arcApexBoost: number = 1.6
): Cartesian3[] {
  const a = latLonToCartesian(from.lat, from.lon, 1);
  const b = latLonToCartesian(to.lat, to.lon, 1);
  const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z));
  const omega = Math.acos(dot);

  const count = Math.max(2, segments);
  const pts: Cartesian3[] = [];
  const sinOmega = Math.sin(omega);

  for (let i = 0; i <= count; i++) {
    const t = i / count;
    let nx: number;
    let ny: number;
    let nz: number;

    if (sinOmega < 1e-5) {
      nx = a.x * (1 - t) + b.x * t;
      ny = a.y * (1 - t) + b.y * t;
      nz = a.z * (1 - t) + b.z * t;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;
    } else {
      const s0 = Math.sin((1 - t) * omega) / sinOmega;
      const s1 = Math.sin(t * omega) / sinOmega;
      nx = s0 * a.x + s1 * b.x;
      ny = s0 * a.y + s1 * b.y;
      nz = s0 * a.z + s1 * b.z;
    }

    const elevation = Math.sin(Math.PI * t) * arcApexBoost * Math.min(1, omega * 1.4);
    const r = radius + elevation;
    pts.push({ x: nx * r, y: ny * r, z: nz * r });
  }

  return pts;
}

/**
 * Transforms an angle `phaseRad` in an orbital plane (inclination + RAAN) into
 * 3D space coordinates and forward tangent velocity unit vector.
 */
export function evaluateOrbitPoint(
  orbitRadius: number,
  inclinationDeg: number,
  raanDeg: number,
  phaseRad: number
): { position: Cartesian3; forward: Cartesian3 } {
  const inc = inclinationDeg * DEG_TO_RAD;
  const raan = raanDeg * DEG_TO_RAD;

  const cosU = Math.cos(phaseRad);
  const sinU = Math.sin(phaseRad);
  const cosI = Math.cos(inc);
  const sinI = Math.sin(inc);
  const cosO = Math.cos(raan);
  const sinO = Math.sin(raan);

  // Orbit lies in local XZ plane rotated by inclination around X, then RAAN around Y
  const px = cosU;
  const py = 0;
  const pz = -sinU;

  // Tangent in local plane (d/d(phaseRad))
  const tx = -sinU;
  const ty = 0;
  const tz = -cosU;

  // Rotate around X by inc
  const ix = px;
  const iy = py * cosI - pz * sinI;
  const iz = py * sinI + pz * cosI;

  const itx = tx;
  const ity = ty * cosI - tz * sinI;
  const itz = ty * sinI + tz * cosI;

  // Rotate around Y by raan
  const wx = ix * cosO + iz * sinO;
  const wy = iy;
  const wz = -ix * sinO + iz * cosO;

  const wtx = itx * cosO + itz * sinO;
  const wty = ity;
  const wtz = -itx * sinO + itz * cosO;

  return {
    position: {
      x: wx * orbitRadius,
      y: wy * orbitRadius,
      z: wz * orbitRadius,
    },
    forward: {
      x: wtx,
      y: wty,
      z: wtz,
    },
  };
}

/**
 * Generates closed 3D ring vertices for a satellite mission's orbital path.
 */
export function computeOrbitRingPoints(
  mission: SatelliteMission,
  globeRadius: number = GLOBE_RADIUS,
  segments: number = 128
): Cartesian3[] {
  const orbitRadius = globeRadius + mission.visualRadiusOffset;
  const count = Math.max(16, segments);
  const points: Cartesian3[] = [];
  for (let i = 0; i < count; i++) {
    const phase = (i / count) * Math.PI * 2;
    points.push(
      evaluateOrbitPoint(orbitRadius, mission.inclinationDeg, mission.raanDeg, phase).position
    );
  }
  return points;
}

/**
 * Computes full live orbital state for a mission at simulation time `simTimeSec`.
 */
export function computeSatelliteState(
  mission: SatelliteMission,
  simTimeSec: number,
  globeRadius: number = GLOBE_RADIUS,
  earthRotationYRad: number = 0
): SatelliteKinematicState {
  const orbitRadius = globeRadius + mission.visualRadiusOffset;
  const phaseRad =
    mission.phaseOffsetRad + (simTimeSec / mission.periodSec) * Math.PI * 2;

  const { position, forward } = evaluateOrbitPoint(
    orbitRadius,
    mission.inclinationDeg,
    mission.raanDeg,
    phaseRad
  );

  const scaleToSurface = globeRadius / orbitRadius;
  const nadirPoint: Cartesian3 = {
    x: position.x * scaleToSurface,
    y: position.y * scaleToSurface,
    z: position.z * scaleToSurface,
  };

  return {
    position,
    forward,
    nadirPoint,
    subSatellite: cartesianToLatLon(position, earthRotationYRad),
    phaseRad,
  };
}

/**
 * Computes normalized 3D unit vector toward the Sun from solar UTC hour [0..24)
 * and seasonal solar declination in degrees (e.g. 14 deg summer tilt).
 */
export function computeSolarDirection(
  solarUtcHour: number,
  declinationDeg: number = 14.5
): Cartesian3 {
  const normalizedHour = ((solarUtcHour % 24) + 24) % 24;
  // At 12:00 UTC the subsolar meridian passes near Greenwich prime meridian (lon = 0)
  const subsolarLonDeg = (12 - normalizedHour) * 15;
  return latLonToCartesian(declinationDeg, subsolarLonDeg, 1);
}

/**
 * Formats fractional UTC solar hour (e.g. 14.5 -> "14:30 UTC").
 */
export function formatSolarUtcLabel(solarUtcHour: number): string {
  const wrapped = ((solarUtcHour % 24) + 24) % 24;
  const hrs = Math.floor(wrapped);
  const mins = Math.floor((wrapped - hrs) * 60);
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")} UTC`;
}

/**
 * Advances a spherical great-circle direction & orbital distance smoothly toward
 * target without cutting across the planetary interior.
 */
export function interpolateSphericalOrbit(
  currentPos: Cartesian3,
  targetPos: Cartesian3,
  dt: number,
  angularLambda: number = 4.6,
  radialLambda: number = 4.2
): { position: Cartesian3; settled: boolean } {
  const currR = Math.hypot(currentPos.x, currentPos.y, currentPos.z) || 1;
  const targR = Math.hypot(targetPos.x, targetPos.y, targetPos.z) || 1;

  const cx = currentPos.x / currR;
  const cy = currentPos.y / currR;
  const cz = currentPos.z / currR;

  const tx = targetPos.x / targR;
  const ty = targetPos.y / targR;
  const tz = targetPos.z / targR;

  const dot = Math.max(-1, Math.min(1, cx * tx + cy * ty + cz * tz));
  const omega = Math.acos(dot);
  const alphaDir = 1 - Math.exp(-angularLambda * Math.max(0, dt));
  const alphaRad = 1 - Math.exp(-radialLambda * Math.max(0, dt));

  let rx: number;
  let ry: number;
  let rz: number;

  if (omega < 1e-4) {
    rx = tx;
    ry = ty;
    rz = tz;
  } else {
    const sinOmega = Math.sin(omega);
    if (sinOmega < 1e-4) {
      // Opposite side of globe: nudge tangent slightly off-axis cleanly
      rx = cx * (1 - alphaDir) + (tx + 0.02) * alphaDir;
      ry = cy * (1 - alphaDir) + (ty + 0.02) * alphaDir;
      rz = cz * (1 - alphaDir) + tz * alphaDir;
      const len = Math.hypot(rx, ry, rz) || 1;
      rx /= len;
      ry /= len;
      rz /= len;
    } else {
      const s0 = Math.sin((1 - alphaDir) * omega) / sinOmega;
      const s1 = Math.sin(alphaDir * omega) / sinOmega;
      rx = s0 * cx + s1 * tx;
      ry = s0 * cy + s1 * ty;
      rz = s0 * cz + s1 * tz;
    }
  }

  const nextR = currR + (targR - currR) * alphaRad;
  const nextPos = { x: rx * nextR, y: ry * nextR, z: rz * nextR };
  const err = Math.hypot(
    nextPos.x - targetPos.x,
    nextPos.y - targetPos.y,
    nextPos.z - targetPos.z
  );

  return {
    position: nextPos,
    settled: err < 0.08,
  };
}

export type GlobeLayerId =
  | "sites"
  | "grid"
  | "orbits"
  | "swaths"
  | "links"
  | "atmosphere"
  | "heatmap"
  | "clusters"
  | "solar"
  | "spin";

export type GlobeLayerVisibility = Record<GlobeLayerId, boolean>;

export interface GlobeLayerDefinition {
  id: GlobeLayerId;
  label: string;
  shortLabel: string;
  category: "spatial" | "simulation";
  description: string;
  accentHex: string;
}

export const GLOBE_LAYER_DEFINITIONS: readonly GlobeLayerDefinition[] = [
  {
    id: "heatmap",
    label: "Demographic Heatmap",
    shortLabel: "Heatmap",
    category: "spatial",
    description: "Gaussian kernel population, density & urban growth contours",
    accentHex: "#f59e0b",
  },
  {
    id: "clusters",
    label: "Spatial Clusters",
    shortLabel: "Clusters",
    category: "spatial",
    description: "Geodesic agglomerative hub clusters & centroid density columns",
    accentHex: "#2dd4bf",
  },
  {
    id: "sites",
    label: "Control Beacons",
    shortLabel: "Beacons",
    category: "spatial",
    description: "Surface GNSS benchmarks, LiDAR calibration beds & marine buoys",
    accentHex: "#38bdf8",
  },
  {
    id: "grid",
    label: "WGS 84 Graticule",
    shortLabel: "Grid",
    category: "spatial",
    description: "Geographic parallels, tropics, and 30° longitude meridians",
    accentHex: "#38bdf8",
  },
  {
    id: "orbits",
    label: "Orbital Tracks",
    shortLabel: "Orbits",
    category: "spatial",
    description: "Sun-synchronous orbital inclinations and mission planes",
    accentHex: "#60a5fa",
  },
  {
    id: "swaths",
    label: "Sensor Swaths",
    shortLabel: "Swaths",
    category: "spatial",
    description: "Live nadir imaging cones and ground footprint boundaries",
    accentHex: "#34d399",
  },
  {
    id: "links",
    label: "Data Uplinks",
    shortLabel: "Uplinks",
    category: "spatial",
    description: "Great-circle telemetry arcs anchored to Prime Datum Hub",
    accentHex: "#a78bfa",
  },
  {
    id: "atmosphere",
    label: "Atmosphere Shell",
    shortLabel: "Atmosphere",
    category: "spatial",
    description: "Rayleigh-Mie atmospheric scattering halo and city lights mask",
    accentHex: "#7dd3fc",
  },
  {
    id: "solar",
    label: "Solar Terminator",
    shortLabel: "Solar",
    category: "simulation",
    description: "Advance solar subsolar meridian across UTC time",
    accentHex: "#fbbf24",
  },
  {
    id: "spin",
    label: "Earth Rotation",
    shortLabel: "Spin",
    category: "simulation",
    description: "Continuous sidereal rotation around polar Y axis",
    accentHex: "#94a3b8",
  },
];

export const DEFAULT_GLOBE_LAYERS: GlobeLayerVisibility = {
  sites: true,
  grid: true,
  orbits: true,
  swaths: true,
  links: true,
  atmosphere: true,
  heatmap: true,
  clusters: true,
  solar: true,
  spin: true,
};

export function createGlobeLayerPreset(
  preset: "all" | "datum-clean" | "eo-constellation" | "demographic"
): GlobeLayerVisibility {
  if (preset === "datum-clean") {
    return {
      sites: true,
      grid: true,
      orbits: false,
      swaths: false,
      links: false,
      atmosphere: true,
      heatmap: false,
      clusters: false,
      solar: false,
      spin: true,
    };
  }
  if (preset === "eo-constellation") {
    return {
      sites: false,
      grid: true,
      orbits: true,
      swaths: true,
      links: false,
      atmosphere: true,
      heatmap: false,
      clusters: false,
      solar: true,
      spin: true,
    };
  }
  if (preset === "demographic") {
    return {
      sites: false,
      grid: true,
      orbits: false,
      swaths: false,
      links: false,
      atmosphere: true,
      heatmap: true,
      clusters: true,
      solar: true,
      spin: true,
    };
  }
  return { ...DEFAULT_GLOBE_LAYERS };
}

export function countActiveSpatialLayers(layers: GlobeLayerVisibility): {
  active: number;
  total: number;
} {
  const spatial = GLOBE_LAYER_DEFINITIONS.filter((d) => d.category === "spatial");
  const active = spatial.filter((d) => Boolean(layers[d.id])).length;
  return { active, total: spatial.length };
}

/**
 * Analytic ray-sphere intersection against the Earth globe centered at origin.
 * Returns world hit point + rotated-Earth geographic WGS 84 coordinates, or null on miss.
 */
export function intersectRayGlobeSurface(
  rayOrigin: Cartesian3,
  rayDirection: Cartesian3,
  globeRadius: number = GLOBE_RADIUS,
  earthRotationYRad: number = 0
): { point: Cartesian3; coords: LatLon } | null {
  const dLen = Math.hypot(rayDirection.x, rayDirection.y, rayDirection.z);
  if (dLen < 1e-8) return null;

  const dx = rayDirection.x / dLen;
  const dy = rayDirection.y / dLen;
  const dz = rayDirection.z / dLen;

  const b = rayOrigin.x * dx + rayOrigin.y * dy + rayOrigin.z * dz;
  const c =
    rayOrigin.x * rayOrigin.x +
    rayOrigin.y * rayOrigin.y +
    rayOrigin.z * rayOrigin.z -
    globeRadius * globeRadius;
  const disc = b * b - c;
  if (disc < 0) return null;

  const t = -b - Math.sqrt(disc);
  if (t <= 0) return null;

  const point: Cartesian3 = {
    x: rayOrigin.x + dx * t,
    y: rayOrigin.y + dy * t,
    z: rayOrigin.z + dz * t,
  };

  return {
    point,
    coords: cartesianToLatLon(point, earthRotationYRad),
  };
}

export function formatSingleCoordinate(
  value: number,
  axis: "lat" | "lon",
  mode: "dd" | "dms" = "dd"
): string {
  const hemi =
    axis === "lat" ? (value >= 0 ? "N" : "S") : value >= 0 ? "E" : "W";
  const abs = Math.abs(value);
  if (mode === "dd") {
    return `${abs.toFixed(2)}° ${hemi}`;
  }
  const deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  const min = Math.floor(minFloat);
  const sec = Math.round((minFloat - min) * 60);
  const adjustedSec = sec === 60 ? 0 : sec;
  const adjustedMin = sec === 60 ? min + 1 : min;
  const finalDeg = adjustedMin === 60 ? deg + 1 : deg;
  const finalMin = adjustedMin === 60 ? 0 : adjustedMin;
  return `${finalDeg}°${String(finalMin).padStart(2, "0")}'${String(adjustedSec).padStart(2, "0")}"${hemi}`;
}

export function formatCoordinatePair(
  lat: number,
  lon: number,
  mode: "dd" | "dms" = "dd"
): string {
  return `${formatSingleCoordinate(lat, "lat", mode)}, ${formatSingleCoordinate(lon, "lon", mode)}`;
}

export function computeUtmZoneLabel(lat: number, lon: number): string {
  if (lat >= 84) return "UPS North";
  if (lat <= -80) return "UPS South";
  const wrappedLon = ((((lon + 180) % 360) + 360) % 360);
  const zone = Math.min(60, Math.max(1, Math.floor(wrappedLon / 6) + 1));
  const hemi = lat >= 0 ? "N" : "S";
  return `UTM ${zone}${hemi}`;
}

export interface SurfaceSolarInspection {
  elevationDeg: number;
  phase: "Daylight" | "Twilight" | "Night";
}

export function computeSolarPhaseAtCoord(
  lat: number,
  lon: number,
  sunDirWorld: Cartesian3,
  earthRotationYRad: number = 0
): SurfaceSolarInspection {
  const local = latLonToCartesian(lat, lon, 1);
  const cosR = Math.cos(earthRotationYRad);
  const sinR = Math.sin(earthRotationYRad);
  const wx = local.x * cosR + local.z * sinR;
  const wy = local.y;
  const wz = -local.x * sinR + local.z * cosR;

  const sLen = Math.hypot(sunDirWorld.x, sunDirWorld.y, sunDirWorld.z) || 1;
  const dot = Math.max(
    -1,
    Math.min(1, (wx * sunDirWorld.x + wy * sunDirWorld.y + wz * sunDirWorld.z) / sLen)
  );
  const elevationDeg = Math.round(Math.asin(dot) * RAD_TO_DEG);
  const phase: SurfaceSolarInspection["phase"] =
    elevationDeg > 2 ? "Daylight" : elevationDeg >= -8 ? "Twilight" : "Night";
  return { elevationDeg, phase };
}

