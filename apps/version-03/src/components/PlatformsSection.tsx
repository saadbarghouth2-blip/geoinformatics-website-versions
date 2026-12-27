import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Check, Server } from "lucide-react";
import { GEO_PLATFORMS } from "../data/solutionsData";
import {
  RevealBlock,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
} from "./ScrollPrimitives";

export default function PlatformsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedId, setSelectedId] = useState(GEO_PLATFORMS[0].id);
  const current = GEO_PLATFORMS.find((p) => p.id === selectedId) || GEO_PLATFORMS[0];

  return (
    <section
      ref={sectionRef}
      id="platforms"
      className="scroll-mt-24 relative overflow-x-clip py-12 md:py-24 bg-slate-50 dark:bg-blue-800/40 border-y border-slate-200 dark:border-slate-800/80 transition-colors duration-300"
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="orbital-grid"
        testId="platforms-parallax-backdrop"
      />
      <ScrollSectionStage className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-10">
          <SectionHeader
            index="02"
            category="Software Platforms"
            title="Enterprise COTS"
            highlight="Spatial Products"
            description="Production software platforms developed by GeoInformatics for spatial portals, permitting automation, emergency dispatch, 3D city twins, field capture, and SAR earth observation."
          />
          <Link
            to="/platforms"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Explore Full Platform Suite</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </RevealBlock>

        {/* Platform Switcher Tabs */}
        <div
          role="tablist"
          aria-label="GeoInformatics enterprise platforms"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 sm:gap-2 mb-4 sm:mb-6"
        >
          {GEO_PLATFORMS.map((plat) => {
            const active = plat.id === current.id;
            return (
              <button
                key={plat.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedId(plat.id)}
                className={`text-left px-3 py-2 sm:px-3.5 sm:py-3 rounded-xl border transition-colors ${
                  active
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white dark:bg-blue-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-500/60"
                }`}
              >
                <div
                  className={`font-mono text-xs mb-0.5 ${
                    active ? "text-blue-100" : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {plat.code}
                </div>
                <div className="font-display font-semibold text-xs sm:text-sm leading-tight truncate">
                  {plat.name}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Platform Spec View */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="rounded-xl bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12"
          >
            <div className="lg:col-span-5 relative min-h-[190px] sm:min-h-[240px] lg:min-h-[340px] bg-blue-800">
              <img
                src={current.image}
                alt={current.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-6 sm:right-6 space-y-1">
                <div className="text-xs font-mono text-blue-300">
                  {current.code} · {current.category}
                </div>
                <h3 className="font-display font-bold text-lg sm:text-2xl text-white [text-wrap:balance]">
                  {current.name}
                </h3>
                <div className="text-xs sm:text-[13px] text-slate-200 line-clamp-1 sm:line-clamp-none">{current.tagline}</div>
              </div>
            </div>

            <div className="lg:col-span-7 p-4 md:p-8 flex flex-col justify-between gap-4 sm:gap-6">
              <div className="space-y-3.5 sm:space-y-5">
                <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-300 leading-[1.68] max-w-[62ch]">
                  {current.summary}
                </p>

                <div className="grid grid-cols-3 gap-2 sm:gap-3 p-3 sm:p-4 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800">
                  {current.metrics.map((m) => (
                    <div key={m.label}>
                      <div className="font-mono font-bold text-xs sm:text-sm md:text-base text-blue-600 dark:text-blue-400 tabular-nums">
                        {m.value}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {m.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <div className="font-display text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300 mb-2">
                    Enterprise Capabilities
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                    {current.capabilities.slice(0, 4).map((cap) => (
                      <div key={cap} className="flex items-start gap-1.5 sm:gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                        <span>{cap}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 sm:pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                <div className="inline-flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <Server className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                  <span>{current.deploymentModes.join(" · ")}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Link
                    to={`/platforms?focus=${current.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <span>Architecture Specs</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to={`/contact?service=${encodeURIComponent(current.name)}`}
                    className="inline-flex items-center gap-2 px-3.5 py-2 sm:px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span>Request Demo</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </ScrollSectionStage>
    </section>
  );
}
