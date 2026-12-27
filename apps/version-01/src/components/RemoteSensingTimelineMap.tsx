import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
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
import { SectionHeader } from "./ScrollPrimitives";

export default function RemoteSensingTimelineMap({
  sectionIndex = "02A",
  compact = false,
}: {
  sectionIndex?: string;
  compact?: boolean;
}) {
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

  const handleSelectScenario = (nextId: string) => {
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
    setIsPlaying(false);
    setOverlayMode(mode);
    if (mode === "historical") {
      setSelectedYear(minYear);
    } else if (mode === "modern") {
      setSelectedYear(maxYear);
    }
  };

  const handleScrubYear = (year: number) => {
    setIsPlaying(false);
    if (overlayMode === "historical" || overlayMode === "modern") {
      setOverlayMode("timeline");
    }
    setSelectedYear(year);
  };

  const togglePlayback = () => {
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
      id="remote-sensing-timeline"
      className={`${
        compact ? "py-10 md:py-14" : "py-12 md:py-16"
      } bg-white dark:bg-slate-950 border-y border-slate-200 dark:border-slate-800/80 transition-colors duration-300`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-8">
        {/* Header + Corridor Selector */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 lg:gap-6">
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
            className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0"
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
                  className={`px-3.5 py-2.5 rounded-lg border text-left transition-colors ${
                    active
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500/60"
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 8 Cols: Interactive Multi-Epoch Map Viewport + Decade Scrubber */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 overflow-hidden flex flex-col">
            {/* Map Mode & Telemetry Bar */}
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/70 flex flex-wrap items-center justify-between gap-3">
              {/* Historical vs Modern Overlay Mode Switcher */}
              <div
                role="tablist"
                aria-label="Satellite imagery overlay mode"
                className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full sm:w-auto"
              >
                {(
                  [
                    { id: "historical", label: `Historical (${scenario.historicalLayer.year})` },
                    { id: "split", label: "Split Swipe" },
                    { id: "timeline", label: "Epoch Blend" },
                    { id: "modern", label: `Modern (${scenario.modernLayer.year})` },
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
                      className={`px-3 py-1.5 rounded-md text-xs font-medium text-center whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? "bg-blue-600 text-white shadow-sm"
                          : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>

              {/* Geodetic Coordinate & Zoom Tracker */}
              <div className="flex items-center gap-4 text-[11px] font-mono text-slate-600 dark:text-slate-400 tabular-nums">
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

            {/* Interactive Georeferenced Map Canvas */}
            <div
              data-testid="timeline-map-viewport"
              className={`relative aspect-[4/3] sm:aspect-[16/9] bg-slate-950 overflow-hidden select-none ${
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
              {/* Transformable Geospatial Tile Stage */}
              <div
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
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
                              ? "bg-slate-950/85 text-slate-200"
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
                            : "bg-slate-950/90 border-cyan-400/70 text-cyan-200 hover:bg-blue-600 hover:text-white"
                        }`}
                      >
                        <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{pin.code}</span>
                      </button>
                    );
                  })}
              </div>

              {/* Split Wipe Divider + Drag Surface */}
              {renderState.showSplitDivider && (
                <>
                  <div
                    style={{ left: `${renderState.splitPercent}%` }}
                    aria-hidden="true"
                    className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_16px_rgba(37,99,235,0.9)] pointer-events-none z-20"
                  >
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
                    onChange={(e) => setSplitPct(Number(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
                  />
                </>
              )}

              {/* Map Corner HUD Overlay */}
              <div className="pointer-events-none absolute top-3 left-3 z-30 px-2.5 py-1 rounded bg-slate-950/85 border border-slate-700/80 text-[11px] font-mono text-amber-200">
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
                <div className="pointer-events-none absolute top-3 right-3 z-30 px-2.5 py-1 rounded bg-slate-950/85 border border-blue-500/70 text-[11px] font-mono text-cyan-300">
                  RIGHT · {scenario.modernLayer.year} MODERN
                </div>
              )}

              {/* Scale Bar + Map Zoom Controls */}
              <div className="absolute bottom-3 left-3 right-3 z-30 flex items-end justify-between pointer-events-none">
                <div className="px-2.5 py-1.5 rounded bg-slate-950/80 border border-slate-800 text-[10px] font-mono text-slate-200 flex items-center gap-2.5">
                  <div className="flex flex-col gap-0.5">
                    <span className="tabular-nums">Scale · 0 — {scaleKm} km</span>
                    <div className="h-1 w-20 border-x border-b border-cyan-400" />
                  </div>
                  <span className="hidden sm:inline text-slate-400">|</span>
                  <span className="hidden sm:inline text-slate-300">{scenario.crs}</span>
                </div>

                <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-lg bg-slate-950/90 border border-slate-700/80">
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
            <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={togglePlayback}
                    aria-label={isPlaying ? "Pause timeline playback" : "Play timeline chronology"}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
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

                <div className="flex-1 flex flex-col gap-1">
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
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {scenario.epochs.map((ep, idx) => {
                  const isActive = epochState.activeCheckpointIndex === idx;
                  return (
                    <button
                      key={ep.year}
                      type="button"
                      onClick={() => handleScrubYear(ep.year)}
                      className={`px-3 py-2 rounded-lg border text-left transition-colors ${
                        isActive
                          ? "bg-blue-50 dark:bg-blue-950/40 border-blue-500 text-blue-700 dark:text-blue-300"
                          : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-blue-400"
                      }`}
                    >
                      <div className="font-mono font-bold text-xs tabular-nums">{ep.year}</div>
                      <div className="text-[11px] truncate mt-0.5">{ep.label.replace(`${ep.year} `, "")}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 4 Cols: Epoch Telemetry, Layer Stack & Selected AOI Inspector */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-6 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              {/* Active Scenario Header */}
              <div>
                <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                  {scenario.code} · {scenario.region}
                </div>
                <h3 className="font-display font-bold text-xl text-slate-950 dark:text-white mt-1">
                  {scenario.title}
                </h3>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  {epochState.note}
                </p>
              </div>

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
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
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
                        ? "bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600"
                        : "bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800"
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
                        ? "bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600"
                        : "bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800"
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
                        ? "bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600"
                        : "bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800"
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
      </div>
    </section>
  );
}
