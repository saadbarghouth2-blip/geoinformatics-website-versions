import { useRef, useState } from "react";
import { motion } from "motion/react";
import { Eye, Layers, RotateCcw, ScanLine, SlidersHorizontal } from "lucide-react";
import {
  INSPECTOR_SCENARIOS,
  SpectralModeId,
  computeInspectorMetrics,
} from "../utils/satelliteInspector";
import { computeSplitWipeSweep } from "../utils/scrollStageSync";
import { useScrollStageSync } from "../hooks/useScrollStageSync";
import {
  RevealBlock,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
} from "./ScrollPrimitives";

export default function SpatialSatelliteInspector({
  compact = false,
  sectionIndex = "01B",
}: {
  compact?: boolean;
  sectionIndex?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [manualSplitPct, setManualSplitPct] = useState<number | null>(null);
  const [spectralMode, setSpectralMode] = useState<SpectralModeId>("ai-mask");
  const [enabledLayers, setEnabledLayers] = useState<Set<"assets" | "risk" | "grid">>(
    () => new Set(["assets", "risk", "grid"])
  );

  const {
    activeIndex,
    localProgress,
    overallProgress,
    isManualOverride,
    prefersReduced,
    selectManual,
    resumeScrollSync,
  } = useScrollStageSync({
    targetRef: sectionRef,
    itemCount: INSPECTOR_SCENARIOS.length,
    offset: ["start start", "end end"],
  });

  const scenario = INSPECTOR_SCENARIOS[activeIndex] || INSPECTOR_SCENARIOS[0];
  const scrollDrivenSplit = prefersReduced
    ? 44
    : computeSplitWipeSweep(localProgress, 82, 18);
  const splitPct =
    manualSplitPct !== null
      ? manualSplitPct
      : isManualOverride
      ? 44
      : scrollDrivenSplit;
  const opticalScaleDrift =
    prefersReduced || isManualOverride
      ? 1
      : 1 + Math.sin(localProgress * Math.PI) * 0.032;

  const activeSpectral =
    scenario.spectralModes.find((m) => m.id === spectralMode) || scenario.spectralModes[1];
  const rawOptical = scenario.spectralModes[0];

  const metrics = computeInspectorMetrics(scenario, splitPct, enabledLayers, spectralMode);

  const toggleLayer = (layer: "assets" | "risk" | "grid") => {
    setEnabledLayers((prev) => {
      const next = new Set(prev);
      if (next.has(layer)) {
        next.delete(layer);
      } else {
        next.add(layer);
      }
      return next;
    });
  };

  const handleSelectScenario = (idx: number) => {
    selectManual(idx);
    setManualSplitPct(44);
  };

  const handleResumeScroll = () => {
    resumeScrollSync();
    setManualSplitPct(null);
  };

  return (
    <section
      ref={sectionRef}
      id="satellite-inspector"
      data-testid="satellite-inspector-section"
      data-active-scenario={scenario.id}
      data-split-pct={splitPct}
      data-scroll-sync={isManualOverride || manualSplitPct !== null ? "manual" : "scroll"}
      className="scroll-mt-24 relative overflow-x-clip lg:min-h-[285vh] bg-slate-50 dark:bg-blue-800/50 border-t border-slate-200 dark:border-slate-800/80 transition-colors duration-300"
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="orbital-grid"
        testId="satellite-inspector-parallax-backdrop"
      />
      <div
        className={`lg:sticky lg:top-16 ${
          compact ? "py-2.5 md:py-3" : "py-3 md:py-3.5"
        }`}
      >
        <ScrollSectionStage className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2.5 sm:space-y-3">
          <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 lg:gap-5">
            <SectionHeader
              index={sectionIndex}
              category="Interactive Earth Observation Workbench"
              title="Live Satellite-to-GeoAI"
              highlight="Feature Extraction Lab"
              description="Scroll naturally to sweep across all four orbital AI workflows and compare raw optical feeds against live vector detections—or click any scenario tab to inspect manually."
            />

            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-600 dark:text-slate-400 shrink-0">
              <span className="inline-flex items-center gap-2">
                <ScanLine className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>{metrics.scanProgressLabel}</span>
              </span>
              {(isManualOverride || manualSplitPct !== null) ? (
                <button
                  type="button"
                  onClick={handleResumeScroll}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-blue-500/50 bg-blue-500/10 text-blue-700 dark:text-cyan-300 hover:bg-blue-500/20 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Resume Scroll Sync</span>
                </button>
              ) : (
                <span className="text-[11px] text-blue-600 dark:text-cyan-400 tabular-nums">
                  Scroll Auto · {Math.round(overallProgress * 100)}%
                </span>
              )}
            </div>
          </RevealBlock>

          {/* Scenario Tabs */}
          <div
            role="tablist"
            aria-label="Satellite inspection scenarios"
            className="grid grid-cols-2 lg:grid-cols-4 gap-2"
          >
            {INSPECTOR_SCENARIOS.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => handleSelectScenario(idx)}
                  className={`relative text-left px-3 py-2 sm:px-3.5 sm:py-2 rounded-xl border overflow-hidden ${
                    active
                      ? "bg-blue-600 border-blue-600 text-white shadow-sm"
                      : "bg-white dark:bg-blue-800 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500/60"
                  }`}
                >
                  <div
                    className={`font-mono text-[11px] mb-0.5 truncate ${
                      active ? "text-blue-100" : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {item.code} · {item.sector}
                  </div>
                  <div className="font-display font-semibold text-xs sm:text-sm leading-snug truncate">
                    {item.title}
                  </div>
                  {active && !isManualOverride && (
                    <span
                      aria-hidden="true"
                      style={{ width: `${Math.round(localProgress * 100)}%` }}
                      className="absolute bottom-0 left-0 h-0.5 bg-cyan-300 transition-[width] duration-150"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Main Interactive Viewport + Controls Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Left 8 Cols: Interactive Split Slider Satellite Viewer */}
            <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-900 shadow-sm overflow-hidden flex flex-col">
              <div className="relative aspect-[16/9] lg:aspect-auto lg:h-[315px] xl:h-[340px] select-none overflow-hidden bg-blue-900">
                {/* Layer A (Left / Full Base): Raw Optical / Backscatter Capture */}
                <img
                  src={scenario.image}
                  alt={`${scenario.title} raw sensor view`}
                  referrerPolicy="no-referrer"
                  style={{
                    filter: rawOptical.filterCss,
                    transform: `scale(${opticalScaleDrift.toFixed(4)})`,
                  }}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-transform duration-150 will-change-transform"
                />

                {/* Layer B (Right of Split): GeoAI / Spectral Processed Imagery + SVG Detections */}
                <div
                  style={{ clipPath: `inset(0 0 0 ${splitPct}%)` }}
                  className="absolute inset-0 pointer-events-none"
                >
                <img
                  src={scenario.aiImage ?? scenario.image}
                  alt={`${scenario.title} GeoAI extracted layer`}
                  referrerPolicy="no-referrer"
                  style={{
                    filter: activeSpectral.filterCss,
                    transform: `scale(${opticalScaleDrift.toFixed(4)})`,
                  }}
                  className="w-full h-full object-cover transition-transform duration-150 will-change-transform"
                />
                <div className="absolute inset-0 bg-blue-900/20" />

                {/* Optional 100m Coordinate Reference Grid */}
                {enabledLayers.has("grid") && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 opacity-45"
                    style={{
                      backgroundImage:
                        "linear-gradient(to right, rgba(56, 189, 248, 0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.35) 1px, transparent 1px)",
                      backgroundSize: "56px 56px",
                    }}
                  />
                )}

                {/* AI Vector Bounding Polygons */}
                {scenario.vectorAnnotations.map((box, bIdx) => {
                  if (!enabledLayers.has(box.layer)) return null;
                  const isRisk = box.layer === "risk";
                  const revealed = splitPct <= box.x + box.w * 0.65;
                  return (
                    <motion.div
                      key={`${scenario.id}-${box.id}`}
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{
                        opacity: revealed ? 1 : 0.35,
                        scale: revealed ? 1 : 0.96,
                      }}
                      transition={{ duration: 0.3, delay: 0.04 * bIdx, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        left: `${box.x}%`,
                        top: `${box.y}%`,
                        width: `${box.w}%`,
                        height: `${box.h}%`,
                      }}
                      className={`absolute border ${
                        isRisk
                          ? "border-amber-400 bg-amber-500/15"
                          : "border-cyan-400 bg-cyan-500/10"
                      }`}
                    >
                      <div
                        className={`px-1.5 py-0.5 text-[10px] font-mono leading-none whitespace-nowrap w-fit ${
                          isRisk
                            ? "bg-amber-400 text-slate-950 font-semibold"
                            : "bg-cyan-400 text-slate-950 font-semibold"
                        }`}
                      >
                        {box.label} · {box.metric}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Animated Optical Scan Line Divider + Active AI Scan Halo */}
              <div
                style={{ left: `${splitPct}%` }}
                aria-hidden="true"
                className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_18px_rgba(56,189,248,0.95)] pointer-events-none"
              >
                <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-cyan-400/25 via-blue-500/10 to-transparent pointer-events-none" />
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-blue-600 border-2 border-white text-white flex items-center justify-center shadow-lg">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
              </div>

              {/* Corner Telemetry Labels */}
              <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded bg-blue-900/80 border border-slate-700/80 text-[11px] font-mono text-slate-200">
                RAW · {rawOptical.badgeText}
              </div>
              <div className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded bg-blue-900/85 border border-blue-500/60 text-[11px] font-mono text-cyan-300">
                AI · {activeSpectral.badgeText}
              </div>
              <div className="pointer-events-none hidden sm:flex absolute bottom-3 left-3 right-3 items-center justify-between text-[11px] font-mono text-slate-200 bg-blue-900/70 px-3 py-1.5 rounded border border-slate-800/80">
                <span>{scenario.location}</span>
                <span>{scenario.coords}</span>
              </div>

              {/* Accessible Range Slider Overlay */}
              <label htmlFor="satellite-split-range" className="sr-only">
                Slide to compare raw imagery with GeoAI extracted vector overlay
              </label>
              <input
                id="satellite-split-range"
                type="range"
                min={5}
                max={95}
                value={splitPct}
                onChange={(e) => setManualSplitPct(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
              />
            </div>

            {/* Bottom Live Telemetry Readout Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 bg-white dark:bg-blue-800 border-t border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
              <div className="px-3.5 py-2">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Detected Assets</div>
                <div className="font-mono font-bold text-base sm:text-lg text-blue-600 dark:text-cyan-400 tabular-nums">
                  {metrics.visibleFeatures.toLocaleString()}
                </div>
              </div>
              <div className="px-3.5 py-2">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Flagged Alerts</div>
                <div className="font-mono font-bold text-base sm:text-lg text-amber-600 dark:text-amber-400 tabular-nums">
                  {metrics.visibleRiskZones}
                </div>
              </div>
              <div className="px-3.5 py-2">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Model Confidence</div>
                <div className="font-mono font-bold text-base sm:text-lg text-slate-950 dark:text-white tabular-nums">
                  {metrics.effectiveConfidence}%
                </div>
              </div>
              <div className="px-3.5 py-2">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Corridor Coverage</div>
                <div className="font-mono font-bold text-base sm:text-lg text-blue-600 dark:text-blue-400 tabular-nums">
                  {scenario.baseStats.areaKm2.toLocaleString()} km²
                </div>
              </div>
            </div>
          </div>

          {/* Right 4 Cols: Spectral Mode & Vector Layer Controls */}
          <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-3.5 xl:p-4 flex flex-col justify-between gap-2.5 shadow-sm">
            <div className="space-y-2.5">
              <motion.div
                key={scenario.id}
                initial={prefersReduced ? false : { opacity: 0.65, y: 7 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                  {scenario.sensorFeed}
                </div>
                <h3 className="font-display font-bold text-lg text-slate-950 dark:text-white mt-0.5">
                  {scenario.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed max-w-[56ch]">
                  {scenario.description}
                </p>
              </motion.div>

              {/* Spectral Rendering Switch */}
              <div>
                <div className="flex items-center gap-1.5 font-display text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  <Eye className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <span>Spectral Rendering Mode</span>
                </div>
                <div className="space-y-1.5">
                  {scenario.spectralModes.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setSpectralMode(mode.id)}
                      className={`w-full px-3 py-2 rounded-lg border text-left text-xs font-medium flex items-center justify-between ${
                        spectralMode === mode.id
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-slate-50 dark:bg-blue-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-500/60"
                      }`}
                    >
                      <span>{mode.label}</span>
                      <span
                        className={`font-mono text-[11px] ${
                          spectralMode === mode.id ? "text-blue-100" : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {mode.badgeText}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Vector Overlay Toggles */}
              <div>
                <div className="flex items-center gap-1.5 font-display text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <span>Toggle GeoAI Overlays</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "assets", label: "Vectors" },
                      { id: "risk", label: "Risk Alerts" },
                      { id: "grid", label: "Grid" },
                    ] as const
                  ).map((layer) => {
                    const active = enabledLayers.has(layer.id);
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleLayer(layer.id)}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium ${
                          active
                            ? "bg-blue-800 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600"
                            : "bg-slate-50 dark:bg-blue-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800"
                        }`}
                      >
                        {layer.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
              <span>Inference Window</span>
              <span className="text-slate-900 dark:text-white font-semibold tabular-nums">
                {scenario.baseStats.turnaroundHours} Hours End-to-End
              </span>
            </div>
          </div>
          </div>
        </ScrollSectionStage>
      </div>
    </section>
  );
}
