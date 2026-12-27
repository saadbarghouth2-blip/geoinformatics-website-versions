import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Building2, GraduationCap, Landmark, RotateCcw } from "lucide-react";
import { PARTNERS } from "../data/companyData";
import { EDITORIAL_EASE } from "../utils/motionChoreography";
import { computePartnerPortfolioSummary } from "../utils/deepPageHelpers";
import { useScrollStageSync } from "../hooks/useScrollStageSync";
import {
  InteractiveSpotlightCard,
  PageScrollRail,
  ParallaxLayer,
  RevealBlock,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
} from "./ScrollPrimitives";
import { PartnersAllianceStage } from "./scrollytelling/SystemsAndNetworkScrollyStages";

const SECTORS = ["All", "Government", "Private", "Education"] as const;

export default function Partners({ standalone = false }: { standalone?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const [sector, setSector] = useState<string>("All");
  const filtered = sector === "All" ? PARTNERS : PARTNERS.filter((p) => p.sector === sector);
  const summary = computePartnerPortfolioSummary(filtered);

  const {
    activeIndex: spotlightIdx,
    isManualOverride,
    selectManual,
    resumeScrollSync,
  } = useScrollStageSync({
    targetRef: gridRef,
    itemCount: Math.max(1, filtered.length),
    offset: ["start 80%", "end 25%"],
  });

  const selectedPartner = filtered[spotlightIdx] || filtered[0] || PARTNERS[0];

  const handleSectorChange = (tab: string) => {
    setSector(tab);
    resumeScrollSync();
  };

  const sectorIcon = (s: string) => {
    if (s === "Government") return <Landmark className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />;
    if (s === "Education") return <GraduationCap className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />;
    return <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />;
  };

  return (
    <section
      ref={sectionRef}
      data-scroll-sync={isManualOverride ? "manual" : "scroll"}
      data-active-partner={selectedPartner?.id}
      className={`relative overflow-x-clip ${
        standalone ? "pt-20 md:pt-32 pb-14 md:pb-20" : "py-12 md:py-24"
      } bg-white dark:bg-blue-900 transition-colors duration-300`}
    >
      {standalone && (
        <PageScrollRail
          chapters={[
            { id: "partners-overview", index: "01", label: "KPI Rollup" },
            { id: "partners-alliance-cinema", index: "02", label: "Alliance Graph" },
            { id: "partners-grid", index: "03", label: "Partner Network" },
            { id: "partners-spotlight", index: "04", label: "Spotlight" },
          ]}
          ariaLabel="Partners page navigation"
        />
      )}
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="meridian"
        testId="partners-parallax-backdrop"
      />
      {standalone ? (
        <>
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
            <div id="partners-overview" className="scroll-mt-24 flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-10">
              <SectionHeader
                index="09"
                category="Strategic Alliances"
                title="Public & Enterprise"
                highlight="Partners"
                description="Long-term spatial engineering collaborations with ministries, urban development authorities, energy operators, and research universities."
              />

              <RevealBlock variant="right" delay={0.08}>
                <div
                  role="tablist"
                  aria-label="Filter strategic partners by sector"
                  className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-800 border border-slate-200 dark:border-slate-800 shrink-0 overflow-x-auto"
                >
                  {SECTORS.map((tab) => {
                    const selected = sector === tab;
                    return (
                      <button
                        key={tab}
                        role="tab"
                        type="button"
                        aria-selected={selected}
                        onClick={() => handleSectorChange(tab)}
                        className={`relative px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                          selected
                            ? "text-slate-950 dark:text-white"
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="partners-sector-tab-standalone"
                            aria-hidden="true"
                            transition={
                              prefersReduced
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 440, damping: 34 }
                            }
                            className="absolute inset-0 rounded-md bg-white dark:bg-slate-800 shadow-sm"
                          />
                        )}
                        <span className="relative z-10">{tab}</span>
                      </button>
                    );
                  })}
                </div>
              </RevealBlock>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-blue-800/70 divide-x divide-y lg:divide-y-0 divide-slate-200 dark:divide-slate-800 overflow-hidden">
              <div className="p-3 sm:p-4">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Active Alliances</div>
                <div className="font-mono font-bold text-base sm:text-lg text-slate-950 dark:text-white mt-0.5 tabular-nums">
                  {summary.count} Organizations
                </div>
              </div>
              <div className="p-3 sm:p-4">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Joint Programs</div>
                <div className="font-mono font-bold text-base sm:text-lg text-blue-600 dark:text-blue-400 mt-0.5 tabular-nums">
                  {summary.totalPrograms}+ Delivered
                </div>
              </div>
              <div className="p-3 sm:p-4">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Partnership Continuity</div>
                <div className="font-mono font-bold text-base sm:text-lg text-slate-950 dark:text-white mt-0.5 tabular-nums">
                  Since {summary.earliestYear}
                </div>
              </div>
              <div className="p-3 sm:p-4">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Operating Zones</div>
                <div className="font-mono font-semibold text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 mt-1 truncate">
                  {summary.locations.slice(0, 3).join(" · ")}
                </div>
              </div>
            </div>
          </div>

          <PartnersAllianceStage />
        </>
      ) : null}

      <ScrollSectionStage className={`relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${standalone ? "pt-12 md:pt-16" : ""}`}>
        {!standalone && (
          <>
        <div id="partners-overview" className="scroll-mt-24 flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-10">
          <SectionHeader
            index="09"
            category="Strategic Alliances"
            title="Public & Enterprise"
            highlight="Partners"
            description="Long-term spatial engineering collaborations with ministries, urban development authorities, energy operators, and research universities."
          />

          <RevealBlock variant="right" delay={0.08}>
            <div
              role="tablist"
              aria-label="Filter strategic partners by sector"
              className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-800 border border-slate-200 dark:border-slate-800 shrink-0 overflow-x-auto"
            >
              {SECTORS.map((tab) => {
                const selected = sector === tab;
                return (
                  <button
                    key={tab}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    onClick={() => handleSectorChange(tab)}
                    className={`relative px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      selected
                        ? "text-slate-950 dark:text-white"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="partners-sector-tab"
                        aria-hidden="true"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 440, damping: 34 }
                        }
                        className="absolute inset-0 rounded-md bg-white dark:bg-slate-800 shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{tab}</span>
                  </button>
                );
              })}
            </div>
          </RevealBlock>
        </div>

        {/* Dynamic Alliance KPI Rollup */}
        <div className="mb-6 sm:mb-8 grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-blue-800/70 divide-x divide-y lg:divide-y-0 divide-slate-200 dark:divide-slate-800 overflow-hidden">
          <div className="p-3 sm:p-4">
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Active Alliances</div>
            <div className="font-mono font-bold text-base sm:text-lg text-slate-950 dark:text-white mt-0.5 tabular-nums">
              {summary.count} Organizations
            </div>
          </div>
          <div className="p-3 sm:p-4">
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Joint Programs</div>
            <div className="font-mono font-bold text-base sm:text-lg text-blue-600 dark:text-blue-400 mt-0.5 tabular-nums">
              {summary.totalPrograms}+ Delivered
            </div>
          </div>
          <div className="p-3 sm:p-4">
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Partnership Continuity</div>
            <div className="font-mono font-bold text-base sm:text-lg text-slate-950 dark:text-white mt-0.5 tabular-nums">
              Since {summary.earliestYear}
            </div>
          </div>
          <div className="p-3 sm:p-4">
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Operating Zones</div>
            <div className="font-mono font-semibold text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 mt-1 truncate">
              {summary.locations.slice(0, 3).join(" · ")}
            </div>
          </div>
        </div>
          </>
        )}

        <motion.div
          ref={gridRef}
          id="partners-grid"
          layout={!prefersReduced}
          className="scroll-mt-24 grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((partner, idx) => {
              const isSelected = selectedPartner?.id === partner.id;
              return (
              <motion.div
                key={partner.id}
                layout={!prefersReduced}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.28,
                  delay: prefersReduced ? 0 : idx * 0.03,
                  ease: EDITORIAL_EASE,
                }}
              >
                <ParallaxLayer
                  targetRef={sectionRef}
                  offset={idx % 3 === 1 ? -12 : 12}
                  className="h-full"
                >
                  <InteractiveSpotlightCard
                    as="article"
                    variant="clip"
                    className={`h-full rounded-xl border bg-slate-50/50 dark:bg-blue-800/60 p-3 sm:p-6 flex flex-col justify-between gap-3 sm:gap-5 transition-colors ${
                      isSelected
                        ? "border-blue-500 dark:border-blue-400 shadow-md shadow-blue-500/10"
                        : "border-slate-200 dark:border-slate-800 hover:border-blue-500/45 dark:hover:border-blue-400/45"
                    }`}
                  >
                    <div className="relative z-10 space-y-2 sm:space-y-3">
                      <div className="flex items-center justify-between gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1 font-medium truncate">
                          {sectorIcon(partner.sector)}
                          <span>{partner.sector}</span>
                        </span>
                        <span className="hidden sm:inline font-mono shrink-0">{partner.location}</span>
                      </div>
                      <h3 className="font-display font-bold text-[13px] sm:text-lg leading-snug text-slate-950 dark:text-white line-clamp-2 sm:line-clamp-none [text-wrap:balance]">
                        {partner.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-[1.6] sm:leading-[1.65] line-clamp-3 sm:line-clamp-none">
                        {partner.desc}
                      </p>
                    </div>

                    <div className="relative z-10 pt-2.5 sm:pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="whitespace-nowrap">{partner.projectsCount} Programs</span>
                      <button
                        type="button"
                        onClick={() => selectManual(idx)}
                        className="text-blue-600 dark:text-blue-400 hover:underline font-medium whitespace-nowrap shrink-0"
                      >
                        {isSelected ? (
                          "Selected"
                        ) : (
                          <>
                            Inspect<span className="hidden sm:inline"> →</span>
                          </>
                        )}
                      </button>
                    </div>
                  </InteractiveSpotlightCard>
                </ParallaxLayer>
              </motion.div>
            );
            })}
          </AnimatePresence>
        </motion.div>

        {/* Interactive Partner Collaboration Spotlight Drawer */}
        {selectedPartner && (
          <div id="partners-spotlight" className="scroll-mt-24 mt-6 sm:mt-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-800 p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedPartner.id}
                initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -5 }}
                transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                className="space-y-1.5 max-w-3xl"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                  <span>
                    Alliance Spotlight · {selectedPartner.sector} · {selectedPartner.location} · Since {selectedPartner.since}
                  </span>
                  {isManualOverride && (
                    <button
                      type="button"
                      onClick={resumeScrollSync}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-blue-500/50 bg-blue-500/10 text-[11px] text-blue-700 dark:text-cyan-300 hover:bg-blue-500/20 transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      <span>Resume Scroll Sync</span>
                    </button>
                  )}
                </div>
                <h4 className="font-display font-bold text-base sm:text-lg text-slate-950 dark:text-white">
                  {selectedPartner.name} ({selectedPartner.projectsCount} Joint Programs)
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedPartner.desc}
                </p>
              </motion.div>
            </AnimatePresence>
            <Link
              to={`/projects`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              <span>Browse Portfolio</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}

        <div className="mt-6 sm:mt-10 flex justify-end">
          <Link
            to="/contact"
            className="group inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
          >
            <span>Discuss an enterprise partnership</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </ScrollSectionStage>
    </section>
  );
}
