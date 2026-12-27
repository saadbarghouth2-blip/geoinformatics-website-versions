import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Crosshair,
  Globe2,
  Layers,
  MapPin,
  Moon,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Satellite,
  SlidersHorizontal,
  Sun,
  Sunrise,
  Users,
  X,
} from "lucide-react";
import {
  DEFAULT_GLOBE_LAYERS,
  GLOBE_CAMERA_PRESETS,
  GLOBE_LAYER_DEFINITIONS,
  GLOBE_RADIUS,
  SATELLITE_MISSIONS,
  SPATIAL_INTEL_SITES,
  SURVEY_DISCIPLINES,
  computeGreatCircleArc,
  computeOrbitRingPoints,
  computeSatelliteState,
  computeSolarDirection,
  computeSolarPhaseAtCoord,
  computeUtmZoneLabel,
  countActiveSpatialLayers,
  createGlobeLayerPreset,
  formatCoordinatePair,
  formatSolarUtcLabel,
  interpolateSphericalOrbit,
  intersectRayGlobeSurface,
  latLonToCartesian,
  type GlobeLayerId,
  type GlobeLayerVisibility,
  type LatLon,
  type SurfaceSolarInspection,
} from "../utils/orbitalGlobe";
import {
  CLUSTER_RESOLUTIONS,
  HEATMAP_METRICS,
  SPATIAL_DEMOGRAPHIC_NODES,
  buildHeatmapImageBuffer,
  computeSpatialClusters,
  evaluateDemographicHeatAtCoord,
  type ClusterResolutionId,
  type DemographicSurfaceReading,
  type HeatmapMetric,
  type HeatmapPalette,
  type SpatialCluster,
} from "../utils/globeOverlays";
import { Link } from "react-router-dom";
import { useScrollStageSync } from "../hooks/useScrollStageSync";
import { ScrollSectionStage, SectionHeader, SectionParallaxBackdrop } from "./ScrollPrimitives";

interface SpatialGlobeViewerProps {
  compact?: boolean;
  standalone?: boolean;
  sectionIndex?: string;
}

type SelectionTarget =
  | { kind: "site"; id: string }
  | { kind: "satellite"; id: string }
  | { kind: "cluster"; id: string };

interface LiveTelemetrySnapshot {
  subSatLatLon: Record<string, LatLon>;
  solarUtcHour: number;
  sunDir: { x: number; y: number; z: number };
  earthRotationY: number;
}

interface SurfaceInspectionPoint {
  coords: LatLon;
  utmZone: string;
  solar: SurfaceSolarInspection;
  demographic: DemographicSurfaceReading;
}

// Pre-allocated scratch math helpers at module scope (zero GC allocations in tick loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecUp = new THREE.Vector3(0, 1, 0);
const _vecRight = new THREE.Vector3();
const _vecNadir = new THREE.Vector3();
const _quatA = new THREE.Quaternion();
const _matBasis = new THREE.Matrix4();
const _pointerNdc = new THREE.Vector2();

function createProceduralEarthFallbackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const ocean = ctx.createLinearGradient(0, 0, 0, canvas.height);
    ocean.addColorStop(0, "#071a33");
    ocean.addColorStop(0.5, "#0a2749");
    ocean.addColorStop(1, "#051428");
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle equirectangular graticule
    ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createProceduralNightFallbackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#010409";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarfield(count = 2200) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const color = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const r = 95 + Math.random() * 65;
    const u = Math.random();
    const v = Math.random();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    color.setHSL(0.56 + Math.random() * 0.1, 0.35, 0.65 + Math.random() * 0.3);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.42,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });

  const points = new THREE.Points(geometry, material);
  return { points, geometry, material };
}

/**
 * Builds a composite 6-part PBR satellite craft (`THREE.Group`) with distinct metallic foil,
 * photovoltaic solar panels, nadir optical/SAR sensor housing, and high-gain dish antenna.
 */
function createCompositeSatelliteMesh(accentHex: string, satelliteId: string) {
  const group = new THREE.Group();
  const accentColor = new THREE.Color(accentHex);

  const disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] } = {
    geometries: [],
    materials: [],
  };

  // 1. Primary Spacecraft Bus (Octagonal brushed titanium chassis)
  const busGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.38, 8);
  const busMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.82,
    roughness: 0.3,
  });
  const busMesh = new THREE.Mesh(busGeo, busMat);
  busMesh.rotation.x = Math.PI / 2; // Align bus axis with flight Z
  group.add(busMesh);

  // 2. Gold Kapton Multi-Layer Insulation Foil Collar
  const foilGeo = new THREE.CylinderGeometry(0.175, 0.175, 0.2, 8);
  const foilMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    metalness: 0.92,
    roughness: 0.2,
  });
  const foilMesh = new THREE.Mesh(foilGeo, foilMat);
  foilMesh.rotation.x = Math.PI / 2;
  group.add(foilMesh);

  // 3. Structural Solar Boom Yoke
  const boomGeo = new THREE.CylinderGeometry(0.016, 0.016, 1.38, 6);
  const boomMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.85,
    roughness: 0.28,
  });
  const boomMesh = new THREE.Mesh(boomGeo, boomMat);
  boomMesh.rotation.z = Math.PI / 2;
  group.add(boomMesh);

  // 4. Dual Silicon Photovoltaic Solar Wings
  const wingGeo = new THREE.BoxGeometry(0.54, 0.022, 0.28);
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    emissive: 0x0f172a,
    emissiveIntensity: 0.35,
    metalness: 0.62,
    roughness: 0.16,
  });
  const portWing = new THREE.Mesh(wingGeo, wingMat);
  portWing.position.x = -0.48;
  group.add(portWing);

  const starboardWing = new THREE.Mesh(wingGeo, wingMat);
  starboardWing.position.x = 0.48;
  group.add(starboardWing);

  // 5. Nadir Optical / SAR Aperture Housing + Accent Lens
  const baffleGeo = new THREE.CylinderGeometry(0.095, 0.13, 0.15, 12);
  const baffleMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.5,
    roughness: 0.55,
  });
  const baffleMesh = new THREE.Mesh(baffleGeo, baffleMat);
  baffleMesh.position.y = -0.22;
  group.add(baffleMesh);

  const lensGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.03, 16);
  const lensMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 1.4,
    metalness: 0.25,
    roughness: 0.1,
  });
  const lensMesh = new THREE.Mesh(lensGeo, lensMat);
  lensMesh.position.y = -0.295;
  group.add(lensMesh);

  // 6. Dorsal Telemetry Parabolic Dish
  const dishGeo = new THREE.ConeGeometry(0.11, 0.07, 14, 1, true);
  const dishMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.45,
    roughness: 0.32,
    side: THREE.DoubleSide,
  });
  const dishMesh = new THREE.Mesh(dishGeo, dishMat);
  dishMesh.position.set(0, 0.21, -0.05);
  dishMesh.rotation.x = Math.PI;
  group.add(dishMesh);

  // 7. Raycast Hit Proxy Sphere (Layer 1 only — keeps picking reliable and zero-cost)
  const hitGeo = new THREE.SphereGeometry(0.68, 8, 8);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.layers.set(1);
  hitMesh.userData = { kind: "satellite", id: satelliteId };
  group.add(hitMesh);

  disposables.geometries.push(
    busGeo,
    foilGeo,
    boomGeo,
    wingGeo,
    baffleGeo,
    lensGeo,
    dishGeo,
    hitGeo
  );
  disposables.materials.push(
    busMat,
    foilMat,
    boomMat,
    wingMat,
    baffleMat,
    lensMat,
    dishMat,
    hitMat
  );

  return { group, hitMesh, lensMat, disposables };
}

export default function SpatialGlobeViewer({
  compact = false,
  standalone = false,
  sectionIndex = "03A",
}: SpatialGlobeViewerProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);

  const {
    activeIndex: scrollSurveyIdx,
    localProgress: surveyLocalProgress,
    overallProgress: surveyOverallProgress,
    isManualOverride: isSurveyManual,
    prefersReduced: prefersReducedGlobe,
    selectManual: selectSurveyManual,
    resumeScrollSync: resumeSurveyScrollSync,
  } = useScrollStageSync({
    targetRef: sectionRef,
    itemCount: SURVEY_DISCIPLINES.length,
    enabled: !standalone,
    offset: ["start start", "end end"],
  });

  const [activeSurveyId, setActiveSurveyId] = useState<string>(SURVEY_DISCIPLINES[0].id);
  const [activePresetId, setActivePresetId] = useState<string>("global-survey-grid");
  const [selectedTarget, setSelectedTarget] = useState<SelectionTarget>({
    kind: "satellite",
    id: "sentinel-1a",
  });
  const [focusedSatelliteId, setFocusedSatelliteId] = useState<string | "all">("all");
  const [hoveredTarget, setHoveredTarget] = useState<SelectionTarget | null>(null);
  const [controlsOpen, setControlsOpen] = useState(true);
  const [layersDrawerOpen, setLayersDrawerOpen] = useState(false);
  const [analyticsDrawerOpen, setAnalyticsDrawerOpen] = useState(false);
  const [coordMode, setCoordMode] = useState<"dd" | "dms">("dd");
  const [speedMultiplier, setSpeedMultiplier] = useState<0 | 1 | 3>(1);
  const [layers, setLayers] = useState<GlobeLayerVisibility>(() => ({
    ...DEFAULT_GLOBE_LAYERS,
  }));
  const [heatmapMetric, setHeatmapMetric] = useState<HeatmapMetric>("population");
  const [heatmapPalette, setHeatmapPalette] = useState<HeatmapPalette>("thermal");
  const [heatmapOpacity, setHeatmapOpacity] = useState<number>(0.68);
  const [clusterResolution, setClusterResolution] =
    useState<ClusterResolutionId>("regional");
  const [cursorInspection, setCursorInspection] = useState<SurfaceInspectionPoint | null>(null);
  const [pinnedProbe, setPinnedProbe] = useState<SurfaceInspectionPoint | null>(null);
  const [webglStatus, setWebglStatus] = useState<"active" | "lost" | "unavailable">("active");
  const solarUtcRef = useRef<number>(16.8);

  const activeClusterRadiusKm = useMemo(
    () =>
      CLUSTER_RESOLUTIONS.find((r) => r.id === clusterResolution)?.radiusKm ??
      1400,
    [clusterResolution]
  );

  const spatialClusters = useMemo(
    () =>
      computeSpatialClusters(
        SPATIAL_DEMOGRAPHIC_NODES,
        activeClusterRadiusKm,
        heatmapMetric
      ),
    [activeClusterRadiusKm, heatmapMetric]
  );

  const [telemetry, setTelemetry] = useState<LiveTelemetrySnapshot>(() => ({
    subSatLatLon: Object.fromEntries(
      SATELLITE_MISSIONS.map((m) => [
        m.id,
        computeSatelliteState(m, 0, GLOBE_RADIUS, 0).subSatellite,
      ])
    ),
    solarUtcHour: 16.8,
    sunDir: computeSolarDirection(16.8, 14.5),
    earthRotationY: 0,
  }));

  // Mutable ref synchronized to React state so WebGL scene initializes strictly once
  const simConfigRef = useRef({
    selectedTarget,
    focusedSatelliteId,
    hoveredTarget,
    speedMultiplier,
    layers,
    heatmapMetric,
    heatmapOpacity,
    spatialClusters,
    pinnedCoords: pinnedProbe?.coords || null,
    cursorCoords: cursorInspection?.coords || null,
  });
  simConfigRef.current = {
    selectedTarget,
    focusedSatelliteId,
    hoveredTarget,
    speedMultiplier,
    layers,
    heatmapMetric,
    heatmapOpacity,
    spatialClusters,
    pinnedCoords: pinnedProbe?.coords || null,
    cursorCoords: cursorInspection?.coords || null,
  };

  // Camera transition, solar time & overlay texture/cluster sync refs exposed cleanly to HUD
  const cameraCommandRef = useRef<{
    triggerFocus: (coords: LatLon, distance: number, spaceFixed?: boolean) => void;
    setSolarUtc: (utcHour: number) => void;
  } | null>(null);

  const overlayCommandRef = useRef<{
    syncHeatmapTexture: (metric: HeatmapMetric, palette: HeatmapPalette) => void;
    syncClusterGeometry: (clusters: SpatialCluster[]) => void;
  } | null>(null);

  // Keyboard shortcut `H` toggles Zen / Controls drawer smoothly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key.toLowerCase() === "h") {
        setControlsOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement("canvas").getContext("webgl2");
        if (!probe) return true;
        const ext = probe.getExtension("WEBGL_debug_renderer_info");
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension("WEBGL_lose_context")?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = mount.clientWidth || 1200;
    const height = mount.clientHeight || 620;
    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060e20);
    scene.fog = new THREE.FogExp2(0x060e20, 0.0038);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 450);
    const initialPreset = GLOBE_CAMERA_PRESETS[0];
    const startCam = latLonToCartesian(
      initialPreset.coords.lat,
      initialPreset.coords.lon,
      initialPreset.distance
    );
    camera.position.set(startCam.x, startCam.y, startCam.z);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglStatus("unavailable");
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false; // Space orbital scale omits planetary shadow map passes

    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglStatus("lost");
    };
    const onContextRestored = () => {
      setWebglStatus("active");
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

    // Studio IBL environment map so metallic Kapton foil and titanium chassis gleam crisply
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enablePan = false;
    controls.enableZoom = standalone;
    controls.minDistance = 15.0;
    controls.maxDistance = 50;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.042;
    controls.rotateSpeed = 0.68;
    controls.zoomSpeed = 0.85;
    controls.update();

    // Dynamic solar vector shared between directional sunlight, Earth terminator shader, & raymarched atmosphere
    const initSun = computeSolarDirection(solarUtcRef.current, 14.5);
    const sunDirUniform = { value: new THREE.Vector3(initSun.x, initSun.y, initSun.z) };

    // Balanced daylight key + subtle space fill + cool anti-solar night rim light
    const sunKey = new THREE.DirectionalLight(0xfff6e5, 3.15);
    sunKey.position.copy(sunDirUniform.value).multiplyScalar(70);
    scene.add(sunKey);

    const spaceHemi = new THREE.HemisphereLight(0x7dd3fc, 0x050b18, 0.34);
    scene.add(spaceHemi);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.36);
    rimLight.position.copy(sunDirUniform.value).multiplyScalar(-55);
    scene.add(rimLight);

    const stars = createStarfield(1800);
    scene.add(stars.points);

    // Master rotating Earth frame (contains Globe, Clean WGS-84 Graticule, Datum Anchors & Uplinks)
    const earthGroup = new THREE.Group();
    scene.add(earthGroup);

    const dayFallback = createProceduralEarthFallbackTexture();
    const nightFallback = createProceduralNightFallbackTexture();

    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 96, 64);
    const earthMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: dayFallback,
      emissiveMap: nightFallback,
      emissive: new THREE.Color(0xffd28e),
      emissiveIntensity: 1.75,
      roughness: 0.78,
      metalness: 0.04,
    });

    // Inject dynamic Day-Night Terminator shadow transition, soft golden twilight rim & night-side city lights mask
    earthMat.onBeforeCompile = (shader) => {
      shader.uniforms.uSunDir = sunDirUniform;

      shader.vertexShader =
        "varying vec3 vEarthWorldNormal;\nvarying vec3 vEarthWorldPos;\n" +
        shader.vertexShader
          .replace(
            "#include <beginnormal_vertex>",
            `#include <beginnormal_vertex>
             vEarthWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
          )
          .replace(
            "#include <project_vertex>",
            `#include <project_vertex>
             vEarthWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
          );

      shader.fragmentShader =
        "uniform vec3 uSunDir;\nvarying vec3 vEarthWorldNormal;\nvarying vec3 vEarthWorldPos;\n" +
        shader.fragmentShader
          .replace(
            "#include <color_fragment>",
            `#include <color_fragment>
             float earthSunCos = dot(normalize(vEarthWorldNormal), normalize(uSunDir));
             float dayTransition = smoothstep(-0.18, 0.24, earthSunCos);
             float twilightGlow = exp(-pow((earthSunCos + 0.02) / 0.14, 2.0)) * smoothstep(-0.22, 0.04, earthSunCos);
             diffuseColor.rgb *= mix(0.08, 1.08, dayTransition);
             diffuseColor.rgb += vec3(0.38, 0.14, 0.04) * twilightGlow * 0.14;`
          )
          .replace(
            "#include <emissivemap_fragment>",
            `#include <emissivemap_fragment>
             float nightMask = 1.0 - smoothstep(-0.07, 0.13, dot(normalize(vEarthWorldNormal), normalize(uSunDir)));
             totalEmissiveRadiance *= nightMask;`
          );
    };

    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    const disposableGeometries: THREE.BufferGeometry[] = [earthGeo];
    const disposableMaterials: THREE.Material[] = [earthMat];

    // Smooth WGS 84 Parallels & Meridians (replaces jagged diagonal triangle wireframes)
    const graticuleGroup = new THREE.Group();
    earthGroup.add(graticuleGroup);

    const parallelMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.16,
    });
    const equatorMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.36,
    });
    disposableMaterials.push(parallelMat, equatorMat);

    for (const lat of [-66.5, -45, -23.5, 0, 23.5, 45, 66.5]) {
      const pts: THREE.Vector3[] = [];
      for (let lon = -180; lon <= 180; lon += 5) {
        const p = latLonToCartesian(lat, lon, GLOBE_RADIUS * 1.003);
        pts.push(new THREE.Vector3(p.x, p.y, p.z));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      disposableGeometries.push(geo);
      graticuleGroup.add(new THREE.LineLoop(geo, lat === 0 ? equatorMat : parallelMat));
    }

    for (let lon = -180; lon < 180; lon += 30) {
      const pts: THREE.Vector3[] = [];
      for (let lat = -85; lat <= 85; lat += 5) {
        const p = latLonToCartesian(lat, lon, GLOBE_RADIUS * 1.003);
        pts.push(new THREE.Vector3(p.x, p.y, p.z));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      disposableGeometries.push(geo);
      graticuleGroup.add(new THREE.Line(geo, lon === 0 ? equatorMat : parallelMat));
    }

    // Physical Rayleigh + Mie Optical-Depth Atmospheric Raymarching Shell
    const atmoOuterRadius = GLOBE_RADIUS * 1.082;
    const atmoGeo = new THREE.SphereGeometry(atmoOuterRadius, 72, 64);
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        uSunDir: sunDirUniform,
        uAtmoRadius: { value: atmoOuterRadius },
        uEarthRadius: { value: GLOBE_RADIUS * 0.996 },
        uSteps: { value: isSoftwareGl ? 5 : 8 },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform float uAtmoRadius;
        uniform float uEarthRadius;
        uniform int uSteps;
        varying vec3 vWorldPos;

        vec2 raySphereHit(vec3 ro, vec3 rd, float radius) {
          float b = dot(ro, rd);
          float c = dot(ro, ro) - radius * radius;
          float disc = b * b - c;
          if (disc < 0.0) return vec2(1.0, -1.0);
          float sq = sqrt(disc);
          return vec2(-b - sq, -b + sq);
        }

        void main() {
          vec3 ro = cameraPosition;
          vec3 rd = normalize(vWorldPos - cameraPosition);

          vec2 atmoHit = raySphereHit(ro, rd, uAtmoRadius);
          if (atmoHit.y < atmoHit.x) discard;

          vec2 earthHit = raySphereHit(ro, rd, uEarthRadius);
          float tStart = max(0.0, atmoHit.x);
          float tEnd = atmoHit.y;
          if (earthHit.y > earthHit.x && earthHit.x > 0.0) {
            tEnd = min(tEnd, earthHit.x);
          }

          float pathLen = max(0.0, tEnd - tStart);
          if (pathLen <= 0.001) discard;

          float stepLen = pathLen / float(uSteps);
          float hScale = (uAtmoRadius - uEarthRadius) * 0.34;
          vec3 sunDir = normalize(uSunDir);

          float mu = dot(rd, sunDir);
          float rayPhase = 0.75 * (1.0 + mu * mu);
          float g = 0.72;
          float miePhase = (1.0 - g * g) / pow(max(0.05, 1.0 + g * g - 2.0 * g * mu), 1.5);

          vec3 accumRayleigh = vec3(0.0);
          vec3 accumMie = vec3(0.0);
          float accumOptical = 0.0;

          for (int i = 0; i < 8; i++) {
            if (i >= uSteps) break;
            float t = tStart + (float(i) + 0.5) * stepLen;
            vec3 samplePos = ro + rd * t;
            float rLen = length(samplePos);
            float alt = max(0.0, rLen - uEarthRadius);
            float localDensity = exp(-alt / hScale);

            accumOptical += localDensity * stepLen;

            vec3 surfDir = samplePos / max(rLen, 0.0001);
            float sunDot = dot(surfDir, sunDir);
            float sunLit = smoothstep(-0.24, 0.42, sunDot);
            float sunsetBand = exp(-pow((sunDot + 0.02) / 0.24, 2.0)) * smoothstep(-0.30, 0.05, sunDot);

            vec3 opticalAtten = exp(-vec3(0.16, 0.40, 0.90) * (accumOptical * 0.22));
            float sampleWeight = localDensity * stepLen;

            accumRayleigh += sampleWeight * sunLit * opticalAtten;
            accumMie += sampleWeight * sunsetBand;
          }

          vec3 rayleighColor = vec3(0.22, 0.58, 1.0) * accumRayleigh * rayPhase * 0.95;
          vec3 mieColor = vec3(1.0, 0.54, 0.22) * accumMie * (0.18 + 0.32 * miePhase) * 0.26;
          vec3 nightHalo = vec3(0.04, 0.14, 0.34) * (1.0 - exp(-accumOptical * 0.16));

          vec3 totalScatter = rayleighColor + mieColor + nightHalo * 0.30;
          float alpha = clamp(length(totalScatter) * 1.12, 0.0, 0.88);

          gl_FragColor = vec4(clamp(totalScatter, 0.0, 1.35), alpha);
        }
      `,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    scene.add(atmoMesh);
    disposableGeometries.push(atmoGeo);
    disposableMaterials.push(atmoMat);

    // Load crisp Earth textures asynchronously without blocking mount
    const textureLoader = new THREE.TextureLoader();
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    let loadedDayTex: THREE.Texture | null = null;
    let loadedNightTex: THREE.Texture | null = null;
    let disposed = false;

    textureLoader.load("/assets/textures/earth_atmos_2048.jpg", (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = maxAniso;
      loadedDayTex = tex;
      earthMat.map = tex;
      earthMat.bumpMap = tex;
      earthMat.bumpScale = 0.048;
      earthMat.needsUpdate = true;
    });

    textureLoader.load("/assets/textures/earth_lights_2048.png", (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.anisotropy = maxAniso;
      loadedNightTex = tex;
      earthMat.emissiveMap = tex;
      earthMat.emissiveIntensity = 1.25;
      earthMat.needsUpdate = true;
    });

    // Dedicated flat array of raycastable hit proxies (never recursive scene traversal)
    const interactables: THREE.Object3D[] = [];

    // Surface Cursor Inspection Reticle & Pinned Coordinate Probe inside Earth rotating frame
    const cursorReticleGroup = new THREE.Group();
    cursorReticleGroup.visible = false;
    const reticleRingGeo = new THREE.TorusGeometry(0.24, 0.018, 6, 28);
    const reticleRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.9,
    });
    const reticleRingMesh = new THREE.Mesh(reticleRingGeo, reticleRingMat);
    reticleRingMesh.rotation.x = Math.PI / 2;
    reticleRingMesh.position.y = 0.035;
    cursorReticleGroup.add(reticleRingMesh);
    earthGroup.add(cursorReticleGroup);
    disposableGeometries.push(reticleRingGeo);
    disposableMaterials.push(reticleRingMat);

    const pinnedProbeGroup = new THREE.Group();
    pinnedProbeGroup.visible = false;
    const pinHaloGeo = new THREE.TorusGeometry(0.3, 0.024, 8, 28);
    const pinHaloMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.95,
    });
    const pinHaloMesh = new THREE.Mesh(pinHaloGeo, pinHaloMat);
    pinHaloMesh.rotation.x = Math.PI / 2;
    pinHaloMesh.position.y = 0.04;
    pinnedProbeGroup.add(pinHaloMesh);

    const pinMastGeo = new THREE.CylinderGeometry(0.016, 0.022, 0.42, 8);
    const pinMastMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    const pinMastMesh = new THREE.Mesh(pinMastGeo, pinMastMat);
    pinMastMesh.position.y = 0.23;
    pinnedProbeGroup.add(pinMastMesh);

    const pinHeadGeo = new THREE.OctahedronGeometry(0.095, 0);
    const pinHeadMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const pinHeadMesh = new THREE.Mesh(pinHeadGeo, pinHeadMat);
    pinHeadMesh.position.y = 0.48;
    pinnedProbeGroup.add(pinHeadMesh);

    earthGroup.add(pinnedProbeGroup);
    disposableGeometries.push(pinHaloGeo, pinMastGeo, pinHeadGeo);
    disposableMaterials.push(pinHaloMat, pinMastMat, pinHeadMat);

    // Demographic Kernel Heatmap Spherical Shell (baked on parameter change, zero per-frame allocations)
    const HEATMAP_TEX_W = 256;
    const HEATMAP_TEX_H = 128;
    const heatmapCanvas = document.createElement("canvas");
    heatmapCanvas.width = HEATMAP_TEX_W;
    heatmapCanvas.height = HEATMAP_TEX_H;
    const heatmapCtx = heatmapCanvas.getContext("2d");
    const heatmapTex = new THREE.CanvasTexture(heatmapCanvas);
    heatmapTex.colorSpace = THREE.SRGBColorSpace;
    heatmapTex.minFilter = THREE.LinearFilter;
    heatmapTex.magFilter = THREE.LinearFilter;
    heatmapTex.anisotropy = maxAniso;

    const heatmapGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.007, 64, 48);
    const heatmapMat = new THREE.MeshBasicMaterial({
      map: heatmapTex,
      transparent: true,
      opacity: heatmapOpacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const heatmapMesh = new THREE.Mesh(heatmapGeo, heatmapMat);
    heatmapMesh.renderOrder = 2;
    earthGroup.add(heatmapMesh);
    disposableGeometries.push(heatmapGeo);
    disposableMaterials.push(heatmapMat);

    const bakeHeatmapTexture = (metric: HeatmapMetric, palette: HeatmapPalette) => {
      if (!heatmapCtx) return;
      const buf = buildHeatmapImageBuffer(
        HEATMAP_TEX_W,
        HEATMAP_TEX_H,
        SPATIAL_DEMOGRAPHIC_NODES,
        metric,
        palette
      );
      const imgData = new ImageData(new Uint8ClampedArray(buf), HEATMAP_TEX_W, HEATMAP_TEX_H);
      heatmapCtx.putImageData(imgData, 0, 0);
      heatmapTex.needsUpdate = true;
    };
    bakeHeatmapTexture(simConfigRef.current.heatmapMetric, heatmapPalette);

    // Pooled 3D Spatial Cluster Markers & Centroid-to-Hub Spoke Arcs inside rotating Earth frame
    const clustersGroup = new THREE.Group();
    earthGroup.add(clustersGroup);

    const MAX_CLUSTER_POOL = 32;
    const clusterRingGeo = new THREE.TorusGeometry(0.28, 0.022, 8, 28);
    const clusterPillarGeo = new THREE.CylinderGeometry(0.042, 0.068, 1, 10);
    clusterPillarGeo.translate(0, 0.5, 0);
    const clusterCapGeo = new THREE.OctahedronGeometry(0.088, 0);
    const clusterHitGeo = new THREE.SphereGeometry(0.54, 8, 8);
    disposableGeometries.push(
      clusterRingGeo,
      clusterPillarGeo,
      clusterCapGeo,
      clusterHitGeo
    );

    const clusterPool = Array.from({ length: MAX_CLUSTER_POOL }, () => {
      const markerGroup = new THREE.Group();
      markerGroup.visible = false;

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x2dd4bf,
        transparent: true,
        opacity: 0.78,
      });
      const ringMesh = new THREE.Mesh(clusterRingGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.y = 0.032;
      markerGroup.add(ringMesh);

      const pillarMat = new THREE.MeshStandardMaterial({
        color: 0x14b8a6,
        emissive: 0x0f766e,
        emissiveIntensity: 0.85,
        metalness: 0.35,
        roughness: 0.25,
        transparent: true,
        opacity: 0.9,
      });
      const pillarMesh = new THREE.Mesh(clusterPillarGeo, pillarMat);
      pillarMesh.position.y = 0.025;
      markerGroup.add(pillarMesh);

      const capMat = new THREE.MeshStandardMaterial({
        color: 0x99f6e4,
        emissive: 0x2dd4bf,
        emissiveIntensity: 1.1,
        metalness: 0.25,
        roughness: 0.18,
      });
      const capMesh = new THREE.Mesh(clusterCapGeo, capMat);
      markerGroup.add(capMesh);

      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(clusterHitGeo, hitMat);
      hitMesh.position.y = 0.36;
      hitMesh.layers.set(1);
      hitMesh.userData = { kind: "cluster", id: "" };
      markerGroup.add(hitMesh);

      interactables.push(hitMesh);
      clustersGroup.add(markerGroup);
      disposableMaterials.push(ringMat, pillarMat, capMat, hitMat);

      return {
        clusterId: "",
        markerGroup,
        ringMesh,
        ringMat,
        pillarMesh,
        pillarMat,
        capMesh,
        capMat,
        hitMesh,
        baseRadiusScale: 1,
        baseColorHex: 0x2dd4bf,
      };
    });

    const MAX_SPOKE_VERTICES = 240;
    const spokePositions = new Float32Array(MAX_SPOKE_VERTICES * 3);
    const spokesGeo = new THREE.BufferGeometry();
    spokesGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(spokePositions, 3)
    );
    spokesGeo.setDrawRange(0, 0);
    const spokesMat = new THREE.LineBasicMaterial({
      color: 0x5eead4,
      transparent: true,
      opacity: 0.38,
    });
    const spokesLines = new THREE.LineSegments(spokesGeo, spokesMat);
    spokesLines.frustumCulled = false;
    clustersGroup.add(spokesLines);
    disposableGeometries.push(spokesGeo);
    disposableMaterials.push(spokesMat);

    const syncClusterMarkers = (clusters: SpatialCluster[]) => {
      let spokeVertCount = 0;

      for (let i = 0; i < MAX_CLUSTER_POOL; i++) {
        const slot = clusterPool[i];
        const cluster = clusters[i];
        if (!cluster) {
          slot.markerGroup.visible = false;
          slot.clusterId = "";
          slot.hitMesh.userData = { kind: "cluster", id: "" };
          continue;
        }

        slot.clusterId = cluster.id;
        slot.hitMesh.userData = { kind: "cluster", id: cluster.id };
        slot.markerGroup.visible = true;

        const cPos = latLonToCartesian(
          cluster.centroid.lat,
          cluster.centroid.lon,
          GLOBE_RADIUS
        );
        slot.markerGroup.position.set(cPos.x, cPos.y, cPos.z);
        _vecA.set(cPos.x, cPos.y, cPos.z).normalize();
        slot.markerGroup.quaternion.setFromUnitVectors(_vecUp, _vecA);

        const height = 0.28 + cluster.weightScore * 1.18;
        slot.pillarMesh.scale.set(1, height, 1);
        slot.capMesh.position.y = height + 0.13;

        const ringScale = 0.85 + Math.min(1.65, (cluster.memberCount - 1) * 0.28);
        slot.baseRadiusScale = ringScale;
        slot.ringMesh.scale.setScalar(ringScale);

        const colorHex =
          cluster.weightScore > 0.72
            ? 0xf59e0b
            : cluster.weightScore > 0.42
            ? 0x2dd4bf
            : 0x38bdf8;
        slot.baseColorHex = colorHex;
        slot.ringMat.color.setHex(colorHex);
        slot.pillarMat.color.setHex(colorHex);
        slot.pillarMat.emissive.setHex(colorHex);
        slot.capMat.emissive.setHex(colorHex);

        if (cluster.memberCount > 1) {
          for (let mIdx = 0; mIdx < cluster.memberCoords.length; mIdx++) {
            if (spokeVertCount + 2 > MAX_SPOKE_VERTICES) break;
            const mCoord = cluster.memberCoords[mIdx];
            const mPos = latLonToCartesian(
              mCoord.lat,
              mCoord.lon,
              GLOBE_RADIUS * 1.009
            );
            const cSurface = latLonToCartesian(
              cluster.centroid.lat,
              cluster.centroid.lon,
              GLOBE_RADIUS * 1.012
            );
            const base = spokeVertCount * 3;
            spokePositions[base] = cSurface.x;
            spokePositions[base + 1] = cSurface.y;
            spokePositions[base + 2] = cSurface.z;
            spokePositions[base + 3] = mPos.x;
            spokePositions[base + 4] = mPos.y;
            spokePositions[base + 5] = mPos.z;
            spokeVertCount += 2;
          }
        }
      }

      const posAttr = spokesGeo.getAttribute("position") as THREE.BufferAttribute;
      posAttr.needsUpdate = true;
      spokesGeo.setDrawRange(0, spokeVertCount);
    };
    syncClusterMarkers(simConfigRef.current.spatialClusters);

    overlayCommandRef.current = {
      syncHeatmapTexture: bakeHeatmapTexture,
      syncClusterGeometry: syncClusterMarkers,
    };

    // 1. Build Spatial Intelligence Surface Beacons (grouped so Beacons layer can toggle cleanly)
    const sitesGroup = new THREE.Group();
    earthGroup.add(sitesGroup);

    const siteObjects = SPATIAL_INTEL_SITES.map((site) => {
      const markerGroup = new THREE.Group();
      const pos = latLonToCartesian(site.coords.lat, site.coords.lon, GLOBE_RADIUS);
      markerGroup.position.set(pos.x, pos.y, pos.z);

      _vecA.set(pos.x, pos.y, pos.z).normalize();
      markerGroup.quaternion.setFromUnitVectors(_vecUp, _vecA);

      const accent = new THREE.Color(site.color);

      const ringGeo = new THREE.TorusGeometry(0.18, 0.022, 8, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0.9,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.y = 0.03;
      markerGroup.add(ringMesh);

      const spireGeo = new THREE.CylinderGeometry(0.018, 0.032, 0.34, 8);
      const spireMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.8,
        roughness: 0.25,
      });
      const spireMesh = new THREE.Mesh(spireGeo, spireMat);
      spireMesh.position.y = 0.19;
      markerGroup.add(spireMesh);

      const crownGeo = new THREE.OctahedronGeometry(0.092, 0);
      const crownMat = new THREE.MeshStandardMaterial({
        color: accent,
        emissive: accent,
        emissiveIntensity: 1.25,
        metalness: 0.35,
        roughness: 0.18,
      });
      const crownMesh = new THREE.Mesh(crownGeo, crownMat);
      crownMesh.position.y = 0.42;
      markerGroup.add(crownMesh);

      const pulseRingGeo = new THREE.TorusGeometry(0.32, 0.014, 6, 28);
      const pulseRingMat = new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0.55,
      });
      const pulseRingMesh = new THREE.Mesh(pulseRingGeo, pulseRingMat);
      pulseRingMesh.rotation.x = Math.PI / 2;
      pulseRingMesh.position.y = 0.04;
      markerGroup.add(pulseRingMesh);

      const hitGeo = new THREE.SphereGeometry(0.55, 8, 8);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.y = 0.25;
      hitMesh.layers.set(1);
      hitMesh.userData = { kind: "site", id: site.id };
      markerGroup.add(hitMesh);

      interactables.push(hitMesh);
      sitesGroup.add(markerGroup);

      disposableGeometries.push(ringGeo, spireGeo, crownGeo, pulseRingGeo, hitGeo);
      disposableMaterials.push(ringMat, spireMat, crownMat, pulseRingMat, hitMat);

      return {
        id: site.id,
        crownMesh,
        crownMat,
        pulseRingMesh,
        pulseRingMat,
      };
    });

    // 2. Build Geodesic Data Uplink Arcs radiating from Giza GeoAI HQ
    const linksGroup = new THREE.Group();
    earthGroup.add(linksGroup);
    const hubSite = SPATIAL_INTEL_SITES[0];
    const packetGeo = new THREE.SphereGeometry(0.068, 8, 8);
    disposableGeometries.push(packetGeo);

    const linkEntries = SPATIAL_INTEL_SITES.slice(1).map((site, idx) => {
      const arcPoints = computeGreatCircleArc(
        hubSite.coords,
        site.coords,
        GLOBE_RADIUS + 0.03,
        42,
        1.45
      );
      const vectors = arcPoints.map((p) => new THREE.Vector3(p.x, p.y, p.z));
      const lineGeo = new THREE.BufferGeometry().setFromPoints(vectors);
      const lineMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(site.color),
        transparent: true,
        opacity: 0.48,
      });
      const line = new THREE.Line(lineGeo, lineMat);
      linksGroup.add(line);

      const packetMat = new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
      });
      const packetMesh = new THREE.Mesh(packetGeo, packetMat);
      linksGroup.add(packetMesh);

      disposableGeometries.push(lineGeo);
      disposableMaterials.push(lineMat, packetMat);

      return {
        vectors,
        packetMesh,
        phaseOffset: idx * 0.21,
      };
    });

    // 3. Build Multi-Part Satellites, Orbital Trajectory Rings & Ground Swath Cones
    const orbitsGroup = new THREE.Group();
    const swathsGroup = new THREE.Group();
    scene.add(orbitsGroup);
    scene.add(swathsGroup);

    const swathConeGeo = new THREE.ConeGeometry(0.95, 1, 24, 1, true);
    // Shift cone tip to local Y=0, base at Y=-1 so scaling Y spans distance cleanly
    swathConeGeo.translate(0, -0.5, 0);
    swathConeGeo.rotateX(Math.PI);
    const swathFootGeo = new THREE.TorusGeometry(0.95, 0.028, 8, 32);
    disposableGeometries.push(swathConeGeo, swathFootGeo);

    const satelliteEntries = SATELLITE_MISSIONS.map((mission) => {
      const accent = new THREE.Color(mission.color);

      // Closed orbital path ring
      const ringPts = computeOrbitRingPoints(mission, GLOBE_RADIUS, 128).map(
        (p) => new THREE.Vector3(p.x, p.y, p.z)
      );
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
      const orbitMat = new THREE.LineBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0.42,
      });
      const orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);
      orbitsGroup.add(orbitLine);

      // Composite 6-part PBR satellite craft
      const craft = createCompositeSatelliteMesh(mission.color, mission.id);
      scene.add(craft.group);
      interactables.push(craft.hitMesh);
      disposableGeometries.push(orbitGeo, ...craft.disposables.geometries);
      disposableMaterials.push(orbitMat, ...craft.disposables.materials);

      // Sensor Swath Beam Cone + Ground Footprint Ring
      const swathConeMat = new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const swathConeMesh = new THREE.Mesh(swathConeGeo, swathConeMat);
      swathsGroup.add(swathConeMesh);

      const swathFootMat = new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0.65,
      });
      const swathFootMesh = new THREE.Mesh(swathFootGeo, swathFootMat);
      swathsGroup.add(swathFootMesh);

      disposableMaterials.push(swathConeMat, swathFootMat);

      return {
        mission,
        craft,
        orbitLine,
        orbitMat,
        swathConeMesh,
        swathConeMat,
        swathFootMesh,
        swathFootMat,
      };
    });

    // Smooth camera spherical glide & inertial angular momentum state
    const camTransition = {
      active: false,
      goalPos: new THREE.Vector3(startCam.x, startCam.y, startCam.z),
    };
    const orbitInertia = {
      isDragging: false,
      azVel: 0,
      polVel: 0,
      lastAz: 0,
      lastPol: 0,
    };
    const _spherical = new THREE.Spherical();

    cameraCommandRef.current = {
      triggerFocus: (coords, distance, spaceFixed = false) => {
        const pt = latLonToCartesian(coords.lat, coords.lon, distance);
        _vecA.set(pt.x, pt.y, pt.z);
        if (!spaceFixed) {
          _vecA.applyAxisAngle(_vecUp, earthGroup.rotation.y);
        }
        camTransition.goalPos.copy(_vecA);
        camTransition.active = true;
        orbitInertia.azVel = 0;
        orbitInertia.polVel = 0;
      },
      setSolarUtc: (utcHour) => {
        solarUtcRef.current = ((utcHour % 24) + 24) % 24;
      },
    };

    renderer.domElement.style.cursor = "grab";
    const onControlStart = () => {
      camTransition.active = false;
      orbitInertia.isDragging = true;
      _spherical.setFromVector3(camera.position);
      orbitInertia.lastAz = _spherical.theta;
      orbitInertia.lastPol = _spherical.phi;
      orbitInertia.azVel = 0;
      orbitInertia.polVel = 0;
      renderer.domElement.style.cursor = "grabbing";
    };
    const onControlChange = () => {
      if (!orbitInertia.isDragging) return;
      _spherical.setFromVector3(camera.position);
      const dAz = _spherical.theta - orbitInertia.lastAz;
      const dPol = _spherical.phi - orbitInertia.lastPol;
      orbitInertia.lastAz = _spherical.theta;
      orbitInertia.lastPol = _spherical.phi;
      // Exponentially smoothed release momentum
      if (Math.abs(dAz) < 0.35) {
        orbitInertia.azVel = orbitInertia.azVel * 0.5 + dAz * 22;
      }
      if (Math.abs(dPol) < 0.35) {
        orbitInertia.polVel = orbitInertia.polVel * 0.5 + dPol * 22;
      }
    };
    const onControlEnd = () => {
      orbitInertia.isDragging = false;
      renderer.domElement.style.cursor = "grab";
    };
    controls.addEventListener("start", onControlStart);
    controls.addEventListener("change", onControlChange);
    controls.addEventListener("end", onControlEnd);

    // Raycaster on Layer 1 only
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let lastHoverCheck = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const pickTargetAtPointer = (clientX: number, clientY: number): SelectionTarget | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      const cfg = simConfigRef.current;
      for (const hit of hits) {
        const meta = hit.object.userData as Partial<SelectionTarget>;
        if (meta.kind === "site" && !cfg.layers.sites) continue;
        if (meta.kind === "cluster" && !cfg.layers.clusters) continue;
        if (
          (meta.kind === "site" ||
            meta.kind === "satellite" ||
            meta.kind === "cluster") &&
          typeof meta.id === "string" &&
          meta.id.length > 0
        ) {
          return { kind: meta.kind, id: meta.id };
        }
      }
      return null;
    };

    const inspectSurfaceAtPointer = (
      clientX: number,
      clientY: number
    ): SurfaceInspectionPoint | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointerNdc, camera);
      const surf = intersectRayGlobeSurface(
        raycaster.ray.origin,
        raycaster.ray.direction,
        GLOBE_RADIUS,
        earthGroup.rotation.y
      );
      if (!surf) return null;
      const cfg = simConfigRef.current;
      return {
        coords: surf.coords,
        utmZone: computeUtmZoneLabel(surf.coords.lat, surf.coords.lon),
        solar: computeSolarPhaseAtCoord(
          surf.coords.lat,
          surf.coords.lon,
          sunDirUniform.value,
          earthGroup.rotation.y
        ),
        demographic: evaluateDemographicHeatAtCoord(
          surf.coords,
          SPATIAL_DEMOGRAPHIC_NODES,
          cfg.heatmapMetric
        ),
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;

      const hit = pickTargetAtPointer(e.clientX, e.clientY);
      const surface = inspectSurfaceAtPointer(e.clientX, e.clientY);

      renderer.domElement.style.cursor = hit
        ? "pointer"
        : surface
        ? "crosshair"
        : "grab";

      setHoveredTarget((prev) => {
        if (prev?.kind === hit?.kind && prev?.id === hit?.id) return prev;
        return hit;
      });
      setCursorInspection(surface);
    };

    const onPointerLeave = () => {
      setHoveredTarget(null);
      setCursorInspection(null);
      renderer.domElement.style.cursor = "grab";
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Drag gesture — don't hijack pan/orbit
      const hit = pickTargetAtPointer(e.clientX, e.clientY);
      if (hit) {
        setSelectedTarget(hit);
        if (hit.kind === "satellite") {
          setFocusedSatelliteId(hit.id);
          const m = SATELLITE_MISSIONS.find((item) => item.id === hit.id);
          if (m) {
            const st = computeSatelliteState(m, simElapsed, GLOBE_RADIUS, earthGroup.rotation.y);
            cameraCommandRef.current?.triggerFocus(st.subSatellite, 23.5, false);
          }
        } else if (hit.kind === "cluster") {
          const cluster = simConfigRef.current.spatialClusters.find(
            (c) => c.id === hit.id
          );
          if (cluster) {
            cameraCommandRef.current?.triggerFocus(cluster.centroid, 24.5, false);
          }
        } else {
          const site = SPATIAL_INTEL_SITES.find((item) => item.id === hit.id);
          if (site) {
            cameraCommandRef.current?.triggerFocus(site.coords, 20.5, false);
          }
        }
        return;
      }

      // Click on open Earth sphere pins a surface WGS 84 coordinate probe
      const surface = inspectSurfaceAtPointer(e.clientX, e.clientY);
      if (surface) {
        setPinnedProbe(surface);
      }
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove, { passive: true });
    renderer.domElement.addEventListener("pointerleave", onPointerLeave, { passive: true });
    renderer.domElement.addEventListener("pointerdown", onPointerDown, { passive: true });
    renderer.domElement.addEventListener("pointerup", onPointerUp, { passive: true });

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 1200;
      const h = mount.clientHeight || 620;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(mount);
    window.addEventListener("resize", onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let lastWallTime = performance.now();
    let simElapsed = 0;
    let visualElapsed = 0;
    let lastHudSync = 0;
    let frameId = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== "function") {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min((now - lastWallTime) / 1000, 0.1);
      lastWallTime = now;

      const cfg = simConfigRef.current;
      const { layers: layerCfg } = cfg;
      simElapsed += dt * cfg.speedMultiplier;
      visualElapsed += dt;

      if (layerCfg.spin && cfg.speedMultiplier > 0) {
        earthGroup.rotation.y += dt * 0.025 * cfg.speedMultiplier;
      }

      // Advance dynamic solar terminator vector & synchronize raymarched atmosphere + directional light
      if (layerCfg.solar && cfg.speedMultiplier > 0) {
        solarUtcRef.current = (solarUtcRef.current + dt * 0.28 * cfg.speedMultiplier) % 24;
      }
      const nextSun = computeSolarDirection(solarUtcRef.current, 14.5);
      sunDirUniform.value.set(nextSun.x, nextSun.y, nextSun.z);
      sunKey.position.set(nextSun.x * 70, nextSun.y * 70, nextSun.z * 70);
      rimLight.position.set(-nextSun.x * 55, -nextSun.y * 55, -nextSun.z * 55);

      sitesGroup.visible = layerCfg.sites;
      orbitsGroup.visible = layerCfg.orbits;
      graticuleGroup.visible = layerCfg.grid;
      swathsGroup.visible = layerCfg.swaths;
      linksGroup.visible = layerCfg.links;
      atmoMesh.visible = layerCfg.atmosphere;
      heatmapMesh.visible = layerCfg.heatmap;
      heatmapMat.opacity = layerCfg.heatmap ? cfg.heatmapOpacity : 0;
      clustersGroup.visible = layerCfg.clusters;

      // Sync 3D cursor inspection reticle & pinned coordinate probe on Earth's surface
      if (cfg.cursorCoords) {
        const p = latLonToCartesian(cfg.cursorCoords.lat, cfg.cursorCoords.lon, GLOBE_RADIUS);
        cursorReticleGroup.position.set(p.x, p.y, p.z);
        _vecA.set(p.x, p.y, p.z).normalize();
        cursorReticleGroup.quaternion.setFromUnitVectors(_vecUp, _vecA);
        cursorReticleGroup.visible = true;
      } else {
        cursorReticleGroup.visible = false;
      }

      if (cfg.pinnedCoords) {
        const p = latLonToCartesian(cfg.pinnedCoords.lat, cfg.pinnedCoords.lon, GLOBE_RADIUS);
        pinnedProbeGroup.position.set(p.x, p.y, p.z);
        _vecA.set(p.x, p.y, p.z).normalize();
        pinnedProbeGroup.quaternion.setFromUnitVectors(_vecUp, _vecA);
        pinHeadMesh.rotation.y = visualElapsed * 1.8;
        pinnedProbeGroup.visible = true;
      } else {
        pinnedProbeGroup.visible = false;
      }

      // Highlight selected/hovered spatial clusters smoothly
      if (layerCfg.clusters) {
        for (let i = 0; i < MAX_CLUSTER_POOL; i++) {
          const slot = clusterPool[i];
          if (!slot.markerGroup.visible || !slot.clusterId) continue;
          const isSelected =
            cfg.selectedTarget.kind === "cluster" &&
            cfg.selectedTarget.id === slot.clusterId;
          const isHovered =
            cfg.hoveredTarget?.kind === "cluster" &&
            cfg.hoveredTarget.id === slot.clusterId;
          slot.capMesh.rotation.y = visualElapsed * 1.5 + i * 0.4;
          const targetCapScale = isSelected ? 1.65 : isHovered ? 1.35 : 1.0;
          slot.capMesh.scale.setScalar(
            THREE.MathUtils.damp(slot.capMesh.scale.x, targetCapScale, 8, dt)
          );
          const ringScale = isSelected
            ? slot.baseRadiusScale * (1.28 + 0.1 * Math.sin(visualElapsed * 3.8))
            : isHovered
            ? slot.baseRadiusScale * 1.18
            : slot.baseRadiusScale;
          slot.ringMesh.scale.setScalar(ringScale);
          slot.ringMat.opacity = isSelected ? 0.96 : isHovered ? 0.88 : 0.68;
          slot.pillarMat.emissiveIntensity = isSelected ? 1.6 : isHovered ? 1.25 : 0.78;
        }
      }

      // Update surface beacon focus rings & gentle spin on octahedrons
      if (layerCfg.sites) {
        for (let i = 0; i < siteObjects.length; i++) {
          const item = siteObjects[i];
          const isSelected =
            cfg.selectedTarget.kind === "site" && cfg.selectedTarget.id === item.id;
          const isHovered =
            cfg.hoveredTarget?.kind === "site" && cfg.hoveredTarget.id === item.id;
          const targetScale = isSelected ? 1.55 : isHovered ? 1.3 : 1.0;
          item.crownMesh.rotation.y = visualElapsed * 1.4 + i;
          item.crownMesh.scale.setScalar(
            THREE.MathUtils.damp(item.crownMesh.scale.x, targetScale, 8, dt)
          );
          const ringPulse =
            isSelected || isHovered
              ? 1.25 + 0.12 * Math.sin(visualElapsed * 4)
              : 0.92 + 0.08 * Math.sin(visualElapsed * 2.2 + i);
          item.pulseRingMesh.scale.setScalar(ringPulse);
          item.pulseRingMat.opacity = isSelected ? 0.9 : isHovered ? 0.78 : 0.42;
        }
      }

      // Advance data packets along great-circle uplink curves
      if (layerCfg.links) {
        for (let i = 0; i < linkEntries.length; i++) {
          const entry = linkEntries[i];
          const t = (visualElapsed * 0.35 + entry.phaseOffset) % 1;
          const exactIdx = t * (entry.vectors.length - 1);
          const idx0 = Math.floor(exactIdx);
          const idx1 = Math.min(entry.vectors.length - 1, idx0 + 1);
          const alpha = exactIdx - idx0;
          entry.packetMesh.position.lerpVectors(
            entry.vectors[idx0],
            entry.vectors[idx1],
            alpha
          );
        }
      }

      // Advance multi-part satellites along Keplerian circular rings & align craft attitude + swath
      const nextTelemetry: Record<string, LatLon> = {};
      for (let i = 0; i < satelliteEntries.length; i++) {
        const entry = satelliteEntries[i];
        const st = computeSatelliteState(
          entry.mission,
          simElapsed,
          GLOBE_RADIUS,
          earthGroup.rotation.y
        );
        nextTelemetry[entry.mission.id] = st.subSatellite;

        const isFocused =
          cfg.focusedSatelliteId === "all" || cfg.focusedSatelliteId === entry.mission.id;
        const isSelected =
          cfg.selectedTarget.kind === "satellite" &&
          cfg.selectedTarget.id === entry.mission.id;

        entry.craft.group.position.set(st.position.x, st.position.y, st.position.z);

        // Build orthonormal frame: +Z along flight tangent, +Y outward radially, +X = Y x Z
        _vecNadir.set(st.position.x, st.position.y, st.position.z).normalize();
        _vecB.set(st.forward.x, st.forward.y, st.forward.z).normalize();
        _vecRight.crossVectors(_vecNadir, _vecB).normalize();
        _matBasis.makeBasis(_vecRight, _vecNadir, _vecB);
        _quatA.setFromRotationMatrix(_matBasis);
        entry.craft.group.quaternion.copy(_quatA);

        const craftScale = isSelected ? 1.32 : isFocused ? 1.0 : 0.78;
        entry.craft.group.scale.setScalar(
          THREE.MathUtils.damp(entry.craft.group.scale.x, craftScale, 8, dt)
        );
        entry.orbitMat.opacity = isSelected ? 0.92 : isFocused ? 0.44 : 0.14;

        // Swath beam cone spans from satellite position down to nadir Earth surface point
        const showThisSwath = layerCfg.swaths && (isFocused || isSelected);
        entry.swathConeMesh.visible = showThisSwath;
        entry.swathFootMesh.visible = showThisSwath;

        if (showThisSwath) {
          const swathScaleRadius =
            entry.mission.sensorType === "VHR Optical"
              ? 0.45
              : entry.mission.sensorType === "C-Band SAR"
              ? 1.05
              : 0.92;
          const beamLength = entry.mission.visualRadiusOffset - 0.08;
          entry.swathConeMesh.position.set(st.position.x, st.position.y, st.position.z);
          _quatA.setFromUnitVectors(_vecUp, _vecNadir);
          entry.swathConeMesh.quaternion.copy(_quatA);
          entry.swathConeMesh.scale.set(swathScaleRadius, beamLength, swathScaleRadius);
          entry.swathConeMat.opacity = isSelected ? 0.22 : 0.11;

          entry.swathFootMesh.position.set(
            st.nadirPoint.x * 1.006,
            st.nadirPoint.y * 1.006,
            st.nadirPoint.z * 1.006
          );
          _quatA.setFromUnitVectors(_vecUp, _vecNadir);
          entry.swathFootMesh.quaternion.copy(_quatA);
          entry.swathFootMesh.rotateX(Math.PI / 2);
          entry.swathFootMesh.scale.setScalar(swathScaleRadius);
          entry.swathFootMat.opacity = isSelected ? 0.85 : 0.48;
        }
      }

      // Smooth spherical orbital glide & decaying drag release inertia
      if (camTransition.active) {
        const res = interpolateSphericalOrbit(
          camera.position,
          camTransition.goalPos,
          dt,
          4.6,
          4.2
        );
        camera.position.set(res.position.x, res.position.y, res.position.z);
        if (res.settled) {
          camTransition.active = false;
        }
      } else if (!orbitInertia.isDragging && (Math.abs(orbitInertia.azVel) > 0.002 || Math.abs(orbitInertia.polVel) > 0.002)) {
        _spherical.setFromVector3(camera.position);
        _spherical.theta += orbitInertia.azVel * dt;
        _spherical.phi = Math.max(0.18, Math.min(Math.PI - 0.18, _spherical.phi + orbitInertia.polVel * dt));
        camera.position.setFromSpherical(_spherical);
        const decay = Math.exp(-3.4 * dt);
        orbitInertia.azVel *= decay;
        orbitInertia.polVel *= decay;
      }

      controls.update(dt);
      stars.points.rotation.y = visualElapsed * 0.004;

      // Throttle React telemetry HUD sync to ~5Hz so zero frame drops happen
      if (now - lastHudSync > 200) {
        lastHudSync = now;
        setTelemetry({
          subSatLatLon: nextTelemetry,
          solarUtcHour: solarUtcRef.current,
          sunDir: {
            x: sunDirUniform.value.x,
            y: sunDirUniform.value.y,
            z: sunDirUniform.value.z,
          },
          earthRotationY: earthGroup.rotation.y,
        });
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", onResize);
      controls.removeEventListener("start", onControlStart);
      controls.removeEventListener("change", onControlChange);
      controls.removeEventListener("end", onControlEnd);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();

      stars.geometry.dispose();
      stars.material.dispose();
      dayFallback.dispose();
      nightFallback.dispose();
      heatmapTex.dispose();
      loadedDayTex?.dispose();
      loadedNightTex?.dispose();
      envTex.dispose();

      for (const geo of disposableGeometries) geo.dispose();
      for (const mat of disposableMaterials) mat.dispose();

      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    overlayCommandRef.current?.syncHeatmapTexture(heatmapMetric, heatmapPalette);
  }, [heatmapMetric, heatmapPalette]);

  useEffect(() => {
    overlayCommandRef.current?.syncClusterGeometry(spatialClusters);
  }, [spatialClusters]);

  const activeSurvey = useMemo(
    () => SURVEY_DISCIPLINES.find((d) => d.id === activeSurveyId) || SURVEY_DISCIPLINES[0],
    [activeSurveyId]
  );

  const activeMission = useMemo(() => {
    if (selectedTarget.kind !== "satellite") return null;
    return SATELLITE_MISSIONS.find((m) => m.id === selectedTarget.id) || SATELLITE_MISSIONS[0];
  }, [selectedTarget]);

  const activeSite = useMemo(() => {
    if (selectedTarget.kind !== "site") return null;
    return SPATIAL_INTEL_SITES.find((s) => s.id === selectedTarget.id) || SPATIAL_INTEL_SITES[0];
  }, [selectedTarget]);

  const activeCluster = useMemo(() => {
    if (selectedTarget.kind !== "cluster") return null;
    return (
      spatialClusters.find((c) => c.id === selectedTarget.id) ||
      spatialClusters[0] ||
      null
    );
  }, [selectedTarget, spatialClusters]);

  const activeSubSat = activeMission
    ? telemetry.subSatLatLon[activeMission.id] || { lat: 0, lon: 0 }
    : null;

  const activeTargetCoords: LatLon = useMemo(() => {
    if (activeSubSat) return activeSubSat;
    if (activeCluster) return activeCluster.centroid;
    if (activeSite) return activeSite.coords;
    return { lat: 30.04, lon: 31.21 };
  }, [activeSubSat, activeCluster, activeSite]);

  const activeTargetSolar = useMemo(
    () =>
      computeSolarPhaseAtCoord(
        activeTargetCoords.lat,
        activeTargetCoords.lon,
        telemetry.sunDir,
        telemetry.earthRotationY
      ),
    [activeTargetCoords.lat, activeTargetCoords.lon, telemetry.sunDir, telemetry.earthRotationY]
  );

  const hoveredTargetSummary = useMemo(() => {
    if (!hoveredTarget) return null;
    if (hoveredTarget.kind === "satellite") {
      const m = SATELLITE_MISSIONS.find((item) => item.id === hoveredTarget.id);
      return m ? { title: m.name, kind: m.sensorType } : null;
    }
    if (hoveredTarget.kind === "cluster") {
      const c = spatialClusters.find((item) => item.id === hoveredTarget.id);
      return c
        ? {
            title: `${c.label} (${c.totalPopulationM}M)`,
            kind: c.dominantSector,
          }
        : null;
    }
    const s = SPATIAL_INTEL_SITES.find((item) => item.id === hoveredTarget.id);
    return s ? { title: s.name, kind: s.sector } : null;
  }, [hoveredTarget, spatialClusters]);

  const activeHeatmapMeta = useMemo(
    () =>
      HEATMAP_METRICS.find((m) => m.id === heatmapMetric) || HEATMAP_METRICS[0],
    [heatmapMetric]
  );

  const spatialLayerCounts = useMemo(() => countActiveSpatialLayers(layers), [layers]);

  const activeLayerKeys = useMemo(
    () =>
      GLOBE_LAYER_DEFINITIONS.filter((def) => layers[def.id])
        .map((def) => def.id)
        .join(","),
    [layers]
  );

  const toggleLayer = (layerId: GlobeLayerId) => {
    setLayers((prev) => ({ ...prev, [layerId]: !prev[layerId] }));
  };

  const applyLayerPresetMode = (
    preset: "all" | "datum-clean" | "eo-constellation" | "demographic"
  ) => {
    setLayers(createGlobeLayerPreset(preset));
  };

  const handleSelectCluster = (cluster: SpatialCluster) => {
    if (!layers.clusters) {
      setLayers((prev) => ({ ...prev, clusters: true }));
    }
    setSelectedTarget({ kind: "cluster", id: cluster.id });
    cameraCommandRef.current?.triggerFocus(cluster.centroid, 24.5, false);
  };

  const applySurveyDisciplineState = (item: (typeof SURVEY_DISCIPLINES)[number]) => {
    setActiveSurveyId(item.id);
    const preset = GLOBE_CAMERA_PRESETS.find((p) => p.id === item.presetId);
    if (preset) {
      setActivePresetId(preset.id);
      cameraCommandRef.current?.triggerFocus(preset.coords, preset.distance, false);
    }

    if (item.satelliteId) {
      setSelectedTarget({ kind: "satellite", id: item.satelliteId });
      setFocusedSatelliteId(item.satelliteId);
    } else {
      setFocusedSatelliteId("all");
      setSelectedTarget({ kind: "site", id: item.siteId });
    }
  };

  useEffect(() => {
    if (standalone || isSurveyManual) return;
    const item = SURVEY_DISCIPLINES[scrollSurveyIdx];
    if (item && item.id !== activeSurveyId) {
      applySurveyDisciplineState(item);
    }
  }, [scrollSurveyIdx, isSurveyManual, standalone, activeSurveyId]);

  useEffect(() => {
    if (standalone || isSurveyManual || prefersReducedGlobe) return;
    // Gently advance daylight solar longitude arc across stages so terminator illumination evolves as you scroll
    const arcHour = (14.2 + surveyOverallProgress * 5.2) % 24;
    solarUtcRef.current = arcHour;
    cameraCommandRef.current?.setSolarUtc(arcHour);
  }, [surveyOverallProgress, isSurveyManual, standalone, prefersReducedGlobe]);

  const handlePresetSelect = (presetId: string) => {
    if (!standalone) {
      const idx = SURVEY_DISCIPLINES.findIndex((d) => d.id === activeSurveyId);
      selectSurveyManual(idx >= 0 ? idx : 0);
    }
    const preset = GLOBE_CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    cameraCommandRef.current?.triggerFocus(preset.coords, preset.distance, false);
  };

  const handleSelectSurveyDiscipline = (disciplineId: string, idx: number) => {
    const item = SURVEY_DISCIPLINES.find((d) => d.id === disciplineId);
    if (!item) return;
    selectSurveyManual(idx);
    applySurveyDisciplineState(item);
  };

  const handleSelectSatellite = (missionId: string) => {
    if (!standalone) {
      const idx = SURVEY_DISCIPLINES.findIndex((d) => d.id === activeSurveyId);
      selectSurveyManual(idx >= 0 ? idx : 0);
    }
    setSelectedTarget({ kind: "satellite", id: missionId });
    setFocusedSatelliteId(missionId);
    const sub = telemetry.subSatLatLon[missionId];
    if (sub) {
      cameraCommandRef.current?.triggerFocus(sub, 25.5, false);
    }
  };

  const containerHeightClass = standalone
    ? "h-[540px] sm:h-[520px] lg:h-[580px]"
    : compact
    ? "h-[500px] sm:h-[440px] lg:h-[450px] xl:h-[465px]"
    : "h-[500px] sm:h-[460px] lg:h-[470px] xl:h-[490px]";

  return (
    <section
      ref={sectionRef}
      id={compact ? "orbital-globe" : undefined}
      aria-label="Interactive Global Geodetic & Orbital Survey Globe"
      data-testid="spatial-globe-section"
      data-active-preset={activePresetId}
      data-active-survey={activeSurveyId}
      data-selected-target={`${selectedTarget.kind}:${selectedTarget.id}`}
      data-active-layers={activeLayerKeys}
      data-heatmap-metric={heatmapMetric}
      data-heatmap-palette={heatmapPalette}
      data-cluster-resolution={clusterResolution}
      data-cluster-count={String(spatialClusters.length)}
      data-coord-mode={coordMode}
      data-cursor-latlon={
        cursorInspection ? `${cursorInspection.coords.lat},${cursorInspection.coords.lon}` : "none"
      }
      data-pinned-latlon={
        pinnedProbe ? `${pinnedProbe.coords.lat},${pinnedProbe.coords.lon}` : "none"
      }
      data-controls-open={controlsOpen ? "true" : "false"}
      data-scroll-sync={standalone || isSurveyManual ? "manual" : "scroll"}
      className={`scroll-mt-24 relative overflow-x-clip ${
        standalone
          ? "pt-20 md:pt-24 pb-12 bg-blue-900 min-h-screen"
          : "lg:min-h-[295vh] bg-slate-50 dark:bg-blue-900 border-y border-slate-200 dark:border-slate-900"
      } transition-colors duration-300`}
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="orbital-grid"
        intensity={0.75}
        testId="spatial-globe-parallax-backdrop"
      />

      <div className={standalone ? "" : "lg:sticky lg:top-16 py-2.5 md:py-3.5"}>
        <ScrollSectionStage className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Staggered Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 mb-2.5 lg:mb-3">
          <div className="lg:max-w-lg xl:max-w-xl">
            <SectionHeader
              index={sectionIndex}
              category="Global Geodetic & Survey Observatory"
              title="Global Spatial Surveying &"
              highlight="Earth Coverage"
              description="Understand how geodetic GNSS control networks, aerial LiDAR corridors, bathymetric sonar, and orbital constellations measure Earth coordinates and terrain across standardized datums."
              tone={standalone ? "light" : "default"}
            />
          </div>

          {/* 5 Explanatory Survey Method Switchers + Scroll Sync Control */}
          <div className="flex flex-col lg:items-end gap-1.5 w-full lg:w-auto shrink-0">
            {!standalone && (
              <div className="flex items-center justify-between lg:justify-end gap-2 text-[11px] font-mono">
                {isSurveyManual ? (
                  <button
                    type="button"
                    onClick={resumeSurveyScrollSync}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-blue-500/50 bg-blue-500/10 text-blue-700 dark:text-cyan-300 hover:bg-blue-500/20 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Resume Scroll Sync</span>
                  </button>
                ) : (
                  <span className="text-blue-600 dark:text-cyan-400 tabular-nums">
                    Scroll Auto · {Math.round(surveyOverallProgress * 100)}%
                  </span>
                )}
              </div>
            )}
            <div
              role="tablist"
              aria-label="Select geospatial survey methodology"
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5 w-full lg:w-auto"
            >
              {SURVEY_DISCIPLINES.map((disc, idx) => {
                const active = activeSurveyId === disc.id;
                const activeIdx = SURVEY_DISCIPLINES.findIndex((d) => d.id === activeSurveyId);
                const passed = idx < activeIdx;
                const specBadgeMap: Record<string, string> = {
                  "geodetic-gnss": "±1.5 cm H",
                  "aerial-lidar": "450 pts/m²",
                  "hydrographic-sonar": "IHO ±5 cm",
                  "multispectral-eo": "10m VNIR",
                  "insar-radar": "mm-InSAR",
                };
                const specBadge = specBadgeMap[disc.id] ?? disc.precision.split(" · ")[0];
                const isLastOdd = idx === SURVEY_DISCIPLINES.length - 1;
                return (
                  <button
                    key={disc.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectSurveyDiscipline(disc.id, idx)}
                    className={`relative overflow-hidden flex flex-col justify-between text-left px-2.5 py-1.5 rounded-lg border transition-colors ${
                      isLastOdd ? "col-span-2 sm:col-span-1" : ""
                    } ${
                      active
                        ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                        : passed
                        ? standalone
                          ? "border-emerald-500/40 bg-blue-800/80 text-slate-200 hover:border-slate-600"
                          : "border-emerald-500/40 bg-emerald-50/40 dark:bg-blue-800 text-slate-800 dark:text-slate-200 hover:border-blue-500/60"
                        : standalone
                        ? "border-slate-800 bg-blue-800 text-slate-300 hover:border-slate-700 hover:text-white"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 text-slate-700 dark:text-slate-300 hover:border-blue-500/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 w-full">
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-[10px] font-semibold tabular-nums ${
                          active
                            ? "text-blue-100"
                            : passed
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-blue-600 dark:text-sky-400"
                        }`}
                      >
                        {passed && <CheckCircle2 className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />}
                        {disc.code}
                      </span>
                      <span
                        className={`font-mono text-[9px] whitespace-nowrap ${
                          active
                            ? "text-blue-100/90"
                            : standalone
                            ? "text-slate-400"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {specBadge}
                      </span>
                    </div>
                    <div className="font-display font-semibold text-[11px] leading-tight mt-0.5 whitespace-nowrap">
                      {disc.shortLabel}
                    </div>
                    {((active && !standalone && !isSurveyManual) || passed) && (
                      <span
                        aria-hidden="true"
                        style={{
                          transform: `scaleX(${
                            passed ? 1 : Math.max(0.1, surveyLocalProgress)
                          })`,
                        }}
                        className={`absolute bottom-0 left-0 h-0.5 w-full origin-left ${
                          passed ? "bg-emerald-500/80" : "bg-cyan-300"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Wide Side-by-Side Explanatory Observatory Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left Panel: Clear Plain-Language Survey Explanation & Instrumentation */}
          <aside
            className={`lg:col-span-4 rounded-2xl border p-3.5 xl:p-4 flex flex-col justify-between shadow-sm ${
              standalone
                ? "border-slate-800 bg-blue-800/90 text-white"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 text-slate-950 dark:text-white"
            }`}
          >
            <div className="space-y-2.5">
              <motion.div
                key={activeSurvey.id}
                initial={prefersReducedGlobe ? false : { opacity: 0.65, y: 7 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span
                    className={`inline-flex items-center gap-1.5 font-semibold ${
                      standalone ? "text-sky-400" : "text-blue-700 dark:text-sky-400"
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    METHOD {activeSurvey.code}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded border text-[10px] ${
                      standalone
                        ? "border-slate-700 bg-blue-900 text-slate-300"
                        : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-blue-900 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {activeSurvey.datum}
                  </span>
                </div>

                <div>
                  <h3 className="font-display font-bold text-lg sm:text-xl tracking-tight leading-snug">
                    {activeSurvey.title}
                  </h3>
                  <p
                    className={`mt-1.5 text-xs sm:text-[13px] leading-relaxed ${
                      standalone ? "text-slate-300" : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {activeSurvey.explanation}
                  </p>
                </div>
              </motion.div>

              {/* Technical Benchmark Grid */}
              <div
                className={`grid grid-cols-2 gap-2 pt-2.5 border-t text-xs ${
                  standalone ? "border-slate-800" : "border-slate-100 dark:border-slate-800"
                }`}
              >
                <motion.div
                  key={`${activeSurvey.id}-inst`}
                  initial={prefersReducedGlobe ? false : { opacity: 0.55, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: 0.03 }}
                  className={`p-2 rounded-xl border ${
                    standalone
                      ? "border-slate-800 bg-blue-900/70"
                      : "border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-blue-900/60"
                  }`}
                >
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    INSTRUMENT
                  </div>
                  <div className="font-medium mt-0.5 leading-snug text-[11px] sm:text-xs">{activeSurvey.instrument}</div>
                </motion.div>
                <motion.div
                  key={`${activeSurvey.id}-prec`}
                  initial={prefersReducedGlobe ? false : { opacity: 0.55, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: 0.06 }}
                  className={`p-2 rounded-xl border ${
                    standalone
                      ? "border-slate-800 bg-blue-900/70"
                      : "border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-blue-900/60"
                  }`}
                >
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    PRECISION
                  </div>
                  <div
                    className={`font-mono font-semibold mt-0.5 tabular-nums text-[11px] sm:text-xs ${
                      standalone ? "text-sky-300" : "text-blue-700 dark:text-sky-300"
                    }`}
                  >
                    {activeSurvey.precision}
                  </div>
                </motion.div>
                <motion.div
                  key={`${activeSurvey.id}-swath`}
                  initial={prefersReducedGlobe ? false : { opacity: 0.55, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: 0.09 }}
                  className={`p-2 rounded-xl border ${
                    standalone
                      ? "border-slate-800 bg-blue-900/70"
                      : "border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-blue-900/60"
                  }`}
                >
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    COVERAGE SWATH
                  </div>
                  <div className="font-mono font-medium mt-0.5 tabular-nums text-[11px] sm:text-xs">{activeSurvey.swath}</div>
                </motion.div>
                <motion.div
                  key={`${activeSurvey.id}-del`}
                  initial={prefersReducedGlobe ? false : { opacity: 0.55, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: 0.12 }}
                  className={`p-2 rounded-xl border ${
                    standalone
                      ? "border-slate-800 bg-blue-900/70"
                      : "border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-blue-900/60"
                  }`}
                >
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    DELIVERABLE
                  </div>
                  <div className="font-medium mt-0.5 leading-snug text-[11px] sm:text-xs">{activeSurvey.deliverable}</div>
                </motion.div>
              </div>

              {/* 3-Step Visual Workflow Breakdown */}
              <div className="space-y-1.5 pt-0.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Survey Engineering Sequence
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {activeSurvey.pipeline.map((stepLabel, idx) => (
                    <motion.div
                      key={`${activeSurvey.id}-seq-${idx}`}
                      initial={prefersReducedGlobe ? false : { opacity: 0.5, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.26, delay: 0.05 * idx }}
                      className={`rounded-lg border px-2 py-1.5 text-[11px] leading-tight ${
                        standalone
                          ? "border-slate-800 bg-blue-900 text-slate-200"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      <div
                        className={`font-mono text-[10px] font-semibold mb-0.5 ${
                          standalone ? "text-sky-400" : "text-blue-600 dark:text-sky-400"
                        }`}
                      >
                        0{idx + 1}
                      </div>
                      <div className="font-medium">{stepLabel}</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            <div
              className={`mt-2 pt-2.5 border-t flex items-center justify-between gap-2 ${
                standalone ? "border-slate-800" : "border-slate-100 dark:border-slate-800"
              }`}
            >
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                ISO 19115 · OGC Ready
              </span>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors"
              >
                <span>Survey Specs</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </aside>

          {/* Right Wide Interactive 3D Earth Survey Viewport */}
          <div
            className={`lg:col-span-8 relative w-full ${containerHeightClass} rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#17334d] shadow-xl`}
          >
            {/* Isolated Empty Canvas Mount */}
            <div
              ref={canvasMountRef}
              data-testid="spatial-globe-canvas"
              aria-label="Interactive 3D Earth Geodetic and Orbital Survey Viewport"
              className="w-full h-full select-none"
            />

            {/* WebGL Fallback Card if context is unavailable/lost */}
            {webglStatus !== "active" && (
              <div className="absolute inset-0 z-20 flex items-center justify-center p-6 bg-blue-900/95 text-center">
                <div className="max-w-md space-y-3 rounded-xl border border-slate-800 bg-blue-800/90 p-5 text-slate-200">
                  <Globe2 className="w-8 h-8 text-sky-400 mx-auto" aria-hidden="true" />
                  <h4 className="font-display font-semibold text-base text-white">
                    {webglStatus === "lost"
                      ? "3D Viewport Interrupted"
                      : "Hardware 3D Accelerators Unavailable"}
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Survey telemetry remains synchronized. Active reference coordinate:{" "}
                    <span className="font-mono text-sky-300 tabular-nums">
                      {formatCoordinatePair(activeTargetCoords.lat, activeTargetCoords.lon, coordMode)}
                    </span>{" "}
                    ({computeUtmZoneLabel(activeTargetCoords.lat, activeTargetCoords.lon)}).
                  </p>
                </div>
              </div>
            )}

            {/* Top HUD Row: Left Real-Time Coordinate Inspection Badges + Right Interactive Layer Controls */}
            <div className="pointer-events-none absolute top-3 inset-x-3 z-20 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              {/* Left Inspection Badges Stack */}
              <div className="flex flex-col gap-1.5 sm:max-w-[410px] w-full sm:w-auto">
                {/* Primary Active Mission / Beacon Coordinate Telemetry Badge */}
                <div
                  data-testid="globe-target-badge"
                  className="pointer-events-auto rounded-xl border border-slate-700/80 px-3 py-2 sm:px-3.5 sm:py-2.5 shadow-xl text-slate-100"
                  style={{ backgroundColor: "rgba(6, 14, 32, 0.9)" }}
                >
                  {activeMission && activeSubSat ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Satellite
                            className="w-4 h-4 shrink-0"
                            style={{ color: activeMission.color }}
                            aria-hidden="true"
                          />
                          <span className="font-display font-bold text-xs sm:text-sm text-white whitespace-nowrap">
                            {activeMission.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setCoordMode((m) => (m === "dd" ? "dms" : "dd"))}
                            aria-label={`Switch coordinate display to ${coordMode === "dd" ? "DMS" : "Decimal Degrees"}`}
                            className="px-1.5 py-0.5 rounded border border-slate-700 bg-blue-800 font-mono text-[9px] text-sky-300 hover:border-sky-400 transition-colors"
                          >
                            {coordMode.toUpperCase()}
                          </button>
                          <span className="font-mono text-[10px] text-amber-300 tabular-nums whitespace-nowrap">
                            {formatSolarUtcLabel(telemetry.solarUtcHour)}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-12 gap-x-2.5 gap-y-1 pt-1.5 border-t border-slate-800 font-mono text-[10px]">
                        <div className="sm:col-span-5">
                          <div className="text-slate-400 text-[9px]">NADIR WGS 84</div>
                          <div className="text-sky-300 font-semibold tabular-nums whitespace-nowrap">
                            {formatCoordinatePair(activeSubSat.lat, activeSubSat.lon, coordMode)}
                          </div>
                        </div>
                        <div className="sm:col-span-3">
                          <div className="text-slate-400 text-[9px]">GRID / ZONE</div>
                          <div className="text-slate-100 font-semibold tabular-nums whitespace-nowrap">
                            {computeUtmZoneLabel(activeSubSat.lat, activeSubSat.lon)}
                          </div>
                        </div>
                        <div className="col-span-2 sm:col-span-4">
                          <div className="text-slate-400 text-[9px]">ORBIT / SWATH</div>
                          <div className="text-slate-100 font-semibold tabular-nums whitespace-nowrap">
                            {activeMission.altitudeKm} km · {activeMission.swathKm} km
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : activeCluster ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Users
                            className="w-4 h-4 shrink-0 text-teal-400"
                            aria-hidden="true"
                          />
                          <span className="font-display font-bold text-xs sm:text-sm text-white truncate">
                            {activeCluster.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setCoordMode((m) => (m === "dd" ? "dms" : "dd"))}
                            aria-label={`Switch coordinate display to ${coordMode === "dd" ? "DMS" : "Decimal Degrees"}`}
                            className="px-1.5 py-0.5 rounded border border-slate-700 bg-blue-800 font-mono text-[9px] text-sky-300 hover:border-sky-400 transition-colors"
                          >
                            {coordMode.toUpperCase()}
                          </button>
                          <span className="font-mono text-[10px] text-teal-300 tabular-nums whitespace-nowrap">
                            {activeCluster.memberCount} {activeCluster.memberCount === 1 ? "Hub" : "Hubs"}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-12 gap-x-2.5 gap-y-1 pt-1.5 border-t border-slate-800 font-mono text-[10px]">
                        <div className="sm:col-span-5">
                          <div className="text-slate-400 text-[9px]">CENTROID WGS 84</div>
                          <div className="text-sky-300 font-semibold tabular-nums whitespace-nowrap">
                            {formatCoordinatePair(activeCluster.centroid.lat, activeCluster.centroid.lon, coordMode)}
                          </div>
                        </div>
                        <div className="sm:col-span-3">
                          <div className="text-slate-400 text-[9px]">POPULATION</div>
                          <div className="text-amber-300 font-semibold tabular-nums whitespace-nowrap">
                            {activeCluster.totalPopulationM}M
                          </div>
                        </div>
                        <div className="col-span-2 sm:col-span-4">
                          <div className="text-slate-400 text-[9px]">DENSITY / GROWTH</div>
                          <div className="text-slate-100 font-semibold tabular-nums whitespace-nowrap">
                            {(activeCluster.avgDensityPerKm2 / 1000).toFixed(1)}k/km² · +{activeCluster.avgGrowthPct}%
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : activeSite ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Radio
                            className="w-4 h-4 shrink-0"
                            style={{ color: activeSite.color }}
                            aria-hidden="true"
                          />
                          <span className="font-display font-bold text-xs sm:text-sm text-white truncate">
                            {activeSite.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setCoordMode((m) => (m === "dd" ? "dms" : "dd"))}
                            aria-label={`Switch coordinate display to ${coordMode === "dd" ? "DMS" : "Decimal Degrees"}`}
                            className="px-1.5 py-0.5 rounded border border-slate-700 bg-blue-800 font-mono text-[9px] text-sky-300 hover:border-sky-400 transition-colors"
                          >
                            {coordMode.toUpperCase()}
                          </button>
                          <span className="font-mono text-[10px] text-amber-300 tabular-nums whitespace-nowrap">
                            {formatSolarUtcLabel(telemetry.solarUtcHour)}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-12 gap-x-2.5 gap-y-1 pt-1.5 border-t border-slate-800 font-mono text-[10px]">
                        <div className="sm:col-span-5">
                          <div className="text-slate-400 text-[9px]">WGS 84</div>
                          <div className="text-sky-300 font-semibold tabular-nums whitespace-nowrap">
                            {formatCoordinatePair(activeSite.coords.lat, activeSite.coords.lon, coordMode)}
                          </div>
                        </div>
                        <div className="sm:col-span-3">
                          <div className="text-slate-400 text-[9px]">GRID / ZONE</div>
                          <div className="text-slate-100 font-semibold tabular-nums whitespace-nowrap">
                            {computeUtmZoneLabel(activeSite.coords.lat, activeSite.coords.lon)}
                          </div>
                        </div>
                        <div className="col-span-2 sm:col-span-4">
                          <div className="text-slate-400 text-[9px]">PRECISION</div>
                          <div className="text-slate-100 font-semibold whitespace-nowrap">
                            {activeSite.resolution}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Live Cursor / Hovered Target & Pinned Coordinate Inspection Badges */}
                <div className="flex flex-col gap-1">
                  <div
                    data-testid="globe-cursor-badge"
                    className="pointer-events-auto rounded-lg border border-slate-700/80 px-2.5 py-1.5 shadow-lg text-[10px] font-mono text-slate-200 flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1"
                    style={{ backgroundColor: "rgba(6, 14, 32, 0.88)" }}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Crosshair
                        className={`w-3.5 h-3.5 shrink-0 ${
                          cursorInspection ? "text-cyan-400" : "text-slate-500"
                        }`}
                        aria-hidden="true"
                      />
                      {cursorInspection ? (
                        <span className="tabular-nums whitespace-nowrap">
                          <span className="text-slate-400">CURSOR </span>
                          <span className="text-cyan-300 font-semibold">
                            {formatCoordinatePair(
                              cursorInspection.coords.lat,
                              cursorInspection.coords.lon,
                              coordMode
                            )}
                          </span>
                          <span className="text-slate-500"> · </span>
                          <span className="text-slate-200">{cursorInspection.utmZone}</span>
                          {layers.heatmap && cursorInspection.demographic.intensity >= 0.04 && (
                            <>
                              <span className="text-slate-500"> · </span>
                              <span className="text-amber-300">
                                {cursorInspection.demographic.formattedValue}
                              </span>
                            </>
                          )}
                        </span>
                      ) : hoveredTargetSummary ? (
                        <span className="whitespace-nowrap">
                          <span className="text-slate-400">TARGET </span>
                          <span className="text-sky-300 font-semibold">
                            {hoveredTargetSummary.title}
                          </span>
                        </span>
                      ) : (
                        <span className="text-slate-400 whitespace-nowrap">
                          Hover surface to inspect · Click to pin
                        </span>
                      )}
                    </div>

                    {cursorInspection && (
                      <span
                        className={`inline-flex items-center gap-1 shrink-0 whitespace-nowrap ${
                          cursorInspection.solar.phase === "Daylight"
                            ? "text-amber-300"
                            : cursorInspection.solar.phase === "Twilight"
                            ? "text-orange-300"
                            : "text-slate-400"
                        }`}
                      >
                        {cursorInspection.solar.phase === "Daylight" ? (
                          <Sun className="w-3 h-3" aria-hidden="true" />
                        ) : cursorInspection.solar.phase === "Twilight" ? (
                          <Sunrise className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <Moon className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span className="tabular-nums">
                          {cursorInspection.solar.phase} ({cursorInspection.solar.elevationDeg}°)
                        </span>
                      </span>
                    )}
                  </div>

                  {pinnedProbe && (
                    <div
                      data-testid="globe-pinned-badge"
                      className="pointer-events-auto rounded-lg border border-amber-500/50 px-2.5 py-1.5 shadow-lg text-[10px] font-mono text-slate-100 flex flex-wrap items-center justify-between gap-x-2 gap-y-1"
                      style={{ backgroundColor: "rgba(15, 23, 42, 0.92)" }}
                    >
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                        <span className="tabular-nums">
                          <span className="text-amber-300 font-semibold">PIN </span>
                          <span className="text-white whitespace-nowrap">
                            {formatCoordinatePair(
                              pinnedProbe.coords.lat,
                              pinnedProbe.coords.lon,
                              coordMode
                            )}
                          </span>
                          <span className="text-slate-400 whitespace-nowrap"> · {pinnedProbe.utmZone}</span>
                          {pinnedProbe.demographic.intensity >= 0.04 && (
                            <span className="text-teal-300 whitespace-nowrap">
                              {" "}
                              · {pinnedProbe.demographic.formattedValue}
                            </span>
                          )}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            cameraCommandRef.current?.triggerFocus(pinnedProbe.coords, 21, false)
                          }
                          aria-label="Center camera on pinned surface coordinate"
                          className="px-1.5 py-0.5 rounded border border-slate-700 bg-slate-800/90 text-sky-300 hover:border-sky-400 transition-colors"
                        >
                          Focus
                        </button>
                        <button
                          type="button"
                          onClick={() => setPinnedProbe(null)}
                          aria-label="Clear pinned surface coordinate"
                          className="p-0.5 rounded border border-slate-700 bg-slate-800/90 text-slate-300 hover:text-white hover:border-slate-500 transition-colors"
                        >
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Interactive Spatial Analytics & Layer Stack Drawers */}
              <div className="flex flex-col items-end gap-1.5 shrink-0 w-full sm:w-auto">
                <div className="pointer-events-auto flex items-center gap-1.5">
                  <div
                    className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 px-2.5 py-1 text-[10px] font-mono text-slate-300 tabular-nums whitespace-nowrap"
                    style={{ backgroundColor: "rgba(6, 14, 32, 0.88)" }}
                  >
                    <span className="text-slate-400">SOLAR PHASE</span>
                    <span className="text-amber-300 font-semibold">
                      {activeTargetSolar.phase} ({activeTargetSolar.elevationDeg}°)
                    </span>
                  </div>

                  <button
                    type="button"
                    data-testid="globe-analytics-toggle"
                    onClick={() => {
                      setAnalyticsDrawerOpen((v) => !v);
                      setLayersDrawerOpen(false);
                    }}
                    aria-expanded={analyticsDrawerOpen}
                    aria-controls="spatial-globe-analytics-drawer"
                    aria-label="Toggle clustering and demographic heatmap tools"
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-mono transition-colors shadow-lg whitespace-nowrap ${
                      analyticsDrawerOpen
                        ? "border-amber-400 bg-amber-500/20 text-amber-200"
                        : "border-slate-700/80 text-slate-200 hover:border-amber-400 hover:text-white"
                    }`}
                    style={{
                      backgroundColor: analyticsDrawerOpen ? "rgba(180, 83, 9, 0.35)" : "rgba(6, 14, 32, 0.9)",
                    }}
                  >
                    <BarChart3 className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                    <span>Analytics</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setLayersDrawerOpen((v) => !v);
                      setAnalyticsDrawerOpen(false);
                    }}
                    aria-expanded={layersDrawerOpen}
                    aria-controls="spatial-globe-layers-drawer"
                    aria-label="Toggle spatial globe layers panel"
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-mono transition-colors shadow-lg whitespace-nowrap ${
                      layersDrawerOpen
                        ? "border-sky-400 bg-sky-500/20 text-sky-200"
                        : "border-slate-700/80 text-slate-200 hover:border-sky-400 hover:text-white"
                    }`}
                    style={{
                      backgroundColor: layersDrawerOpen ? "rgba(14, 116, 144, 0.35)" : "rgba(6, 14, 32, 0.9)",
                    }}
                  >
                    <Layers className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                    <span>Layers</span>
                    <span className="text-sky-300 font-semibold tabular-nums">
                      {spatialLayerCounts.active}/{spatialLayerCounts.total}
                    </span>
                  </button>
                </div>

                {analyticsDrawerOpen && (
                  <div
                    id="spatial-globe-analytics-drawer"
                    data-testid="globe-analytics-drawer"
                    role="region"
                    aria-label="Spatial clustering and demographic heatmap controls"
                    className="pointer-events-auto w-full sm:w-[340px] max-h-[260px] sm:max-h-none overflow-y-auto rounded-xl border border-slate-700/90 p-2.5 shadow-2xl space-y-2.5 text-slate-100"
                    style={{ backgroundColor: "rgba(6, 14, 32, 0.95)" }}
                  >
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-800">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-white whitespace-nowrap">
                        <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                        Demographic &amp; Cluster Tools
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          aria-pressed={layers.heatmap}
                          aria-label="Toggle Demographic Heatmap overlay"
                          onClick={() => toggleLayer("heatmap")}
                          className={`px-2 py-0.5 rounded text-[10px] font-mono border whitespace-nowrap transition-colors ${
                            layers.heatmap
                              ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                              : "border-slate-700 bg-blue-800 text-slate-400"
                          }`}
                        >
                          Heat
                        </button>
                        <button
                          type="button"
                          aria-pressed={layers.clusters}
                          aria-label="Toggle Spatial Clusters overlay"
                          onClick={() => toggleLayer("clusters")}
                          className={`px-2 py-0.5 rounded text-[10px] font-mono border whitespace-nowrap transition-colors ${
                            layers.clusters
                              ? "border-teal-400/60 bg-teal-500/20 text-teal-200"
                              : "border-slate-700 bg-blue-800 text-slate-400"
                          }`}
                        >
                          Clusters
                        </button>
                      </div>
                    </div>

                    {/* Heatmap Metric & Ramp Section */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="text-slate-400">DEMOGRAPHIC METRIC</span>
                        <span className="text-amber-300 tabular-nums">{activeHeatmapMeta.unit}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        {HEATMAP_METRICS.map((m) => {
                          const active = heatmapMetric === m.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => {
                                setHeatmapMetric(m.id);
                                if (!layers.heatmap) toggleLayer("heatmap");
                              }}
                              className={`px-2 py-1 rounded-md border text-[10.5px] font-medium whitespace-nowrap transition-colors ${
                                active
                                  ? "border-amber-400 bg-amber-500/20 text-amber-100"
                                  : "border-slate-800 bg-blue-800 text-slate-300 hover:border-slate-600"
                              }`}
                            >
                              {m.shortLabel}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <div className="flex items-center gap-1 shrink-0">
                          {(["thermal", "viridis"] as const).map((pal) => (
                            <button
                              key={pal}
                              type="button"
                              aria-pressed={heatmapPalette === pal}
                              onClick={() => setHeatmapPalette(pal)}
                              className={`px-1.5 py-0.5 rounded border text-[9.5px] font-mono capitalize whitespace-nowrap transition-colors ${
                                heatmapPalette === pal
                                  ? "border-sky-400 bg-sky-500/20 text-sky-200"
                                  : "border-slate-800 bg-blue-800 text-slate-400"
                              }`}
                            >
                              {pal}
                            </button>
                          ))}
                        </div>

                        <label className="flex items-center gap-1.5 text-[10px] font-mono text-slate-300 min-w-0 flex-1 justify-end">
                          <span className="text-slate-400 shrink-0">Alpha</span>
                          <input
                            type="range"
                            aria-label="Demographic heatmap opacity"
                            min={20}
                            max={95}
                            value={Math.round(heatmapOpacity * 100)}
                            onChange={(e) => setHeatmapOpacity(Number(e.target.value) / 100)}
                            className="w-20 accent-amber-400 cursor-pointer"
                          />
                          <span className="tabular-nums w-7 text-right">
                            {Math.round(heatmapOpacity * 100)}%
                          </span>
                        </label>
                      </div>

                      {/* Cartographic Scale Bar */}
                      <div className="space-y-0.5">
                        <div
                          className="h-2 rounded-full border border-slate-700/70"
                          style={{
                            background:
                              heatmapPalette === "viridis"
                                ? "linear-gradient(90deg, #1e3a8a 0%, #0d9488 35%, #84cc16 68%, #fde047 100%)"
                                : "linear-gradient(90deg, #0ea5e9 0%, #14b8a6 32%, #f59e0b 62%, #ef4444 86%, #fef08a 100%)",
                          }}
                        />
                        <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 tabular-nums">
                          <span>{activeHeatmapMeta.lowLabel}</span>
                          <span>Kernel Density Field</span>
                          <span>{activeHeatmapMeta.peakLabel}</span>
                        </div>
                      </div>
                    </div>

                    {/* Spatial Clustering Radius & Top Clusters */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-800">
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="text-slate-400">SPATIAL CLUSTERING RADIUS</span>
                        <span className="text-teal-300 font-semibold tabular-nums">
                          {spatialClusters.length} Clusters
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-1">
                        {CLUSTER_RESOLUTIONS.map((res) => {
                          const active = clusterResolution === res.id;
                          return (
                            <button
                              key={res.id}
                              type="button"
                              aria-pressed={active}
                              aria-label={`Set spatial clustering radius to ${res.label}`}
                              onClick={() => {
                                setClusterResolution(res.id);
                                if (!layers.clusters) toggleLayer("clusters");
                              }}
                              className={`px-2 py-1 rounded-md border text-[10px] font-mono whitespace-nowrap transition-colors ${
                                active
                                  ? "border-teal-400 bg-teal-500/20 text-teal-100"
                                  : "border-slate-800 bg-blue-800 text-slate-300 hover:border-slate-600"
                              }`}
                            >
                              {res.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-1 max-h-[112px] overflow-y-auto pr-0.5">
                        {spatialClusters.slice(0, 4).map((cluster) => {
                          const isSelected =
                            selectedTarget.kind === "cluster" &&
                            selectedTarget.id === cluster.id;
                          return (
                            <button
                              key={cluster.id}
                              type="button"
                              onClick={() => handleSelectCluster(cluster)}
                              className={`w-full flex items-center justify-between gap-2 rounded-lg border px-2 py-1 text-left transition-colors ${
                                isSelected
                                  ? "border-teal-400/70 bg-teal-500/15 text-white"
                                  : "border-slate-800 bg-blue-800/90 text-slate-300 hover:border-slate-600 hover:text-white"
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="text-[10.5px] font-medium truncate">
                                  {cluster.label}
                                </div>
                                <div className="text-[9px] font-mono text-slate-400 tabular-nums">
                                  {cluster.dominantSector} · {cluster.memberCount}{" "}
                                  {cluster.memberCount === 1 ? "hub" : "hubs"}
                                </div>
                              </div>
                              <div className="text-right shrink-0 font-mono text-[10px] tabular-nums">
                                <div className="text-amber-300 font-semibold">
                                  {cluster.totalPopulationM}M
                                </div>
                                <div className="text-[9px] text-teal-300">
                                  +{cluster.avgGrowthPct}%/yr
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {layersDrawerOpen && (
                  <div
                    id="spatial-globe-layers-drawer"
                    data-testid="globe-layers-drawer"
                    role="region"
                    aria-label="3D Globe spatial layer toggles"
                    className="pointer-events-auto w-full sm:w-[344px] max-h-[260px] sm:max-h-none overflow-y-auto rounded-xl border border-slate-700/90 p-2.5 shadow-2xl space-y-2 text-slate-100"
                    style={{ backgroundColor: "rgba(6, 14, 32, 0.94)" }}
                  >
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-800">
                      <span className="font-mono text-[11px] font-semibold text-white whitespace-nowrap">
                        Spatial Layers
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          aria-label="Enable all globe layers preset"
                          onClick={() => applyLayerPresetMode("all")}
                          className="px-2 py-0.5 rounded text-[10px] font-mono whitespace-nowrap border border-slate-700 bg-blue-800 text-sky-300 hover:border-sky-400 transition-colors"
                        >
                          All On
                        </button>
                        <button
                          type="button"
                          aria-label="Set Demographic GIS globe layers preset"
                          onClick={() => applyLayerPresetMode("demographic")}
                          className="px-2 py-0.5 rounded text-[10px] font-mono whitespace-nowrap border border-slate-700 bg-blue-800 text-amber-300 hover:border-amber-400 transition-colors"
                        >
                          Demo
                        </button>
                        <button
                          type="button"
                          aria-label="Set Datum Base globe layers preset"
                          onClick={() => applyLayerPresetMode("datum-clean")}
                          className="px-2 py-0.5 rounded text-[10px] font-mono whitespace-nowrap border border-slate-700 bg-blue-800 text-slate-300 hover:text-white hover:border-slate-500 transition-colors"
                        >
                          Datum Base
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      {GLOBE_LAYER_DEFINITIONS.filter((l) => l.category === "spatial").map((layer) => {
                        const enabled = layers[layer.id];
                        return (
                          <button
                            key={layer.id}
                            type="button"
                            role="switch"
                            aria-checked={enabled}
                            aria-label={`Toggle ${layer.label} layer`}
                            onClick={() => toggleLayer(layer.id)}
                            className={`flex items-center justify-between gap-1.5 rounded-lg border px-2 py-1.5 text-left transition-colors ${
                              enabled
                                ? "border-sky-500/45 bg-blue-800/95 text-white"
                                : "border-slate-800 bg-blue-900/80 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                            }`}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className="w-2 h-2 rounded-xs shrink-0"
                                style={{
                                  backgroundColor: enabled ? layer.accentHex : "#475569",
                                }}
                                aria-hidden="true"
                              />
                              <span className="text-[10.5px] font-medium truncate">
                                {layer.shortLabel}
                              </span>
                            </div>
                            <span
                              className={`shrink-0 font-mono text-[9px] px-1 py-0.5 rounded border ${
                                enabled
                                  ? "border-sky-500/40 bg-sky-500/15 text-sky-300"
                                  : "border-slate-800 bg-blue-800 text-slate-500"
                              }`}
                            >
                              {enabled ? "ON" : "OFF"}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-slate-800">
                      {GLOBE_LAYER_DEFINITIONS.filter((l) => l.category === "simulation").map((layer) => {
                        const enabled = layers[layer.id];
                        return (
                          <button
                            key={layer.id}
                            type="button"
                            role="switch"
                            aria-checked={enabled}
                            aria-label={`Toggle ${layer.label} simulation`}
                            onClick={() => toggleLayer(layer.id)}
                            className={`flex items-center justify-between gap-1.5 rounded-lg border px-2 py-1 text-left transition-colors ${
                              enabled
                                ? "border-amber-500/45 bg-blue-800/95 text-white"
                                : "border-slate-800 bg-blue-900/80 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                            }`}
                          >
                            <span className="text-[10.5px] font-medium truncate">
                              {layer.shortLabel}
                            </span>
                            <span
                              className={`shrink-0 font-mono text-[9px] px-1 py-0.5 rounded border ${
                                enabled
                                  ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                                  : "border-slate-800 bg-blue-800 text-slate-500"
                              }`}
                            >
                              {enabled ? "ON" : "OFF"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Collapsible Bottom Control Dock */}
            <div
              className={`pointer-events-none absolute inset-x-0 bottom-2.5 sm:bottom-3 px-2.5 sm:px-3 flex-col items-center z-10 ${
                analyticsDrawerOpen || layersDrawerOpen ? "hidden sm:flex" : "flex"
              }`}
            >
              <button
                type="button"
                onClick={() => setControlsOpen((prev) => !prev)}
                aria-expanded={controlsOpen}
                aria-label={controlsOpen ? "Hide orbit controls" : "Show orbit controls"}
                className="pointer-events-auto mb-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg border border-b-0 border-slate-700/80 text-[11px] font-mono text-slate-200 hover:text-sky-300 transition-colors"
                style={{ backgroundColor: "rgba(6, 14, 32, 0.9)" }}
              >
                {controlsOpen ? (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hide Controls (H)</span>
                  </>
                ) : (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Show Controls (H)</span>
                  </>
                )}
              </button>

              <div
                className={`w-full max-w-full transition-[opacity,transform] duration-200 origin-bottom ${
                  controlsOpen
                    ? "pointer-events-auto opacity-100 translate-y-0"
                    : "pointer-events-none opacity-0 translate-y-6 h-0 overflow-hidden"
                }`}
              >
                <div
                  className="rounded-xl border border-slate-700/80 px-2.5 py-2 shadow-2xl space-y-1.5"
                  style={{ backgroundColor: "rgba(6, 14, 32, 0.9)" }}
                >
                  {/* Row 1: Global Survey Camera Views + Speed */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1 overflow-x-auto max-w-full no-scrollbar">
                      <Compass className="w-3.5 h-3.5 text-sky-400 shrink-0" aria-hidden="true" />
                      {GLOBE_CAMERA_PRESETS.map((preset) => {
                        const active = activePresetId === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handlePresetSelect(preset.id)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 border transition-colors ${
                              active
                                ? "border-sky-400 bg-sky-500/20 text-sky-200"
                                : "border-slate-700/80 bg-blue-800/90 text-slate-300 hover:border-slate-500 hover:text-white"
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setSpeedMultiplier((prev) => (prev === 0 ? 1 : prev === 1 ? 3 : 0))
                        }
                        aria-label={speedMultiplier === 0 ? "Resume orbits" : "Adjust orbit speed"}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-700 bg-blue-800 text-[11px] font-mono text-sky-300 hover:border-sky-400 whitespace-nowrap shrink-0"
                      >
                        {speedMultiplier === 0 ? (
                          <Play className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <Pause className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>{speedMultiplier === 0 ? "Paused" : `${speedMultiplier}x`}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePresetSelect("global-survey-grid")}
                        aria-label="Reset globe view to Global Datum Grid"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-700 bg-blue-800 text-[11px] text-slate-300 hover:text-white hover:border-slate-500 whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        <span className="hidden sm:inline">Reset</span>
                      </button>
                    </div>
                  </div>

                  {/* Row 2: Orbital Sensor Tracks + Quick Primary Overlay Toggles */}
                  <div className="flex flex-wrap items-center justify-start gap-x-3 gap-y-1.5 pt-1.5 border-t border-slate-800/90">
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setFocusedSatelliteId("all")}
                        className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono whitespace-nowrap shrink-0 border transition-colors ${
                          focusedSatelliteId === "all"
                            ? "border-blue-400 bg-blue-600/25 text-blue-200"
                            : "border-slate-800 bg-blue-800 text-slate-400 hover:text-white"
                        }`}
                      >
                        All
                      </button>
                      {SATELLITE_MISSIONS.map((m) => {
                        const active =
                          selectedTarget.kind === "satellite" && selectedTarget.id === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => handleSelectSatellite(m.id)}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium whitespace-nowrap shrink-0 border transition-colors ${
                              active
                                ? "border-sky-400 bg-slate-800 text-white"
                                : "border-slate-800 bg-blue-800/90 text-slate-300 hover:border-slate-600 hover:text-white"
                            }`}
                          >
                            <span
                              className="w-2 h-2 rounded-xs shrink-0"
                              style={{ backgroundColor: m.color }}
                              aria-hidden="true"
                            />
                            <span>{m.name}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleLayer("heatmap")}
                        aria-pressed={layers.heatmap}
                        aria-label="Toggle Demographic Heatmap layer"
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] whitespace-nowrap shrink-0 border transition-colors ${
                          layers.heatmap
                            ? "border-amber-400/60 bg-amber-500/15 text-amber-200"
                            : "border-slate-800 bg-blue-800 text-slate-400"
                        }`}
                      >
                        <BarChart3 className="w-3 h-3" aria-hidden="true" />
                        <span>Heatmap</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleLayer("clusters")}
                        aria-pressed={layers.clusters}
                        aria-label="Toggle Spatial Clusters layer"
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] whitespace-nowrap shrink-0 border transition-colors ${
                          layers.clusters
                            ? "border-teal-400/60 bg-teal-500/15 text-teal-200"
                            : "border-slate-800 bg-blue-800 text-slate-400"
                        }`}
                      >
                        <Users className="w-3 h-3" aria-hidden="true" />
                        <span>Clusters</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleLayer("sites")}
                        aria-pressed={layers.sites}
                        aria-label="Toggle Control Beacons layer"
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] whitespace-nowrap shrink-0 border transition-colors ${
                          layers.sites
                            ? "border-sky-500/60 bg-sky-500/15 text-sky-200"
                            : "border-slate-800 bg-blue-800 text-slate-400"
                        }`}
                      >
                        <Radio className="w-3 h-3" aria-hidden="true" />
                        <span>Beacons</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleLayer("solar")}
                        aria-pressed={layers.solar}
                        aria-label="Toggle Solar Terminator layer"
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] whitespace-nowrap shrink-0 border transition-colors ${
                          layers.solar
                            ? "border-amber-400/60 bg-amber-500/15 text-amber-200"
                            : "border-slate-800 bg-blue-800 text-slate-400"
                        }`}
                      >
                        <Sun className="w-3 h-3" aria-hidden="true" />
                        <span>Solar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleLayer("spin")}
                        aria-pressed={layers.spin}
                        aria-label="Toggle Earth Spin rotation"
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] whitespace-nowrap shrink-0 border transition-colors ${
                          layers.spin
                            ? "border-sky-500/60 bg-sky-500/15 text-sky-200"
                            : "border-slate-800 bg-blue-800 text-slate-400"
                        }`}
                      >
                        <span>Spin</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        </ScrollSectionStage>
      </div>
    </section>
  );
}
