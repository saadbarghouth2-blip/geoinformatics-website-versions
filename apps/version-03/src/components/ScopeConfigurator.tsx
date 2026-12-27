import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Compass, Cpu, Clock, Layers } from "lucide-react";
import {
  ScopeDeliverable,
  ScopeScale,
  ScopeSector,
  buildScopeSpecification,
} from "../utils/scopeEstimator";
import {
  RevealBlock,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
} from "./ScrollPrimitives";

const SECTORS: { id: ScopeSector; label: string }[] = [
  { id: "corridor", label: "Transport Corridor" },
  { id: "urban", label: "Smart City & Utilities" },
  { id: "environment", label: "Satellite & Environment" },
  { id: "coastal", label: "Coastal & Hydrographic" },
];

const SCALES: { id: ScopeScale; label: string }[] = [
  { id: "site", label: "< 25 km² Site" },
  { id: "municipal", label: "25–500 km² Corridor" },
  { id: "national", label: "> 500 km² National" },
];

const DELIVERABLES: { id: ScopeDeliverable; label: string }[] = [
  { id: "mapping", label: "2D/3D Survey & Orthomosaic" },
  { id: "sdi", label: "Enterprise ArcGIS / PostGIS SDI" },
  { id: "twin", label: "BIM-GIS Digital Twin & GeoAI" },
];

export default function ScopeConfigurator() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const [sector, setSector] = useState<ScopeSector>("corridor");
  const [scale, setScale] = useState<ScopeScale>("municipal");
  const [deliverable, setDeliverable] = useState<ScopeDeliverable>("sdi");

  const spec = useMemo(
    () => buildScopeSpecification(sector, scale, deliverable),
    [sector, scale, deliverable]
  );

  const contactHref = `/contact?service=${encodeURIComponent(
    spec.recommendedServiceTitle
  )}&scope=${encodeURIComponent(spec.briefSummary)}`;

  return (
    <section
      ref={sectionRef}
      id="scope-configurator"
      className="scroll-mt-24 relative overflow-x-clip py-12 md:py-24 bg-slate-50 dark:bg-blue-800/40 transition-colors duration-300"
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="meridian"
        intensity={0.9}
        testId="scope-parallax-backdrop"
      />
      <ScrollSectionStage className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="mb-6 md:mb-12">
          <SectionHeader
            index="10"
            category="Technical Scoping Advisor"
            title="Configure Your Geospatial"
            highlight="Deliverable Specification"
            description="Select your domain, geographic extent, and target architecture to generate recommended sensors, EPSG projections, QA standards, and estimated delivery windows."
          />
        </RevealBlock>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
          {/* Left Interactive Controls */}
          <RevealBlock variant="left" className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-4 md:p-7 space-y-4 sm:space-y-6">
            <div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
                01. Sector &amp; Asset Class
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                {SECTORS.map((item) => {
                  const selected = sector === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSector(item.id)}
                      className={`relative px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-lg text-left text-xs font-medium border transition-colors ${
                        selected
                          ? "text-white border-blue-600"
                          : "bg-slate-50 dark:bg-blue-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-500/60"
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="scope-sector-pill"
                          aria-hidden="true"
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 440, damping: 34 }
                          }
                          className="absolute inset-0 rounded-[7px] bg-blue-600 shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
                02. Geographic Coverage Tier
              </div>
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                {SCALES.map((item) => {
                  const selected = scale === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setScale(item.id)}
                      className={`relative px-1.5 sm:px-3 py-2 sm:py-2.5 rounded-lg text-center text-xs font-medium border truncate transition-colors ${
                        selected
                          ? "text-white border-blue-600"
                          : "bg-slate-50 dark:bg-blue-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-500/60"
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="scope-scale-pill"
                          aria-hidden="true"
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 440, damping: 34 }
                          }
                          className="absolute inset-0 rounded-[7px] bg-blue-600 shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
                03. Target Deliverable Architecture
              </div>
              <div className="space-y-1.5 sm:space-y-2">
                {DELIVERABLES.map((item) => {
                  const selected = deliverable === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setDeliverable(item.id)}
                      className={`relative w-full px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-lg text-left text-xs font-medium border transition-colors ${
                        selected
                          ? "text-white border-blue-600"
                          : "bg-slate-50 dark:bg-blue-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-500/60"
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="scope-deliverable-pill"
                          aria-hidden="true"
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 440, damping: 34 }
                          }
                          className="absolute inset-0 rounded-[7px] bg-blue-600 shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </RevealBlock>

          {/* Right Live Technical Specification Sheet */}
          <RevealBlock variant="right" delay={0.08} className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-4 md:p-8 flex flex-col justify-between gap-4 sm:gap-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${sector}-${scale}-${deliverable}`}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-3.5 sm:space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 pb-3 sm:pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                      Recommended Technical Brief
                    </div>
                    <h3 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-0.5">
                      {spec.sectorLabel} · {spec.deliverableLabel}
                    </h3>
                  </div>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {spec.scaleLabel}
                  </span>
                </div>

                <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs sm:text-sm">
                  <div className="py-2.5 sm:py-3 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-2">
                    <div className="sm:col-span-4 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <Cpu className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                      Sensor &amp; Platform Stack
                    </div>
                    <div className="sm:col-span-8 font-medium text-slate-900 dark:text-slate-100">
                      {spec.recommendedSensor}
                    </div>
                  </div>

                  <div className="py-2.5 sm:py-3 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-2">
                    <div className="sm:col-span-4 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <Compass className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                      Datum &amp; Resolution
                    </div>
                    <div className="sm:col-span-8 font-mono text-xs text-slate-800 dark:text-slate-200 space-y-1">
                      <div>{spec.crsDatum}</div>
                      <div className="text-blue-600 dark:text-blue-400">{spec.spatialResolution}</div>
                    </div>
                  </div>

                  <div className="py-2.5 sm:py-3 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-2">
                    <div className="sm:col-span-4 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                      Delivery Formats
                    </div>
                    <div className="sm:col-span-8 text-xs font-mono text-slate-800 dark:text-slate-200">
                      {spec.deliveryFormats.join(" · ")}
                    </div>
                  </div>

                  <div className="py-2.5 sm:py-3 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-2">
                    <div className="sm:col-span-4 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                      Window &amp; Crew
                    </div>
                    <div className="sm:col-span-8 space-y-1">
                      <div className="font-mono font-semibold text-slate-950 dark:text-white tabular-nums">
                        {spec.estimatedDuration}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        {spec.crewComposition}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="pt-3 sm:pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                QA Protocol: <span className="text-slate-800 dark:text-slate-200">{spec.qaStandard}</span>
              </div>
              <Link
                to={contactHref}
                className="geo-btn-sweep group inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-all active:scale-[0.98]"
              >
                <span>Request Scoped Proposal</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
          </RevealBlock>
        </div>
      </ScrollSectionStage>
    </section>
  );
}
