import { staticAssetUrl } from "../utils/imageUrl";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

interface HeroGlobeProps {
  isDark?: boolean;
}

function createFallbackEarthTexture(isNight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = isNight ? "#030712" : "#0b3b6e";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = isNight ? "rgba(59,130,246,0.3)" : "rgba(147,197,253,0.35)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 32) {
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

function createStarsSystem(count = 5500, radius = 90, depth = 70) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  const color = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const r = radius + Math.random() * depth;
    const u = Math.random();
    const v = Math.random();
    const theta = u * 2.0 * Math.PI;
    const phi = Math.acos(2.0 * v - 1.0);

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    const tint = 0.58 + Math.random() * 0.1;
    const sat = Math.random() * 0.32;
    const light = 0.72 + Math.random() * 0.28;
    color.setHSL(tint, sat, light);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;

    sizes[i] = 1.4 + Math.random() * 4.2;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
    },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      attribute vec3 color;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vColor = color;
        float twinkle = 0.65 + 0.35 * sin(uTime * 1.4 + aPhase);
        vAlpha = twinkle;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (180.0 / max(1.0, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;
        float strength = smoothstep(0.5, 0.05, d);
        gl_FragColor = vec4(vColor, strength * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  return { points, geometry, material };
}

function createSparklesSystem(count = 500) {
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const scales = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 60;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 38;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 36;
    phases[i] = Math.random() * Math.PI * 2;
    scales[i] = 0.7 + Math.random() * 1.3;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uColor: { value: new THREE.Color(0x3b82f6) },
    },
    vertexShader: `
      attribute float aPhase;
      attribute float aScale;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vOpacity;

      void main() {
        vec3 pos = position;
        pos.y += sin(uTime * 0.5 + aPhase) * 1.1;
        pos.x += cos(uTime * 0.35 + aPhase) * 0.7;
        vOpacity = 0.28 + 0.22 * sin(uTime * 1.2 + aPhase);
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = (2.8 * aScale) * uPixelRatio * (32.0 / max(1.0, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying float vOpacity;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;
        float strength = smoothstep(0.5, 0.2, d);
        gl_FragColor = vec4(uColor, strength * vOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
  });

  const points = new THREE.Points(geometry, material);
  return { points, geometry, material };
}

export default function HeroGlobe({ isDark = true }: HeroGlobeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isDarkRef = useRef(true);
  isDarkRef.current = isDark || true;

  useEffect(() => {
    const mount = containerRef.current;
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

    const initialWidth = mount.clientWidth || window.innerWidth || 1280;
    const initialHeight = mount.clientHeight || 680;
    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(isDarkRef.current ? 0x020617 : 0xffffff, 24, 95);

    const camera = new THREE.PerspectiveCamera(40, initialWidth / initialHeight, 0.1, 1000);
    camera.position.set(3, 12, 35);

    const applyCameraLayout = (w: number, h: number) => {
      camera.aspect = w / h;
      if (w >= 768) {
        camera.setViewOffset(w, h, -w * 0.22, -h * 0.02, w, h);
        camera.position.set(2.5, 11, 33);
      } else {
        camera.clearViewOffset();
        camera.position.set(2.5, 9.5, 42);
      }
      camera.updateProjectionMatrix();
    };
    applyCameraLayout(initialWidth, initialHeight);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(initialWidth, initialHeight);
    renderer.setClearColor(0x000000, 0);

    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.45;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.8;
    controls.update();

    // Scene lighting faithfully matching original setup
    const ambientLight = new THREE.AmbientLight(0xffffff, isDarkRef.current ? 0.45 : 0.85);
    scene.add(ambientLight);

    const sunPointLight = new THREE.PointLight(
      0xffffff,
      isDarkRef.current ? 5500 : 10000,
      0,
      2
    );
    sunPointLight.position.set(50, 20, 50);
    scene.add(sunPointLight);

    // Background particle fields: cosmic Stars (dark) & blue Sparkles (light)
    const stars = createStarsSystem(5500, 95, 70);
    stars.material.uniforms.uPixelRatio.value = pixelRatio;
    stars.points.visible = isDarkRef.current;
    scene.add(stars.points);

    const sparkles = createSparklesSystem(500);
    sparkles.material.uniforms.uPixelRatio.value = pixelRatio;
    sparkles.points.visible = !isDarkRef.current;
    scene.add(sparkles.points);

    // Primary Earth sphere (radius 10, 64x64) + exact 1.002 wireframe overlay
    const dayFallback = createFallbackEarthTexture(false);
    const nightFallback = createFallbackEarthTexture(true);

    const earthGeo = new THREE.SphereGeometry(10, 64, 64);
    const earthMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: dayFallback,
      emissiveMap: isDarkRef.current ? nightFallback : null,
      emissive: new THREE.Color(isDarkRef.current ? 0x1d4ed8 : 0x000000),
      emissiveIntensity: isDarkRef.current ? 2.5 : 0,
      roughness: 0.7,
      metalness: 0.0,
    });

    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    // Start facing Europe, Middle East & Africa / Atlantic corridor
    earthMesh.rotation.y = -Math.PI * 0.65;
    scene.add(earthMesh);

    const wireGeo = new THREE.SphereGeometry(10, 50, 50);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      wireframe: true,
      transparent: true,
      opacity: isDarkRef.current ? 0.15 : 0.06,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    wireMesh.scale.setScalar(1.002);
    earthMesh.add(wireMesh);

    // Subtle Earth-Observation orbital trajectory rings + moving orbital sensor nodes
    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);

    const primaryOrbitGeo = new THREE.TorusGeometry(12.2, 0.032, 8, 128);
    const primaryOrbitMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.24,
    });
    const primaryOrbitRing = new THREE.Mesh(primaryOrbitGeo, primaryOrbitMat);
    primaryOrbitRing.rotation.x = Math.PI * 0.42;
    primaryOrbitRing.rotation.y = Math.PI * 0.14;
    orbitGroup.add(primaryOrbitRing);

    const polarOrbitGeo = new THREE.TorusGeometry(13.1, 0.026, 8, 128);
    const polarOrbitMat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.18,
    });
    const polarOrbitRing = new THREE.Mesh(polarOrbitGeo, polarOrbitMat);
    polarOrbitRing.rotation.x = Math.PI * 0.18;
    polarOrbitRing.rotation.y = -Math.PI * 0.34;
    orbitGroup.add(polarOrbitRing);

    const satNodeGeo = new THREE.SphereGeometry(0.18, 16, 16);
    const satNodePrimaryMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const satNodePrimary = new THREE.Mesh(satNodeGeo, satNodePrimaryMat);
    primaryOrbitRing.add(satNodePrimary);

    const satNodePolarMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd });
    const satNodePolar = new THREE.Mesh(satNodeGeo, satNodePolarMat);
    polarOrbitRing.add(satNodePolar);

    const textureLoader = new THREE.TextureLoader();
    let loadedDayTex: THREE.Texture | null = null;
    let loadedNightTex: THREE.Texture | null = null;

    textureLoader.load(staticAssetUrl("/assets/textures/earth_atmos_2048.jpg"), (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      loadedDayTex = tex;
      earthMat.map = tex;
      earthMat.needsUpdate = true;
    });

    textureLoader.load(staticAssetUrl("/assets/textures/earth_lights_2048.png"), (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      loadedNightTex = tex;
      if (isDarkRef.current) {
        earthMat.emissiveMap = tex;
        earthMat.needsUpdate = true;
      }
    });

    renderer.domElement.style.cursor = "grab";
    const onControlStart = () => {
      renderer.domElement.style.cursor = "grabbing";
    };
    const onControlEnd = () => {
      renderer.domElement.style.cursor = "grab";
    };
    controls.addEventListener("start", onControlStart);
    controls.addEventListener("end", onControlEnd);

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || window.innerWidth || 1280;
      const h = mount.clientHeight || 680;
      applyCameraLayout(w, h);
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(mount);
    window.addEventListener("resize", onResize);

    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: MouseEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      pointerTargetX = (e.clientX / w - 0.5) * 0.14;
      pointerTargetY = (e.clientY / h - 0.5) * 0.1;
    };
    window.addEventListener("mousemove", onPointerMove, { passive: true });

    let lastTime = performance.now();
    let elapsed = 0;
    let frameId = 0;
    let disposed = false;
    let prevDark = isDarkRef.current;

    function syncTheme() {
      const dark = isDarkRef.current;
      if (dark === prevDark) return;
      prevDark = dark;

      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.setHex(dark ? 0x020617 : 0xffffff);
      }
      ambientLight.intensity = dark ? 0.45 : 0.85;
      sunPointLight.intensity = dark ? 5500 : 10000;
      wireMat.opacity = dark ? 0.15 : 0.06;

      stars.points.visible = dark;
      sparkles.points.visible = !dark;

      earthMat.emissive.setHex(dark ? 0x1d4ed8 : 0x000000);
      earthMat.emissiveIntensity = dark ? 2.5 : 0;
      earthMat.emissiveMap = dark ? loadedNightTex || nightFallback : null;
      earthMat.needsUpdate = true;
    }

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
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      elapsed += dt;

      syncTheme();

      // Continuous steady West-to-East axial spin + OrbitControls orbital drift
      earthMesh.rotation.y += dt * 0.2;
      controls.update(dt);

      // Subtle orbital sensor sweeps along both satellite trajectory rings
      const primaryAngle = elapsed * 0.42;
      satNodePrimary.position.set(
        Math.cos(primaryAngle) * 12.2,
        Math.sin(primaryAngle) * 12.2,
        0
      );
      const polarAngle = -elapsed * 0.31 + Math.PI * 0.7;
      satNodePolar.position.set(
        Math.cos(polarAngle) * 13.1,
        Math.sin(polarAngle) * 13.1,
        0
      );

      // Smooth damped pointer parallax across starfield & orbital stage
      pointerX += (pointerTargetX - pointerX) * Math.min(1, dt * 4);
      pointerY += (pointerTargetY - pointerY) * Math.min(1, dt * 4);
      orbitGroup.rotation.y = pointerX * 0.65;
      orbitGroup.rotation.x = pointerY * 0.55;

      stars.material.uniforms.uTime.value = elapsed;
      stars.points.rotation.y = elapsed * 0.008 + pointerX * 0.25;
      stars.points.rotation.x = pointerY * 0.2;
      sparkles.material.uniforms.uTime.value = elapsed;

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
      window.removeEventListener("mousemove", onPointerMove);
      controls.removeEventListener("start", onControlStart);
      controls.removeEventListener("end", onControlEnd);
      controls.dispose();

      earthGeo.dispose();
      earthMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      primaryOrbitGeo.dispose();
      primaryOrbitMat.dispose();
      polarOrbitGeo.dispose();
      polarOrbitMat.dispose();
      satNodeGeo.dispose();
      satNodePrimaryMat.dispose();
      satNodePolarMat.dispose();
      dayFallback.dispose();
      nightFallback.dispose();
      loadedDayTex?.dispose();
      loadedNightTex?.dispose();
      stars.geometry.dispose();
      stars.material.dispose();
      sparkles.geometry.dispose();
      sparkles.material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="hero-earth-globe"
      aria-label="Interactive rotating 3D Earth globe"
      className="w-full h-full select-none"
    />
  );
}
