import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { SPATIAL_INSIGHTS } from "../data/companyData";
import { SectionHeader, RevealBlock } from "./ScrollPrimitives";

export default function GISInsights({ standalone = false }: { standalone?: boolean }) {
  const [selectedId, setSelectedId] = useState(SPATIAL_INSIGHTS[0].id);
  const active = SPATIAL_INSIGHTS.find((item) => item.id === selectedId) || SPATIAL_INSIGHTS[0];

  return (
    <section
      id="insights"
      className={`${
        standalone ? "pt-20 md:pt-32 pb-14 md:pb-20" : "py-12 md:py-24"
      } bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800/80 transition-colors duration-300`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-12">
          <SectionHeader
            index="04"
            category="Applied Spatial Intelligence"
            title="GIS & Remote Sensing Across"
            highlight="Critical Industries"
            description="Moving beyond static cartography into real-time operational models across urban governance, climate monitoring, logistics, and precision agriculture."
          />
          <Link
            to="/industries"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Explore All Industry Blueprints</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </RevealBlock>

        {/* Interactive Sector Tabs */}
        <div
          role="tablist"
          aria-label="Spatial intelligence industries"
          className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 sm:gap-2 mb-5 md:mb-8"
        >
          {SPATIAL_INSIGHTS.map((item) => {
            const isSelected = item.id === active.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setSelectedId(item.id)}
                className={`px-2.5 py-2 sm:px-4 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium truncate text-left sm:whitespace-nowrap sm:shrink-0 transition-colors duration-150 border ${
                  isSelected
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-500/50"
                }`}
              >
                <span className="font-mono text-[11px] sm:text-xs mr-1.5 sm:mr-2 opacity-75">{item.index}</span>
                <span>{item.title}</span>
              </button>
            );
          })}
        </div>

        {/* Active Industry Deep Brief */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-8 items-start"
          >
            <div className="lg:col-span-7 space-y-3.5 sm:space-y-5">
              <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                {active.index} · {active.tagline}
              </div>
              <h3 className="font-display font-bold text-xl md:text-3xl text-slate-950 dark:text-white tracking-tight">
                {active.title}
              </h3>
              <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {active.longDesc}
              </p>

              <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>Request Technical Demo</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  <span>View Related Case Studies</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4 sm:space-y-6 lg:border-l lg:border-slate-200 dark:lg:border-slate-800 lg:pl-8">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 sm:mb-3">
                  Verified Outcomes
                </h4>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                  {active.stats.map((stat) => (
                    <div
                      key={stat}
                      className="py-2 sm:py-2.5 text-xs sm:text-sm font-mono font-medium text-slate-900 dark:text-slate-100"
                    >
                      {stat}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 sm:mb-3">
                  Technical Modules
                </h4>
                <ul className="space-y-1.5 sm:space-y-2.5">
                  {active.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
