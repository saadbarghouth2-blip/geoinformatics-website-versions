import { useState } from "react";
import { motion } from "motion/react";
import { Eye, Layers, ScanLine, SlidersHorizontal } from "lucide-react";
import {
  INSPECTOR_SCENARIOS,
  SpectralModeId,
  computeInspectorMetrics,
} from "../utils/satelliteInspector";
import { RevealBlock, SectionHeader } from "./ScrollPrimitives";

export default function SpatialSatelliteInspector({
  compact = false,
  sectionIndex = "01B",
}: {
  compact?: boolean;
  sectionIndex?: string;
}) {
  const [scenarioId, setScenarioId] = useState(INSPECTOR_SCENARIOS[0].id);
  const [splitPct, setSplitPct] = useState(46);
  const [spectralMode, setSpectralMode] = useState<SpectralModeId>("ai-mask");
  const [enabledLayers, setEnabledLayers] = useState<Set<"assets" | "risk" | "grid">>(
    () => new Set(["assets", "risk", "grid"])
  );

  const scenario =
    INSPECTOR_SCENARIOS.find((s) => s.id === scenarioId) || INSPECTOR_SCENARIOS[0];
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

  return (
    <section
      id="satellite-inspector"
      className={`${
        compact ? "py-10 md:py-16" : "py-12 md:py-24"
      } bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800/80 transition-colors duration-300`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-8">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 lg:gap-6">
          <SectionHeader
            index={sectionIndex}
            category="Interactive Earth Observation Workbench"
            title="Live Satellite-to-GeoAI"
            highlight="Feature Extraction Lab"
            description="Drag the inspection split-slider to compare raw orbital/UAV imagery against real-time AI feature segmentation, risk corridors, and elevation contours."
          />

          <div className="flex items-center gap-2 text-xs font-mono text-slate-600 dark:text-slate-400 shrink-0">
            <ScanLine className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>{metrics.scanProgressLabel}</span>
          </div>
        </RevealBlock>

        {/* Scenario Tabs */}
        <div
          role="tablist"
          aria-label="Satellite inspection scenarios"
          className="grid grid-cols-2 lg:grid-cols-4 gap-2"
        >
          {INSPECTOR_SCENARIOS.map((item) => {
            const active = item.id === scenario.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setScenarioId(item.id)}
                className={`text-left px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl border transition-colors ${
                  active
                    ? "bg-blue-600 border-blue-600 text-white"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500/60"
                }`}
              >
                <div
                  className={`font-mono text-[10px] mb-0.5 truncate ${
                    active ? "text-blue-100" : "text-slate-400 dark:text-slate-500"
                  }`}
                >
                  {item.code} · {item.sector}
                </div>
                <div className="font-display font-semibold text-xs sm:text-sm leading-snug truncate">
                  {item.title}
                </div>
              </button>
            );
          })}
        </div>

        {/* Main Interactive Viewport + Controls Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 8 Cols: Interactive Split Slider Satellite Viewer */}
          <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-hidden flex flex-col">
            <div className="relative aspect-[16/9] select-none overflow-hidden bg-slate-950">
              {/* Layer A (Left / Full Base): Raw Optical / Backscatter Capture */}
              <img
                src={scenario.image}
                alt={`${scenario.title} raw sensor view`}
                referrerPolicy="no-referrer"
                style={{ filter: rawOptical.filterCss }}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />

              {/* Layer B (Right of Split): GeoAI / Spectral Processed Imagery + SVG Detections */}
              <div
                style={{ clipPath: `inset(0 0 0 ${splitPct}%)` }}
                className="absolute inset-0 pointer-events-none"
              >
                <img
                  src={scenario.image}
                  alt={`${scenario.title} GeoAI extracted layer`}
                  referrerPolicy="no-referrer"
                  style={{ filter: activeSpectral.filterCss }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-slate-950/20" />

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
                {scenario.vectorAnnotations.map((box) => {
                  if (!enabledLayers.has(box.layer)) return null;
                  const isRisk = box.layer === "risk";
                  return (
                    <motion.div
                      key={box.id}
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.25 }}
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

              {/* Animated Optical Scan Line Divider */}
              <div
                style={{ left: `${splitPct}%` }}
                aria-hidden="true"
                className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_14px_rgba(59,130,246,0.9)] pointer-events-none"
              >
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-blue-600 border-2 border-white text-white flex items-center justify-center shadow-lg">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
              </div>

              {/* Corner Telemetry Labels */}
              <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded bg-slate-950/80 border border-slate-700/80 text-[11px] font-mono text-slate-200">
                RAW · {rawOptical.badgeText}
              </div>
              <div className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded bg-slate-950/85 border border-blue-500/60 text-[11px] font-mono text-cyan-300">
                AI · {activeSpectral.badgeText}
              </div>
              <div className="pointer-events-none hidden sm:flex absolute bottom-3 left-3 right-3 items-center justify-between text-[11px] font-mono text-slate-200 bg-slate-950/70 px-3 py-1.5 rounded border border-slate-800/80">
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
                onChange={(e) => setSplitPct(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
              />
            </div>

            {/* Bottom Live Telemetry Readout Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
              <div className="px-4 py-3">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Detected Assets</div>
                <div className="font-mono font-bold text-lg text-blue-600 dark:text-cyan-400 tabular-nums mt-0.5">
                  {metrics.visibleFeatures.toLocaleString()}
                </div>
              </div>
              <div className="px-4 py-3">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Flagged Alerts</div>
                <div className="font-mono font-bold text-lg text-amber-600 dark:text-amber-400 tabular-nums mt-0.5">
                  {metrics.visibleRiskZones}
                </div>
              </div>
              <div className="px-4 py-3">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Model Confidence</div>
                <div className="font-mono font-bold text-lg text-slate-950 dark:text-white tabular-nums mt-0.5">
                  {metrics.effectiveConfidence}%
                </div>
              </div>
              <div className="px-4 py-3">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Corridor Coverage</div>
                <div className="font-mono font-bold text-lg text-blue-600 dark:text-blue-400 tabular-nums mt-0.5">
                  {scenario.baseStats.areaKm2.toLocaleString()} km²
                </div>
              </div>
            </div>
          </div>

          {/* Right 4 Cols: Spectral Mode & Vector Layer Controls */}
          <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-6 shadow-sm">
            <div className="space-y-5">
              <div>
                <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                  {scenario.sensorFeed}
                </div>
                <h3 className="font-display font-bold text-lg text-slate-950 dark:text-white mt-1">
                  {scenario.title}
                </h3>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  {scenario.description}
                </p>
              </div>

              {/* Spectral Rendering Switch */}
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                  <Eye className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <span>Spectral Rendering Mode</span>
                </div>
                <div className="space-y-1.5">
                  {scenario.spectralModes.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setSpectralMode(mode.id)}
                      className={`w-full px-3.5 py-2.5 rounded-lg border text-left text-xs font-medium flex items-center justify-between transition-colors ${
                        spectralMode === mode.id
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-500/60"
                      }`}
                    >
                      <span>{mode.label}</span>
                      <span
                        className={`font-mono text-[10px] ${
                          spectralMode === mode.id ? "text-blue-100" : "text-slate-400"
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
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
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
                        className={`px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors ${
                          active
                            ? "bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600"
                            : "bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800"
                        }`}
                      >
                        {layer.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
              <span>Inference Window</span>
              <span className="text-slate-900 dark:text-white font-semibold tabular-nums">
                {scenario.baseStats.turnaroundHours} Hours End-to-End
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
