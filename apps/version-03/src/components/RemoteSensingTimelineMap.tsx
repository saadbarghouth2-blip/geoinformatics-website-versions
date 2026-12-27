import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Layers,
  MapPin,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import {
  TIMELINE_MAP_SCENARIOS,
  TimelineOverlayMode,
  clampMapViewport,
  computeOverlayRenderState,
  formatCursorCoordinates,
  interpolateTimelineEpoch,
} from "../data/remoteSensingTimelineData";
import { resolveTimelineScrollState } from "../utils/scrollStageSync";
import { ScrollSectionStage, SectionHeader, SectionParallaxBackdrop } from "./ScrollPrimitives";

export default function RemoteSensingTimelineMap({
  sectionIndex = "02A",
  compact = false,
}: {
  sectionIndex?: string;
  compact?: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [scenarioId, setScenarioId] = useState(TIMELINE_MAP_SCENARIOS[0].id);
  const scenario = useMemo(
    () => TIMELINE_MAP_SCENARIOS.find((s) => s.id === scenarioId) ?? TIMELINE_MAP_SCENARIOS[0],
    [scenarioId]
  );

  const minYear = scenario.epochs[0].year;
  const maxYear = scenario.epochs[scenario.epochs.length - 1].year;

  const [selectedYear, setSelectedYear] = useState<number>(maxYear);
  const [overlayMode, setOverlayMode] = useState<TimelineOverlayMode>("split");
  const [splitPct, setSplitPct] = useState<number>(44);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDraggingMap, setIsDraggingMap] = useState<boolean>(false);
  const dragOriginRef = useRef<{ clientX: number; clientY: number; startX: number; startY: number } | null>(
    null
  );

  const [cursorCoords, setCursorCoords] = useState<string>(() =>
    formatCursorCoordinates(scenario, 0.5, 0.5)
  );
  const [selectedAoiId, setSelectedAoiId] = useState<string>(scenario.aoiPins[0].id);
  const [showPolygons, setShowPolygons] = useState<boolean>(true);
  const [showPins, setShowPins] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(true);

  const prefersReduced = Boolean(useReducedMotion());
  const [manualLock, setManualLock] = useState<boolean>(false);
  const [scrollPhaseMeta, setScrollPhaseMeta] = useState<{
    phaseIndex: 0 | 1 | 2 | 3;
    phaseLabel: string;
    overallPct: number;
  }>({
    phaseIndex: 0,
    phaseLabel: `Historical (${minYear})`,
    overallPct: 0,
  });

  const manualLockRef = useRef(manualLock);
  manualLockRef.current = manualLock;
  const minYearRef = useRef(minYear);
  minYearRef.current = minYear;
  const maxYearRef = useRef(maxYear);
  maxYearRef.current = maxYear;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 135,
    damping: 28,
    mass: 0.36,
  });

  useMotionValueEvent(smoothScrollProgress, "change", (latest) => {
    if (prefersReduced) return;
    const clamped = Math.max(0, Math.min(1, latest));
    const next = resolveTimelineScrollState(clamped, minYearRef.current, maxYearRef.current);
    setScrollPhaseMeta({
      phaseIndex: next.phaseIndex,
      phaseLabel: next.phaseLabel,
      overallPct: Math.round(clamped * 100),
    });

    if (clamped <= 0.015 || clamped >= 0.985) {
      if (manualLockRef.current) {
        manualLockRef.current = false;
        setManualLock(false);
      }
    }
    if (manualLockRef.current) return;

    setIsPlaying(false);
    setOverlayMode((prev) => (prev === next.mode ? prev : next.mode));
    setSplitPct((prev) => (prev === next.splitPct ? prev : next.splitPct));
    setSelectedYear((prev) => (prev === next.year ? prev : next.year));
  });

  const handleResumeScrollSync = () => {
    manualLockRef.current = false;
    setManualLock(false);
    setIsPlaying(false);
    const clamped = Math.max(0, Math.min(1, smoothScrollProgress.get()));
    const next = resolveTimelineScrollState(clamped, minYear, maxYear);
    setOverlayMode(next.mode);
    setSplitPct(next.splitPct);
    setSelectedYear(next.year);
  };

  const handleSelectScenario = (nextId: string) => {
    setManualLock(true);
    const next = TIMELINE_MAP_SCENARIOS.find((s) => s.id === nextId) ?? TIMELINE_MAP_SCENARIOS[0];
    setScenarioId(next.id);
    setSelectedYear(next.epochs[next.epochs.length - 1].year);
    setSelectedAoiId(next.aoiPins[0].id);
    setCursorCoords(formatCursorCoordinates(next, 0.5, 0.5));
    setIsPlaying(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setSelectedYear((prev) => {
        if (prev >= maxYear) {
          return minYear;
        }
        return Math.min(maxYear, prev + 1);
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [isPlaying, minYear, maxYear]);

  const epochState = useMemo(
    () => interpolateTimelineEpoch(scenario, selectedYear),
    [scenario, selectedYear]
  );

  const renderState = useMemo(
    () => computeOverlayRenderState(overlayMode, scenario, epochState, splitPct),
    [overlayMode, scenario, epochState, splitPct]
  );

  const selectedAoi = useMemo(
    () => scenario.aoiPins.find((p) => p.id === selectedAoiId) ?? scenario.aoiPins[0],
    [scenario, selectedAoiId]
  );

  const handleModeChange = (mode: TimelineOverlayMode) => {
    setManualLock(true);
    setIsPlaying(false);
    setOverlayMode(mode);
    if (mode === "historical") {
      setSelectedYear(minYear);
    } else if (mode === "modern") {
      setSelectedYear(maxYear);
    }
  };

  const handleScrubYear = (year: number) => {
    setManualLock(true);
    setIsPlaying(false);
    if (overlayMode === "historical" || overlayMode === "modern") {
      setOverlayMode("timeline");
    }
    setSelectedYear(year);
  };

  const togglePlayback = () => {
    setManualLock(true);
    if (!isPlaying) {
      if (selectedYear >= maxYear) {
        setSelectedYear(minYear);
      }
      setOverlayMode("timeline");
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  };

  const updateZoom = (delta: number) => {
    const clamped = clampMapViewport(zoom + delta, pan.x, pan.y);
    setZoom(clamped.zoom);
    setPan({ x: clamped.panX, y: clamped.panY });
  };

  const resetViewport = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const scaleKm = Number((4.5 / zoom).toFixed(1));

  return (
    <section
      ref={sectionRef}
      id="remote-sensing-timeline"
      data-testid="timeline-map-section"
      data-scroll-sync={manualLock ? "manual" : "scroll"}
      data-overlay-mode={overlayMode}
      className="scroll-mt-24 relative overflow-x-clip lg:min-h-[305vh] bg-white dark:bg-blue-900 border-y border-slate-200 dark:border-slate-800/80 transition-colors duration-300"
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="coordinate-wash"
        testId="timeline-map-parallax-backdrop"
      />
      <div
        className={`lg:sticky lg:top-16 ${
          compact ? "py-2.5 md:py-3" : "py-3 md:py-3.5"
        }`}
      >
        <ScrollSectionStage className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2.5 sm:space-y-3">
        {/* Header + Corridor Selector */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-2.5 lg:gap-4">
          <SectionHeader
            index={sectionIndex}
            category="Temporal Satellite Archive & Modern Overlays"
            title="Multi-Epoch Timeline"
            highlight="Comparison Map"
            description="Toggle between archival Landsat baselines and modern WorldView/Sentinel orthophotos, slide across epochs, or animate multi-decade landscape transformation."
          />

          <div
            role="tablist"
            aria-label="Monitoring corridor map presets"
            className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 shrink-0"
          >
            {TIMELINE_MAP_SCENARIOS.map((item) => {
              const active = item.id === scenario.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => handleSelectScenario(item.id)}
                  className={`px-3 py-2 rounded-lg border text-left ${
                    active
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "bg-slate-50 dark:bg-blue-800 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500/60"
                  }`}
                >
                  <div
                    className={`font-mono text-[10px] ${
                      active ? "text-blue-100" : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {item.historicalLayer.year}–{item.modernLayer.year}
                  </div>
                  <div className="font-display font-semibold text-xs leading-tight mt-0.5 truncate max-w-[140px]">
                    {item.title.split(" ").slice(0, 2).join(" ")}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Split Interactive Map Console */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
          {/* Left 8 Cols: Interactive Multi-Epoch Map Viewport + Decade Scrubber */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-800 overflow-hidden flex flex-col">
            {/* Map Mode & Telemetry Bar */}
            <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-900/70 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                {/* Historical vs Modern Overlay Mode Switcher */}
                <div
                  role="tablist"
                  aria-label="Satellite imagery overlay mode"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-800 border border-slate-200 dark:border-slate-800 w-full sm:w-auto"
                >
                  {(
                    [
                      {
                        id: "historical",
                        label: `Historical (${scenario.historicalLayer.year})`,
                        spec: "Baseline MSS",
                      },
                      {
                        id: "split",
                        label: "Split Swipe",
                        spec: `${Math.round(renderState.splitPercent)}% Shutter`,
                      },
                      {
                        id: "timeline",
                        label: "Epoch Blend",
                        spec: `${Math.round(epochState.blendWeight * 100)}% Morph`,
                      },
                      {
                        id: "modern",
                        label: `Modern (${scenario.modernLayer.year})`,
                        spec: "VHR Orthophoto",
                      },
                    ] as const
                  ).map((m) => {
                    const active = overlayMode === m.id;
                    return (
                      <button
                        key={m.id}
                        role="tab"
                        type="button"
                        aria-selected={active}
                        onClick={() => handleModeChange(m.id)}
                        className={`px-2.5 py-1 rounded-md text-left whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? "bg-blue-600 text-white shadow-sm"
                            : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                        }`}
                      >
                        <div className="text-xs font-medium leading-tight">{m.label}</div>
                        <div
                          className={`font-mono text-[9px] tabular-nums leading-tight mt-0.5 ${
                            active ? "text-blue-100" : "text-slate-400 dark:text-slate-500"
                          }`}
                        >
                          {m.spec}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Geodetic Coordinate, Scroll Sequence Status & Zoom Tracker */}
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                  {manualLock ? (
                    <button
                      type="button"
                      onClick={handleResumeScrollSync}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-blue-500/50 bg-blue-500/10 text-blue-700 dark:text-cyan-300 hover:bg-blue-500/20 transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      <span>Resume Scroll Sync</span>
                    </button>
                  ) : (
                    <span className="text-blue-600 dark:text-cyan-400">
                      Scroll · {scrollPhaseMeta.phaseLabel} · {scrollPhaseMeta.overallPct}%
                    </span>
                  )}
                  <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" aria-hidden="true" />
                    <span data-testid="timeline-map-coords">{cursorCoords}</span>
                  </span>
                  <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
                  <span className="hidden sm:inline" data-testid="timeline-map-zoom">
                    {zoom.toFixed(2)}x Zoom
                  </span>
                </div>
              </div>

              {/* Smooth Chronology Progress Conduit across 4 Modes */}
              {!manualLock && (
                <div
                  aria-hidden="true"
                  className="h-0.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
                >
                  <div
                    style={{ width: `${scrollPhaseMeta.overallPct}%` }}
                    className="h-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-400 transition-[width] duration-150"
                  />
                </div>
              )}
            </div>

            {/* Interactive Georeferenced Map Canvas */}
            <div
              data-testid="timeline-map-viewport"
              className={`relative aspect-[4/3] sm:aspect-[16/9] lg:aspect-auto lg:h-[268px] xl:h-[292px] bg-blue-900 overflow-hidden select-none ${
                zoom > 1
                  ? isDraggingMap
                    ? "cursor-grabbing"
                    : "cursor-grab"
                  : "cursor-crosshair"
              }`}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const relX = (e.clientX - rect.left) / rect.width;
                const relY = (e.clientY - rect.top) / rect.height;
                setCursorCoords(formatCursorCoordinates(scenario, relX, relY));

                if (dragOriginRef.current && zoom > 1) {
                  const dx = e.clientX - dragOriginRef.current.clientX;
                  const dy = e.clientY - dragOriginRef.current.clientY;
                  const clamped = clampMapViewport(
                    zoom,
                    dragOriginRef.current.startX + dx,
                    dragOriginRef.current.startY + dy
                  );
                  setPan({ x: clamped.panX, y: clamped.panY });
                }
              }}
              onMouseDown={(e) => {
                if (zoom <= 1) return;
                // Avoid hijacking range input drag when in split mode
                if ((e.target as HTMLElement).tagName === "INPUT") return;
                setIsDraggingMap(true);
                dragOriginRef.current = {
                  clientX: e.clientX,
                  clientY: e.clientY,
                  startX: pan.x,
                  startY: pan.y,
                };
              }}
              onMouseUp={() => {
                setIsDraggingMap(false);
                dragOriginRef.current = null;
              }}
              onMouseLeave={() => {
                setIsDraggingMap(false);
                dragOriginRef.current = null;
              }}
            >
              {/* Transformable Geospatial Tile Stage with Living Parallax Depth */}
              <div
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${(
                    zoom +
                    (!manualLock && zoom === 1 ? (scrollPhaseMeta.overallPct / 100) * 0.035 : 0)
                  ).toFixed(4)})`,
                  transition: isDraggingMap ? "none" : "transform 220ms cubic-bezier(0.16, 1, 0.3, 1)",
                }}
                className="absolute inset-0 origin-center"
              >
                {/* Layer A: Historical Archival Imagery */}
                <img
                  data-testid="timeline-historical-img"
                  src={scenario.historicalLayer.image}
                  alt={`${scenario.title} historical ${scenario.historicalLayer.year} imagery`}
                  referrerPolicy="no-referrer"
                  style={{ opacity: renderState.historicalOpacity }}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-200"
                />

                {/* Layer B: Modern Satellite Imagery Overlay */}
                <div
                  data-testid="timeline-modern-layer"
                  style={{
                    opacity: renderState.modernOpacity,
                    clipPath: renderState.showSplitDivider
                      ? `inset(0 0 0 ${renderState.splitPercent}%)`
                      : undefined,
                  }}
                  className="absolute inset-0 pointer-events-none transition-opacity duration-200"
                >
                  <img
                    src={scenario.modernLayer.image}
                    alt={`${scenario.title} modern ${scenario.modernLayer.year} satellite imagery`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Coordinate Graticule Grid Overlay */}
                {showGrid && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none opacity-45"
                    style={{
                      backgroundImage:
                        "linear-gradient(to right, rgba(56, 189, 248, 0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.35) 1px, transparent 1px)",
                      backgroundSize: "64px 64px",
                    }}
                  />
                )}

                {/* Change Polygons Vector Overlay */}
                {showPolygons &&
                  scenario.changePolygons.map((poly) => {
                    const visible =
                      overlayMode === "modern" ||
                      overlayMode === "split" ||
                      epochState.blendWeight >= poly.activeFromWeight;
                    if (!visible) return null;
                    const isBoundary = poly.layer === "boundary";
                    return (
                      <div
                        key={poly.id}
                        aria-hidden="true"
                        style={{
                          left: `${poly.xPct}%`,
                          top: `${poly.yPct}%`,
                          width: `${poly.wPct}%`,
                          height: `${poly.hPct}%`,
                        }}
                        className={`absolute pointer-events-none border ${
                          isBoundary
                            ? "border-dashed border-slate-100/75"
                            : "border-emerald-400 bg-emerald-500/15"
                        }`}
                      >
                        <div
                          className={`hidden sm:block px-1.5 py-0.5 text-[9px] font-mono leading-none w-fit whitespace-nowrap ${
                            isBoundary
                              ? "bg-blue-900/85 text-slate-200"
                              : "bg-emerald-400 text-slate-950 font-semibold"
                          }`}
                        >
                          {poly.label} · {poly.deltaMetric}
                        </div>
                      </div>
                    );
                  })}

                {/* Interactive AOI Geodetic Pins */}
                {showPins &&
                  scenario.aoiPins.map((pin) => {
                    const active = pin.id === selectedAoi.id;
                    return (
                      <button
                        key={pin.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAoiId(pin.id);
                        }}
                        aria-label={`Inspect ${pin.code} ${pin.label}`}
                        style={{
                          left: `${pin.xPct}%`,
                          top: `${pin.yPct}%`,
                          transform: `translate(-50%, -50%) scale(${1 / Math.max(1, zoom * 0.72)})`,
                        }}
                        className={`absolute z-30 inline-flex items-center gap-1.5 px-2 py-1 rounded-md border text-[10px] font-mono font-semibold shadow-md transition-colors ${
                          active
                            ? "bg-blue-600 border-white text-white"
                            : "bg-blue-900/90 border-cyan-400/70 text-cyan-200 hover:bg-blue-600 hover:text-white"
                        }`}
                      >
                        <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{pin.code}</span>
                      </button>
                    );
                  })}
              </div>

              {/* Split Wipe Divider + Optical Beam Halo + Drag Surface */}
              {renderState.showSplitDivider && (
                <>
                  <div
                    style={{ left: `${renderState.splitPercent}%` }}
                    aria-hidden="true"
                    className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_18px_rgba(37,99,235,0.95)] pointer-events-none z-20"
                  >
                    <div className="absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-cyan-400/25 via-blue-500/10 to-transparent pointer-events-none" />
                    <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-blue-600 border-2 border-white text-white flex items-center justify-center shadow-lg">
                      <SlidersHorizontal className="w-4 h-4" />
                    </div>
                  </div>
                  <label htmlFor="timeline-split-range" className="sr-only">
                    Slide to compare historical and modern satellite imagery
                  </label>
                  <input
                    id="timeline-split-range"
                    type="range"
                    min={8}
                    max={92}
                    value={splitPct}
                    onChange={(e) => {
                      setManualLock(true);
                      setIsPlaying(false);
                      setSplitPct(Number(e.target.value));
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
                  />
                </>
              )}

              {/* Map Corner HUD Overlay */}
              <div className="pointer-events-none absolute top-3 left-3 z-30 px-2.5 py-1 rounded bg-blue-900/85 border border-slate-700/80 text-[11px] font-mono text-amber-200">
                {overlayMode === "modern"
                  ? `MODERN · ${scenario.modernLayer.dateLabel}`
                  : overlayMode === "historical"
                  ? `ARCHIVE · ${scenario.historicalLayer.dateLabel}`
                  : overlayMode === "split"
                  ? `LEFT · ${scenario.historicalLayer.year} ARCHIVE`
                  : `EPOCH ${renderState.effectiveYear} · ${Math.round(
                      renderState.modernOpacity * 100
                    )}% MODERN OVERLAY`}
              </div>

              {overlayMode === "split" && (
                <div className="pointer-events-none absolute top-3 right-3 z-30 px-2.5 py-1 rounded bg-blue-900/85 border border-blue-500/70 text-[11px] font-mono text-cyan-300">
                  RIGHT · {scenario.modernLayer.year} MODERN
                </div>
              )}

              {/* Scale Bar + Map Zoom Controls */}
              <div className="absolute bottom-3 left-3 right-3 z-30 flex items-end justify-between pointer-events-none">
                <div className="px-2.5 py-1.5 rounded bg-blue-900/80 border border-slate-800 text-[10px] font-mono text-slate-200 flex items-center gap-2.5">
                  <div className="flex flex-col gap-0.5">
                    <span className="tabular-nums">Scale · 0 — {scaleKm} km</span>
                    <div className="h-1 w-20 border-x border-b border-cyan-400" />
                  </div>
                  <span className="hidden sm:inline text-slate-400">|</span>
                  <span className="hidden sm:inline text-slate-300">{scenario.crs}</span>
                </div>

                <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-lg bg-blue-900/90 border border-slate-700/80">
                  <button
                    type="button"
                    onClick={() => updateZoom(0.4)}
                    aria-label="Zoom in satellite map"
                    className="h-8 w-8 rounded text-white hover:bg-blue-600 inline-flex items-center justify-center transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateZoom(-0.4)}
                    aria-label="Zoom out satellite map"
                    className="h-8 w-8 rounded text-white hover:bg-blue-600 inline-flex items-center justify-center transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={resetViewport}
                    aria-label="Reset satellite map zoom and pan"
                    className="h-8 w-8 rounded text-slate-300 hover:bg-slate-800 hover:text-white inline-flex items-center justify-center transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Decade Chronology Scrubber & Playback Track */}
            <div className="p-2.5 sm:p-3 bg-white dark:bg-blue-800 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={togglePlayback}
                    aria-label={isPlaying ? "Pause timeline playback" : "Play timeline chronology"}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-800 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Play Epoch</span>
                      </>
                    )}
                  </button>
                  <span className="sm:hidden text-[11px] font-mono font-semibold text-blue-600 dark:text-cyan-400 tabular-nums">
                    {renderState.effectiveYear} · {epochState.eraTag.split(" ")[0]}
                  </span>
                </div>

                <div className="flex-1 flex flex-col gap-0.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>{minYear} Archive</span>
                    <span
                      data-testid="timeline-active-year"
                      className="hidden sm:inline font-semibold text-blue-600 dark:text-cyan-400"
                    >
                      Active Epoch: {renderState.effectiveYear} ({epochState.eraTag})
                    </span>
                    <span>{maxYear} Modern</span>
                  </div>
                  <label htmlFor="epoch-timeline-slider" className="sr-only">
                    Scrub satellite observation year
                  </label>
                  <input
                    id="epoch-timeline-slider"
                    type="range"
                    min={minYear}
                    max={maxYear}
                    value={selectedYear}
                    onChange={(e) => handleScrubYear(Number(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>
              </div>

              {/* 5 Discrete Chronological Checkpoints */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {scenario.epochs.map((ep, idx) => {
                  const isActive = epochState.activeCheckpointIndex === idx;
                  const isPassed = idx < epochState.activeCheckpointIndex;
                  const sensorResBadge =
                    idx === 0
                      ? "30m MSS"
                      : idx === 1
                      ? "30m TM"
                      : idx === 2
                      ? "15m ETM+"
                      : idx === 3
                      ? "10m S2"
                      : "0.3m VHR";
                  const isLastOdd = idx === scenario.epochs.length - 1;
                  return (
                    <button
                      key={ep.year}
                      type="button"
                      onClick={() => handleScrubYear(ep.year)}
                      className={`relative overflow-hidden px-2.5 py-1.5 rounded-lg border text-left transition-colors ${
                        isLastOdd ? "col-span-2 sm:col-span-1" : ""
                      } ${
                        isActive
                          ? "bg-blue-50 dark:bg-blue-950/40 border-blue-500 text-blue-700 dark:text-blue-300 shadow-sm"
                          : isPassed
                          ? "bg-emerald-50/40 dark:bg-blue-900 border-emerald-500/35 text-slate-700 dark:text-slate-300 hover:border-blue-400"
                          : "bg-slate-50 dark:bg-blue-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-blue-400"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-xs tabular-nums">
                          {isPassed && (
                            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500 shrink-0" aria-hidden="true" />
                          )}
                          {ep.year}
                        </span>
                        <span
                          className={`font-mono text-[9px] px-1 py-0.5 rounded tabular-nums ${
                            isActive
                              ? "bg-blue-600/10 text-blue-700 dark:text-cyan-300"
                              : "text-slate-400 dark:text-slate-500"
                          }`}
                        >
                          {sensorResBadge}
                        </span>
                      </div>
                      <div className="text-[11px] truncate mt-0.5">{ep.label.replace(`${ep.year} `, "")}</div>
                      {(isActive || isPassed) && (
                        <span
                          aria-hidden="true"
                          className={`absolute bottom-0 left-0 h-0.5 w-full ${
                            isActive ? "bg-blue-600 dark:bg-cyan-400" : "bg-emerald-500/70"
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 4 Cols: Epoch Telemetry, Layer Stack & Selected AOI Inspector */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-800 p-3.5 xl:p-4 flex flex-col justify-between gap-2.5">
            <div className="space-y-2.5">
              {/* Active Scenario Header */}
              <motion.div
                key={`${scenario.id}-${overlayMode}`}
                initial={prefersReduced ? false : { opacity: 0.65, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                  {scenario.code} · {scenario.region}
                </div>
                <h3 className="font-display font-bold text-xl text-slate-950 dark:text-white mt-1">
                  {scenario.title}
                </h3>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-[1.65] max-w-[54ch]">
                  {epochState.note}
                </p>
              </motion.div>

              {/* Active Quantitative Readout (Hairline Spec Block) */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span>{scenario.metricTitle}</span>
                  <span className="text-blue-600 dark:text-cyan-400 font-semibold tabular-nums">
                    {epochState.primaryMetricPct}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    style={{ width: `${Math.min(100, epochState.primaryMetricPct)}%` }}
                    className="h-full bg-blue-600 dark:bg-cyan-500 transition-all duration-300"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 pt-0.5">
                  <span>{epochState.sensorTag}</span>
                  <span className="text-slate-900 dark:text-slate-200">{epochState.secondaryReadout}</span>
                </div>
              </div>

              {/* Map Overlay Visibility Toggles */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-1.5 font-display text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300 mb-2.5">
                  <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <span>Map Vector &amp; Grid Overlays</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    aria-pressed={showPolygons}
                    onClick={() => setShowPolygons((v) => !v)}
                    className={`px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors ${
                      showPolygons
                        ? "bg-blue-800 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600"
                        : "bg-white dark:bg-blue-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    Changes
                  </button>
                  <button
                    type="button"
                    aria-pressed={showPins}
                    onClick={() => setShowPins((v) => !v)}
                    className={`px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors ${
                      showPins
                        ? "bg-blue-800 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600"
                        : "bg-white dark:bg-blue-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    AOI Pins
                  </button>
                  <button
                    type="button"
                    aria-pressed={showGrid}
                    onClick={() => setShowGrid((v) => !v)}
                    className={`px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors ${
                      showGrid
                        ? "bg-blue-800 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600"
                        : "bg-white dark:bg-blue-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    Lat/Lon
                  </button>
                </div>
              </div>

              {/* Selected Area-of-Interest Ground-Truth Comparison */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[11px] font-mono font-semibold text-blue-600 dark:text-cyan-400 truncate">
                    {selectedAoi.code} · {selectedAoi.label}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {scenario.aoiPins.map((pin) => (
                      <button
                        key={pin.id}
                        type="button"
                        onClick={() => setSelectedAoiId(pin.id)}
                        aria-label={`Select ${pin.code}`}
                        className={`px-2 py-0.5 rounded font-mono text-[10px] transition-colors ${
                          pin.id === selectedAoi.id
                            ? "bg-blue-600 text-white"
                            : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {pin.code.replace("AOI-", "#")}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {selectedAoi.coordLabel}
                </div>

                <div className="grid grid-cols-2 gap-4 pt-1 text-xs divide-x divide-slate-200 dark:divide-slate-800">
                  <div>
                    <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      {scenario.historicalLayer.year} Archive
                    </div>
                    <div className="font-medium text-slate-800 dark:text-slate-200 mt-0.5 leading-snug">
                      {selectedAoi.historicalValue}
                    </div>
                  </div>
                  <div className="pl-4">
                    <div className="font-mono text-[10px] text-blue-600 dark:text-cyan-400">
                      {scenario.modernLayer.year} Modern
                    </div>
                    <div className="font-medium text-slate-950 dark:text-white mt-0.5 leading-snug">
                      {selectedAoi.modernValue}
                    </div>
                  </div>
                </div>

                <div className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
                  Net Change · {selectedAoi.deltaLabel}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {scenario.areaKm2.toLocaleString()} km² AOI
              </span>
              <Link
                to={`/contact?service=Automated+Change+Detection&scope=${encodeURIComponent(
                  `${scenario.title} multi-epoch historical vs modern monitoring`
                )}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
              >
                <span>Order Historical Archive</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
        </ScrollSectionStage>
      </div>
    </section>
  );
}
