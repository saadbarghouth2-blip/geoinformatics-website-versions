import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useReducedMotion, useScroll, useSpring } from "motion/react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Layers,
  Pause,
  Play,
  RotateCcw,
  X,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  GRID_EXTENT,
  NETWORK_CAMERA_PRESETS,
  NETWORK_FAULT_PRESETS,
  NETWORK_NODES,
  NETWORK_SCROLL_ACTS,
  NETWORK_SEGMENTS,
  UTILITY_STRATA,
  computeNetworkActStepProgress,
  computeNetworkLayerReveal,
  computeNetworkScrollCameraPose,
  computeStrataExplodeOffsets,
  computeTerrainHeightAt,
  resolveNetworkScrollAct,
  samplePolylinePoint,
  traceSubnetworkIsolation,
  type NetworkCameraPresetId,
  type NetworkNode,
  type NetworkScrollActId,
  type Point3D,
  type StratumId,
} from "../utils/networkGrid3d";

import {
  addSegmentEngineeringHardware,
  buildGeologicalSkirtGeometry,
  buildGnssMonumentStations,
  buildRealisticNodeAssembly,
  buildRealisticUrbanDistrict,
  buildSegmentPolylineWithTangents,
  buildSurfaceManholeCovers,
  buildSubsurfaceDeckAssembly,
  createProceduralEngineeringTextures,
} from "../utils/networkGrid3dBuilders";

interface NetworkGrid3DStageProps {
  sectionIndex?: string;
}

const ADDITIONAL_NETWORKS = [
  { id: "wastewater", name: "Wastewater", description: "Gravity sewers & inspection chambers", color: "#a87b52", start: 0.43 },
  { id: "stormwater", name: "Stormwater", description: "Drainage pipes & collection inlets", color: "#4e9b9f", start: 0.52 },
  { id: "gas", name: "Gas", description: "Distribution mains & isolation points", color: "#daae42", start: 0.61 },
  { id: "cooling", name: "District cooling", description: "Supply and return pipework", color: "#728ec8", start: 0.70 },
] as const;

// Module-level scratch objects to keep render/animation tick completely allocation-free
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _quatA = new THREE.Quaternion();
const _scaleA = new THREE.Vector3();
const _matA = new THREE.Matrix4();
const _pointerNdc = new THREE.Vector2();
const _colorA = new THREE.Color();

interface NodeVisualEntry {
  node: NetworkNode;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  beaconMat: THREE.MeshStandardMaterial;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  plumbMesh: THREE.Mesh;
  plumbMat: THREE.MeshBasicMaterial;
}

interface SegmentVisualEntry {
  id: string;
  stratumId: Exclude<StratumId, "surface-grid">;
  fromNodeId: string;
  toNodeId: string;
  points: Point3D[];
  tangents: Point3D[];
  tubeRadius: number;
  tubeMat: THREE.MeshStandardMaterial;
  tubeGeometry: THREE.TubeGeometry;
  baseColor: THREE.Color;
  emissiveAccent: THREE.Color;
  packetStartIndex: number;
  packetCount: number;
}

export default function NetworkGrid3DStage({
  sectionIndex = "02C",
}: NetworkGrid3DStageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 125,
    damping: 28,
    mass: 0.36,
    restDelta: 0.001,
  });

  const [focusedStratum, setFocusedStratum] = useState<StratumId | "all">("all");
  const [isolatedNodeId, setIsolatedNodeId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string>("wtr-valve-core");
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [nodePopup, setNodePopup] = useState<{ id: string; x: number; y: number } | null>(null);
  const [cameraPreset, setCameraPreset] = useState<NetworkCameraPresetId>("scroll-auto");
  const [manualCamera, setManualCamera] = useState(false);
  const manualCameraRef = useRef(false);
  const [flowPaused, setFlowPaused] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true
  );
  const [scrollUiState, setScrollUiState] = useState<{
    actId: NetworkScrollActId;
    progressPct: number;
    explosionPct: number;
  }>(() => ({
    actId: prefersReducedMotion ? "act-2-strata" : "act-1-datum",
    progressPct: prefersReducedMotion ? 65 : 0,
    explosionPct: prefersReducedMotion ? 85 : 0,
  }));

  const scrollProgressRef = useRef<number>(prefersReducedMotion ? 0.65 : 0);
  const isolationTrace = useMemo(
    () => traceSubnetworkIsolation(isolatedNodeId, NETWORK_NODES, NETWORK_SEGMENTS),
    [isolatedNodeId]
  );

  const stageConfigRef = useRef({
    focusedStratum,
    isolatedNodeId,
    selectedNodeId,
    hoveredNodeId,
    cameraPreset,
    flowPaused,
    prefersReducedMotion,
    isolationTrace,
  });
  stageConfigRef.current = {
    focusedStratum,
    isolatedNodeId,
    selectedNodeId,
    hoveredNodeId,
    cameraPreset,
    flowPaused,
    prefersReducedMotion,
    isolationTrace,
  };

  useEffect(() => {
    const unsubscribe = smoothScrollProgress.on("change", (val) => {
      const clamped = Math.max(0, Math.min(1, val));
      scrollProgressRef.current = clamped;

      const act = resolveNetworkScrollAct(clamped);
      const offsets = computeStrataExplodeOffsets(
        clamped,
        stageConfigRef.current.focusedStratum,
        prefersReducedMotion
      );
      const nextPct = Math.round(clamped * 100);
      const nextExp = Math.round(offsets.explosionFactor * 100);

      setScrollUiState((prev) => {
        if (
          prev.actId === act.id &&
          Math.abs(prev.progressPct - nextPct) < 2 &&
          Math.abs(prev.explosionPct - nextExp) < 3
        ) {
          return prev;
        }
        return {
          actId: act.id,
          progressPct: nextPct,
          explosionPct: nextExp,
        };
      });
    });

    return () => unsubscribe();
  }, [smoothScrollProgress, prefersReducedMotion]);

  // Keyboard H shortcut to toggle bottom dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (e.key === "h" || e.key === "H") {
        setControlsOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Main Three.js Interactive Network & Geodetic Grid Setup (initializes once cleanly)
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

    const width = mount.clientWidth || 1280;
    const height = mount.clientHeight || 720;

    const scene = new THREE.Scene();
    // Let the architectural backdrop show through the canvas instead of a flat fill.
    scene.background = null;
    scene.fog = new THREE.FogExp2(0xe9e8e3, 0.008);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 140);
    const initPose = computeNetworkScrollCameraPose(
      scrollProgressRef.current,
      stageConfigRef.current.cameraPreset,
      stageConfigRef.current.prefersReducedMotion
    );
    camera.position.set(initPose.position.x, initPose.position.y, initPose.position.z);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setClearColor(0xe9e8e3, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(initPose.target.x, initPose.target.y, initPose.target.z);
    // Crucial: keep page scroll-down fluid without hijacking wheel events inside the sticky frame
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = 0.85;
    controls.minPolarAngle = 0.05;
    controls.maxPolarAngle = Math.PI - 0.05;
    controls.update();

    let userInteracting = false;
    const onControlStart = () => {
      userInteracting = true;
    };
    const onControlEnd = () => {
      userInteracting = false;
    };
    controls.addEventListener("start", onControlStart);
    controls.addEventListener("end", onControlEnd);

    // Calibrated Architectural Daylight-Night BIM Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xe9f4ff, 0x657987, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.25);
    keyLight.position.set(15, 22, 11);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 55;
      keyLight.shadow.camera.left = -11;
      keyLight.shadow.camera.right = 11;
      keyLight.shadow.camera.top = 11;
      keyLight.shadow.camera.bottom = -11;
      keyLight.shadow.bias = -0.0006;
    }
    scene.add(keyLight);

    const coolFillLight = new THREE.DirectionalLight(0xb8d6ee, 0.55);
    coolFillLight.position.set(-14, 6, -12);
    scene.add(coolFillLight);

    const subRimLight = new THREE.DirectionalLight(0xc4d9e7, 0.45);
    subRimLight.position.set(-10, -12, 12);
    scene.add(subRimLight);

    const disposableGeometries: THREE.BufferGeometry[] = [];
    const disposableMaterials: THREE.Material[] = [];
    const textures = createProceduralEngineeringTextures(renderer.capabilities.getMaxAnisotropy());

    // Stratum Master Groups (Y updated smoothly with scroll)
    const stratumGroups: Record<StratumId, THREE.Group> = {
      "surface-grid": new THREE.Group(),
      "power-grid": new THREE.Group(),
      "water-grid": new THREE.Group(),
      "fiber-scada": new THREE.Group(),
    };
    scene.add(
      stratumGroups["surface-grid"],
      stratumGroups["power-grid"],
      stratumGroups["water-grid"],
      stratumGroups["fiber-scada"]
    );

    // Four additional illustrative utility systems, kept separate from the traceable assets.
    const additionalLayers = ADDITIONAL_NETWORKS.map((layer, index) => {
      const group = new THREE.Group();
      const pipeColor = layer.id === "wastewater" ? 0x865d47 : layer.id === "stormwater" ? 0x7d8985 : layer.id === "gas" ? 0xc6a23b : 0x718999;
      const pipeMaterial = new THREE.MeshStandardMaterial({ color: pipeColor, roughness: 0.72, metalness: 0.18 });
      const returnMaterial = new THREE.MeshStandardMaterial({ color: 0x9f6359, roughness: 0.66, metalness: 0.2 });
      const chamberMaterial = new THREE.MeshStandardMaterial({ color: 0x77828a, roughness: 0.9 });
      disposableMaterials.push(pipeMaterial, returnMaterial, chamberMaterial);
      const z = -2.8 + index * 1.8;
      const pipes: THREE.TubeGeometry[] = [];
      const chambers: THREE.Mesh[] = [];
      const main = [new THREE.Vector3(-5.6, 0, z), new THREE.Vector3(-1.8, 0, z), new THREE.Vector3(1.6, 0, z), new THREE.Vector3(5.5, 0, z)];
      const routes: THREE.Vector3[][] = layer.id === "wastewater" ? [
        main,
        [new THREE.Vector3(-1.8, 0, z), new THREE.Vector3(-2.4, 0, z + 1.25), new THREE.Vector3(-3.8, 0, z + 1.25)],
        [new THREE.Vector3(1.6, 0, z), new THREE.Vector3(2.2, 0, z - 1.25), new THREE.Vector3(3.8, 0, z - 1.25)],
      ] : layer.id === "stormwater" ? [
        main,
        ...[-3.8, -1.8, 1.6, 3.8].map((x, i) => [new THREE.Vector3(x, 0, z), new THREE.Vector3(x, 0, z + (i % 2 ? -1.4 : 1.4))]),
      ] : layer.id === "gas" ? [
        main,
        [new THREE.Vector3(-1.8, 0, z), new THREE.Vector3(-1.8, 0, z + 1.15), new THREE.Vector3(-3, 0, z + 1.15)],
        [new THREE.Vector3(1.6, 0, z), new THREE.Vector3(1.6, 0, z - 1.15)],
      ] : [
        main,
        main.map((point) => point.clone().add(new THREE.Vector3(0, 0, 0.4))),
        [new THREE.Vector3(-1.8, 0, z), new THREE.Vector3(-1.8, 0, z + 1.15)],
        [new THREE.Vector3(1.6, 0, z), new THREE.Vector3(1.6, 0, z - 1.15)],
      ];
      routes.forEach((points, routeIndex) => {
        const radius = layer.id === "stormwater" ? 0.16 : layer.id === "wastewater" ? 0.13 : layer.id === "gas" ? 0.075 : 0.1;
        const geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, false, "centripetal"), 36, radius, 12, false);
        disposableGeometries.push(geometry);
        pipes.push(geometry);
        const pipe = new THREE.Mesh(geometry, layer.id === "cooling" && routeIndex === 1 ? returnMaterial : pipeMaterial);
        pipe.castShadow = !isSoftwareGl;
        group.add(pipe);
      });
      const chamberGeo = new THREE.CylinderGeometry(0.2, 0.22, 0.22, 12);
      disposableGeometries.push(chamberGeo);
      [-1.8, 1.6].forEach((x) => {
        const chamber = new THREE.Mesh(chamberGeo, chamberMaterial);
        chamber.position.set(x, 0.08, z);
        group.add(chamber);
        chambers.push(chamber);
      });

      // Each system has its own recognizable fittings rather than identical pipes.
      const fittings = new THREE.Group();
      const metalMat = new THREE.MeshStandardMaterial({ color: 0x53616a, roughness: 0.6, metalness: 0.55 });
      const concreteMat = new THREE.MeshStandardMaterial({ color: 0xa9ada8, roughness: 0.95 });
      const safetyMat = new THREE.MeshStandardMaterial({ color: layer.id === "gas" ? 0xc89c2c : 0x974943, roughness: 0.7 });
      disposableMaterials.push(metalMat, concreteMat, safetyMat);
      const collarGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.09, 12);
      const supportGeo = new THREE.BoxGeometry(0.3, 0.16, 0.35);
      const lidGeo = new THREE.CylinderGeometry(0.23, 0.23, 0.05, 16);
      disposableGeometries.push(collarGeo, supportGeo, lidGeo);
      for (const x of [-4.6, -3, 0, 3, 4.65]) {
        const collar = new THREE.Mesh(collarGeo, metalMat);
        collar.position.set(x, 0, z);
        collar.rotation.z = Math.PI / 2;
        fittings.add(collar);
        const support = new THREE.Mesh(supportGeo, concreteMat);
        support.position.set(x, -0.13, z);
        fittings.add(support);
      }
      for (const x of [-1.8, 1.6]) {
        const lid = new THREE.Mesh(lidGeo, metalMat);
        lid.position.set(x, 0.22, z);
        fittings.add(lid);
      }

      if (layer.id === "wastewater" || layer.id === "stormwater") {
        const riserGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.48, 12);
        disposableGeometries.push(riserGeo);
        const riser = new THREE.Mesh(riserGeo, concreteMat);
        riser.position.set(-1.8, 0.35, z);
        fittings.add(riser);
        if (layer.id === "stormwater") {
          const grateBaseGeo = new THREE.BoxGeometry(0.72, 0.08, 0.48);
          const barGeo = new THREE.BoxGeometry(0.045, 0.015, 0.38);
          disposableGeometries.push(grateBaseGeo, barGeo);
          const grateBase = new THREE.Mesh(grateBaseGeo, concreteMat);
          grateBase.position.set(1.6, 0.31, z);
          fittings.add(grateBase);
          for (let i = -3; i <= 3; i++) {
            const bar = new THREE.Mesh(barGeo, metalMat);
            bar.position.set(1.6 + i * 0.085, 0.36, z);
            fittings.add(bar);
          }
        } else {
          const manholeCover = new THREE.Mesh(lidGeo, metalMat);
          manholeCover.position.set(-1.8, 0.61, z);
          fittings.add(manholeCover);
        }
      } else {
        const valveBodyGeo = new THREE.BoxGeometry(0.34, 0.3, 0.34);
        const stemGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.25, 10);
        const wheelGeo = new THREE.TorusGeometry(0.16, 0.025, 6, 16);
        disposableGeometries.push(valveBodyGeo, stemGeo, wheelGeo);
        for (const x of [-1.8, 1.6]) {
          const valve = new THREE.Mesh(valveBodyGeo, metalMat);
          valve.position.set(x, 0.18, z);
          const stem = new THREE.Mesh(stemGeo, metalMat);
          stem.position.set(x, 0.43, z);
          const wheel = new THREE.Mesh(wheelGeo, safetyMat);
          wheel.rotation.x = Math.PI / 2;
          wheel.position.set(x, 0.57, z);
          fittings.add(valve, stem, wheel);
        }
        if (layer.id === "cooling") {
          for (const x of [-4.6, -3, 0, 3, 4.65]) {
            const collar = new THREE.Mesh(collarGeo, metalMat);
            collar.position.set(x, 0, z + 0.4);
            collar.rotation.z = Math.PI / 2;
            fittings.add(collar);
          }
        }
      }
      group.add(fittings);
      const markerGeo = new THREE.SphereGeometry(0.045, 10, 8);
      const markerMat = new THREE.MeshBasicMaterial({ color: layer.color });
      disposableGeometries.push(markerGeo);
      disposableMaterials.push(markerMat);
      const markers = [0, 1, 2].map(() => { const marker = new THREE.Mesh(markerGeo, markerMat); group.add(marker); return marker; });
      group.visible = false;
      scene.add(group);
      return { group, layer, targetY: -4.65 - index * 1.2, pipes, chambers, fittings, markers, z };
    });

    // ------------------------------------------------------------------
    // STRATUM 01: Displaced Urban Civil DEM Terrain, Geological Cutaway Skirt,
    // Glazed Curtain-Wall Towers, Street Manholes & GNSS Survey Monuments
    // ------------------------------------------------------------------
    const surfaceGroup = stratumGroups["surface-grid"];
    const terrainGeo = new THREE.PlaneGeometry(GRID_EXTENT, GRID_EXTENT, 48, 48);
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    const lowTint = new THREE.Color(0xd2dde8);
    const ridgeTint = new THREE.Color(0xffffff);

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const h = computeTerrainHeightAt(vx, vz);
      posAttr.setY(i, h);
      const norm = Math.max(0, Math.min(1, (h - 0.1) / 1.15));
      _colorA.lerpColors(lowTint, ridgeTint, norm);
      colors[i * 3] = _colorA.r;
      colors[i * 3 + 1] = _colorA.g;
      colors[i * 3 + 2] = _colorA.b;
    }
    terrainGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: textures.terrainColorTex,
      bumpMap: textures.terrainBumpTex,
      bumpScale: 0.035,
      roughness: 0.88,
      metalness: 0.05,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = !isSoftwareGl;
    surfaceGroup.add(terrainMesh);
    disposableGeometries.push(terrainGeo);
    disposableMaterials.push(terrainMat);

    // Stratified Geological Cross-Section Embankment Wall + Anodized Base Trim
    const skirtGeo = buildGeologicalSkirtGeometry(GRID_EXTENT, 44, -0.32);
    const skirtMat = new THREE.MeshStandardMaterial({
      map: textures.soilStrataTex,
      bumpMap: textures.soilBumpTex,
      bumpScale: 0.045,
      roughness: 0.9,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });
    const skirtMesh = new THREE.Mesh(skirtGeo, skirtMat);
    surfaceGroup.add(skirtMesh);
    disposableGeometries.push(skirtGeo);
    disposableMaterials.push(skirtMat);

    const datumFrameGeo = new THREE.BoxGeometry(GRID_EXTENT + 0.18, 0.08, GRID_EXTENT + 0.18);
    const datumFrameMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.42,
      metalness: 0.68,
    });
    const datumFrame = new THREE.Mesh(datumFrameGeo, datumFrameMat);
    datumFrame.position.y = -0.35;
    surfaceGroup.add(datumFrame);
    disposableGeometries.push(datumFrameGeo);
    disposableMaterials.push(datumFrameMat);

    // Tiered Glazed Architectural Towers + Concrete Podiums + Street Manhole Covers
    buildRealisticUrbanDistrict(
      surfaceGroup,
      textures,
      isSoftwareGl,
      disposableGeometries,
      disposableMaterials
    );
    const trafficVehicles = surfaceGroup.children.filter((child) => child.userData.traffic);
    buildSurfaceManholeCovers(
      surfaceGroup,
      NETWORK_NODES,
      textures,
      disposableGeometries,
      disposableMaterials
    );

    // 4 Corner GNSS CORS Geodetic Reference Stations
    buildGnssMonumentStations(
      surfaceGroup,
      textures,
      disposableGeometries,
      disposableMaterials
    );

    // ------------------------------------------------------------------
    // SUBSURFACE STRUCTURAL BIM CORRIDOR DECKS (POWER, WATER, FIBER)
    // ------------------------------------------------------------------
    const datumPlates: Record<Exclude<StratumId, "surface-grid">, THREE.Mesh> = {} as Record<
      Exclude<StratumId, "surface-grid">,
      THREE.Mesh
    >;
    const datumGridHelpers: Record<Exclude<StratumId, "surface-grid">, THREE.LineSegments> =
      {} as Record<Exclude<StratumId, "surface-grid">, THREE.LineSegments>;

    for (const st of UTILITY_STRATA) {
      if (st.id === "surface-grid") continue;
      const g = stratumGroups[st.id];
      const builtDeck = buildSubsurfaceDeckAssembly(
        g,
        st.color,
        textures,
        disposableGeometries,
        disposableMaterials
      );
      datumPlates[st.id] = builtDeck.plateMesh;
      datumGridHelpers[st.id] = builtDeck.lineSegs;
    }

    // ------------------------------------------------------------------
    // VERTICAL SURVEYOR PLUMB LASERS + ARTICULATED BIM UTILITY VAULTS
    // ------------------------------------------------------------------
    const interactables: THREE.Object3D[] = [];
    const plumbGeo = new THREE.CylinderGeometry(0.013, 0.013, 1, 6);
    plumbGeo.translate(0, 0.5, 0);
    disposableGeometries.push(plumbGeo);

    const nodeEntries: NodeVisualEntry[] = NETWORK_NODES.map((node) => {
      const stMeta = UTILITY_STRATA.find((s) => s.id === node.stratumId)!;
      const built = buildRealisticNodeAssembly(node, stMeta.color, textures);
      built.group.position.set(node.x, 0, node.z);
      stratumGroups[node.stratumId].add(built.group);
      interactables.push(built.hitMesh);

      const plumbMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(stMeta.color),
        transparent: true,
        opacity: 0.42,
      });
      const plumbMesh = new THREE.Mesh(plumbGeo, plumbMat);
      plumbMesh.position.set(node.x, 0, node.z);
      scene.add(plumbMesh);

      disposableGeometries.push(...built.geometries);
      disposableMaterials.push(...built.materials, plumbMat);

      return {
        node,
        group: built.group,
        hitMesh: built.hitMesh,
        beaconMat: built.beaconMat,
        ringMesh: built.ringMesh,
        ringMat: built.ringMat,
        plumbMesh,
        plumbMat,
      };
    });

    // ------------------------------------------------------------------
    // REALISTIC FLANGED CONDUITS, CONCRETE SADDLES & DIRECTIONAL TRACER SLEEVES
    // ------------------------------------------------------------------
    const PACKETS_PER_SEGMENT = 3;
    const packetGeo = new THREE.CylinderGeometry(1, 1, 0.34, 12);
    const packetMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.88,
    });
    const packetInstanced = new THREE.InstancedMesh(
      packetGeo,
      packetMat,
      NETWORK_SEGMENTS.length * PACKETS_PER_SEGMENT
    );
    scene.add(packetInstanced);
    disposableGeometries.push(packetGeo);
    disposableMaterials.push(packetMat);

    // Shared engineering flange collar & precast concrete pipe-rack saddle geometries
    const flangeGeo = new THREE.CylinderGeometry(1, 1, 0.045, 14);
    const flangeMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.36,
      metalness: 0.78,
    });
    const saddleGeo = new THREE.BoxGeometry(0.32, 0.14, 0.14);
    const saddleMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      map: textures.concreteColorTex,
      roughness: 0.86,
      metalness: 0.08,
    });
    disposableGeometries.push(flangeGeo, saddleGeo);
    disposableMaterials.push(flangeMat, saddleMat);

    const disciplineColors: Record<Exclude<StratumId, "surface-grid">, { base: number; emissive: number }> = {
      "power-grid": { base: 0x334155, emissive: 0xd97706 },
      "water-grid": { base: 0x0c6b94, emissive: 0x0ea5e9 },
      "fiber-scada": { base: 0x4c1d95, emissive: 0x9333ea },
    };

    const segmentEntries: SegmentVisualEntry[] = NETWORK_SEGMENTS.map((seg, idx) => {
      const matCols = disciplineColors[seg.stratumId];
      const baseColor = new THREE.Color(matCols.base);
      const emissiveAccent = new THREE.Color(matCols.emissive);
      const vectors = seg.waypoints.map((wp) => new THREE.Vector3(wp.x, 0.17, wp.z));
      const curve = new THREE.CatmullRomCurve3(vectors);
      const tubeRadius =
        seg.stratumId === "water-grid" ? 0.105 : seg.stratumId === "power-grid" ? 0.08 : 0.06;
      const tubeGeo = new THREE.TubeGeometry(curve, 36, tubeRadius, 12, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: seg.stratumId === "water-grid" ? 0.34 : 0.48,
        metalness: seg.stratumId === "water-grid" ? 0.42 : 0.28,
        emissive: emissiveAccent,
        emissiveIntensity: 0.12,
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      tubeMesh.castShadow = !isSoftwareGl;
      stratumGroups[seg.stratumId].add(tubeMesh);

      addSegmentEngineeringHardware(
        stratumGroups[seg.stratumId],
        curve,
        seg.stratumId,
        tubeRadius,
        flangeGeo,
        flangeMat,
        saddleGeo,
        saddleMat
      );

      disposableGeometries.push(tubeGeo);
      disposableMaterials.push(tubeMat);

      const { points, tangents } = buildSegmentPolylineWithTangents(curve, 32);

      return {
        id: seg.id,
        stratumId: seg.stratumId,
        fromNodeId: seg.fromNodeId,
        toNodeId: seg.toNodeId,
        points,
        tangents,
        tubeRadius,
        tubeMat,
        tubeGeometry: tubeGeo,
        baseColor,
        emissiveAccent,
        packetStartIndex: idx * PACKETS_PER_SEGMENT,
        packetCount: PACKETS_PER_SEGMENT,
      };
    });

    // Raycaster on Layer 1 only
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    let pointerDownPos = { x: 0, y: 0 };
    const pointerDrift = { x: 0, y: 0 };

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (ev: PointerEvent) => {
      if (userInteracting && ev.buttons !== 0 && Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y) > 4 && !manualCameraRef.current) {
        manualCameraRef.current = true;
        setManualCamera(true);
      }
      updatePointer(ev);
      pointerDrift.x = _pointerNdc.x;
      pointerDrift.y = _pointerNdc.y;
      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactables, false).filter((hit) => {
        const node = NETWORK_NODES.find((item) => item.id === hit.object.userData.nodeId);
        return node && stratumGroups[node.stratumId].visible;
      });
      if (hits.length > 0) {
        const hitId = String(hits[0].object.userData.nodeId || "");
        renderer.domElement.style.cursor = "pointer";
        setHoveredNodeId((prev) => (prev === hitId ? prev : hitId));
      } else {
        renderer.domElement.style.cursor = userInteracting ? "grabbing" : "grab";
        setHoveredNodeId((prev) => (prev === null ? prev : null));
      }
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
      renderer.domElement.style.cursor = "grabbing";
    };

    const onPointerUp = (ev: PointerEvent) => {
      renderer.domElement.style.cursor = "grab";
      const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (dist > 6) return;

      updatePointer(ev);
      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactables, false).filter((hit) => {
        const node = NETWORK_NODES.find((item) => item.id === hit.object.userData.nodeId);
        return node && stratumGroups[node.stratumId].visible;
      });
      if (hits.length > 0) {
        const hitId = String(hits[0].object.userData.nodeId || "");
        if (hitId) {
          setSelectedNodeId(hitId);
          const rect = mount.getBoundingClientRect();
          setNodePopup({ id: hitId, x: ev.clientX - rect.left, y: ev.clientY - rect.top });
        }
      } else {
        setNodePopup(null);
      }
    };

    const onPointerLeave = () => {
      pointerDrift.x = 0;
      pointerDrift.y = 0;
      setHoveredNodeId(null);
    };

    renderer.domElement.style.cursor = "grab";
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);

    const onResize = () => {
      const w = mount.clientWidth || 1280;
      const h = mount.clientHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(mount);
    window.addEventListener("resize", onResize);

    // Software WebGL frame-completion fence + 80ms cadence
    const glCtx = isSoftwareGl ? (renderer.getContext() as WebGL2RenderingContext) : null;
    function afterDraw(cb: () => void) {
      if (!glCtx) {
        setTimeout(cb, 80);
        return;
      }
      const sync = glCtx.fenceSync(glCtx.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        setTimeout(cb, 80);
        return;
      }
      glCtx.flush();
      const poll = () => {
        if (disposed) {
          glCtx.deleteSync(sync);
          return;
        }
        const status = glCtx.clientWaitSync(sync, 0, 0);
        if (status === glCtx.TIMEOUT_EXPIRED) {
          setTimeout(poll, 16);
        } else {
          glCtx.deleteSync(sync);
          setTimeout(cb, 80);
        }
      };
      setTimeout(poll, 4);
    }

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let visualElapsed = 0;
    const faultColor = new THREE.Color(0xef4444);
    const dimColor = new THREE.Color(0x334155);

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      const cfg = stageConfigRef.current;
      if (!cfg.flowPaused && !cfg.prefersReducedMotion) {
        visualElapsed += dt;
      }

      // The district is illustrative: small moving vehicles provide a sense of scale.
      for (const vehicle of trafficVehicles) {
        const traffic = vehicle.userData.traffic as { originX: number; originZ: number; heading: number; parked: boolean };
        if (traffic.parked) continue;
        const shift = cfg.prefersReducedMotion ? 0 : visualElapsed * 0.3;
        const wrap = (value: number) => ((value + 6.3) % 12.6 + 12.6) % 12.6 - 6.3;
        vehicle.position.x = wrap(traffic.originX + Math.sin(traffic.heading) * shift);
        vehicle.position.z = wrap(traffic.originZ + Math.cos(traffic.heading) * shift);
        vehicle.position.y = computeTerrainHeightAt(vehicle.position.x, vehicle.position.z) + 0.004;
      }

      // 1. Update scroll-driven Stratum Y separation cleanly
      const offsets = computeStrataExplodeOffsets(
        scrollProgressRef.current,
        cfg.focusedStratum,
        cfg.prefersReducedMotion
      );

      const showSubsurface =
        offsets.explosionFactor > 0.03 ||
        (cfg.focusedStratum !== "all" && cfg.focusedStratum !== "surface-grid");
      packetInstanced.visible = showSubsurface;

      for (const sKey of ["surface-grid", "power-grid", "water-grid", "fiber-scada"] as const) {
        const g = stratumGroups[sKey];
        const reveal = cfg.focusedStratum === sKey ? 1 : computeNetworkLayerReveal(scrollProgressRef.current, sKey, cfg.prefersReducedMotion);
        g.position.y = THREE.MathUtils.damp(g.position.y, offsets[sKey] - (1 - reveal) * 0.45, 7, dt);

        if (sKey !== "surface-grid") {
          g.visible = showSubsurface && reveal > 0.01;
          const isFocused = cfg.focusedStratum === "all" || cfg.focusedStratum === sKey;
          const matPlate = datumPlates[sKey].material as THREE.MeshStandardMaterial;
          const matGrid = datumGridHelpers[sKey].material as THREE.LineBasicMaterial;
          matPlate.opacity = isFocused ? 0.34 : 0.1;
          matGrid.opacity = isFocused ? 0.28 : 0.08;
        }
      }

      for (const item of additionalLayers) {
        const reveal = cfg.prefersReducedMotion ? 1 : THREE.MathUtils.smoothstep(scrollProgressRef.current, item.layer.start, item.layer.start + 0.08);
        item.group.visible = reveal > 0.01;
        item.group.position.y = THREE.MathUtils.damp(item.group.position.y, -2.3 + (item.targetY + 2.3) * reveal, 7, dt);
        item.pipes.forEach((geometry, index) => {
          const part = THREE.MathUtils.clamp((reveal - index * 0.13) / 0.6, 0, 1);
          const count = geometry.index?.count ?? geometry.attributes.position.count;
          geometry.setDrawRange(0, Math.floor(count * part / 3) * 3);
        });
        item.chambers.forEach((chamber, index) => {
          const scale = THREE.MathUtils.smoothstep(reveal, 0.25 + index * 0.2, 0.48 + index * 0.2);
          chamber.scale.setScalar(Math.max(0.001, scale));
        });
        const fittingReveal = THREE.MathUtils.smoothstep(reveal, 0.42, 0.85);
        item.fittings.scale.set(1, Math.max(0.001, fittingReveal), 1);
        item.markers.forEach((marker, index) => {
          const travel = (visualElapsed * 0.07 + index / item.markers.length) % 1;
          marker.visible = reveal > 0.8 && travel < reveal;
          marker.position.set(-5.6 + travel * 11.1, 0.11, item.z);
        });
      }

      // 2. Update Scroll Camera Glide (unless manually dragging or explicit preset pinned)
      if (!userInteracting && !manualCameraRef.current) {
        const camPose = computeNetworkScrollCameraPose(
          scrollProgressRef.current,
          cfg.cameraPreset,
          cfg.prefersReducedMotion
        );
        const drift = cfg.cameraPreset === "scroll-auto" && !cfg.prefersReducedMotion ? 1 : 0;
        const stackView = cfg.cameraPreset === "scroll-auto" ? THREE.MathUtils.smoothstep(scrollProgressRef.current, 0.42, 0.9) : 0;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, camPose.position.x + pointerDrift.x * 0.45 * drift, 7.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camPose.position.y + pointerDrift.y * 0.25 * drift, 7.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camPose.position.z + stackView * 4, 7.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, camPose.target.x, 8.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, camPose.target.y - stackView * 2.0, 8.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, camPose.target.z, 8.5, dt);
      }

      // 3. Update Composite Network Nodes, Selection Caliper, & Vertical Plumb Lasers
      const surfaceCurrentY = stratumGroups["surface-grid"].position.y;
      const isolatedSet = new Set(cfg.isolationTrace.isolatedNodeIds);

      for (let i = 0; i < nodeEntries.length; i++) {
        const entry = nodeEntries[i];
        const isIsolated = isolatedSet.has(entry.node.id);
        const isFaultSource = cfg.isolatedNodeId === entry.node.id;
        const isSelected = cfg.selectedNodeId === entry.node.id;
        const isHovered = cfg.hoveredNodeId === entry.node.id;
        const isStratumFocused =
          cfg.focusedStratum === "all" || cfg.focusedStratum === entry.node.stratumId;

        const nodeReveal = cfg.focusedStratum === entry.node.stratumId ? 1 : computeNetworkLayerReveal(scrollProgressRef.current, entry.node.stratumId, cfg.prefersReducedMotion);
        const targetScale = (isSelected ? 1.18 : isHovered ? 1.1 : isStratumFocused ? 1.0 : 0.85) * Math.max(0.01, THREE.MathUtils.smoothstep(nodeReveal, 0.2, 0.75));
        entry.group.scale.setScalar(THREE.MathUtils.damp(entry.group.scale.x, targetScale, 10, dt));

        if (isFaultSource) {
          entry.beaconMat.emissive.copy(faultColor);
          entry.beaconMat.emissiveIntensity = 1.45;
          entry.ringMat.color.copy(faultColor);
          entry.ringMat.opacity = 0.85;
        } else if (isIsolated) {
          entry.beaconMat.emissive.copy(dimColor);
          entry.beaconMat.emissiveIntensity = 0.15;
          entry.ringMat.color.copy(faultColor);
          entry.ringMat.opacity = 0.45;
        } else {
          const stCol = UTILITY_STRATA.find((s) => s.id === entry.node.stratumId)!;
          _colorA.set(stCol.color);
          entry.beaconMat.emissive.copy(_colorA);
          entry.beaconMat.emissiveIntensity = isSelected ? 1.15 : 0.68;
          entry.ringMat.color.copy(_colorA);
          entry.ringMat.opacity = isSelected ? 0.88 : isStratumFocused ? 0.36 : 0.12;
        }

        // Update Laser Plumb Shaft connecting node top to Street Manhole Cover above
        const nodeWorldY = stratumGroups[entry.node.stratumId].position.y + 0.18;
        const surfaceGroundY =
          surfaceCurrentY + computeTerrainHeightAt(entry.node.x, entry.node.z) + 0.025;
        const span = Math.max(0.05, surfaceGroundY - nodeWorldY);
        entry.plumbMesh.position.set(entry.node.x, nodeWorldY, entry.node.z);
        entry.plumbMesh.scale.set(1, span, 1);
        entry.plumbMesh.visible = stratumGroups[entry.node.stratumId].visible && offsets.plumbVisibility > 0.01;
        entry.plumbMat.opacity = offsets.plumbVisibility * (isStratumFocused ? 0.42 : 0.12);
      }

      // 4. Update Flanged Conduits & Tangent-Aligned Flow Tracer Sleeves (zero GC)
      const isolatedSegSet = new Set(cfg.isolationTrace.isolatedSegmentIds);

      for (let i = 0; i < segmentEntries.length; i++) {
        const seg = segmentEntries[i];
        const reveal = cfg.focusedStratum === seg.stratumId ? 1 : computeNetworkLayerReveal(scrollProgressRef.current, seg.stratumId, cfg.prefersReducedMotion);
        const segmentReveal = THREE.MathUtils.clamp((reveal - (i % 3) * 0.08) / 0.75, 0, 1);
        const indexCount = seg.tubeGeometry.index?.count ?? seg.tubeGeometry.attributes.position.count;
        seg.tubeGeometry.setDrawRange(0, Math.floor(indexCount * segmentReveal / 3) * 3);
        const segY = stratumGroups[seg.stratumId].position.y;
        const isSegIsolated = isolatedSegSet.has(seg.id);
        const isStratumFocused =
          cfg.focusedStratum === "all" || cfg.focusedStratum === seg.stratumId;

        if (isSegIsolated) {
          _colorA.setHex(0x991b1b);
          seg.tubeMat.color.copy(seg.baseColor).lerp(_colorA, 0.78);
          seg.tubeMat.emissive.setHex(0xdc2626);
          seg.tubeMat.emissiveIntensity = 0.16;
        } else {
          seg.tubeMat.color.copy(seg.baseColor);
          seg.tubeMat.emissive.copy(seg.emissiveAccent);
          seg.tubeMat.emissiveIntensity = isStratumFocused ? 0.16 : 0.04;
        }

        // Update pooled directional flow tracer sleeves strictly along curve tangent
        for (let p = 0; p < seg.packetCount; p++) {
          const instIdx = seg.packetStartIndex + p;
          if (isSegIsolated || !stratumGroups[seg.stratumId].visible || reveal < 0.95) {
            _vecA.set(0, -99, 0);
            _quatA.identity();
            _scaleA.set(0, 0, 0);
          } else {
            const t = (visualElapsed * 0.28 + i * 0.19 + p / seg.packetCount) % 1;
            const pt = samplePolylinePoint(seg.points, t);
            const tan = samplePolylinePoint(seg.tangents, t);
            _vecA.set(pt.x, segY + pt.y, pt.z);
            _vecB.set(tan.x, tan.y, tan.z).normalize();
            _quatA.setFromUnitVectors(_upAxis, _vecB);
            const rScale = seg.tubeRadius * (isStratumFocused ? 1.24 : 0.75);
            _scaleA.set(rScale, isStratumFocused ? 1.0 : 0.55, rScale);
          }
          _matA.compose(_vecA, _quatA, _scaleA);
          packetInstanced.setMatrixAt(instIdx, _matA);
          packetInstanced.setColorAt(instIdx, seg.emissiveAccent);
        }
      }
      packetInstanced.instanceMatrix.needsUpdate = true;
      if (packetInstanced.instanceColor) packetInstanced.instanceColor.needsUpdate = true;

      controls.update(dt);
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
      controls.removeEventListener("end", onControlEnd);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      controls.dispose();

      envTex.dispose();
      for (const tex of textures.all) tex.dispose();
      for (const geo of disposableGeometries) geo.dispose();
      for (const mat of disposableMaterials) mat.dispose();
      renderer.dispose();
    };
  }, []);

  const activeAct = useMemo(
    () => NETWORK_SCROLL_ACTS.find((a) => a.id === scrollUiState.actId) || NETWORK_SCROLL_ACTS[0],
    [scrollUiState.actId]
  );

  const selectedNode = useMemo(
    () => NETWORK_NODES.find((n) => n.id === selectedNodeId) || NETWORK_NODES[0],
    [selectedNodeId]
  );

  const popupNode = nodePopup ? NETWORK_NODES.find((node) => node.id === nodePopup.id) : null;
  useEffect(() => {
    if (!nodePopup) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setNodePopup(null); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [nodePopup]);

  const selectedStratumMeta = useMemo(
    () => UTILITY_STRATA.find((s) => s.id === selectedNode.stratumId) || UTILITY_STRATA[1],
    [selectedNode]
  );

  const jumpToScrollAct = (actIndex: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetFractions = [0.08, 0.5, 0.88];
    const targetY = docTop + scrollable * (targetFractions[actIndex] ?? 0.5);
    window.scrollTo({ top: targetY, behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  return (
    <section
      id="networks-3d"
      ref={sectionRef}
      data-testid="network-grid-3d-stage"
      data-act={scrollUiState.actId}
      data-focused-stratum={focusedStratum}
      data-isolated-node={isolatedNodeId ?? "nominal"}
      data-scroll-progress={scrollUiState.progressPct}
      aria-label="Interactive 3D Networks and Spatial Grids Scrollytelling Stage"
      className="relative h-[400vh] bg-[#e9e8e3] dark:bg-blue-950 text-slate-100 border-y border-slate-200 dark:border-slate-700"
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden network-stage-backdrop">
        {/* Interactive Full-Bleed Three.js Canvas Mount */}
        <div
          ref={canvasMountRef}
          data-testid="network-grid-3d-canvas"
          className="w-full h-full select-none"
        />

        {nodePopup && popupNode && (
          <div role="dialog" aria-label={`${popupNode.name} details`} className="absolute z-30 w-[min(280px,calc(100%-24px))] rounded-xl border border-blue-200 dark:border-slate-600 bg-white dark:bg-blue-900 p-4 text-slate-800 dark:text-slate-100 shadow-xl" style={{ left: `clamp(12px, ${nodePopup.x + 16}px, calc(100% - min(280px, 100% - 24px) - 12px))`, top: `clamp(92px, ${nodePopup.y - 45}px, calc(100% - 230px))` }}>
            <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] uppercase tracking-wider font-bold text-blue-700 dark:text-blue-200">Simulated network asset</p><h3 className="mt-1 font-display text-sm font-bold">{popupNode.name}</h3></div><button type="button" onClick={() => setNodePopup(null)} aria-label="Close asset details" className="rounded p-1 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-blue-800 hover:text-slate-900 dark:hover:text-white"><X size={16} /></button></div>
            <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-200 dark:border-slate-600 pt-3 text-xs"><div><dt className="text-slate-500 dark:text-slate-300">Capacity</dt><dd className="mt-1 font-semibold">{popupNode.capacityLabel}</dd></div><div><dt className="text-slate-500 dark:text-slate-300">{popupNode.metricLabel}</dt><dd className="mt-1 font-semibold">{popupNode.metricValue}</dd></div></dl>
            <p className="mt-3 text-[10px] text-slate-500 dark:text-slate-300 font-mono">{popupNode.datumCoord}</p>
            <button type="button" onClick={() => setIsolatedNodeId((previous) => previous === popupNode.id ? null : popupNode.id)} className="mt-3 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800">{isolatedNodeId === popupNode.id ? "Restore network" : "Simulate isolation"}</button>
          </div>
        )}

        {/* Top-Left Act Narrative & Selected Node Telemetry Card (clears Fixed Navbar) */}
        <div className="pointer-events-none absolute top-16 sm:top-20 left-3 right-3 sm:left-6 sm:right-auto sm:w-[376px] z-10">
          <div
            className="pointer-events-auto rounded-2xl border border-blue-300/30 p-3.5 sm:p-4 shadow-xl backdrop-blur-md"
            style={{ backgroundColor: "rgba(18, 49, 89, 0.94)" }}
          >
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-mono text-sky-400 font-semibold uppercase tracking-wide">
                <span>{sectionIndex}</span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span>{activeAct.index}</span>
              </span>
              <span className="font-mono text-slate-400 tabular-nums shrink-0">
                Strata Separation {scrollUiState.explosionPct}%
              </span>
            </div>

            <div className="mt-1.5 text-[11px] font-medium text-sky-300/90">
              {activeAct.label}
            </div>
            <h2 className="mt-0.5 font-display font-bold text-sm sm:text-[18px] text-white leading-snug tracking-tight">
              {activeAct.headline}
            </h2>
            <p className="hidden sm:block mt-1.5 text-xs text-slate-300 leading-relaxed">
              {activeAct.description}
            </p>
            <p className="mt-2 text-[10px] leading-relaxed text-slate-300">Illustrative digital twin · simulated assets and readings</p>
            <p className="mt-1 text-[10px] leading-relaxed text-sky-200">Drag to rotate · choose Scroll Auto to follow the scroll again</p>

            {/* Selected Node / Subnetwork Telemetry Inspector Box */}
            <div className="mt-3 rounded-xl border border-slate-800/90 bg-blue-900/75 p-2.5 sm:p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: selectedStratumMeta.color }}
                    aria-hidden="true"
                  />
                  <span className="font-display font-semibold text-xs sm:text-[13px] text-white truncate">
                    {selectedNode.name}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-mono font-semibold shrink-0 ${
                    isolatedNodeId === selectedNode.id ? "text-red-400" : "text-emerald-400"
                  }`}
                >
                  {isolatedNodeId === selectedNode.id ? (
                    <>
                      <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>ISOLATED</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>SIMULATED</span>
                    </>
                  )}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-slate-800/80">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider">Capacity</div>
                  <div className="mt-0.5 text-[11px] font-semibold text-slate-100 truncate">
                    {selectedNode.capacityLabel}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider truncate">
                    {selectedNode.metricLabel}
                  </div>
                  <div className="mt-0.5 text-[11px] font-semibold text-sky-300 truncate">
                    {selectedNode.metricValue}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider">Active Flow</div>
                  <div
                    className={`mt-0.5 text-[11px] font-semibold tabular-nums ${
                      isolationTrace.activeFlowPct < 100 ? "text-amber-300" : "text-emerald-300"
                    }`}
                  >
                    {isolationTrace.activeFlowPct}%
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-[10px] text-slate-400">
                <span className="font-mono truncate">{selectedNode.datumCoord}</span>
                <button
                  type="button"
                  onClick={() =>
                    setIsolatedNodeId((prev) =>
                      prev === selectedNode.id ? null : selectedNode.id
                    )
                  }
                  className={`px-2.5 py-1 rounded-md border text-[10px] font-semibold transition-colors shrink-0 ${
                    isolatedNodeId === selectedNode.id
                      ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                      : "border-red-500/60 bg-red-500/15 text-red-200 hover:bg-red-500/25"
                  }`}
                >
                  {isolatedNodeId === selectedNode.id ? "Restore Leg" : "Isolate Valve"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Top-Right Vertical Scroll Act Sequence Dossier (Desktop) */}
        <div className="pointer-events-none hidden lg:flex flex-col items-end gap-2 absolute top-20 right-6 z-10 w-[324px]">
          <div
            data-testid="network-act-sequence-card"
            className="pointer-events-auto w-full max-h-[68dvh] overflow-y-auto rounded-2xl border border-slate-700/80 p-3 shadow-2xl space-y-2"
            style={{ backgroundColor: "rgba(18, 49, 89, 0.94)" }}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/90 text-[10px] font-mono">
              <span className="inline-flex items-center gap-1.5 text-sky-400 font-semibold uppercase tracking-wider">
                <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Twin scroll sequence</span>
              </span>
              <span className="px-1.5 py-0.5 rounded border border-sky-500/40 bg-sky-500/10 text-sky-200 tabular-nums font-semibold">
                {scrollUiState.progressPct}% · ΔZ {scrollUiState.explosionPct}%
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1" role="tablist" aria-label="Scroll sequence stages">
              {NETWORK_SCROLL_ACTS.map((act, index) => {
                const step = computeNetworkActStepProgress(scrollUiState.progressPct / 100, act);
                return <button key={act.id} type="button" role="tab" aria-selected={act.id === scrollUiState.actId} onClick={() => jumpToScrollAct(index)} title={act.description} className={`rounded-lg border px-2 py-2 text-left ${act.id === scrollUiState.actId ? "border-sky-400 bg-blue-700" : "border-white/10 bg-white/5 hover:bg-white/10"}`}><span className="block text-[10px] font-mono text-sky-200">{act.index}</span><span className="mt-1 block text-[10px] leading-tight text-white">{index === 0 ? "Surface" : index === 1 ? "Layers" : "Isolation"}</span><span className="mt-1 block h-0.5 bg-white/20"><span className="block h-full bg-sky-300" style={{ width: `${step.fillPct}%` }} /></span></button>;
              })}
            </div>
            <div className="rounded-lg bg-white/5 px-2.5 py-2"><p className="text-xs font-semibold text-white">{activeAct.label}</p><p className="mt-1 text-[10px] leading-relaxed text-slate-200">{activeAct.description}</p><p className="mt-1 text-[10px] font-mono text-sky-200">{activeAct.datumTag} · {activeAct.sensorSpec}</p></div>
            <div className="flex items-center justify-between pt-1 text-[10px] uppercase tracking-wider text-sky-200"><span>Utility networks</span><span>7 layers</span></div>
            <div className="space-y-2" aria-label="Utility network layers">
              {UTILITY_STRATA.filter((layer) => layer.id !== "surface-grid").map((layer) => {
                const reveal = focusedStratum === layer.id ? 1 : computeNetworkLayerReveal(scrollUiState.progressPct / 100, layer.id, prefersReducedMotion);
                const selected = focusedStratum === layer.id;
                const label = layer.id === "power-grid" ? "Electricity" : layer.id === "water-grid" ? "Water supply" : "Telecommunications";
                const description = layer.id === "power-grid" ? "Power cables & switchgear" : layer.id === "water-grid" ? "Water mains & isolation valves" : "Fibre-optic ducts & control links";
                return (
                  <button key={layer.id} type="button" onClick={() => setFocusedStratum(selected ? "all" : layer.id)} aria-pressed={selected} className={`w-full text-left rounded-xl border p-2.5 transition-all duration-500 ${selected ? "border-sky-300 bg-white/15" : "border-white/10 bg-white/5 hover:bg-white/10"}`} style={{ opacity: reveal > 0.01 || selected ? 1 : 0.55, transform: `translateX(${(1 - reveal) * 8}px)` }}>
                    <span className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 text-xs font-semibold text-white"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: layer.color }} />{label}</span><span className="text-[10px] font-mono text-slate-300">{selected ? "SELECTED" : reveal > 0.99 ? "VISIBLE" : reveal > 0.01 ? "REVEALING" : "UP NEXT"}</span></span>
                    <span className="block pl-[18px] mt-1 text-[10px] text-slate-300">{description}</span>
                    <span className="mt-2 block h-0.5 rounded-full bg-white/10 overflow-hidden"><span className="block h-full rounded-full transition-[width] duration-300" style={{ width: `${Math.round(reveal * 100)}%`, backgroundColor: layer.color }} /></span>
                  </button>
                );
              })}
              {ADDITIONAL_NETWORKS.map((layer) => {
                const reveal = prefersReducedMotion ? 1 : THREE.MathUtils.smoothstep(scrollUiState.progressPct / 100, layer.start, layer.start + 0.08);
                return <div key={layer.id} className="rounded-xl border border-white/10 bg-white/5 p-2.5 transition-all duration-500" style={{ opacity: reveal > 0.01 ? 1 : 0.55, transform: `translateX(${(1 - reveal) * 8}px)` }}><span className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 text-xs font-semibold text-white"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: layer.color }} />{layer.name}</span><span className="text-[10px] font-mono text-slate-300">{reveal > 0.99 ? "VISIBLE" : reveal > 0.01 ? "REVEALING" : "UP NEXT"}</span></span><span className="block pl-[18px] mt-1 text-[10px] text-slate-300">{layer.description} · illustrative</span><span className="mt-2 block h-0.5 rounded-full bg-white/10 overflow-hidden"><span className="block h-full rounded-full transition-[width] duration-300" style={{ width: `${Math.round(reveal * 100)}%`, backgroundColor: layer.color }} /></span></div>;
              })}
            </div>

            <div className="pt-2 border-t border-slate-800/90 flex items-center justify-between gap-2 text-[10px] font-mono">
              <span className="text-slate-300 truncate">{activeAct.targetStratumNote}</span>
              <span
                className={`shrink-0 font-semibold tabular-nums ${
                  isolationTrace.impactedZonesCount > 0 ? "text-amber-300" : "text-emerald-400"
                }`}
              >
                Flow {isolationTrace.activeFlowPct}%
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Collapsible Control Dock (clearances match floating Top & Technical Desk FABs) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-16 sm:bottom-4 px-2.5 sm:pl-28 sm:pr-44 flex flex-col items-center z-10">
          <button
            type="button"
            onClick={() => setControlsOpen((prev) => !prev)}
            aria-expanded={controlsOpen}
            aria-label={controlsOpen ? "Hide network controls" : "Show network controls"}
            className="pointer-events-auto mb-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg border border-b-0 border-slate-700/80 text-[11px] font-mono text-slate-200 hover:text-sky-300 transition-colors"
            style={{ backgroundColor: "rgba(18, 49, 89, 0.94)" }}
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
            className={`w-full max-w-[1060px] transition-all duration-300 origin-bottom ${
              controlsOpen
                ? "pointer-events-auto opacity-100 translate-y-0"
                : "pointer-events-none opacity-0 translate-y-6 h-0 overflow-hidden"
            }`}
          >
            <div
              className="rounded-xl border border-slate-700/80 px-2.5 sm:px-3 py-2 shadow-2xl space-y-1.5"
              style={{ backgroundColor: "rgba(18, 49, 89, 0.94)" }}
            >
              {/* Row 1: Utility Stratum Layer Focus + Camera Views */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-1.5">
                <div className="flex items-center gap-1 overflow-x-auto max-w-full no-scrollbar">
                  <Layers className="w-3.5 h-3.5 text-sky-400 shrink-0" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => setFocusedStratum("all")}
                    className={`px-2 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 border transition-colors ${
                      focusedStratum === "all"
                        ? "border-sky-400 bg-sky-500/20 text-sky-200"
                        : "border-slate-700/80 bg-blue-800/90 text-slate-300 hover:border-slate-500 hover:text-white"
                    }`}
                  >
                    All Strata (4)
                  </button>
                  {UTILITY_STRATA.map((st) => {
                    const active = focusedStratum === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setFocusedStratum(st.id)}
                        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 border transition-colors ${
                          active
                            ? "border-sky-400 bg-slate-800 text-white"
                            : "border-slate-700/80 bg-blue-800/90 text-slate-300 hover:border-slate-500 hover:text-white"
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-xs shrink-0"
                          style={{ backgroundColor: st.color }}
                          aria-hidden="true"
                        />
                        <span>{st.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <Compass className="w-3.5 h-3.5 text-sky-400 hidden sm:block" aria-hidden="true" />
                  {NETWORK_CAMERA_PRESETS.map((preset) => {
                    const active = !manualCamera && cameraPreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => { manualCameraRef.current = false; setManualCamera(false); setCameraPreset(preset.id); }}
                        className={`px-2 py-1 rounded-lg text-[10px] font-mono whitespace-nowrap shrink-0 border transition-colors ${
                          active
                            ? "border-sky-400 bg-sky-500/20 text-sky-200"
                            : "border-slate-700/80 bg-blue-800/90 text-slate-300 hover:text-white"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Row 2: Network Isolation Stress-Test Presets + Packet Flow Playback */}
              <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-slate-800/90">
                <div className="flex items-center gap-1 overflow-x-auto max-w-full no-scrollbar">
                  <AlertTriangle
                    className="w-3.5 h-3.5 text-amber-400 shrink-0"
                    aria-hidden="true"
                  />
                  {NETWORK_FAULT_PRESETS.map((preset) => {
                    const active = isolatedNodeId === preset.nodeId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setIsolatedNodeId(preset.nodeId);
                          if (preset.nodeId) {
                            setSelectedNodeId(preset.nodeId);
                          }
                        }}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-medium whitespace-nowrap shrink-0 border transition-colors ${
                          active
                            ? preset.nodeId
                              ? "border-red-400 bg-red-500/20 text-red-200"
                              : "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                            : "border-slate-800 bg-blue-800 text-slate-300 hover:border-slate-600 hover:text-white"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-mono text-slate-400">
                    <Activity className="w-3 h-3 text-sky-400" aria-hidden="true" />
                    <span>Impacted Zones: {isolationTrace.impactedZonesCount}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setFlowPaused((prev) => !prev)}
                    aria-label={flowPaused ? "Resume telemetry flow" : "Pause telemetry flow"}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-700 bg-blue-800 text-[10px] font-mono text-sky-300 hover:border-sky-400"
                  >
                    {flowPaused ? (
                      <Play className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <Pause className="w-3 h-3" aria-hidden="true" />
                    )}
                    <span>{flowPaused ? "Paused" : "Simulated Flow"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFocusedStratum("all");
                      setIsolatedNodeId(null);
                      manualCameraRef.current = false;
                      setManualCamera(false);
                      setCameraPreset("scroll-auto");
                    }}
                    aria-label="Reset 3D network view"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-700 bg-blue-800 text-[10px] text-slate-300 hover:text-white hover:border-slate-500"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
