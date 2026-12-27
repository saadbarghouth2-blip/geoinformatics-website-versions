import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  Layers,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  REMOTE_SENSING_CATEGORIES,
  REMOTE_SENSING_MODULES,
  RemoteSensingModule,
  SPECTRAL_INDICES,
  filterRemoteSensingModules,
} from "../data/remoteSensingData";
import ModalPortal from "./ModalPortal";
import { SectionHeader } from "./ScrollPrimitives";

const ELECTROMAGNETIC_BANDS: {
  id: "Blue" | "Green" | "Red" | "NIR" | "SWIR1" | "TIR";
  wavelength: string;
  barHeightPct: number;
}[] = [
  { id: "Blue", wavelength: "490 nm", barHeightPct: 42 },
  { id: "Green", wavelength: "560 nm", barHeightPct: 54 },
  { id: "Red", wavelength: "665 nm", barHeightPct: 68 },
  { id: "NIR", wavelength: "842 nm", barHeightPct: 92 },
  { id: "SWIR1", wavelength: "1610 nm", barHeightPct: 76 },
  { id: "TIR", wavelength: "10.9 μm", barHeightPct: 62 },
];

export default function RemoteSensingCatalog({
  sectionIndex = "01A",
}: {
  sectionIndex?: string;
}) {
  const [activeIndexId, setActiveIndexId] = useState<string>(SPECTRAL_INDICES[0].id);
  const [spectralPreviewMode, setSpectralPreviewMode] = useState<"calibrated" | "true-color">(
    "calibrated"
  );
  const [category, setCategory] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [selectedModule, setSelectedModule] = useState<RemoteSensingModule | null>(null);
  const [hoveredModuleId, setHoveredModuleId] = useState<string | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const activeSpectral =
    SPECTRAL_INDICES.find((s) => s.id === activeIndexId) ?? SPECTRAL_INDICES[0];

  const visibleModules = useMemo(
    () => filterRemoteSensingModules(REMOTE_SENSING_MODULES, category, query),
    [category, query]
  );

  const activeModalIdx = selectedModule
    ? REMOTE_SENSING_MODULES.findIndex((m) => m.id === selectedModule.id)
    : -1;

  const stepModal = (dir: -1 | 1) => {
    if (activeModalIdx < 0) return;
    const nextIdx =
      (activeModalIdx + dir + REMOTE_SENSING_MODULES.length) % REMOTE_SENSING_MODULES.length;
    setSelectedModule(REMOTE_SENSING_MODULES[nextIdx]);
  };

  return (
    <div id="remote-sensing-suite" className="space-y-8 sm:space-y-16">
      {/* Interactive 7-Index Spectral Signature & Equation Lab */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <div className="p-4 md:p-8 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
          <SectionHeader
            index={sectionIndex}
            category="Multi-Band Radiometry & Index Matrix"
            title="Spectral Index"
            highlight="Analysis Engine"
            description="Inspect how raw optical, near-infrared, and shortwave bands isolate vegetation vigor, water stress, impervious sprawl, soil salinity, and arid flora across calibrated spectral formulas."
          />

          <div
            role="tablist"
            aria-label="Spectral indices selector"
            className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shrink-0"
          >
            {SPECTRAL_INDICES.map((item) => {
              const active = item.id === activeSpectral.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveIndexId(item.id)}
                  className={`px-3 py-1.5 rounded-md font-mono text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  {item.code}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left 7 Cols: Calibrated Visual Frame + Wavelength Signature Chart */}
          <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
            <div className="relative aspect-[16/9] bg-slate-900 overflow-hidden">
              <img
                src={activeSpectral.image}
                alt={`${activeSpectral.code} — ${activeSpectral.name}`}
                referrerPolicy="no-referrer"
                style={{
                  filter:
                    spectralPreviewMode === "calibrated"
                      ? activeSpectral.spectralFilterCss
                      : "contrast(1.04) saturate(1.06)",
                }}
                className="w-full h-full object-cover transition-all duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />

              <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                <div className="px-2.5 py-1 rounded bg-slate-950/80 border border-slate-700/80 text-[11px] font-mono text-slate-200">
                  {activeSpectral.code} · {activeSpectral.rangeLabel}
                </div>

                <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-950/85 border border-slate-700/80">
                  <button
                    type="button"
                    onClick={() => setSpectralPreviewMode("calibrated")}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      spectralPreviewMode === "calibrated"
                        ? "bg-blue-600 text-white"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Spectral Pass
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpectralPreviewMode("true-color")}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      spectralPreviewMode === "true-color"
                        ? "bg-blue-600 text-white"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    True Color
                  </button>
                </div>
              </div>

              <div className="absolute bottom-4 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <div className="text-xs font-mono text-blue-300">{activeSpectral.sensors}</div>
                  <h3 className="font-display font-bold text-xl text-white mt-0.5">
                    {activeSpectral.name}
                  </h3>
                </div>
              </div>
            </div>

            {/* Visual Spectral Band Participation Meter */}
            <div className="p-3.5 sm:p-5 bg-slate-50/90 dark:bg-slate-950/70 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-3">
                <span>Active Electromagnetic Bands Used in Equation</span>
                <span className="tabular-nums">
                  {activeSpectral.bandsUsed.join(" + ")}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-2.5 items-end h-20">
                {ELECTROMAGNETIC_BANDS.map((band) => {
                  const activeBand = activeSpectral.bandsUsed.includes(band.id);
                  return (
                    <div key={band.id} className="flex flex-col items-center justify-end h-full gap-1.5">
                      <div className="w-full flex-1 flex items-end bg-slate-200/70 dark:bg-slate-800/70 rounded overflow-hidden p-0.5">
                        <div
                          style={{
                            height: `${activeBand ? band.barHeightPct : 18}%`,
                            backgroundColor: activeBand ? activeSpectral.accentHex : undefined,
                          }}
                          className={`w-full rounded-sm transition-all duration-300 ${
                            activeBand ? "" : "bg-slate-400/40 dark:bg-slate-700/60"
                          }`}
                        />
                      </div>
                      <div className="text-center leading-tight">
                        <div
                          className={`font-mono text-[10px] font-semibold ${
                            activeBand
                              ? "text-slate-950 dark:text-white"
                              : "text-slate-400 dark:text-slate-600"
                          }`}
                        >
                          {band.id}
                        </div>
                        <div className="font-mono text-[9px] text-slate-400 dark:text-slate-500 tabular-nums">
                          {band.wavelength}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Mathematical Spec & Sector Role (Zero walls of prose) */}
          <div className="lg:col-span-5 p-4 md:p-7 flex flex-col justify-between gap-4 sm:gap-6">
            <div className="space-y-4 sm:space-y-5">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Radiometric Equation
                </div>
                <div className="mt-1.5 px-3 py-2.5 sm:px-3.5 sm:py-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-xs font-semibold text-blue-600 dark:text-cyan-400 tabular-nums leading-relaxed">
                  {activeSpectral.code} = {activeSpectral.formula}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 pt-1">
                <div className="p-2.5 sm:p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Index Scale
                  </div>
                  <div className="font-mono font-semibold text-xs sm:text-sm text-slate-950 dark:text-white mt-0.5 tabular-nums">
                    {activeSpectral.rangeLabel}
                  </div>
                </div>
                <div className="p-2.5 sm:p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Bands Participating
                  </div>
                  <div className="font-mono font-semibold text-xs sm:text-sm text-slate-950 dark:text-white mt-0.5">
                    {activeSpectral.bandsUsed.join(" · ")}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Primary Engineering Application
                </div>
                <div className="font-display font-semibold text-sm sm:text-base text-slate-950 dark:text-white">
                  {activeSpectral.idealUse}
                </div>
                <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeSpectral.fieldInsight}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400">
                <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>L2A Atmospheric Calibrated</span>
              </div>
              <Link
                to={`/contact?service=Agricultural+Crop+Monitoring&scope=${encodeURIComponent(
                  `${activeSpectral.code} (${activeSpectral.name}) multi-temporal satellite pipeline`
                )}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
              >
                <span>Deploy {activeSpectral.code}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Complete 13-Module Visual Remote Sensing Portfolio */}
      <div className="space-y-5 sm:space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
          <SectionHeader
            index="02"
            category="Specialized Earth Observation Modules"
            title="Visual Remote Sensing"
            highlight="& Orbital Intelligence Atlas"
            description="Select any analysis module to inspect sensor feeds, dual visual plates, processing steps, and sector deliverables—structured visually without textbook filler."
          />

          <div className="relative w-full lg:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="rs-module-search" className="sr-only">
              Search Remote Sensing modules
            </label>
            <input
              id="rs-module-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search LST, UHI, Carbon, LAS, SAR..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter Remote Sensing modules"
          className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit max-w-full"
        >
          {REMOTE_SENSING_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Visual Cards Grid */}
        {visibleModules.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No Remote Sensing modules match &ldquo;{query}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("All");
                setQuery("");
              }}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
            {visibleModules.map((mod, idx) => {
              const isHovered = hoveredModuleId === mod.id;
              return (
                <motion.article
                  key={mod.id}
                  data-testid={`rs-card-${mod.id}`}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 18, scale: 0.96 }
                  }
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.05 }}
                  whileHover={
                    prefersReducedMotion
                      ? undefined
                      : { scale: 1.022, y: -3 }
                  }
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.28,
                    delay: prefersReducedMotion ? 0 : Math.min(idx * 0.035, 0.22),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onHoverStart={() => setHoveredModuleId(mod.id)}
                  onHoverEnd={() =>
                    setHoveredModuleId((curr) => (curr === mod.id ? null : curr))
                  }
                  onFocus={() => setHoveredModuleId(mod.id)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                      setHoveredModuleId((curr) => (curr === mod.id ? null : curr));
                    }
                  }}
                  className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col geo-card-surface hover:border-blue-500/60 hover:shadow-lg transition-shadow duration-200"
                >
                  {/* Primary Sensor Visual Plate + Animated Description Overlay */}
                  <button
                    type="button"
                    onClick={() => setSelectedModule(mod)}
                    aria-label={`Inspect visual brief for ${mod.title}`}
                    className="relative aspect-[16/10] bg-slate-900 overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <motion.img
                      src={mod.image}
                      alt={`${mod.title} satellite and aerial visualization`}
                      referrerPolicy="no-referrer"
                      animate={{
                        scale: isHovered && !prefersReducedMotion ? 1.07 : 1,
                      }}
                      transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full h-full object-cover will-change-transform"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent pointer-events-none" />

                    <motion.div
                      animate={{ opacity: isHovered ? 0 : 1 }}
                      transition={{ duration: 0.15 }}
                      className="absolute bottom-2 left-2.5 right-2.5 sm:bottom-3 sm:left-4 sm:right-4 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono text-slate-200 pointer-events-none"
                    >
                      <span className="truncate">
                        {mod.index} · {mod.sensorSuite}
                      </span>
                      <span className="hidden sm:inline text-cyan-300 shrink-0 tabular-nums">
                        {mod.resolution}
                      </span>
                    </motion.div>

                    <AnimatePresence>
                      {isHovered && (
                        <motion.div
                          key="overlay"
                          data-testid={`rs-card-overlay-${mod.id}`}
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { opacity: 0, y: 14 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, y: 10 }
                          }
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.2,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="absolute inset-0 z-10 bg-slate-950/92 backdrop-blur-[2px] p-4 sm:p-5 flex flex-col justify-between text-white pointer-events-none"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-cyan-300">
                              <span className="truncate">
                                {mod.index} · {mod.sensorSuite}
                              </span>
                              <span className="shrink-0 tabular-nums">
                                {mod.resolution}
                              </span>
                            </div>
                            <p className="text-xs text-slate-100 leading-relaxed line-clamp-3">
                              {mod.summary}
                            </p>
                          </div>

                          <div className="pt-2.5 border-t border-slate-700/80 space-y-1">
                            <div className="text-[10px] font-mono text-slate-400 truncate">
                              Pipeline · {mod.pipeline.map((p) => p.step).join(" → ")}
                            </div>
                            <div className="text-[11px] font-medium text-blue-300 truncate">
                              {mod.deliverables[0]}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>

                <div className="p-3 sm:p-6 flex-1 flex flex-col justify-between gap-2.5 sm:gap-5">
                  <div className="space-y-1.5 sm:space-y-3">
                    <div className="text-[10px] sm:text-[11px] font-mono text-blue-600 dark:text-blue-400 truncate">
                      {mod.category} · {mod.cadence}
                    </div>
                    <h3 className="font-display font-bold text-xs sm:text-xl text-slate-950 dark:text-white leading-snug line-clamp-2 sm:line-clamp-none">
                      {mod.title}
                    </h3>
                    <div className="hidden sm:block text-xs font-mono text-slate-500 dark:text-slate-400">
                      {mod.subtitle}
                    </div>
                    <p className="text-[11px] sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                      {mod.summary}
                    </p>

                    {/* Full-Width Unclipped Spec Hairlines (No Nested Card Clipping) */}
                    <div className="hidden sm:block pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2 text-xs">
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 shrink-0 pt-0.5">
                          Output
                        </span>
                        <span className="font-medium text-slate-900 dark:text-slate-100 text-right leading-snug">
                          {mod.coreOutput}
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 shrink-0 pt-0.5">
                          Impact
                        </span>
                        <span className="font-medium text-blue-600 dark:text-blue-400 text-right leading-snug">
                          {mod.impactMetric}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2.5 sm:pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedModule(mod)}
                      className="inline-flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                    >
                      <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                      <span className="sm:hidden">Visual Dossier</span>
                      <span className="hidden sm:inline">Inspect Visual Dossier</span>
                      <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Dual-Photo Rich Remote Sensing Modal */}
      <ModalPortal isOpen={Boolean(selectedModule)} onClose={() => setSelectedModule(null)}>
        {selectedModule && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="rs-modal-title"
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[calc(100vh-3rem)] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl flex flex-col"
          >
            {/* Header Bar */}
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <div className="text-xs font-mono text-blue-600 dark:text-blue-400 truncate">
                  {selectedModule.index} · {selectedModule.category} · {selectedModule.sensorSuite}
                </div>
                <h3
                  id="rs-modal-title"
                  className="font-display font-bold text-xl text-slate-950 dark:text-white truncate"
                >
                  {selectedModule.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedModule(null)}
                aria-label="Close remote sensing brief"
                className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-800 inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body with Dual Photo Strip + Pipeline + Deliverables */}
            <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6">
              {/* Dual Photo Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <img
                    src={selectedModule.image}
                    alt={`${selectedModule.title} primary orbital view`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-3 text-[11px] font-mono text-slate-100">
                    Primary Sensor Plate · {selectedModule.resolution}
                  </div>
                </div>
                <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <img
                    src={selectedModule.secondaryImage}
                    alt={`${selectedModule.title} derivative comparison view`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-3 text-[11px] font-mono text-cyan-200">
                    Analytical Derivative · {selectedModule.cadence}
                  </div>
                </div>
              </div>

              <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedModule.summary}
              </p>

              {/* 3-Step Visual Processing Pipeline */}
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                  <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <span>Processing &amp; Calibration Workflow</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {selectedModule.pipeline.map((stage, i) => (
                    <div
                      key={stage.step}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                    >
                      <div className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                        0{i + 1}. {stage.step}
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {stage.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Deliverables & Impact Row */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                <div className="md:col-span-7 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Production Deliverables
                  </div>
                  <ul className="space-y-2">
                    {selectedModule.deliverables.map((d) => (
                      <li
                        key={d}
                        className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200"
                      >
                        <Check
                          className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="md:col-span-5 p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/25 border border-blue-200/80 dark:border-blue-900/60 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono uppercase text-blue-600 dark:text-blue-400">
                      Core Deliverable
                    </div>
                    <div className="font-display font-bold text-base text-slate-950 dark:text-white mt-1">
                      {selectedModule.coreOutput}
                    </div>
                  </div>
                  <div className="pt-3 border-t border-blue-200/60 dark:border-blue-900/50 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {selectedModule.impactMetric}
                  </div>
                </div>
              </div>
            </div>

            {/* Pinned Footer Actions */}
            <div className="shrink-0 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepModal(-1)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() => stepModal(1)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 whitespace-nowrap shrink-0"
                >
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <Link
                to={`/contact?service=GeoAI+%26+Deep+Learning+Extraction&scope=${encodeURIComponent(
                  `${selectedModule.title} (${selectedModule.sensorSuite})`
                )}`}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0"
              >
                <span>Scope This Analysis</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        )}
      </ModalPortal>
    </div>
  );
}
