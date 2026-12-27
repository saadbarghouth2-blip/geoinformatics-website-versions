import * as THREE from "three";
import {
  GRID_EXTENT,
  computeTerrainHeightAt,
  type NetworkNode,
  type NetworkSegment,
  type StratumId,
} from "./networkGrid3d";

export interface ProceduralTextureBundle {
  terrainColorTex: THREE.CanvasTexture;
  terrainBumpTex: THREE.CanvasTexture;
  soilStrataTex: THREE.CanvasTexture;
  soilBumpTex: THREE.CanvasTexture;
  facadeColorTex: THREE.CanvasTexture;
  facadeRoughnessTex: THREE.CanvasTexture;
  precastFacadeTex: THREE.CanvasTexture;
  concreteColorTex: THREE.CanvasTexture;
  concreteBumpTex: THREE.CanvasTexture;
  metalPanelTex: THREE.CanvasTexture;
  helipadTex: THREE.CanvasTexture;
  contactShadowTex: THREE.CanvasTexture;
  manholeTex: THREE.CanvasTexture;
  all: THREE.Texture[];
}

export interface TowerFootprintSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  podiumH: number;
  towerH: number;
  rotY?: number;
  hasSetback?: boolean;
  isCylindrical?: boolean;
  hasHelipad?: boolean;
  hasSpire?: boolean;
  facadeStyle: "glass" | "precast";
  limestoneTint: number;
}

export interface UrbanTreeSpec {
  x: number;
  z: number;
  scale: number;
  seed: number;
  inPlanterBox?: boolean;
}

export interface UrbanVehicleSpec {
  kind: "lidar-van" | "utility-truck" | "sedan-silver" | "sedan-slate";
  x: number;
  z: number;
  rotY: number;
}

export interface GnssMonumentSpec {
  id: string;
  x: number;
  z: number;
  rotY: number;
}

export const URBAN_ROAD_HALF = 0.79; // 58/512 * 7
export const URBAN_SIDEWALK_HALF = 1.12; // 82/512 * 7

export const URBAN_BUILDINGS: readonly TowerFootprintSpec[] = [
  // NW Quadrant: Civic Engineering & GIS Campus (flagged with helipad & colonnade podium)
  {
    x: -4.75,
    z: -4.65,
    w: 1.9,
    d: 1.6,
    podiumH: 0.44,
    towerH: 1.62,
    hasSetback: true,
    hasHelipad: true,
    facadeStyle: "glass",
    limestoneTint: 0xd9d4ca,
  },
  {
    x: -2.6,
    z: -4.9,
    w: 1.28,
    d: 1.18,
    podiumH: 0.34,
    towerH: 0.76,
    hasSetback: false,
    facadeStyle: "precast",
    limestoneTint: 0xc8ced6,
  },
  {
    x: -4.95,
    z: -2.6,
    w: 1.32,
    d: 1.18,
    podiumH: 0.36,
    towerH: 0.96,
    rotY: 0.04,
    hasSetback: true,
    facadeStyle: "precast",
    limestoneTint: 0xd1d7df,
  },

  // NE Quadrant: Mixed-Use Financial Landmark (cylindrical curtain-wall atrium + aviation spire)
  {
    x: 4.55,
    z: -4.55,
    w: 1.54,
    d: 1.54,
    podiumH: 0.48,
    towerH: 2.24,
    isCylindrical: true,
    hasSetback: true,
    hasSpire: true,
    facadeStyle: "glass",
    limestoneTint: 0xd2d7df,
  },
  {
    x: 2.62,
    z: -4.9,
    w: 1.34,
    d: 1.14,
    podiumH: 0.34,
    towerH: 0.9,
    hasSetback: false,
    facadeStyle: "precast",
    limestoneTint: 0xdad5cb,
  },
  {
    x: 4.92,
    z: -2.62,
    w: 1.3,
    d: 1.36,
    podiumH: 0.36,
    towerH: 1.26,
    hasSetback: true,
    facadeStyle: "glass",
    limestoneTint: 0xc5cbd4,
  },

  // SW Quadrant: Municipal Operations & Hydrology Complex
  {
    x: -4.65,
    z: 4.65,
    w: 1.98,
    d: 1.44,
    podiumH: 0.4,
    towerH: 1.18,
    hasSetback: true,
    facadeStyle: "precast",
    limestoneTint: 0xd5d0c6,
  },
  {
    x: -2.65,
    z: 2.75,
    w: 1.24,
    d: 1.12,
    podiumH: 0.3,
    towerH: 0.62,
    hasSetback: false,
    facadeStyle: "precast",
    limestoneTint: 0xc7ced7,
  },
  {
    x: -4.92,
    z: 2.55,
    w: 1.22,
    d: 1.28,
    podiumH: 0.34,
    towerH: 1.0,
    hasSetback: false,
    facadeStyle: "glass",
    limestoneTint: 0xd6d1c8,
  },

  // SE Quadrant: Commercial District & Telecom Hub Towers
  {
    x: 4.75,
    z: 4.7,
    w: 1.76,
    d: 1.64,
    podiumH: 0.46,
    towerH: 1.9,
    hasSetback: true,
    hasSpire: true,
    facadeStyle: "glass",
    limestoneTint: 0xced5de,
  },
  {
    x: 2.7,
    z: 4.88,
    w: 1.28,
    d: 1.16,
    podiumH: 0.34,
    towerH: 1.08,
    hasSetback: true,
    facadeStyle: "precast",
    limestoneTint: 0xdad4c9,
  },
  {
    x: 2.65,
    z: 2.7,
    w: 1.34,
    d: 1.2,
    podiumH: 0.35,
    towerH: 0.82,
    hasSetback: false,
    facadeStyle: "glass",
    limestoneTint: 0xc4cbd6,
  },
];

export const URBAN_TREES: readonly UrbanTreeSpec[] = [
  // Pocket-park courtyard clusters
  { x: -2.45, z: -2.45, scale: 1.02, seed: 11, inPlanterBox: true },
  { x: -3.15, z: -2.25, scale: 0.86, seed: 23 },
  { x: -2.15, z: -3.35, scale: 0.92, seed: 31 },
  { x: 2.45, z: -2.35, scale: 0.98, seed: 47, inPlanterBox: true },
  { x: 3.25, z: -2.65, scale: 0.84, seed: 53 },
  { x: 2.25, z: -3.45, scale: 0.9, seed: 61 },
  { x: -2.4, z: 4.9, scale: 0.92, seed: 71 },
  { x: -3.65, z: 3.55, scale: 1.06, seed: 83, inPlanterBox: true },
  { x: -1.65, z: 4.15, scale: 0.82, seed: 89 },
  { x: 4.55, z: 2.45, scale: 0.94, seed: 97, inPlanterBox: true },
  { x: 3.75, z: 3.65, scale: 0.88, seed: 103 },
  { x: 1.65, z: 3.85, scale: 0.8, seed: 113 },
  // Boulevard edge planter-strip street trees (clear of 0.79 roadway)
  { x: -1.5, z: -1.42, scale: 0.76, seed: 127, inPlanterBox: true },
  { x: 1.5, z: -1.42, scale: 0.78, seed: 131, inPlanterBox: true },
  { x: -1.5, z: 1.42, scale: 0.78, seed: 139, inPlanterBox: true },
  { x: 1.5, z: 1.42, scale: 0.76, seed: 149, inPlanterBox: true },
];

export const URBAN_VEHICLES: readonly UrbanVehicleSpec[] = [
  // Mobile LiDAR & GNSS Survey Mapping Van heading East along E-W avenue
  { kind: "lidar-van", x: -2.35, z: 0.38, rotY: Math.PI / 2 },
  // Municipal Water/Power Service Van staged heading North along N-S avenue
  { kind: "utility-truck", x: 0.38, z: 2.85, rotY: 0 },
  // Commuter sedans neatly spaced in traffic lanes
  { kind: "sedan-silver", x: 2.85, z: -0.38, rotY: -Math.PI / 2 },
  { kind: "sedan-slate", x: -0.38, z: -2.65, rotY: Math.PI },
  { kind: "sedan-silver", x: -4.45, z: -0.38, rotY: -Math.PI / 2 },
];

export const GNSS_MONUMENT_SITES: readonly GnssMonumentSpec[] = [
  { id: "cors-nw", x: -6.18, z: -6.18, rotY: Math.PI * 0.25 },
  { id: "cors-ne", x: 6.18, z: -6.18, rotY: -Math.PI * 0.25 },
  { id: "cors-sw", x: -6.18, z: 6.18, rotY: Math.PI * 0.75 },
  { id: "cors-se", x: 6.18, z: 6.18, rotY: -Math.PI * 0.75 },
];

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Generates high-detail architectural PBR maps (albedo, bump, roughness, decals)
 * with realistic civil asphalt aggregate, granite paver plazas, smoked curtain-wall glazing,
 * travertine precast panels, helipad markings, and geological strata bedding.
 */
export function createProceduralEngineeringTextures(
  maxAnisotropy: number
): ProceduralTextureBundle {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  // 1. 2048x2048 Urban Civil Terrain + Asphalt Boulevards + Travertine Courtyards
  const size = 2048;
  const [tColCanvas, tCtx] = makeCanvas(size, size);
  const [tBumpCanvas, tBumpCtx] = makeCanvas(size, size);

  tCtx.fillStyle = "#36404b";
  tCtx.fillRect(0, 0, size, size);
  tBumpCtx.fillStyle = "#808080";
  tBumpCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 12000; i++) {
    const x = seededRand(i * 1.13) * size;
    const y = seededRand(i * 2.37) * size;
    const r = 1.5 + seededRand(i * 3.71) * 4.5;
    const shade = Math.floor(46 + seededRand(i * 5.19) * 24);
    tCtx.fillStyle = `rgb(${shade}, ${shade + 5}, ${shade + 10})`;
    tCtx.fillRect(x, y, r, r);

    const b = Math.floor(110 + seededRand(i * 7.3) * 38);
    tBumpCtx.fillStyle = `rgb(${b},${b},${b})`;
    tBumpCtx.fillRect(x, y, r, r);
  }

  // Four Architectural Quadrant Hardscape Courtyards & Landscaped Urban Park Pockets
  const quadrants = [
    { x: 76, y: 76, w: 774, h: 774 },
    { x: 1198, y: 76, w: 774, h: 774 },
    { x: 76, y: 1198, w: 774, h: 774 },
    { x: 1198, y: 1198, w: 774, h: 774 },
  ];
  for (const q of quadrants) {
    // Architectural granite paver deck
    tCtx.fillStyle = "#4d5562";
    tCtx.fillRect(q.x, q.y, q.w, q.h);
    tBumpCtx.fillStyle = "#989898";
    tBumpCtx.fillRect(q.x, q.y, q.w, q.h);

    // Granite stone paver tile joints
    tCtx.strokeStyle = "rgba(15, 23, 42, 0.22)";
    tCtx.lineWidth = 2;
    for (let gx = q.x; gx <= q.x + q.w; gx += 48) {
      tCtx.beginPath();
      tCtx.moveTo(gx, q.y);
      tCtx.lineTo(gx, q.y + q.h);
      tCtx.stroke();
    }
    for (let gy = q.y; gy <= q.y + q.h; gy += 48) {
      tCtx.beginPath();
      tCtx.moveTo(q.x, gy);
      tCtx.lineTo(q.x + q.w, gy);
      tCtx.stroke();
    }

    // Landscaped olive-sage parkland lawn inside each quadrant
    tCtx.fillStyle = "#2f4136";
    tCtx.fillRect(q.x + 56, q.y + 56, q.w - 112, q.h - 112);
    for (let g = 0; g < 1800; g++) {
      const lx = q.x + 58 + seededRand(g * 3.1 + q.x) * (q.w - 116);
      const ly = q.y + 58 + seededRand(g * 4.9 + q.y) * (q.h - 116);
      tCtx.fillStyle =
        g % 3 === 0 ? "rgba(74, 102, 76, 0.35)" : "rgba(25, 38, 28, 0.3)";
      tCtx.fillRect(lx, ly, 4, 4);
    }

    // Inner stone plaza pads under tower clusters
    tCtx.fillStyle = "#414b58";
    tCtx.fillRect(q.x + 132, q.y + 132, q.w - 264, q.h - 264);
    tCtx.strokeStyle = "rgba(226, 232, 240, 0.14)";
    tCtx.lineWidth = 3;
    tCtx.strokeRect(q.x + 132, q.y + 132, q.w - 264, q.h - 264);
  }

  // Central Boulevards (scaled directly to URBAN_ROAD_HALF & URBAN_SIDEWALK_HALF)
  const center = size / 2;
  const roadHalfPx = Math.round((URBAN_ROAD_HALF / (GRID_EXTENT / 2)) * (size / 2)); // ~115px
  const sidewalkHalfPx = Math.round((URBAN_SIDEWALK_HALF / (GRID_EXTENT / 2)) * (size / 2)); // ~164px

  // Concrete & stone-tiled pedestrian sidewalks
  tCtx.fillStyle = "#626b78";
  tCtx.fillRect(0, center - sidewalkHalfPx, size, sidewalkHalfPx * 2);
  tCtx.fillRect(center - sidewalkHalfPx, 0, sidewalkHalfPx * 2, size);
  tBumpCtx.fillStyle = "#c4c4c4";
  tBumpCtx.fillRect(0, center - sidewalkHalfPx, size, sidewalkHalfPx * 2);
  tBumpCtx.fillRect(center - sidewalkHalfPx, 0, sidewalkHalfPx * 2, size);

  // Sidewalk expansion joints & paver bevels
  tCtx.strokeStyle = "rgba(15, 23, 42, 0.28)";
  tCtx.lineWidth = 2;
  for (let p = 0; p < size; p += 40) {
    tCtx.beginPath();
    tCtx.moveTo(p, center - sidewalkHalfPx);
    tCtx.lineTo(p, center + sidewalkHalfPx);
    tCtx.moveTo(center - sidewalkHalfPx, p);
    tCtx.lineTo(center + sidewalkHalfPx, p);
    tCtx.stroke();
  }

  // Weathered dark asphalt roadway
  tCtx.fillStyle = "#1c222b";
  tCtx.fillRect(0, center - roadHalfPx, size, roadHalfPx * 2);
  tCtx.fillRect(center - roadHalfPx, 0, roadHalfPx * 2, size);
  tBumpCtx.fillStyle = "#6a6a6a";
  tBumpCtx.fillRect(0, center - roadHalfPx, size, roadHalfPx * 2);
  tBumpCtx.fillRect(center - roadHalfPx, 0, roadHalfPx * 2, size);

  // Subtle tire-wear polishing tracks along right/left carriageways
  tCtx.fillStyle = "rgba(12, 16, 24, 0.28)";
  for (const laneOff of [-58, 58]) {
    tCtx.fillRect(0, center + laneOff - 16, size, 32);
    tCtx.fillRect(center + laneOff - 16, 0, 32, size);
  }

  // Asphalt aggregate speckle
  for (let i = 0; i < 9000; i++) {
    const rx = seededRand(i + 900) * size;
    const ry = center - roadHalfPx + seededRand(i + 1500) * roadHalfPx * 2;
    tCtx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.16)";
    tCtx.fillRect(rx, ry, 2.5, 2.5);
    tCtx.fillRect(ry, rx, 2.5, 2.5);
  }

  // Storm drain curb gutter grates alongside road shoulders
  tCtx.fillStyle = "#111827";
  for (let gPos = 180; gPos < size - 180; gPos += 260) {
    if (Math.abs(gPos - center) < sidewalkHalfPx + 60) continue;
    tCtx.fillRect(gPos, center - roadHalfPx + 4, 22, 8);
    tCtx.fillRect(gPos, center + roadHalfPx - 12, 22, 8);
    tCtx.fillRect(center - roadHalfPx + 4, gPos, 8, 22);
    tCtx.fillRect(center + roadHalfPx - 12, gPos, 8, 22);
  }

  // Double-line amber median divider & crisp edge lines
  tCtx.strokeStyle = "rgba(217, 154, 43, 0.72)";
  tCtx.lineWidth = 3;
  for (const offset of [-3, 3]) {
    tCtx.beginPath();
    tCtx.moveTo(0, center + offset);
    tCtx.lineTo(center - roadHalfPx - 48, center + offset);
    tCtx.moveTo(center + roadHalfPx + 48, center + offset);
    tCtx.lineTo(size, center + offset);
    tCtx.moveTo(center + offset, 0);
    tCtx.lineTo(center + offset, center - roadHalfPx - 48);
    tCtx.moveTo(center + offset, center + roadHalfPx + 48);
    tCtx.lineTo(center + offset, size);
    tCtx.stroke();
  }

  // Crisp stop bars + Zebra crosswalks + directional pavement arrows
  tCtx.fillStyle = "rgba(226, 232, 240, 0.72)";
  // Stop bars
  tCtx.fillRect(center - roadHalfPx - 48, center + 6, 7, roadHalfPx - 14);
  tCtx.fillRect(center + roadHalfPx + 41, center - roadHalfPx + 8, 7, roadHalfPx - 14);
  tCtx.fillRect(center - roadHalfPx + 8, center - roadHalfPx - 48, roadHalfPx - 14, 7);
  tCtx.fillRect(center + 6, center + roadHalfPx + 41, roadHalfPx - 14, 7);

  for (let offset = -roadHalfPx + 14; offset <= roadHalfPx - 24; offset += 24) {
    tCtx.fillRect(center - roadHalfPx - 34, center + offset, 22, 11);
    tCtx.fillRect(center + roadHalfPx + 12, center + offset, 22, 11);
    tCtx.fillRect(center + offset, center - roadHalfPx - 34, 11, 22);
    tCtx.fillRect(center + offset, center + roadHalfPx + 12, 11, 22);
  }

  // Subtle painted lane arrows near approaches
  const drawLaneArrow = (cx: number, cy: number, angleRad: number) => {
    tCtx.save();
    tCtx.translate(cx, cy);
    tCtx.rotate(angleRad);
    tCtx.fillStyle = "rgba(226, 232, 240, 0.52)";
    tCtx.fillRect(-20, -4, 24, 8);
    tCtx.beginPath();
    tCtx.moveTo(4, -11);
    tCtx.lineTo(22, 0);
    tCtx.lineTo(4, 11);
    tCtx.closePath();
    tCtx.fill();
    tCtx.restore();
  };
  drawLaneArrow(center - roadHalfPx - 140, center + 54, 0);
  drawLaneArrow(center + roadHalfPx + 140, center - 54, Math.PI);
  drawLaneArrow(center - 54, center - roadHalfPx - 140, Math.PI / 2);
  drawLaneArrow(center + 54, center + roadHalfPx + 140, -Math.PI / 2);

  const terrainColorTex = new THREE.CanvasTexture(tColCanvas);
  terrainColorTex.colorSpace = THREE.SRGBColorSpace;
  terrainColorTex.anisotropy = aniso;

  const terrainBumpTex = new THREE.CanvasTexture(tBumpCanvas);
  terrainBumpTex.colorSpace = THREE.NoColorSpace;
  terrainBumpTex.anisotropy = aniso;

  // 2. High-Detail Geotechnical Stratified Soil & Bedrock Profile (Color + Bump)
  const [soilCanvas, sCtx] = makeCanvas(1024, 512);
  const [soilBumpCanvas, sbCtx] = makeCanvas(1024, 512);
  const strataBands = [
    { y: 0, h: 46, col: "#434d5b", bCol: "#969696" }, // Sub-base engineered crushed fill
    { y: 46, h: 90, col: "#735b46", bCol: "#727272" }, // Silty clay & organic topsoil
    { y: 136, h: 120, col: "#85725c", bCol: "#8a8a8a" }, // Calcareous alluvial sand/gravel
    { y: 256, h: 146, col: "#4f5b6b", bCol: "#a8a8a8" }, // Fractured karst limestone strata
    { y: 402, h: 110, col: "#252f3f", bCol: "#606060" }, // Deep basalt datum bedrock
  ];
  for (const band of strataBands) {
    sCtx.fillStyle = band.col;
    sCtx.fillRect(0, band.y, 1024, band.h);
    sbCtx.fillStyle = band.bCol;
    sbCtx.fillRect(0, band.y, 1024, band.h);
  }
  // Undulating stratigraphic bedding seams + limestone fracture joints
  for (let row = 0; row < 4; row++) {
    const baseY = strataBands[row].y + strataBands[row].h;
    sCtx.strokeStyle = "rgba(15, 23, 42, 0.58)";
    sCtx.lineWidth = 4;
    sbCtx.strokeStyle = "#3a3a3a";
    sbCtx.lineWidth = 5;
    sCtx.beginPath();
    sbCtx.beginPath();
    for (let x = 0; x <= 1024; x += 8) {
      const wy = baseY + Math.sin(x * 0.025 + row * 1.9) * 7 + Math.cos(x * 0.06 + row) * 3;
      if (x === 0) {
        sCtx.moveTo(x, wy);
        sbCtx.moveTo(x, wy);
      } else {
        sCtx.lineTo(x, wy);
        sbCtx.lineTo(x, wy);
      }
    }
    sCtx.stroke();
    sbCtx.stroke();
  }
  // Gravel clasts, rock bedding streaks & subtle aquifer moisture tint near limestone top
  sCtx.fillStyle = "rgba(56, 189, 248, 0.08)";
  sCtx.fillRect(0, 250, 1024, 18);
  for (let i = 0; i < 3600; i++) {
    const rx = seededRand(i * 3.1) * 1024;
    const ry = seededRand(i * 4.7) * 512;
    const rw = 2 + seededRand(i * 5.9) * 12;
    const rh = 1.5 + seededRand(i * 6.3) * 3.5;
    sCtx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.075)" : "rgba(12,16,24,0.22)";
    sCtx.fillRect(rx, ry, rw, rh);
    sbCtx.fillStyle = i % 2 === 0 ? "rgba(220,220,220,0.2)" : "rgba(40,40,40,0.25)";
    sbCtx.fillRect(rx, ry, rw, rh);
  }

  const soilStrataTex = new THREE.CanvasTexture(soilCanvas);
  soilStrataTex.colorSpace = THREE.SRGBColorSpace;
  soilStrataTex.wrapS = THREE.RepeatWrapping;
  soilStrataTex.repeat.set(3, 1);
  soilStrataTex.anisotropy = aniso;

  const soilBumpTex = new THREE.CanvasTexture(soilBumpCanvas);
  soilBumpTex.colorSpace = THREE.NoColorSpace;
  soilBumpTex.wrapS = THREE.RepeatWrapping;
  soilBumpTex.repeat.set(3, 1);
  soilBumpTex.anisotropy = aniso;

  // 3A. Smoked Glass Curtain-Wall Facade Texture + Roughness Map
  const [fColCanvas, fCtx] = makeCanvas(512, 512);
  const [fRoughCanvas, frCtx] = makeCanvas(512, 512);
  fCtx.fillStyle = "#26313f";
  fCtx.fillRect(0, 0, 512, 512);
  frCtx.fillStyle = "#c8c8c8";
  frCtx.fillRect(0, 0, 512, 512);

  const cols = 8;
  const rows = 10;
  const cw = 512 / cols;
  const rh = 512 / rows;

  for (let r = 0; r < rows; r++) {
    const skyRatio = 1 - r / rows;
    for (let c = 0; c < cols; c++) {
      const gx = c * cw + 4;
      const gy = r * rh + 6;
      const gw = cw - 8;
      const gh = rh - 16;
      const rand = seededRand(r * 23 + c * 41);

      const baseR = Math.round(54 + skyRatio * 20 + rand * 12);
      const baseG = Math.round(70 + skyRatio * 24 + rand * 12);
      const baseB = Math.round(88 + skyRatio * 28 + rand * 14);
      fCtx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
      fCtx.fillRect(gx, gy, gw, gh);

      // Subtle architectural blind / ceiling soffit interior depth
      fCtx.fillStyle = "rgba(15, 23, 42, 0.28)";
      fCtx.fillRect(gx, gy, gw, gh * (0.25 + (rand % 0.22)));
      if (rand > 0.72) {
        fCtx.fillStyle = "rgba(253, 224, 178, 0.17)";
        fCtx.fillRect(gx + 2, gy + gh * 0.44, gw - 4, gh * 0.44);
      }

      frCtx.fillStyle = "#1c1c1c";
      frCtx.fillRect(gx, gy, gw, gh);
    }
    fCtx.fillStyle = "#4b5563";
    fCtx.fillRect(0, r * rh, 512, 10);
  }

  const facadeColorTex = new THREE.CanvasTexture(fColCanvas);
  facadeColorTex.colorSpace = THREE.SRGBColorSpace;
  facadeColorTex.wrapS = THREE.RepeatWrapping;
  facadeColorTex.wrapT = THREE.RepeatWrapping;
  facadeColorTex.anisotropy = aniso;

  const facadeRoughnessTex = new THREE.CanvasTexture(fRoughCanvas);
  facadeRoughnessTex.colorSpace = THREE.NoColorSpace;
  facadeRoughnessTex.wrapS = THREE.RepeatWrapping;
  facadeRoughnessTex.wrapT = THREE.RepeatWrapping;
  facadeRoughnessTex.anisotropy = aniso;

  // 3B. Travertine Precast Architectural Cladding with Recessed Ribbon Glazing
  const [pCanvas, pCtx] = makeCanvas(512, 512);
  pCtx.fillStyle = "#9da3ab";
  pCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const px = seededRand(i * 2.1) * 512;
    const py = seededRand(i * 3.7) * 512;
    const v = 136 + Math.floor(seededRand(i * 5.3) * 32);
    pCtx.fillStyle = `rgb(${v},${v - 2},${v - 6})`;
    pCtx.fillRect(px, py, 2, 2);
  }
  for (let r = 0; r < 8; r++) {
    const ry = r * 64;
    pCtx.fillStyle = "#334155";
    pCtx.fillRect(0, ry + 18, 512, 28);
    for (let c = 0; c < 8; c++) {
      const rand = seededRand(r * 19 + c * 37);
      pCtx.fillStyle = rand > 0.76 ? "#55687b" : "#3a4b5d";
      pCtx.fillRect(c * 64 + 6, ry + 20, 52, 24);
      if (rand > 0.8) {
        pCtx.fillStyle = "rgba(253, 230, 188, 0.2)";
        pCtx.fillRect(c * 64 + 8, ry + 26, 48, 14);
      }
      // Vertical stone pilaster pier
      pCtx.fillStyle = "#aeb3ba";
      pCtx.fillRect(c * 64, ry, 7, 64);
    }
    pCtx.strokeStyle = "rgba(15, 23, 42, 0.25)";
    pCtx.lineWidth = 2;
    pCtx.strokeRect(0, ry, 512, 64);
  }
  const precastFacadeTex = new THREE.CanvasTexture(pCanvas);
  precastFacadeTex.colorSpace = THREE.SRGBColorSpace;
  precastFacadeTex.wrapS = THREE.RepeatWrapping;
  precastFacadeTex.wrapT = THREE.RepeatWrapping;
  precastFacadeTex.anisotropy = aniso;

  // 4. Architectural Precast Limestone & Concrete Slab Texture (Albedo + Bump)
  const [cColCanvas, cCtx] = makeCanvas(512, 512);
  const [cBumpCanvas, cbCtx] = makeCanvas(512, 512);
  cCtx.fillStyle = "#7e8690";
  cCtx.fillRect(0, 0, 512, 512);
  cbCtx.fillStyle = "#808080";
  cbCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3600; i++) {
    const x = seededRand(i * 1.9) * 512;
    const y = seededRand(i * 3.3) * 512;
    const v = 110 + Math.floor(seededRand(i * 5.7) * 32);
    cCtx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    cCtx.fillRect(x, y, 2.5, 2.5);
    const bv = 112 + Math.floor(seededRand(i * 7.1) * 36);
    cbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    cbCtx.fillRect(x, y, 2, 2);
  }
  cCtx.strokeStyle = "rgba(15, 23, 42, 0.32)";
  cCtx.lineWidth = 2;
  cbCtx.strokeStyle = "#484848";
  cbCtx.lineWidth = 3;
  for (let k = 128; k < 512; k += 128) {
    cCtx.beginPath();
    cCtx.moveTo(k, 0);
    cCtx.lineTo(k, 512);
    cCtx.moveTo(0, k);
    cCtx.lineTo(512, k);
    cCtx.stroke();
    cbCtx.beginPath();
    cbCtx.moveTo(k, 0);
    cbCtx.lineTo(k, 512);
    cbCtx.moveTo(0, k);
    cbCtx.lineTo(512, k);
    cbCtx.stroke();
  }
  const concreteColorTex = new THREE.CanvasTexture(cColCanvas);
  concreteColorTex.colorSpace = THREE.SRGBColorSpace;
  concreteColorTex.wrapS = THREE.RepeatWrapping;
  concreteColorTex.wrapT = THREE.RepeatWrapping;
  concreteColorTex.anisotropy = aniso;

  const concreteBumpTex = new THREE.CanvasTexture(cBumpCanvas);
  concreteBumpTex.colorSpace = THREE.NoColorSpace;
  concreteBumpTex.wrapS = THREE.RepeatWrapping;
  concreteBumpTex.wrapT = THREE.RepeatWrapping;
  concreteBumpTex.anisotropy = aniso;

  // 5. Brushed Galvanized Steel Louvered Industrial Cabinet Panel
  const [mCanvas, mCtx] = makeCanvas(256, 256);
  mCtx.fillStyle = "#94a3b8";
  mCtx.fillRect(0, 0, 256, 256);
  mCtx.strokeStyle = "#334155";
  mCtx.lineWidth = 4;
  mCtx.strokeRect(8, 8, 240, 240);
  mCtx.beginPath();
  mCtx.moveTo(128, 12);
  mCtx.lineTo(128, 244);
  mCtx.stroke();
  mCtx.fillStyle = "#1e293b";
  for (let ly = 36; ly < 110; ly += 10) {
    mCtx.fillRect(26, ly, 84, 4);
    mCtx.fillRect(146, ly, 84, 4);
  }
  mCtx.fillStyle = "#d97706";
  mCtx.fillRect(26, 210, 44, 14);
  const metalPanelTex = new THREE.CanvasTexture(mCanvas);
  metalPanelTex.colorSpace = THREE.SRGBColorSpace;
  metalPanelTex.anisotropy = aniso;

  // 6. Rooftop Helipad Pad Marking Texture
  const [hCanvas, hCtx] = makeCanvas(256, 256);
  hCtx.fillStyle = "#3b434f";
  hCtx.fillRect(0, 0, 256, 256);
  hCtx.strokeStyle = "#eab308";
  hCtx.lineWidth = 10;
  hCtx.beginPath();
  hCtx.arc(128, 128, 92, 0, Math.PI * 2);
  hCtx.stroke();
  hCtx.strokeStyle = "rgba(241, 245, 249, 0.85)";
  hCtx.lineWidth = 12;
  hCtx.beginPath();
  hCtx.moveTo(92, 74);
  hCtx.lineTo(92, 182);
  hCtx.moveTo(164, 74);
  hCtx.lineTo(164, 182);
  hCtx.moveTo(92, 128);
  hCtx.lineTo(164, 128);
  hCtx.stroke();
  const helipadTex = new THREE.CanvasTexture(hCanvas);
  helipadTex.colorSpace = THREE.SRGBColorSpace;
  helipadTex.anisotropy = aniso;

  // 7. Soft Radial Ground Contact Shadow
  const [csCanvas, csCtx] = makeCanvas(128, 128);
  const grad = csCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, "rgba(2, 6, 16, 0.72)");
  grad.addColorStop(0.55, "rgba(2, 6, 16, 0.34)");
  grad.addColorStop(1, "rgba(2, 6, 16, 0.0)");
  csCtx.fillStyle = grad;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadowTex = new THREE.CanvasTexture(csCanvas);
  contactShadowTex.colorSpace = THREE.SRGBColorSpace;

  // 8. Cast-Iron Street Manhole Inspection Hatch Texture
  const [mhCanvas, mhCtx] = makeCanvas(128, 128);
  mhCtx.clearRect(0, 0, 128, 128);
  mhCtx.fillStyle = "#334155";
  mhCtx.beginPath();
  mhCtx.arc(64, 64, 58, 0, Math.PI * 2);
  mhCtx.fill();
  mhCtx.strokeStyle = "#94a3b8";
  mhCtx.lineWidth = 4;
  mhCtx.stroke();
  mhCtx.strokeStyle = "#1e293b";
  mhCtx.lineWidth = 2;
  mhCtx.beginPath();
  mhCtx.arc(64, 64, 40, 0, Math.PI * 2);
  mhCtx.arc(64, 64, 22, 0, Math.PI * 2);
  mhCtx.moveTo(14, 64);
  mhCtx.lineTo(114, 64);
  mhCtx.moveTo(64, 14);
  mhCtx.lineTo(64, 114);
  mhCtx.stroke();
  const manholeTex = new THREE.CanvasTexture(mhCanvas);
  manholeTex.colorSpace = THREE.SRGBColorSpace;

  return {
    terrainColorTex,
    terrainBumpTex,
    soilStrataTex,
    soilBumpTex,
    facadeColorTex,
    facadeRoughnessTex,
    precastFacadeTex,
    concreteColorTex,
    concreteBumpTex,
    metalPanelTex,
    helipadTex,
    contactShadowTex,
    manholeTex,
    all: [
      terrainColorTex,
      terrainBumpTex,
      soilStrataTex,
      soilBumpTex,
      facadeColorTex,
      facadeRoughnessTex,
      precastFacadeTex,
      concreteColorTex,
      concreteBumpTex,
      metalPanelTex,
      helipadTex,
      contactShadowTex,
      manholeTex,
    ],
  };
}

/**
 * Builds the 4-sided geological embankment cutaway wall hugging the exact
 * displaced perimeter of `computeTerrainHeightAt(x, z)`.
 */
export function buildGeologicalSkirtGeometry(
  extent: number,
  segmentsPerSide = 44,
  bottomY = -0.34
): THREE.BufferGeometry {
  const half = extent / 2;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const sides: Array<{ start: [number, number]; end: [number, number] }> = [
    { start: [-half, half], end: [half, half] },
    { start: [half, half], end: [half, -half] },
    { start: [half, -half], end: [-half, -half] },
    { start: [-half, -half], end: [-half, half] },
  ];

  let vOffset = 0;
  for (const side of sides) {
    for (let i = 0; i <= segmentsPerSide; i++) {
      const t = i / segmentsPerSide;
      const x = side.start[0] + (side.end[0] - side.start[0]) * t;
      const z = side.start[1] + (side.end[1] - side.start[1]) * t;
      const topY = computeTerrainHeightAt(x, z);

      positions.push(x, topY, z);
      uvs.push(t, 1);

      positions.push(x, bottomY, z);
      uvs.push(t, 0);

      if (i < segmentsPerSide) {
        const a = vOffset + i * 2;
        const b = vOffset + i * 2 + 1;
        const c = vOffset + (i + 1) * 2;
        const d = vOffset + (i + 1) * 2 + 1;
        indices.push(a, b, c, c, b, d);
      }
    }
    vOffset += (segmentsPerSide + 1) * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an articulated 6-12 part realistic BIM utility chamber for Power, Water, or Fiber SCADA.
 */
export function buildRealisticNodeAssembly(
  node: NetworkNode,
  accentHex: string,
  textures: ProceduralTextureBundle
) {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const accent = new THREE.Color(accentHex);

  const shadowGeo = new THREE.PlaneGeometry(1.42, 1.42);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.position.y = 0.016;
  group.add(shadowDisc);
  geometries.push(shadowGeo);
  materials.push(shadowMat);

  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    map: textures.concreteColorTex,
    bumpMap: textures.concreteBumpTex,
    bumpScale: 0.02,
    roughness: 0.88,
    metalness: 0.05,
  });
  const cabinetMat = new THREE.MeshStandardMaterial({
    color: 0xdbe4ee,
    map: textures.metalPanelTex,
    roughness: 0.38,
    metalness: 0.65,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.44,
    metalness: 0.72,
  });
  const epoxyPipeMat = new THREE.MeshStandardMaterial({
    color:
      node.stratumId === "water-grid"
        ? 0x0c6b94
        : node.stratumId === "power-grid"
          ? 0x334155
          : 0x4c1d95,
    roughness: 0.36,
    metalness: 0.44,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.32,
    metalness: 0.84,
  });
  const valveWheelMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.42,
    metalness: 0.38,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: accent,
    emissiveIntensity: 0.65,
    roughness: 0.22,
    metalness: 0.15,
  });
  materials.push(
    concreteMat,
    cabinetMat,
    darkSteelMat,
    epoxyPipeMat,
    brassMat,
    valveWheelMat,
    beaconMat
  );

  if (node.stratumId === "power-grid") {
    const plinthGeo = new THREE.BoxGeometry(1.06, 0.12, 0.98);
    const plinth = new THREE.Mesh(plinthGeo, concreteMat);
    plinth.position.y = 0.06;
    group.add(plinth);
    geometries.push(plinthGeo);

    const curbGeo = new THREE.BoxGeometry(1.12, 0.035, 1.04);
    const curb = new THREE.Mesh(curbGeo, darkSteelMat);
    curb.position.y = 0.02;
    group.add(curb);
    geometries.push(curbGeo);

    const isSource = node.role === "source";
    const tankW = isSource ? 0.66 : 0.52;
    const tankH = isSource ? 0.48 : 0.38;
    const tankD = isSource ? 0.56 : 0.44;
    const tankGeo = new THREE.BoxGeometry(tankW, tankH, tankD);
    const tank = new THREE.Mesh(tankGeo, cabinetMat);
    tank.position.y = 0.12 + tankH * 0.5;
    group.add(tank);
    geometries.push(tankGeo);

    const finGeo = new THREE.BoxGeometry(0.08, tankH * 0.74, 0.035);
    geometries.push(finGeo);
    for (const side of [-1, 1]) {
      for (let f = -1; f <= 1; f++) {
        const fin = new THREE.Mesh(finGeo, darkSteelMat);
        fin.position.set(
          side * (tankW * 0.5 + 0.045),
          0.12 + tankH * 0.48,
          f * (tankD * 0.28)
        );
        group.add(fin);
      }
    }

    const consGeo = new THREE.CylinderGeometry(0.085, 0.085, tankW * 0.62, 12);
    consGeo.rotateZ(Math.PI / 2);
    const cons = new THREE.Mesh(consGeo, darkSteelMat);
    cons.position.set(0, 0.12 + tankH + 0.14, -tankD * 0.22);
    group.add(cons);
    geometries.push(consGeo);

    const bushBodyGeo = new THREE.CylinderGeometry(0.038, 0.055, 0.22, 10);
    const shedGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.022, 10);
    const tipGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.05, 8);
    geometries.push(bushBodyGeo, shedGeo, tipGeo);
    const bushXs = isSource ? [-0.2, 0, 0.2] : [-0.12, 0.12];
    for (const bx of bushXs) {
      const bush = new THREE.Mesh(bushBodyGeo, beaconMat);
      bush.position.set(bx, 0.12 + tankH + 0.11, 0.08);
      group.add(bush);
      const shed = new THREE.Mesh(shedGeo, cabinetMat);
      shed.position.set(bx, 0.12 + tankH + 0.13, 0.08);
      group.add(shed);
      const tip = new THREE.Mesh(tipGeo, brassMat);
      tip.position.set(bx, 0.12 + tankH + 0.23, 0.08);
      group.add(tip);
    }

    const bolGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8);
    geometries.push(bolGeo);
    for (const [bx, bz] of [
      [-0.46, 0.42],
      [0.46, 0.42],
      [-0.46, -0.42],
      [0.46, -0.42],
    ]) {
      const bol = new THREE.Mesh(bolGeo, brassMat);
      bol.position.set(bx, 0.12 + 0.11, bz);
      group.add(bol);
    }
  } else if (node.stratumId === "water-grid") {
    const pitGeo = new THREE.CylinderGeometry(0.5, 0.56, 0.12, 8);
    const pit = new THREE.Mesh(pitGeo, concreteMat);
    pit.position.y = 0.06;
    group.add(pit);
    geometries.push(pitGeo);

    const rimGeo = new THREE.CylinderGeometry(0.42, 0.45, 0.035, 16);
    const rim = new THREE.Mesh(rimGeo, darkSteelMat);
    rim.position.y = 0.135;
    group.add(rim);
    geometries.push(rimGeo);

    const barrelR = node.role === "source" ? 0.28 : 0.2;
    const barrelH = node.role === "source" ? 0.34 : 0.26;
    const barrelGeo = new THREE.CylinderGeometry(barrelR, barrelR * 1.06, barrelH, 16);
    const barrel = new THREE.Mesh(barrelGeo, epoxyPipeMat);
    barrel.position.y = 0.15 + barrelH * 0.5;
    group.add(barrel);
    geometries.push(barrelGeo);

    const neckGeo = new THREE.CylinderGeometry(0.12, 0.12, barrelR * 2.5, 12);
    neckGeo.rotateZ(Math.PI / 2);
    const neck = new THREE.Mesh(neckGeo, epoxyPipeMat);
    neck.position.y = 0.24;
    group.add(neck);
    geometries.push(neckGeo);

    const flangeGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.04, 12);
    flangeGeo.rotateZ(Math.PI / 2);
    geometries.push(flangeGeo);
    for (const fx of [-barrelR * 1.25, barrelR * 1.25]) {
      const flange = new THREE.Mesh(flangeGeo, darkSteelMat);
      flange.position.set(fx, 0.24, 0);
      group.add(flange);
    }

    const bonnetGeo = new THREE.CylinderGeometry(0.11, barrelR * 0.72, 0.13, 12);
    const bonnet = new THREE.Mesh(bonnetGeo, darkSteelMat);
    bonnet.position.y = 0.15 + barrelH + 0.065;
    group.add(bonnet);
    geometries.push(bonnetGeo);

    const stemGeo = new THREE.CylinderGeometry(0.032, 0.038, 0.2, 10);
    const stem = new THREE.Mesh(stemGeo, brassMat);
    stem.position.y = 0.15 + barrelH + 0.19;
    group.add(stem);
    geometries.push(stemGeo);

    const wheelGeo = new THREE.TorusGeometry(0.21, 0.032, 8, 20);
    const wheel = new THREE.Mesh(wheelGeo, valveWheelMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.y = 0.15 + barrelH + 0.29;
    group.add(wheel);
    geometries.push(wheelGeo);

    const spokeGeo = new THREE.BoxGeometry(0.4, 0.022, 0.026);
    geometries.push(spokeGeo);
    for (const rotY of [0, Math.PI / 2]) {
      const spoke = new THREE.Mesh(spokeGeo, valveWheelMat);
      spoke.rotation.y = rotY;
      spoke.position.y = 0.15 + barrelH + 0.29;
      group.add(spoke);
    }

    const puckGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.04, 10);
    const puck = new THREE.Mesh(puckGeo, beaconMat);
    puck.position.set(0.3, 0.16, 0.24);
    group.add(puck);
    geometries.push(puckGeo);
  } else {
    const baseGeo = new THREE.BoxGeometry(0.84, 0.1, 0.84);
    const base = new THREE.Mesh(baseGeo, concreteMat);
    base.position.y = 0.05;
    group.add(base);
    geometries.push(baseGeo);

    const cabH = node.role === "source" ? 0.52 : 0.4;
    const cabGeo = new THREE.BoxGeometry(0.48, cabH, 0.36);
    const cab = new THREE.Mesh(cabGeo, cabinetMat);
    cab.position.set(-0.08, 0.1 + cabH * 0.5, 0);
    group.add(cab);
    geometries.push(cabGeo);

    const hoodGeo = new THREE.BoxGeometry(0.52, 0.045, 0.42);
    const hood = new THREE.Mesh(hoodGeo, darkSteelMat);
    hood.position.set(-0.08, 0.1 + cabH + 0.02, 0.02);
    group.add(hood);
    geometries.push(hoodGeo);

    const spliceGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.32, 14);
    const splice = new THREE.Mesh(spliceGeo, epoxyPipeMat);
    splice.position.set(0.24, 0.1 + 0.16, 0.06);
    group.add(splice);
    geometries.push(spliceGeo);

    const capGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.035, 14);
    const cap = new THREE.Mesh(capGeo, darkSteelMat);
    cap.position.set(0.24, 0.1 + 0.31, 0.06);
    group.add(cap);
    geometries.push(capGeo);

    const mastGeo = new THREE.CylinderGeometry(0.02, 0.032, 0.34, 8);
    const mast = new THREE.Mesh(mastGeo, darkSteelMat);
    mast.position.set(-0.08, 0.1 + cabH + 0.21, -0.05);
    group.add(mast);
    geometries.push(mastGeo);

    const tipGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.08, 10);
    const tip = new THREE.Mesh(tipGeo, beaconMat);
    tip.position.set(-0.08, 0.1 + cabH + 0.4, -0.05);
    group.add(tip);
    geometries.push(tipGeo);
  }

  const ringGeo = new THREE.RingGeometry(0.62, 0.68, 36);
  const ringMat = new THREE.MeshBasicMaterial({
    color: accent,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.45,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    depthWrite: false,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = 0.022;
  group.add(ringMesh);
  geometries.push(ringGeo);
  materials.push(ringMat);

  const hitGeo = new THREE.SphereGeometry(0.9, 10, 10);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.position.y = 0.38;
  hitMesh.layers.set(1);
  hitMesh.userData = { nodeId: node.id };
  group.add(hitMesh);
  geometries.push(hitGeo);
  materials.push(hitMat);

  return { group, hitMesh, beaconMat, ringMesh, ringMat, geometries, materials };
}

/**
 * Builds realistic multi-tier urban architecture with colonnade lobbies, canopy awnings,
 * external anodized fins, rooftop mechanical/chiller skids, helipad, organic multi-lobe trees,
 * cantilevered boulevard streetlights, 4-way traffic signal gantries, and service/survey vehicles.
 */
export function buildRealisticUrbanDistrict(
  surfaceGroup: THREE.Group,
  textures: ProceduralTextureBundle,
  isSoftwareGl: boolean,
  disposableGeometries: THREE.BufferGeometry[],
  disposableMaterials: THREE.Material[]
) {
  const limestoneMat = new THREE.MeshStandardMaterial({
    map: textures.concreteColorTex,
    bumpMap: textures.concreteBumpTex,
    bumpScale: 0.018,
    roughness: 0.86,
    metalness: 0.05,
  });
  const glassTowerMat = new THREE.MeshStandardMaterial({
    color: 0xdbe4ee,
    map: textures.facadeColorTex,
    roughnessMap: textures.facadeRoughnessTex,
    roughness: 0.42,
    metalness: 0.72,
    envMapIntensity: 1.25,
  });
  const precastTowerMat = new THREE.MeshStandardMaterial({
    color: 0xe6e4de,
    map: textures.precastFacadeTex,
    bumpMap: textures.concreteBumpTex,
    bumpScale: 0.012,
    roughness: 0.68,
    metalness: 0.22,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x26303d,
    roughness: 0.48,
    metalness: 0.62,
  });
  const lobbyGlassMat = new THREE.MeshStandardMaterial({
    color: 0x33475b,
    emissive: 0xd9a05b,
    emissiveIntensity: 0.12,
    roughness: 0.18,
    metalness: 0.78,
  });
  const chillerMat = new THREE.MeshStandardMaterial({
    color: 0x6c7886,
    map: textures.metalPanelTex,
    roughness: 0.44,
    metalness: 0.64,
  });
  const helipadMat = new THREE.MeshStandardMaterial({
    map: textures.helipadTex,
    roughness: 0.85,
    metalness: 0.08,
  });
  const beaconRedMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowTex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  disposableMaterials.push(
    limestoneMat,
    glassTowerMat,
    precastTowerMat,
    darkTrimMat,
    lobbyGlassMat,
    chillerMat,
    helipadMat,
    beaconRedMat,
    contactShadowMat
  );

  const boxUnitGeo = new THREE.BoxGeometry(1, 1, 1);
  boxUnitGeo.translate(0, 0.5, 0);
  const cylUnitGeo = new THREE.CylinderGeometry(0.5, 0.515, 1, 24);
  cylUnitGeo.translate(0, 0.5, 0);
  const ringDiscGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.025, 22);
  const planeUnitGeo = new THREE.PlaneGeometry(1, 1);
  planeUnitGeo.rotateX(-Math.PI / 2);
  const mastCylGeo = new THREE.CylinderGeometry(0.014, 0.024, 1, 8);
  mastCylGeo.translate(0, 0.5, 0);
  const hvacFanGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.04, 12);
  disposableGeometries.push(
    boxUnitGeo,
    cylUnitGeo,
    ringDiscGeo,
    planeUnitGeo,
    mastCylGeo,
    hvacFanGeo
  );

  const minCornerHeight = (x: number, z: number, sx: number, sz: number) => {
    const hx = sx * 0.5;
    const hz = sz * 0.5;
    return Math.min(
      computeTerrainHeightAt(x - hx, z - hz),
      computeTerrainHeightAt(x + hx, z - hz),
      computeTerrainHeightAt(x - hx, z + hz),
      computeTerrainHeightAt(x + hx, z + hz)
    );
  };

  for (const b of URBAN_BUILDINGS) {
    const bGroup = new THREE.Group();
    const minY = minCornerHeight(b.x, b.z, b.w, b.d);
    const centerY = computeTerrainHeightAt(b.x, b.z);
    const embed = 0.24;
    const podiumTopY = centerY + b.podiumH;
    const podiumTotalH = Math.max(0.34, podiumTopY - (minY - embed));

    const pMat = limestoneMat.clone();
    pMat.color.setHex(b.limestoneTint);
    disposableMaterials.push(pMat);

    // Subtle soft ground AO shadow under each footprint
    const footShadow = new THREE.Mesh(planeUnitGeo, contactShadowMat);
    footShadow.position.set(0, centerY + 0.01, 0);
    footShadow.scale.set(b.w * 1.45, 1, b.d * 1.45);
    bGroup.add(footShadow);

    // Stepped lower concrete foundation plinth + main travertine podium
    const basePlinth = new THREE.Mesh(boxUnitGeo, darkTrimMat);
    basePlinth.position.set(0, minY - embed, 0);
    basePlinth.scale.set(b.w * 1.04, podiumTotalH * 0.36, b.d * 1.04);
    bGroup.add(basePlinth);

    const podium = new THREE.Mesh(boxUnitGeo, pMat);
    podium.position.set(0, minY - embed + 0.08, 0);
    podium.scale.set(b.w, podiumTotalH - 0.08, b.d);
    podium.castShadow = !isSoftwareGl;
    podium.receiveShadow = !isSoftwareGl;
    bGroup.add(podium);

    // Recessed glazed double-height lobby atrium + cantilevered steel canopy
    const lobby = new THREE.Mesh(boxUnitGeo, lobbyGlassMat);
    lobby.position.set(0, centerY + 0.02, b.d * 0.44);
    lobby.scale.set(b.w * 0.56, b.podiumH * 0.68, b.d * 0.16);
    bGroup.add(lobby);

    const awning = new THREE.Mesh(boxUnitGeo, darkTrimMat);
    awning.position.set(0, centerY + b.podiumH * 0.72, b.d * 0.55);
    awning.scale.set(b.w * 0.62, 0.032, 0.16);
    bGroup.add(awning);

    // Cornice ledge separating podium from curtain wall tower
    const podiumCap = new THREE.Mesh(boxUnitGeo, darkTrimMat);
    podiumCap.position.set(0, podiumTopY - 0.02, 0);
    podiumCap.scale.set(b.w * 1.02, 0.045, b.d * 1.02);
    bGroup.add(podiumCap);

    // Main Curtain-Wall or Precast Architectural Shaft
    const mainW = b.w * 0.78;
    const mainD = b.d * 0.78;
    const shaftMat = b.facadeStyle === "precast" ? precastTowerMat : glassTowerMat;
    const towerMesh = new THREE.Mesh(b.isCylindrical ? cylUnitGeo : boxUnitGeo, shaftMat);
    towerMesh.position.set(0, podiumTopY, 0);
    towerMesh.scale.set(mainW, b.towerH, mainD);
    towerMesh.castShadow = !isSoftwareGl;
    towerMesh.receiveShadow = !isSoftwareGl;
    bGroup.add(towerMesh);

    // External Vertical Architectural Mullion / Pilaster Fins for real geometric relief
    if (!b.isCylindrical) {
      for (const sideZ of [-1, 1]) {
        for (const fracX of [-0.36, -0.12, 0.12, 0.36]) {
          const fin = new THREE.Mesh(boxUnitGeo, darkTrimMat);
          fin.position.set(mainW * fracX, podiumTopY, sideZ * (mainD * 0.5 + 0.012));
          fin.scale.set(0.025, b.towerH, 0.026);
          bGroup.add(fin);
        }
      }
      for (const sideX of [-1, 1]) {
        for (const fracZ of [-0.32, 0, 0.32]) {
          const fin = new THREE.Mesh(boxUnitGeo, darkTrimMat);
          fin.position.set(sideX * (mainW * 0.5 + 0.012), podiumTopY, mainD * fracZ);
          fin.scale.set(0.026, b.towerH, 0.025);
          bGroup.add(fin);
        }
      }
    } else {
      // Cylindrical structural floor-slab shadow collars every 1/3 height
      for (const fracY of [0.33, 0.66]) {
        const ring = new THREE.Mesh(cylUnitGeo, darkTrimMat);
        ring.position.set(0, podiumTopY + b.towerH * fracY, 0);
        ring.scale.set(mainW * 1.03, 0.036, mainD * 1.03);
        bGroup.add(ring);
      }
    }

    let topY = podiumTopY + b.towerH;

    // Stepped Upper Setback Crown + Rooftop Engineering Equipment
    if (b.hasSetback) {
      const upperH = b.towerH * 0.28;
      const offX = b.isCylindrical ? 0 : b.w * 0.04;
      const offZ = b.isCylindrical ? 0 : -b.d * 0.04;
      const upperMesh = new THREE.Mesh(b.isCylindrical ? cylUnitGeo : boxUnitGeo, shaftMat);
      upperMesh.position.set(offX, topY - 0.02, offZ);
      upperMesh.scale.set(mainW * 0.7, upperH, mainD * 0.7);
      upperMesh.castShadow = !isSoftwareGl;
      bGroup.add(upperMesh);
      topY += upperH - 0.02;

      const cap = new THREE.Mesh(b.isCylindrical ? cylUnitGeo : boxUnitGeo, darkTrimMat);
      cap.position.set(offX, topY - 0.01, offZ);
      cap.scale.set(mainW * 0.73, 0.055, mainD * 0.73);
      bGroup.add(cap);

      if (b.hasHelipad) {
        const pad = new THREE.Mesh(ringDiscGeo, helipadMat);
        pad.position.set(offX, topY + 0.048, offZ);
        pad.scale.set(mainW * 0.58, 1, mainD * 0.58);
        bGroup.add(pad);
      } else {
        // Louvered chiller penthouse + rooftop HVAC exhaust fans
        const mech = new THREE.Mesh(boxUnitGeo, chillerMat);
        mech.position.set(offX + 0.06, topY + 0.04, offZ - 0.05);
        mech.scale.set(mainW * 0.34, 0.12, mainD * 0.28);
        bGroup.add(mech);

        const fan = new THREE.Mesh(hvacFanGeo, darkTrimMat);
        fan.position.set(offX - 0.1, topY + 0.05, offZ + 0.08);
        bGroup.add(fan);
      }

      if (b.hasSpire) {
        const spire = new THREE.Mesh(mastCylGeo, chillerMat);
        spire.position.set(offX, topY + 0.04, offZ);
        spire.scale.set(1, 0.42, 1);
        bGroup.add(spire);

        const obsLight = new THREE.Mesh(mastCylGeo, beaconRedMat);
        obsLight.position.set(offX, topY + 0.45, offZ);
        obsLight.scale.set(1.2, 0.045, 1.2);
        bGroup.add(obsLight);
      }
    } else {
      const cap = new THREE.Mesh(boxUnitGeo, darkTrimMat);
      cap.position.set(0, topY - 0.01, 0);
      cap.scale.set(mainW * 1.03, 0.055, mainD * 1.03);
      bGroup.add(cap);

      const stairBulkhead = new THREE.Mesh(boxUnitGeo, chillerMat);
      stairBulkhead.position.set(-mainW * 0.18, topY + 0.04, 0.06);
      stairBulkhead.scale.set(mainW * 0.32, 0.09, mainD * 0.28);
      bGroup.add(stairBulkhead);
    }

    bGroup.position.set(b.x, 0, b.z);
    if (b.rotY) bGroup.rotation.y = b.rotY;
    surfaceGroup.add(bGroup);
  }

  // ------------------------------------------------------------------
  // RAISED GRANITE SIDEWALK APRONS & TREE PLANTER CURBS
  // ------------------------------------------------------------------
  const curbMat = new THREE.MeshStandardMaterial({
    color: 0x828c99,
    map: textures.concreteColorTex,
    roughness: 0.85,
    metalness: 0.06,
  });
  const mulchMat = new THREE.MeshStandardMaterial({
    color: 0x3b2f26,
    roughness: 0.96,
    metalness: 0.02,
  });
  disposableMaterials.push(curbMat, mulchMat);

  // Subtle raised 3D granite corner curb aprons framing the central cross-intersection
  const apronGeo = new THREE.BoxGeometry(0.32, 0.035, 4.6);
  disposableGeometries.push(apronGeo);
  for (const sideSign of [-1, 1]) {
    for (const segCenter of [-3.9, 3.9]) {
      const gy1 = computeTerrainHeightAt(segCenter, sideSign * 0.94);
      const swH = new THREE.Mesh(apronGeo, curbMat);
      swH.rotation.y = Math.PI / 2;
      swH.position.set(segCenter, gy1 + 0.01, sideSign * 0.94);
      surfaceGroup.add(swH);

      const gy2 = computeTerrainHeightAt(sideSign * 0.94, segCenter);
      const swV = new THREE.Mesh(apronGeo, curbMat);
      swV.position.set(sideSign * 0.94, gy2 + 0.01, segCenter);
      surfaceGroup.add(swV);
    }
  }

  // ------------------------------------------------------------------
  // ORGANIC COMPOSITE MULTI-CANOPY TREES (Tapered trunks, branches, 5-6 overlapping foliage lobes)
  // ------------------------------------------------------------------
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x4f3e2e,
    roughness: 0.94,
    metalness: 0.02,
  });
  const leafPalette = [0x3b593c, 0x466644, 0x324d36, 0x4d6b47];
  const leafMats = leafPalette.map(
    (col) =>
      new THREE.MeshStandardMaterial({
        color: col,
        roughness: 0.9,
        metalness: 0.02,
      })
  );
  disposableMaterials.push(trunkMat, ...leafMats);

  const trunkGeo = new THREE.CylinderGeometry(0.02, 0.042, 0.25, 7);
  trunkGeo.translate(0, 0.125, 0);
  const limbGeo = new THREE.CylinderGeometry(0.011, 0.02, 0.15, 6);
  limbGeo.translate(0, 0.075, 0);
  const foliageGeo = new THREE.IcosahedronGeometry(0.125, 1);
  const planterGeo = new THREE.BoxGeometry(0.28, 0.06, 0.28);
  const soilBedGeo = new THREE.BoxGeometry(0.22, 0.068, 0.22);
  disposableGeometries.push(trunkGeo, limbGeo, foliageGeo, planterGeo, soilBedGeo);

  for (const t of URBAN_TREES) {
    const gy = computeTerrainHeightAt(t.x, t.z);
    const tGroup = new THREE.Group();
    tGroup.position.set(t.x, gy - 0.02, t.z);

    // Soft tree contact shadow
    const sh = new THREE.Mesh(planeUnitGeo, contactShadowMat);
    sh.position.y = 0.026;
    sh.scale.set(0.48 * t.scale, 1, 0.48 * t.scale);
    tGroup.add(sh);

    if (t.inPlanterBox) {
      const box = new THREE.Mesh(planterGeo, curbMat);
      box.position.y = 0.03;
      const bed = new THREE.Mesh(soilBedGeo, mulchMat);
      bed.position.y = 0.032;
      tGroup.add(box, bed);
    }

    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.scale.setScalar(t.scale);
    trunk.rotation.z = (seededRand(t.seed) - 0.5) * 0.08;
    trunk.castShadow = !isSoftwareGl;
    tGroup.add(trunk);

    // Two diverging angled upper limbs
    for (let b = 0; b < 2; b++) {
      const limb = new THREE.Mesh(limbGeo, trunkMat);
      const ang = t.seed * 0.7 + b * Math.PI * 0.85;
      limb.position.set(0, 0.18 * t.scale, 0);
      limb.rotation.set(Math.cos(ang) * 0.48, ang, Math.sin(ang) * 0.48);
      limb.scale.setScalar(t.scale);
      tGroup.add(limb);
    }

    // 6 Asymmetric organic foliage sub-clusters (never a single geometric sphere!)
    const lobeOffsets: [number, number, number, number][] = [
      [0, 0.34, 0, 1.12],
      [0.08, 0.29, 0.06, 0.86],
      [-0.08, 0.3, -0.05, 0.88],
      [0.05, 0.27, -0.08, 0.78],
      [-0.07, 0.27, 0.08, 0.8],
      [0.02, 0.39, 0.02, 0.74],
    ];
    lobeOffsets.forEach(([ox, oy, oz, sc], idx) => {
      const leafMat = leafMats[(t.seed + idx) % leafMats.length];
      const lobe = new THREE.Mesh(foliageGeo, leafMat);
      const jx = (seededRand(t.seed + idx * 7) - 0.5) * 0.03;
      const jz = (seededRand(t.seed + idx * 13) - 0.5) * 0.03;
      lobe.position.set((ox + jx) * t.scale, oy * t.scale, (oz + jz) * t.scale);
      lobe.scale.set(
        sc * t.scale * (0.95 + seededRand(t.seed + idx) * 0.2),
        sc * t.scale * 0.84,
        sc * t.scale * (0.95 + seededRand(t.seed + idx * 3) * 0.2)
      );
      lobe.rotation.set(idx * 0.5, t.seed + idx * 0.8, 0);
      lobe.castShadow = !isSoftwareGl;
      tGroup.add(lobe);
    });

    surfaceGroup.add(tGroup);
  }

  // ------------------------------------------------------------------
  // CANTILEVERED BOULEVARD STREETLIGHTS + 4-CORNER TRAFFIC SIGNAL GANTRIES
  // ------------------------------------------------------------------
  const poleMat = new THREE.MeshStandardMaterial({
    color: 0x6c7989,
    roughness: 0.34,
    metalness: 0.78,
  });
  const signalDarkMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.42,
    metalness: 0.68,
  });
  const lampHeadMat = new THREE.MeshStandardMaterial({
    color: 0xfff7ed,
    emissive: 0xfde68a,
    emissiveIntensity: 0.72,
    roughness: 0.2,
  });
  const greenSigMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x16a34a,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const amberSigMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.5,
    roughness: 0.2,
  });
  const redSigMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });
  disposableMaterials.push(poleMat, signalDarkMat, lampHeadMat, greenSigMat, amberSigMat, redSigMat);

  const lBaseGeo = new THREE.CylinderGeometry(0.032, 0.042, 0.07, 8);
  const lPoleGeo = new THREE.CylinderGeometry(0.015, 0.023, 0.56, 8);
  lPoleGeo.translate(0, 0.28, 0);
  const lArmGeo = new THREE.BoxGeometry(0.022, 0.02, 0.22);
  const lLampGeo = new THREE.BoxGeometry(0.052, 0.02, 0.11);
  disposableGeometries.push(lBaseGeo, lPoleGeo, lArmGeo, lLampGeo);

  const lampSpots: [number, number, number][] = [
    [-3.45, -0.94, 0],
    [-1.75, -0.94, 0],
    [1.75, 0.94, Math.PI],
    [3.45, 0.94, Math.PI],
    [-0.94, 1.75, Math.PI / 2],
    [-0.94, -3.35, Math.PI / 2],
    [0.94, -1.75, -Math.PI / 2],
    [0.94, 3.35, -Math.PI / 2],
  ];
  for (const [lx, lz, rot] of lampSpots) {
    const gy = computeTerrainHeightAt(lx, lz);
    const lGroup = new THREE.Group();
    lGroup.position.set(lx, gy - 0.01, lz);
    lGroup.rotation.y = rot;

    const base = new THREE.Mesh(lBaseGeo, signalDarkMat);
    base.position.y = 0.035;
    const pole = new THREE.Mesh(lPoleGeo, poleMat);
    const arm = new THREE.Mesh(lArmGeo, poleMat);
    arm.position.set(0, 0.54, 0.1);
    arm.rotation.x = -0.14;
    const housing = new THREE.Mesh(lLampGeo, signalDarkMat);
    housing.position.set(0, 0.555, 0.2);
    const lens = new THREE.Mesh(lLampGeo, lampHeadMat);
    lens.position.set(0, 0.542, 0.2);
    lens.scale.set(0.84, 0.45, 0.82);

    lGroup.add(base, pole, arm, housing, lens);
    surfaceGroup.add(lGroup);
  }

  // 4-Corner Intersection Traffic Signal Mast-Arm Gantries
  const sigMastGeo = new THREE.CylinderGeometry(0.02, 0.028, 0.48, 8);
  sigMastGeo.translate(0, 0.24, 0);
  const sigBoomGeo = new THREE.CylinderGeometry(0.014, 0.018, 0.46, 8);
  sigBoomGeo.rotateZ(Math.PI / 2);
  const sigBoxGeo = new THREE.BoxGeometry(0.045, 0.11, 0.045);
  const sigLedGeo = new THREE.BoxGeometry(0.022, 0.022, 0.05);
  disposableGeometries.push(sigMastGeo, sigBoomGeo, sigBoxGeo, sigLedGeo);

  const signalCorners: [number, number, number, boolean][] = [
    [-0.96, -0.96, 0, true],
    [0.96, 0.96, Math.PI, true],
    [0.96, -0.96, -Math.PI / 2, false],
    [-0.96, 0.96, Math.PI / 2, false],
  ];
  for (const [sx, sz, rot, ewGreen] of signalCorners) {
    const gy = computeTerrainHeightAt(sx, sz);
    const sg = new THREE.Group();
    sg.position.set(sx, gy - 0.01, sz);
    sg.rotation.y = rot;

    const mast = new THREE.Mesh(sigMastGeo, signalDarkMat);
    const boom = new THREE.Mesh(sigBoomGeo, signalDarkMat);
    boom.position.set(0.22, 0.45, 0);

    const headBox = new THREE.Mesh(sigBoxGeo, signalDarkMat);
    headBox.position.set(0.36, 0.41, 0);

    const ledTop = new THREE.Mesh(sigLedGeo, ewGreen ? redSigMat : amberSigMat);
    ledTop.position.set(0.36, 0.44, 0);
    const ledBot = new THREE.Mesh(sigLedGeo, ewGreen ? greenSigMat : redSigMat);
    ledBot.position.set(0.36, 0.38, 0);

    sg.add(mast, boom, headBox, ledTop, ledBot);
    surfaceGroup.add(sg);
  }

  // ------------------------------------------------------------------
  // REALISTIC COMPOSITE VEHICLES & MOBILE GNSS/LIDAR SURVEY VAN
  // ------------------------------------------------------------------
  const wheelGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.028, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.032, 10);
  rimGeo.rotateZ(Math.PI / 2);
  const chassisGeo = new THREE.BoxGeometry(0.18, 0.072, 0.38);
  const cabinGeo = new THREE.BoxGeometry(0.155, 0.068, 0.21);
  const windshieldGeo = new THREE.BoxGeometry(0.158, 0.056, 0.22);
  const lidarRackGeo = new THREE.BoxGeometry(0.13, 0.018, 0.14);
  const lidarPuckGeo = new THREE.CylinderGeometry(0.028, 0.032, 0.036, 12);
  const headlampGeo = new THREE.BoxGeometry(0.035, 0.016, 0.016);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9, metalness: 0.05 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.85 });
  const windMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.12, metalness: 0.85 });
  const fleetWhiteMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.28 });
  const silverCarMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.72 });
  const slateCarMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.68 });
  const utilityAmberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.6,
    roughness: 0.25,
  });
  const headLightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 0.5,
  });
  disposableGeometries.push(
    wheelGeo,
    rimGeo,
    chassisGeo,
    cabinGeo,
    windshieldGeo,
    lidarRackGeo,
    lidarPuckGeo,
    headlampGeo
  );
  disposableMaterials.push(
    tireMat,
    rimMat,
    windMat,
    fleetWhiteMat,
    silverCarMat,
    slateCarMat,
    utilityAmberMat,
    headLightMat
  );

  for (const v of URBAN_VEHICLES) {
    const gy = computeTerrainHeightAt(v.x, v.z);
    const vGroup = new THREE.Group();
    vGroup.position.set(v.x, gy + 0.004, v.z);
    vGroup.rotation.y = v.rotY;
    vGroup.userData.traffic = { originX: v.x, originZ: v.z, heading: v.rotY, parked: v.kind === "utility-truck" };

    const shadow = new THREE.Mesh(planeUnitGeo, contactShadowMat);
    shadow.position.y = 0.008;
    shadow.scale.set(0.28, 1, 0.5);
    vGroup.add(shadow);

    const isVan = v.kind === "lidar-van" || v.kind === "utility-truck";
    const bodyMat =
      v.kind === "lidar-van" || v.kind === "utility-truck"
        ? fleetWhiteMat
        : v.kind === "sedan-silver"
          ? silverCarMat
          : slateCarMat;

    // 4 wheels + rims
    for (const [wx, wz] of [
      [-0.088, 0.115],
      [0.088, 0.115],
      [-0.088, -0.115],
      [0.088, -0.115],
    ]) {
      const tire = new THREE.Mesh(wheelGeo, tireMat);
      tire.position.set(wx, 0.042, wz);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.position.set(wx, 0.042, wz);
      vGroup.add(tire, rim);
    }

    const body = new THREE.Mesh(chassisGeo, bodyMat);
    body.position.y = 0.072;
    body.scale.set(1, isVan ? 1.25 : 0.9, isVan ? 1.08 : 0.96);
    body.castShadow = !isSoftwareGl;
    vGroup.add(body);

    const cabin = new THREE.Mesh(cabinGeo, bodyMat);
    cabin.position.set(0, isVan ? 0.138 : 0.118, isVan ? -0.025 : -0.015);
    cabin.scale.set(1, isVan ? 1.15 : 0.82, isVan ? 1.28 : 0.9);
    vGroup.add(cabin);

    const glass = new THREE.Mesh(windshieldGeo, windMat);
    glass.position.set(0, isVan ? 0.132 : 0.116, isVan ? 0.025 : -0.01);
    glass.scale.set(1, isVan ? 0.78 : 0.72, isVan ? 0.85 : 0.88);
    vGroup.add(glass);

    // Front headlights
    for (const hx of [-0.058, 0.058]) {
      const hl = new THREE.Mesh(headlampGeo, headLightMat);
      hl.position.set(hx, 0.068, isVan ? 0.205 : 0.184);
      vGroup.add(hl);
    }

    // Specialized GNSS + LiDAR Survey Rig on the mapping van or beacon on utility truck
    if (v.kind === "lidar-van") {
      const rack = new THREE.Mesh(lidarRackGeo, signalDarkMat);
      rack.position.set(0, 0.184, -0.02);
      const puck = new THREE.Mesh(lidarPuckGeo, rimMat);
      puck.position.set(0, 0.208, -0.06);
      const beacon = new THREE.Mesh(lidarPuckGeo, utilityAmberMat);
      beacon.position.set(0, 0.202, 0.04);
      beacon.scale.set(0.7, 0.45, 0.7);
      vGroup.add(rack, puck, beacon);
    } else if (v.kind === "utility-truck") {
      const bar = new THREE.Mesh(lidarRackGeo, utilityAmberMat);
      bar.position.set(0, 0.182, 0.03);
      bar.scale.set(0.85, 0.9, 0.32);
      vGroup.add(bar);
    }

    surfaceGroup.add(vGroup);
  }
}

/**
 * Builds 4 realistic GNSS CORS Geodetic Reference Stations on concrete pads with brass
 * survey benchmarks, protective bollards, NEMA telemetry enclosures, and white choke-ring antennas.
 */
export function buildGnssMonumentStations(
  surfaceGroup: THREE.Group,
  textures: ProceduralTextureBundle,
  disposableGeometries: THREE.BufferGeometry[],
  disposableMaterials: THREE.Material[]
) {
  const padGeo = new THREE.BoxGeometry(0.44, 0.1, 0.44);
  const brassBenchGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.018, 14);
  const mastGeo = new THREE.CylinderGeometry(0.02, 0.028, 0.34, 10);
  mastGeo.translate(0, 0.17, 0);
  const cabinetGeo = new THREE.BoxGeometry(0.14, 0.16, 0.1);
  const groundPlaneGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.016, 18);
  const radomeGeo = new THREE.SphereGeometry(0.088, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const bollardGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.16, 8);

  const concreteMat = new THREE.MeshStandardMaterial({
    map: textures.concreteColorTex,
    color: 0x94a3b8,
    roughness: 0.86,
    metalness: 0.06,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.32,
    metalness: 0.82,
  });
  const cabinetMat = new THREE.MeshStandardMaterial({
    color: 0xdbe4ee,
    map: textures.metalPanelTex,
    roughness: 0.4,
    metalness: 0.6,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.3,
    metalness: 0.85,
  });
  const yellowBollardMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.42,
    metalness: 0.3,
  });
  const radomeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.25,
    metalness: 0.15,
  });

  disposableGeometries.push(
    padGeo,
    brassBenchGeo,
    mastGeo,
    cabinetGeo,
    groundPlaneGeo,
    radomeGeo,
    bollardGeo
  );
  disposableMaterials.push(
    concreteMat,
    steelMat,
    cabinetMat,
    brassMat,
    yellowBollardMat,
    radomeMat
  );

  for (const site of GNSS_MONUMENT_SITES) {
    const gy = computeTerrainHeightAt(site.x, site.z);
    const g = new THREE.Group();
    g.position.set(site.x, gy - 0.03, site.z);
    g.rotation.y = site.rotY;

    const pad = new THREE.Mesh(padGeo, concreteMat);
    pad.position.y = 0.05;
    const bench = new THREE.Mesh(brassBenchGeo, brassMat);
    bench.position.set(0.11, 0.105, 0.11);
    const mast = new THREE.Mesh(mastGeo, steelMat);
    mast.position.set(-0.04, 0.1, -0.04);
    const box = new THREE.Mesh(cabinetGeo, cabinetMat);
    box.position.set(-0.04, 0.22, 0.03);
    const gp = new THREE.Mesh(groundPlaneGeo, brassMat);
    gp.position.set(-0.04, 0.44, -0.04);
    const dome = new THREE.Mesh(radomeGeo, radomeMat);
    dome.position.set(-0.04, 0.445, -0.04);

    g.add(pad, bench, mast, box, gp, dome);

    // 4 protective safety bollards at pad corners
    for (const [bx, bz] of [
      [-0.18, -0.18],
      [0.18, -0.18],
      [-0.18, 0.18],
      [0.18, 0.18],
    ]) {
      const bol = new THREE.Mesh(bollardGeo, yellowBollardMat);
      bol.position.set(bx, 0.15, bz);
      g.add(bol);
    }

    surfaceGroup.add(g);
  }
}

/**
 * Adds flush cast-iron street manhole inspection frames directly above major subsurface
 * utility chambers so vertical plumb shafts tie physically into real road access points.
 */
export function buildSurfaceManholeCovers(
  surfaceGroup: THREE.Group,
  nodes: readonly NetworkNode[],
  textures: ProceduralTextureBundle,
  disposableGeometries: THREE.BufferGeometry[],
  disposableMaterials: THREE.Material[]
) {
  const manholeGeo = new THREE.CylinderGeometry(0.16, 0.18, 0.016, 18);
  const collarGeo = new THREE.RingGeometry(0.16, 0.2, 18);
  collarGeo.rotateX(-Math.PI / 2);

  const manholeMat = new THREE.MeshStandardMaterial({
    map: textures.manholeTex,
    roughness: 0.5,
    metalness: 0.7,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.72,
    metalness: 0.35,
  });

  const placed: { x: number; z: number }[] = [];
  for (const n of nodes) {
    if (placed.some((p) => Math.hypot(p.x - n.x, p.z - n.z) < 0.7)) continue;
    placed.push({ x: n.x, z: n.z });
    const gy = computeTerrainHeightAt(n.x, n.z);
    const lid = new THREE.Mesh(manholeGeo, manholeMat);
    lid.position.set(n.x, gy + 0.008, n.z);
    const ring = new THREE.Mesh(collarGeo, collarMat);
    ring.position.set(n.x, gy + 0.012, n.z);
    surfaceGroup.add(lid, ring);
  }

  disposableGeometries.push(manholeGeo, collarGeo);
  disposableMaterials.push(manholeMat, collarMat);
}

/**
 * Adds tangent-aligned bolted steel pipe flange collars & concrete saddle pipe supports
 * along each subsurface utility spline.
 */
export function addSegmentEngineeringHardware(
  group: THREE.Group,
  curve: THREE.CatmullRomCurve3,
  stratumId: Exclude<StratumId, "surface-grid">,
  tubeRadius: number,
  flangeGeo: THREE.BufferGeometry,
  flangeMat: THREE.Material,
  saddleGeo: THREE.BufferGeometry,
  saddleMat: THREE.Material
) {
  const up = new THREE.Vector3(0, 1, 0);
  const sampleFractions = stratumId === "water-grid" ? [0.22, 0.5, 0.78] : [0.28, 0.72];

  for (const t of sampleFractions) {
    const pos = curve.getPointAt(t);
    const tan = curve.getTangentAt(t).normalize();

    const collar = new THREE.Mesh(flangeGeo, flangeMat);
    collar.position.copy(pos);
    collar.quaternion.setFromUnitVectors(up, tan);
    const rScale = tubeRadius * 1.45;
    collar.scale.set(rScale, 1, rScale);
    group.add(collar);

    const saddle = new THREE.Mesh(saddleGeo, saddleMat);
    saddle.position.set(pos.x, 0.075, pos.z);
    const yaw = Math.atan2(tan.x, tan.z);
    saddle.rotation.y = yaw;
    group.add(saddle);
  }
}

/**
 * Creates a machined BIM stratum deck tray inset slightly inside GRID_EXTENT
 * so collapsed Act 01 hides subsurface structural rims cleanly inside the earth cutaway block.
 */
export function buildSubsurfaceDeckAssembly(
  g: THREE.Group,
  accentHex: string,
  textures: ProceduralTextureBundle,
  disposableGeometries: THREE.BufferGeometry[],
  disposableMaterials: THREE.Material[]
) {
  const insetHalf = GRID_EXTENT / 2 - 0.34; // Nests cleanly inside 7.00 earth block at Act 01
  const traySpan = insetHalf * 2;
  const accentCol = new THREE.Color(accentHex);

  const plateGeo = new THREE.PlaneGeometry(traySpan, traySpan);
  plateGeo.rotateX(-Math.PI / 2);
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0x0e1828,
    map: textures.concreteColorTex,
    roughness: 0.82,
    metalness: 0.18,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const plateMesh = new THREE.Mesh(plateGeo, plateMat);
  g.add(plateMesh);

  // Flush Structural Steel Perimeter Frame
  const railMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.45,
    metalness: 0.72,
  });
  const railLongGeo = new THREE.BoxGeometry(traySpan + 0.08, 0.055, 0.08);
  const railSideGeo = new THREE.BoxGeometry(0.08, 0.055, traySpan + 0.08);

  const railN = new THREE.Mesh(railLongGeo, railMat);
  railN.position.set(0, 0.01, -insetHalf);
  const railS = new THREE.Mesh(railLongGeo, railMat);
  railS.position.set(0, 0.01, insetHalf);
  const railW = new THREE.Mesh(railSideGeo, railMat);
  railW.position.set(-insetHalf, 0.01, 0);
  const railE = new THREE.Mesh(railSideGeo, railMat);
  railE.position.set(insetHalf, 0.01, 0);
  g.add(railN, railS, railW, railE);

  // Flush Corner Gusset Plates
  const cornerTabGeo = new THREE.BoxGeometry(0.18, 0.062, 0.18);
  const cornerTabMat = new THREE.MeshStandardMaterial({
    color: accentCol,
    roughness: 0.4,
    metalness: 0.5,
  });
  for (const [cx, cz] of [
    [-insetHalf + 0.05, -insetHalf + 0.05],
    [insetHalf - 0.05, -insetHalf + 0.05],
    [-insetHalf + 0.05, insetHalf - 0.05],
    [insetHalf - 0.05, insetHalf - 0.05],
  ]) {
    const tab = new THREE.Mesh(cornerTabGeo, cornerTabMat);
    tab.position.set(cx, 0.012, cz);
    g.add(tab);
  }

  // Hairline surveyor reference grid on the deck
  const linePts: number[] = [];
  for (let c = -insetHalf; c <= insetHalf + 0.01; c += traySpan / 4) {
    linePts.push(c, 0.008, -insetHalf, c, 0.008, insetHalf);
    linePts.push(-insetHalf, 0.008, c, insetHalf, 0.008, c);
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePts, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: accentCol,
    transparent: true,
    opacity: 0.22,
  });
  const lineSegs = new THREE.LineSegments(lineGeo, lineMat);
  g.add(lineSegs);

  disposableGeometries.push(plateGeo, railLongGeo, railSideGeo, cornerTabGeo, lineGeo);
  disposableMaterials.push(plateMat, railMat, cornerTabMat, lineMat);

  return { plateMesh, lineSegs };
}

export function buildSegmentPolylineWithTangents(curve: THREE.CatmullRomCurve3, samples = 32) {
  const points: { x: number; y: number; z: number }[] = [];
  const tangents: { x: number; y: number; z: number }[] = [];
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u);
    points.push({ x: p.x, y: p.y, z: p.z });
    tangents.push({ x: t.x, y: t.y, z: t.z });
  }
  return { points, tangents };
}

export type { NetworkSegment };
