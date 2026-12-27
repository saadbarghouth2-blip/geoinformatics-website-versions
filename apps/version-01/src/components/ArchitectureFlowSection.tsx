import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Database, Sparkles } from "lucide-react";
import {
  ARCHITECTURE_FLOW_STAGES,
  computeDataMoatMetrics,
} from "../utils/satelliteInspector";
import { RevealBlock, SectionHeader, SpringCountValue } from "./ScrollPrimitives";

export default function ArchitectureFlowSection({
  sectionIndex = "02B",
}: {
  sectionIndex?: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [moatYear, setMoatYear] = useState(5);

  const selectedStage = ARCHITECTURE_FLOW_STAGES[activeStepIdx];
  const moatStats = computeDataMoatMetrics(moatYear);
  const recallRatio = Math.min(1, Math.max(0.5, moatStats.precisionPct / 100));

  return (
    <section className="py-12 md:py-24 bg-white dark:bg-slate-950 border-t border-slate-200/80 dark:border-slate-800/80 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 md:space-y-12">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 md:gap-6">
          <SectionHeader
            index={sectionIndex}
            category="Satellite-First Architecture"
            title="How Raw Imagery Fuels"
            highlight="Enterprise Decision Intelligence"
            description="Select any tier in our five-stage data-to-decision funnel to inspect how multi-sensor acquisitions compound inside sovereign spatial data lakes and train production GeoAI models."
          />
        </RevealBlock>

        {/* Connected 5-Stage Grid (2-col compact mobile / 5-col desktop) */}
        <div className="relative space-y-3">
          <div className="hidden lg:block h-[2px] w-full rounded-full bg-slate-100 dark:bg-slate-900 overflow-hidden">
            <motion.div
              aria-hidden="true"
              animate={{
                scaleX: (activeStepIdx + 1) / ARCHITECTURE_FLOW_STAGES.length,
              }}
              transition={{
                duration: prefersReduced ? 0 : 0.4,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="h-full w-full origin-left bg-blue-600 dark:bg-blue-400"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4 items-stretch">
            {ARCHITECTURE_FLOW_STAGES.map((stage, idx) => {
              const isSelected = idx === activeStepIdx;
              const isDownstream = idx > activeStepIdx;
              return (
                <div
                  key={stage.id}
                  className={`relative flex flex-col ${
                    idx === ARCHITECTURE_FLOW_STAGES.length - 1 ? "col-span-2 sm:col-span-1" : ""
                  }`}
                >
                  <motion.button
                    type="button"
                    onClick={() => setActiveStepIdx(idx)}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={prefersReduced ? undefined : { y: -3 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.985 }}
                    viewport={{ once: true, amount: 0.05 }}
                    transition={{
                      duration: prefersReduced ? 0 : 0.24,
                      delay: prefersReduced ? 0 : idx * 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`relative flex-1 text-left rounded-xl border p-3 sm:p-5 transition-colors flex flex-col justify-between gap-2 sm:gap-4 ${
                      isSelected
                        ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/15"
                        : isDownstream
                        ? "bg-blue-50/60 dark:bg-slate-900/80 text-slate-900 dark:text-white border-blue-300/80 dark:border-blue-500/40 shadow-sm hover:border-blue-500"
                        : "bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-slate-200 dark:border-slate-800 hover:border-blue-500/60 shadow-sm"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5 text-[11px] sm:text-xs font-mono mb-1 sm:mb-2">
                        <span
                          className={
                            isSelected ? "text-blue-100 font-semibold" : "text-blue-600 dark:text-blue-400"
                          }
                        >
                          {stage.step}
                        </span>
                        <span
                          className={`text-[9px] sm:text-[10px] tracking-wider uppercase ${
                            isSelected ? "text-blue-100" : "text-slate-400 dark:text-slate-500"
                          }`}
                        >
                          {stage.connectorVerb}
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-xs sm:text-base leading-snug">
                        {stage.title}
                      </h3>
                      <p
                        className={`text-[11px] sm:text-xs mt-0.5 sm:mt-1 line-clamp-2 sm:line-clamp-none ${
                          isSelected ? "text-blue-100" : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {stage.subtitle}
                      </p>
                    </div>

                    <ul
                      className={`space-y-1 pt-2 sm:pt-3 border-t text-[11px] sm:text-xs ${
                        isSelected
                          ? "border-blue-500/60 text-white"
                          : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {stage.items.map((item, iIdx) => (
                        <li
                          key={item.name}
                          className={`truncate font-medium ${iIdx >= 2 ? "hidden sm:block" : ""}`}
                        >
                          · {item.name}
                        </li>
                      ))}
                    </ul>
                  </motion.button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Synchronized Stage Breakdown + Interactive Multi-Year Data Moat Simulator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
          {/* Selected Stage Architecture Deep Dive */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 p-4 md:p-7 flex flex-col justify-between gap-4 md:gap-5 shadow-sm">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedStage.id}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: prefersReduced ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-4 md:space-y-5 flex-1 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      Stage {selectedStage.step} · {selectedStage.connectorVerb} Downstream Layers
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg sm:text-2xl text-slate-950 dark:text-white mt-1.5">
                    {selectedStage.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                    {selectedStage.subtitle}
                  </p>
                </div>

                <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                  {selectedStage.items.map((item) => (
                    <div key={item.name} className="py-2.5 sm:py-3.5 flex items-start justify-between gap-3">
                      <div className="font-display font-semibold text-xs sm:text-sm text-slate-950 dark:text-white">
                        {item.name}
                      </div>
                      <div className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 text-right">
                        {item.detail}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Step progression</span>
              <button
                type="button"
                onClick={() =>
                  setActiveStepIdx((prev) => (prev + 1) % ARCHITECTURE_FLOW_STAGES.length)
                }
                className="group inline-flex items-center gap-1.5 font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                <span>Advance to Next Pipeline Tier</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Right 6 Cols: Interactive Compounding Spatial Data Moat (Y1 -> Y7+) */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-7 flex flex-col justify-between gap-4 sm:gap-6 shadow-sm">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                  <Database className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Compounding Context · Y1 → Y7+</span>
                </div>
                <span className="font-mono font-bold text-xs sm:text-sm text-slate-950 dark:text-white tabular-nums">
                  Year {moatStats.year} Baseline
                </span>
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white">
                Multi-Epoch Historical Accuracy Simulator
              </h3>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Slide across operational years to model how accumulating satellite epochs, SCADA
                outage logs, and UAV surveys raise GeoAI precision while cutting false-positive field
                dispatches.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] sm:text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
                <span>Y1 Onboarding</span>
                <span>Y4 Multi-Epoch</span>
                <span>Y7+ Moat</span>
              </div>
              <label htmlFor="moat-year-slider" className="sr-only">
                Operational horizon year from 1 to 7
              </label>
              <input
                id="moat-year-slider"
                type="range"
                min={1}
                max={7}
                step={1}
                value={moatYear}
                onChange={(e) => setMoatYear(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 pt-1">
              <div className="p-3 sm:p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-blue-500/40 transition-colors">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Indexed Corridors
                </div>
                <div className="font-mono font-bold text-base sm:text-xl text-slate-950 dark:text-white tabular-nums mt-0.5">
                  <SpringCountValue value={moatStats.corridorKm} suffix=" km" />
                </div>
              </div>
              <div className="p-3 sm:p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-blue-500/40 transition-colors">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Satellite / Aerial Processed
                </div>
                <div className="font-mono font-bold text-base sm:text-xl text-blue-600 dark:text-blue-400 tabular-nums mt-0.5">
                  <SpringCountValue value={moatStats.satelliteSqKm} suffix=" km²" />
                </div>
              </div>
              <div className="p-3 sm:p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-blue-500/40 transition-colors space-y-1.5">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Model Detection Recall
                </div>
                <div className="font-mono font-bold text-base sm:text-xl text-emerald-600 dark:text-emerald-400 tabular-nums">
                  <SpringCountValue value={moatStats.precisionPct} decimals={1} suffix="%" />
                </div>
                <div
                  aria-hidden="true"
                  className="h-1 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
                >
                  <motion.div
                    animate={{ scaleX: recallRatio }}
                    transition={{
                      duration: prefersReduced ? 0 : 0.45,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="h-full w-full origin-left rounded-full bg-emerald-500"
                  />
                </div>
              </div>
              <div className="p-3 sm:p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-blue-500/40 transition-colors">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  False Alert Reduction
                </div>
                <div className="font-mono font-bold text-base sm:text-xl text-slate-950 dark:text-white tabular-nums mt-0.5">
                  <SpringCountValue value={moatStats.falsePositiveDropPct} prefix="-" suffix="%" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
