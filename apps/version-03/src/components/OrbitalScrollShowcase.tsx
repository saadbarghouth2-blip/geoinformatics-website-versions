import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowDown, ArrowRight, CheckCircle2, Layers, Satellite } from "lucide-react";
import {
  ORBITAL_SCROLL_ACTS,
  REGIONAL_ORBITAL_CORRIDORS,
  SPATIAL_STACK_TIERS,
  computeOrbitalActProgress,
  computeOrbitalStageTransforms,
} from "../utils/orbitalScrollChoreography";

interface ShadedEarthProps {
  spinOffsetRef: { current: number };
  reducedMotion: boolean;
}

/**
 * High-resolution 2D Canvas orthographic Earth renderer with NASA Blue Marble terrain,
 * night city lights along the dusk terminator, soft anti-aliased edge feathering,
 * and western sunlight illumination tuned to face the center stage when docked right.
 */
function ShadedEarthCanvas({ spinOffsetRef, reducedMotion }: ShadedEarthProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 420;
    canvas.width = size;
    canvas.height = size;
    const half = size / 2;
    const rMax = half - 3;

    const pixelCount = size * size;
    const edgeAlphaArr = new Float32Array(pixelCount);
    const uBaseArr = new Float32Array(pixelCount);
    const vBaseArr = new Float32Array(pixelCount);
    const diffuseArr = new Float32Array(pixelCount);
    const nightWeightArr = new Float32Array(pixelCount);
    const rimArr = new Float32Array(pixelCount);

    // Light vector from upper-left so the west crescent facing the orbital stack glows cleanly
    const lx = -0.66;
    const ly = 0.28;
    const lz = 0.69;
    const tiltRad = 0.24;
    const cosTilt = Math.cos(tiltRad);
    const sinTilt = Math.sin(tiltRad);

    for (let py = 0; py < size; py++) {
      const ny = -(py - half) / rMax;
      for (let px = 0; px < size; px++) {
        const idx = py * size + px;
        const nx = (px - half) / rMax;
        const r2 = nx * nx + ny * ny;
        const dist = Math.sqrt(r2);
        const edgeAlpha = Math.max(0, Math.min(1, (1 - dist) * rMax * 0.85));
        if (edgeAlpha <= 0) continue;

        edgeAlphaArr[idx] = edgeAlpha;
        const nz = Math.sqrt(Math.max(0, 1 - r2));

        const ty = ny * cosTilt - nz * sinTilt;
        const tz = ny * sinTilt + nz * cosTilt;

        const lat = Math.asin(Math.max(-1, Math.min(1, ty)));
        const lon = Math.atan2(nx, tz);

        uBaseArr[idx] = lon / (Math.PI * 2) + 0.5;
        vBaseArr[idx] = 0.5 - lat / Math.PI;

        const ndotl = nx * lx + ny * ly + nz * lz;
        diffuseArr[idx] = Math.max(0.08, Math.min(1.0, ndotl * 0.94 + 0.16));
        nightWeightArr[idx] = Math.max(0, Math.min(1, (-ndotl + 0.18) * 2.1));
        rimArr[idx] = Math.pow(1 - nz, 3.0);
      }
    }

    const texW = 1024;
    const texH = 512;
    let dayData: Uint8ClampedArray | null = null;
    let nightData: Uint8ClampedArray | null = null;

    const loadTexBuffer = (src: string, onReady: (data: Uint8ClampedArray) => void) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const off = document.createElement("canvas");
        off.width = texW;
        off.height = texH;
        const octx = off.getContext("2d");
        if (!octx) return;
        octx.drawImage(img, 0, 0, texW, texH);
        onReady(octx.getImageData(0, 0, texW, texH).data);
      };
      img.src = src;
    };

    loadTexBuffer("/assets/textures/earth_atmos_2048.jpg", (buf) => {
      dayData = buf;
    });
    loadTexBuffer("/assets/textures/earth_lights_2048.png", (buf) => {
      nightData = buf;
    });

    const outImg = ctx.createImageData(size, size);
    const out = outImg.data;

    let idleAngle = 0.55;
    let lastTime = performance.now();
    let timerId = 0;
    let disposed = false;

    const renderFrame = (now: number) => {
      if (disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (!reducedMotion) {
        idleAngle += dt * 0.14;
      }

      const lonShift = (idleAngle + spinOffsetRef.current) / (Math.PI * 2);

      for (let i = 0; i < pixelCount; i++) {
        const o4 = i * 4;
        const edgeAlpha = edgeAlphaArr[i];
        if (edgeAlpha <= 0) {
          out[o4] = 0;
          out[o4 + 1] = 0;
          out[o4 + 2] = 0;
          out[o4 + 3] = 0;
          continue;
        }

        const uFrac = ((uBaseArr[i] - lonShift) % 1 + 1) % 1;
        const tx = Math.min(texW - 1, Math.floor(uFrac * texW));
        const ty = Math.min(texH - 1, Math.floor(vBaseArr[i] * texH));
        const t4 = (ty * texW + tx) * 4;

        let r: number;
        let g: number;
        let b: number;

        if (dayData) {
          const dLit = diffuseArr[i];
          r = dayData[t4] * dLit;
          g = dayData[t4 + 1] * dLit;
          b = dayData[t4 + 2] * dLit;

          if (nightData && nightWeightArr[i] > 0.02) {
            const nw = nightWeightArr[i] * 0.92;
            r += nightData[t4] * nw;
            g += nightData[t4 + 1] * nw * 0.88;
            b += nightData[t4 + 2] * nw * 0.62;
          }
        } else {
          const dLit = diffuseArr[i];
          const gridLine =
            Math.abs((uFrac * 18) % 1) < 0.045 || Math.abs((vBaseArr[i] * 9) % 1) < 0.045;
          r = (gridLine ? 46 : 12) * dLit;
          g = (gridLine ? 115 : 42) * dLit;
          b = (gridLine ? 185 : 98) * dLit;
        }

        const rim = rimArr[i];
        r += rim * 70;
        g += rim * 145;
        b += rim * 245;

        out[o4] = Math.min(255, r);
        out[o4 + 1] = Math.min(255, g);
        out[o4 + 2] = Math.min(255, b);
        out[o4 + 3] = Math.round(edgeAlpha * 255);
      }

      ctx.putImageData(outImg, 0, 0);

      if (!reducedMotion) {
        timerId = window.setTimeout(() => {
          requestAnimationFrame(renderFrame);
        }, 55);
      }
    };

    renderFrame(performance.now());

    return () => {
      disposed = true;
      window.clearTimeout(timerId);
    };
  }, [reducedMotion, spinOffsetRef]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="orbital-scroll-earth-canvas"
      aria-label="Scroll-synchronized rotating Earth globe"
      className="w-full h-full rounded-full block"
    />
  );
}

export default function OrbitalScrollShowcase() {
  const containerRef = useRef<HTMLElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const spinOffsetRef = useRef(0);

  const [manualCorridorIdx, setManualCorridorIdx] = useState<number | null>(null);
  const [manualStackIdx, setManualStackIdx] = useState<number | null>(null);
  const [normalizedScroll, setNormalizedScroll] = useState(prefersReduced ? 1 : 0);
  const [scrollState, setScrollState] = useState(() =>
    computeOrbitalStageTransforms(0, prefersReduced)
  );

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 125,
    damping: 28,
    mass: 0.36,
  });

  useEffect(() => {
    const syncState = (latest: number) => {
      const clamped = Math.max(0, Math.min(1, Number.isFinite(latest) ? latest : 0));
      const next = computeOrbitalStageTransforms(clamped, prefersReduced);
      spinOffsetRef.current = next.earthSpinOffsetRad;
      setNormalizedScroll(clamped);
      setScrollState(next);
    };

    if (prefersReduced) {
      syncState(1);
      return;
    }

    syncState(smoothProgress.get());
    const unsubSmooth = smoothProgress.on("change", syncState);
    const unsubRaw = scrollYProgress.on("change", (raw) => {
      if (Math.abs(raw - smoothProgress.get()) > 0.02) {
        syncState(raw);
      }
    });
    return () => {
      unsubSmooth();
      unsubRaw();
    };
  }, [smoothProgress, scrollYProgress, prefersReduced]);

  const earthX = useTransform(smoothProgress, (p) =>
    `min(${prefersReduced ? 45 : computeOrbitalStageTransforms(p, false).earthXVw}vw, max(0px, calc(50vw - 260px)))`
  );
  const earthScale = useTransform(smoothProgress, (p) =>
    prefersReduced ? 1.05 : computeOrbitalStageTransforms(p, false).earthScale
  );
  const milestoneOpacity = useTransform(smoothProgress, (p) =>
    prefersReduced ? 0 : computeOrbitalStageTransforms(p, false).milestoneOpacity
  );
  const milestoneY = useTransform(smoothProgress, (p) =>
    prefersReduced ? 0 : computeOrbitalStageTransforms(p, false).milestoneY
  );
  const outerRingRotate = useTransform(smoothProgress, (p) =>
    prefersReduced ? 0 : computeOrbitalStageTransforms(p, false).outerRingDeg
  );
  const innerRingRotate = useTransform(smoothProgress, (p) =>
    prefersReduced ? 0 : computeOrbitalStageTransforms(p, false).innerRingDeg
  );

  const activeCorridorIdx =
    manualCorridorIdx !== null ? manualCorridorIdx : scrollState.activeCorridorIndex;
  const activeStackIdx =
    manualStackIdx !== null ? manualStackIdx : scrollState.activeStackLayer;

  const activeCorridor = useMemo(
    () => REGIONAL_ORBITAL_CORRIDORS[activeCorridorIdx] || REGIONAL_ORBITAL_CORRIDORS[0],
    [activeCorridorIdx]
  );

  const scrollPastStage = () => {
    const target = document.getElementById("about");
    if (target) {
      target.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  const scrollToOrbitalAct = (fraction: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const topAbs = window.scrollY + rect.top;
    const travelDist = Math.max(0, container.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: topAbs + travelDist * fraction,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  // Live push-broom scanline Y coordinate traveling downward along the polar swath
  const sweepLineY = 148 + scrollState.scanSweepYRatio * 305;
  const sweepProgressWidth = 36 + scrollState.scanSweepYRatio * 68;

  return (
    <section
      ref={containerRef}
      id="orbital-scan"
      data-testid="orbital-scroll-showcase"
      aria-label="GeoInformatics polar orbital swath and multi-layer spatial twin stack"
      className="relative h-[225vh] md:h-[265vh] bg-[#17334d] text-white overflow-x-clip border-y border-slate-800/80"
    >
      {/* Sticky Multi-Act Geodetic Cinema Viewport */}
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden flex items-center justify-center bg-[radial-gradient(ellipse_78%_70%_at_76%_50%,#142654_0%,#091330_55%,#040816_100%)]">
        {/* Subtle Cartographic Graticule Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 topo-grid-bg opacity-35 [mask-image:radial-gradient(ellipse_90%_85%_at_50%_50%,#000_45%,transparent_100%)]"
        />

        {/* Quiet Top-Left Editorial Header & Skip Control */}
        <div className="pointer-events-none absolute top-20 sm:top-24 inset-x-0 z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-slate-300">
              <span className="h-3 w-[1.5px] bg-cyan-400" aria-hidden="true" />
              <span className="h-px w-6 bg-cyan-400/75" aria-hidden="true" />
              <span className="font-mono font-semibold text-cyan-400 tabular-nums">00B</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span>{scrollState.actLabel}</span>
            </div>
            <p className="hidden sm:block text-xs sm:text-sm text-slate-300/85 max-w-lg">
              Scroll to transition Earth to the eastern horizon, trace our polar push-broom swath, and unfold the three-tier spatial twin stack.
            </p>
          </div>

          <div className="pointer-events-auto flex flex-col items-end gap-2 shrink-0">
            <button
              type="button"
              onClick={scrollPastStage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700/80 bg-blue-900/65 hover:border-cyan-400 text-xs font-mono text-slate-300 hover:text-cyan-300 whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Skip to Overview</span>
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {/* Enriched Top-Right 3-Act Orbital Scroll Sequence Telemetry Dossier */}
            <div
              data-testid="orbital-act-sequence-card"
              className="hidden lg:flex flex-col w-[284px] rounded-xl border border-slate-600/60 bg-slate-950/85 backdrop-blur-md p-3 gap-1.5 shadow-xl shadow-slate-950/30"
            >
              <div className="flex items-center justify-between gap-2 px-1 pb-1 border-b border-slate-800/90 text-[10px] font-mono">
                <span className="inline-flex items-center gap-1.5 text-slate-300 uppercase tracking-wider font-semibold">
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-cyan-400"
                  />
                  Orbital Scroll Sequence
                </span>
                <span className="text-cyan-300 tabular-nums font-semibold">
                  {Math.round(normalizedScroll * 100)}% · {Math.round(scrollState.polarTrackProgress * 100)}% Swath
                </span>
              </div>

              {ORBITAL_SCROLL_ACTS.map((act) => {
                const isActCurrent = scrollState.actIndex === act.id;
                const step = computeOrbitalActProgress(normalizedScroll, act);
                const statusBadge =
                  isActCurrent
                    ? `ACTIVE · ${step.fillPct}%`
                    : step.status === "completed"
                    ? "COMPLETE"
                    : "QUEUED";

                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => scrollToOrbitalAct(act.scrollTarget)}
                    aria-current={isActCurrent ? "step" : undefined}
                    className={`group relative overflow-hidden w-full text-left px-2.5 py-1.5 rounded-lg border transition-colors ${
                      isActCurrent
                        ? "border-cyan-400/90 bg-blue-800/95 text-white shadow-sm shadow-cyan-500/15"
                        : step.status === "completed"
                        ? "border-emerald-500/30 bg-slate-800/70 text-slate-200 hover:border-cyan-400/50"
                        : "border-slate-700/70 bg-slate-900/70 text-slate-300 hover:text-white hover:border-slate-600"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`font-mono text-[10px] font-semibold shrink-0 tabular-nums ${
                            isActCurrent
                              ? "text-cyan-300"
                              : step.status === "completed"
                              ? "text-emerald-400"
                              : "text-slate-500"
                          }`}
                        >
                          {act.code}
                        </span>
                        <span className="font-display text-xs font-semibold truncate">
                          {act.label}
                        </span>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 font-mono text-[9px] font-semibold px-1.5 py-0.5 rounded shrink-0 tabular-nums ${
                          isActCurrent
                            ? "bg-cyan-500/15 text-cyan-300 border border-cyan-400/40"
                            : step.status === "completed"
                            ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/25"
                            : "bg-blue-800 text-slate-500 border border-slate-800"
                        }`}
                      >
                        {step.status === "completed" && !isActCurrent && (
                          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" aria-hidden="true" />
                        )}
                        {statusBadge}
                      </span>
                    </div>

                    <div className="mt-1 flex items-center justify-between gap-2 text-[10px] font-mono">
                      <span
                        className={
                          isActCurrent
                            ? "text-slate-200 truncate"
                            : "text-slate-400 group-hover:text-slate-300 truncate"
                        }
                      >
                        {act.datumTag}
                      </span>
                      <span className="text-slate-400 shrink-0 tabular-nums">
                        {act.sensorSpec}
                      </span>
                    </div>

                    <div
                      aria-hidden="true"
                      className="mt-1.5 h-[2px] w-full rounded-full bg-slate-800/90 overflow-hidden"
                    >
                      <div
                        style={{
                          width: `${isActCurrent ? Math.max(12, step.fillPct) : step.fillPct}%`,
                        }}
                        className={`h-full transition-[width] duration-150 ${
                          isActCurrent
                            ? "bg-gradient-to-r from-cyan-400 to-blue-500"
                            : step.status === "completed"
                            ? "bg-emerald-400/80"
                            : "bg-transparent"
                        }`}
                      />
                    </div>
                  </button>
                );
              })}

              <div className="flex items-center justify-between gap-2 px-1 pt-0.5 text-[10px] font-mono text-slate-400 tabular-nums">
                <span className="truncate">Active: {activeCorridor.label} ({activeCorridor.coords})</span>
                <span className="text-cyan-300/90 shrink-0">
                  Stack {Math.round(scrollState.stackSpreadProgress * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Layer 1: Shaded Earth Sphere (glides CENTER -> RIGHT horizon +45vw) */}
        <motion.div
          style={{ x: earthX, scale: earthScale }}
          className="relative z-10 flex items-center justify-center w-[235px] h-[235px] sm:w-[340px] sm:h-[340px] lg:w-[430px] lg:h-[430px] will-change-transform"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.18)_0%,rgba(37,99,235,0.06)_52%,transparent_72%)]"
          />

          {/* Dual Counter-Rotating Azimuth Framing Rings driven smoothly by scroll */}
          <motion.svg
            aria-hidden="true"
            viewBox="0 0 520 520"
            style={{ opacity: scrollState.azimuthRingOpacity, rotate: outerRingRotate }}
            className="pointer-events-none absolute -inset-12 w-[calc(100%+6rem)] h-[calc(100%+6rem)] text-cyan-300/55 will-change-transform"
            fill="none"
          >
            <circle cx="260" cy="260" r="236" stroke="currentColor" strokeWidth="1" strokeDasharray="3 9" />
            <path d="M 260 16 L 260 36 M 260 484 L 260 504 M 16 260 L 36 260 M 484 260 L 504 260" stroke="currentColor" strokeWidth="1.25" />
          </motion.svg>
          <motion.svg
            aria-hidden="true"
            viewBox="0 0 520 520"
            style={{ opacity: Math.min(0.65, scrollState.azimuthRingOpacity + 0.12), rotate: innerRingRotate }}
            className="pointer-events-none absolute -inset-12 w-[calc(100%+6rem)] h-[calc(100%+6rem)] text-blue-300/45 will-change-transform"
            fill="none"
          >
            <circle cx="260" cy="260" r="204" stroke="currentColor" strokeWidth="0.7" strokeDasharray="12 6" />
            <circle cx="260" cy="56" r="3" fill="currentColor" />
            <circle cx="260" cy="464" r="3" fill="currentColor" />
          </motion.svg>

          <ShadedEarthCanvas
            spinOffsetRef={spinOffsetRef}
            reducedMotion={prefersReduced}
          />
        </motion.div>

        {/* Layer 2: Act 1 Centered Milestones (fade smoothly before Earth docks right) */}
        <motion.div
          style={{ opacity: milestoneOpacity, y: milestoneY }}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-6 will-change-transform"
        >
          <div className="space-y-2 sm:space-y-3 max-w-xl [text-shadow:0_2px_22px_rgba(2,6,23,0.95)]">
            <div className="font-display font-bold text-xl sm:text-3xl md:text-4xl tracking-tight text-white">
              30+ Years of Spatial Engineering
            </div>
            <div className="font-display font-semibold text-base sm:text-xl md:text-2xl text-cyan-300">
              200+ National Programs Delivered
            </div>
            <div className="text-xs sm:text-sm font-mono text-slate-200 tracking-wide">
              Egypt · Saudi Arabia · Oman
            </div>
          </div>
        </motion.div>

        {/* Layer 3: Act 2 Top-Down Polar Swath Trajectory & Regional Waypoints (SVG) */}
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <svg
            viewBox="0 0 1200 640"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-full max-w-[1440px]"
            fill="none"
          >
            <defs>
              <linearGradient id="polarSwathGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
                <stop offset="55%" stopColor="#2563eb" stopOpacity="0.09" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id="polarSweepBar" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
                <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Trapezoidal Push-Broom Ground Swath Beam fanning downward from polar craft */}
            <polygon
              data-testid="orbital-polar-swath"
              points="726,126 606,486 838,486 746,126"
              fill="url(#polarSwathGrad)"
              opacity={scrollState.swathBeamOpacity}
            />
            <line
              x1="726"
              y1="126"
              x2="606"
              y2="486"
              stroke="#38bdf8"
              strokeWidth="1"
              strokeOpacity={scrollState.swathBeamOpacity * 0.45}
              strokeDasharray="4 5"
            />
            <line
              x1="746"
              y1="126"
              x2="838"
              y2="486"
              stroke="#38bdf8"
              strokeWidth="1"
              strokeOpacity={scrollState.swathBeamOpacity * 0.45}
              strokeDasharray="4 5"
            />

            {/* Sun-Synchronous Polar Ground-Track Curve */}
            <path
              d="M 756 44 Q 684 265, 742 524"
              stroke="#93c5fd"
              strokeWidth="1.35"
              strokeOpacity={scrollState.polarTrackProgress * 0.72}
              pathLength={1}
              strokeDashoffset={1 - scrollState.polarTrackProgress}
            />

            {/* Cross-Track Scanning Laser Line Sweeping Down the MENA Corridor */}
            {scrollState.swathBeamOpacity > 0.05 && (
              <g opacity={scrollState.swathBeamOpacity}>
                <rect
                  x={722 - sweepProgressWidth}
                  y={sweepLineY - 1}
                  width={sweepProgressWidth * 2}
                  height="2"
                  fill="url(#polarSweepBar)"
                />
              </g>
            )}

            {/* Overhead Nadir Polar Imaging Craft (native SVG transform along trajectory) */}
            <g
              data-testid="orbital-polar-satellite"
              opacity={scrollState.polarTrackProgress}
              transform={`translate(736, ${88 + scrollState.polarTrackProgress * 22}) rotate(14)`}
              stroke="#e2e8f0"
              strokeWidth="1.3"
              strokeLinejoin="round"
            >
              {/* Left & Right Horizontal Solar Arrays */}
              <rect x="-58" y="-10" width="40" height="20" fill="#0f172a" fillOpacity="0.55" strokeOpacity="0.92" />
              <line x1="-44" y1="-10" x2="-44" y2="10" strokeOpacity="0.6" />
              <line x1="-30" y1="-10" x2="-30" y2="10" strokeOpacity="0.6" />

              <rect x="18" y="-10" width="40" height="20" fill="#0f172a" fillOpacity="0.55" strokeOpacity="0.92" />
              <line x1="30" y1="-10" x2="30" y2="10" strokeOpacity="0.6" />
              <line x1="44" y1="-10" x2="44" y2="10" strokeOpacity="0.6" />

              {/* Spacecraft Core & Nadir Push-Broom Optical Lens */}
              <rect x="-14" y="-14" width="28" height="28" rx="3" fill="#020617" fillOpacity="0.75" stroke="#f8fafc" />
              <polygon points="-8,14 8,14 14,27 -14,27" fill="#0284c7" fillOpacity="0.28" stroke="#38bdf8" />
            </g>

            {/* Regional Geodetic Diamond Waypoints + Leftward Hairline Tick Leaders */}
            {REGIONAL_ORBITAL_CORRIDORS.map((node, idx) => {
              const reveal = scrollState.nodeRevealProgress[idx];
              const isSelected = activeCorridorIdx === idx;
              const lineCurrentStart = node.svgX - 18 - (node.svgX - 18 - node.labelX) * reveal;

              return (
                <g key={node.id} opacity={reveal}>
                  {/* Active Waypoint Radar Pulse Ring */}
                  {isSelected && (
                    <circle
                      cx={node.svgX}
                      cy={node.svgY}
                      r={14 + scrollState.radarPulseScale * 11}
                      stroke="#38bdf8"
                      strokeWidth="0.9"
                      strokeOpacity={Math.max(0.08, 0.52 - scrollState.radarPulseScale * 0.28)}
                      fill="none"
                    />
                  )}
                  {/* Diamond Crosshair Pin */}
                  <polygon
                    points={`${node.svgX},${node.svgY - 9} ${node.svgX + 9},${node.svgY} ${node.svgX},${node.svgY + 9} ${node.svgX - 9},${node.svgY}`}
                    fill="#020617"
                    fillOpacity="0.92"
                    stroke={isSelected ? "#38bdf8" : "#cbd5e1"}
                    strokeWidth={isSelected ? "1.6" : "1.15"}
                  />
                  <circle
                    cx={node.svgX}
                    cy={node.svgY}
                    r="2.6"
                    fill={isSelected ? "#f59e0b" : "#e2e8f0"}
                  />

                  {/* Crisp Left-Extending Datum Tick Line */}
                  <line
                    x1={node.svgX - 18}
                    y1={node.svgY}
                    x2={lineCurrentStart}
                    y2={node.svgY}
                    stroke={isSelected ? "#38bdf8" : "#cbd5e1"}
                    strokeOpacity={isSelected ? "0.95" : "0.62"}
                    strokeWidth={isSelected ? "1.45" : "1.05"}
                  />

                  {/* Mobile SVG-scaled label aligned cleanly to tick end */}
                  <text
                    x={node.labelX - 20}
                    y={node.svgY}
                    textAnchor="end"
                    dominantBaseline="central"
                    fontSize="34"
                    fontWeight="600"
                    fill={isSelected ? "#fcd34d" : "#f8fafc"}
                    className="md:hidden font-display"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Interactive HTML Waypoint Labels Along Polar Swath (Desktop) */}
        <div className="pointer-events-none hidden md:block absolute inset-0 z-30">
          <div className="relative w-full h-full max-w-[1440px] mx-auto">
            {REGIONAL_ORBITAL_CORRIDORS.map((node, idx) => {
              const reveal = scrollState.nodeRevealProgress[idx];
              const isSelected = activeCorridorIdx === idx;
              const topPct = (node.svgY / 640) * 100;
              const rightPct = 100 - (node.labelX / 1200) * 100 + 0.8;

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setManualCorridorIdx(idx)}
                  style={{
                    top: `${topPct}%`,
                    right: `${rightPct}%`,
                    opacity: reveal,
                    transform: `translateY(-50%) translateX(${(1 - reveal) * -10}px)`,
                  }}
                  aria-pressed={isSelected}
                  className="pointer-events-auto absolute text-right group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md px-2 py-1 transition-colors"
                >
                  <div
                    className={`font-display font-semibold text-base lg:text-lg leading-none transition-colors ${
                      isSelected
                        ? "text-amber-300"
                        : "text-white/95 group-hover:text-amber-300"
                    }`}
                  >
                    {node.label}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-slate-200/85 whitespace-nowrap tabular-nums">
                    {node.coords}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Layer 4: Act 3 Left-Side 3-Tier Isometric Spatial Twin Stack (Scroll-Unfolding) */}
        <div
          data-testid="orbital-spatial-stack"
          style={{
            opacity: scrollState.stackSpreadProgress,
            transform: `translateY(calc(-50% + ${(1 - scrollState.stackSpreadProgress) * 28}px))`,
          }}
          className="pointer-events-none hidden md:flex absolute left-4 sm:left-6 lg:left-10 top-1/2 -translate-y-1/2 z-30 w-[320px] lg:w-[372px] flex-col gap-2.5"
        >
          <div className="flex items-center gap-2 text-[11px] font-mono text-cyan-300/90 pl-1">
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>3-Tier Spatial Intelligence Architecture</span>
          </div>

          <div className="relative flex flex-col gap-3">
            {SPATIAL_STACK_TIERS.map((tier, idx) => {
              const isLayerActive = activeStackIdx === idx;
              const spreadOffsetY = (idx - 1) * (scrollState.stackSpreadProgress * 8);

              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setManualStackIdx(idx)}
                  aria-pressed={isLayerActive}
                  style={{
                    transform: `perspective(800px) rotateY(4deg) translateY(${spreadOffsetY}px) scale(${
                      isLayerActive ? 1.02 : 0.99
                    })`,
                  }}
                  className={`pointer-events-auto text-left rounded-xl border px-4 py-3 backdrop-blur-md transition-colors duration-200 will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    isLayerActive
                      ? "border-cyan-400/90 bg-blue-800/90 shadow-lg shadow-cyan-500/10"
                      : "border-slate-600/75 bg-slate-950/80 hover:border-slate-400"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span
                      style={{ color: tier.accentColor }}
                      className="font-semibold tabular-nums"
                    >
                      {tier.index}
                    </span>
                    <span className="text-slate-400 truncate">{tier.subtitle}</span>
                  </div>
                  <div className="mt-1 font-display font-semibold text-sm text-white leading-snug">
                    {tier.title}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-300/85 truncate">
                    {tier.techSpec}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Act 3 Compact 3-Tier Spatial Twin Readout */}
        <div
          style={{
            opacity: scrollState.stackSpreadProgress,
            transform: `translateY(${(1 - scrollState.stackSpreadProgress) * 14}px)`,
          }}
          className="md:hidden pointer-events-auto absolute top-32 inset-x-4 z-30 rounded-xl border border-slate-700/80 bg-blue-900/80 backdrop-blur-md px-3.5 py-2.5"
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-cyan-300">
              <Layers className="w-3 h-3" aria-hidden="true" />
              <span>3-Tier Spatial Twin</span>
            </span>
            <div className="flex items-center gap-1">
              {SPATIAL_STACK_TIERS.map((tier, idx) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setManualStackIdx(idx)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors ${
                    activeStackIdx === idx
                      ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/70"
                      : "text-slate-400 hover:text-white border border-transparent"
                  }`}
                >
                  {tier.index}
                </button>
              ))}
            </div>
          </div>
          <div className="text-xs font-display font-semibold text-white truncate">
            {SPATIAL_STACK_TIERS[activeStackIdx]?.title}
          </div>
          <div className="text-[10px] text-slate-300/85 truncate">
            {SPATIAL_STACK_TIERS[activeStackIdx]?.techSpec}
          </div>
        </div>

        {/* Bottom Dock: Regional Corridor Selector & Active Deployment Spec */}
        <div className="absolute bottom-20 sm:bottom-9 inset-x-0 z-30 max-w-7xl mx-auto px-4 sm:pl-6 lg:pl-8 sm:pr-52 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          {/* Interactive Corridor Switcher */}
          <div
            role="tablist"
            aria-label="Inspect regional orbital corridors"
            className="inline-flex items-center gap-1 p-1 rounded-xl border border-slate-600/80 bg-slate-950/85 backdrop-blur-md self-start"
          >
            {REGIONAL_ORBITAL_CORRIDORS.map((node, idx) => {
              const selected = activeCorridorIdx === idx;
              return (
                <button
                  key={node.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setManualCorridorIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {node.label}
                </button>
              );
            })}
            {(manualCorridorIdx !== null || manualStackIdx !== null) && <button type="button" onClick={() => { setManualCorridorIdx(null); setManualStackIdx(null); }} className="px-3 py-1.5 rounded-lg text-xs text-cyan-200 hover:bg-white/10">Follow scroll</button>}
          </div>

          {/* Active Corridor Telemetry Readout */}
          <div
            data-testid="orbital-corridor-card"
            className="w-full sm:w-auto sm:min-w-[360px] max-w-md rounded-xl border border-slate-600/80 bg-slate-950/85 backdrop-blur-md px-4 py-3 flex items-center justify-between gap-4"
          >
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
                <Satellite className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{activeCorridor.sublabel}</span>
              </div>
              <div className="text-xs text-slate-200 font-medium truncate">
                {activeCorridor.scopeMetric}
              </div>
              <div className="text-[11px] font-mono text-slate-400 truncate tabular-nums">
                {activeCorridor.sensor}
              </div>
            </div>

            <Link
              to={activeCorridor.projectLink}
              className="group inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Projects</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
