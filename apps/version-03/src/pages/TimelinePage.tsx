import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowRight, Check, Compass, Layers, ShieldCheck } from "lucide-react";
import { TIMELINE_MILESTONES } from "../data/companyData";
import { TIMELINE_ERAS } from "../utils/pageInteractiveHelpers";
import { TIMELINE_EVOLUTION_CURVE } from "../utils/platformPageHelpers";
import {
  PageScrollRail,
  RevealBlock,
  ScrollNadirScanFrame,
  ScrollParallaxImage,
  SectionHeader,
  SectionParallaxBackdrop,
} from "../components/ScrollPrimitives";
import { TimelineOscilloscopeStage } from "../components/scrollytelling/AcademyAndChronicleScrollyStages";

export default function TimelinePage() {
  const sectionRef = useRef<HTMLElement>(null);
  const curveRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [selectedEraId, setSelectedEraId] = useState<string>(TIMELINE_ERAS[3].id);
  const [showAllMilestones, setShowAllMilestones] = useState(true);
  const prefersReduced = Boolean(useReducedMotion());

  const { scrollYProgress: curveScroll } = useScroll({
    target: curveRef,
    offset: ["start 88%", "end 45%"],
  });
  const curvePathLength = useSpring(
    useTransform(curveScroll, [0, 1], prefersReduced ? [1, 1] : [0.22, 1]),
    { stiffness: 120, damping: 24 }
  );

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 75%", "end 80%"],
  });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const scrollChapters = useMemo(
    () => [
      { id: "timeline-era-cinema", index: "01", label: "Waveform Stage" },
      { id: "timeline-curve", index: "02", label: "Evolution Curve" },
      { id: "timeline-era", index: "03", label: "Era Inspector" },
      { id: "timeline-spine", index: "04", label: "30-Yr Spine" },
    ],
    []
  );

  const activeEra = TIMELINE_ERAS.find((e) => e.id === selectedEraId) || TIMELINE_ERAS[0];
  const displayedMilestones = showAllMilestones
    ? TIMELINE_MILESTONES
    : TIMELINE_MILESTONES.filter((m) => activeEra.yearsMatched.includes(m.year));

  return (
    <section
      ref={sectionRef}
      className="relative overflow-x-clip pt-20 md:pt-32 pb-20 md:pb-24 bg-slate-50 dark:bg-blue-900 min-h-screen transition-colors duration-300"
    >
      <PageScrollRail chapters={scrollChapters} ariaLabel="Company trajectory section navigation" />
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="meridian"
        testId="timeline-page-parallax-backdrop"
      />
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <SectionHeader
            index="10"
            category="Company Trajectory"
            title="Over 30 Years of Spatial"
            highlight="Engineering Milestones"
            description="Trace how GeoInformatics evolved from primary field geodesy into sovereign PostGIS architectures, UAV LiDAR corridors, 3D BIM-GIS twins, and orbital GeoAI."
          />
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Explore Delivered Portfolio</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Cumulative Trajectory Summary */}
        <RevealBlock className="grid grid-cols-2 sm:grid-cols-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
          {[
            { label: "Field Heritage", value: "1995 – Present", sub: "30+ Years Cumulative" },
            { label: "Regional Hubs", value: "4 Offices", sub: "Giza · NAC · Riyadh · Muscat" },
            { label: "Spatial Precision", value: "±1.5 cm RTK", sub: "ASPRS & IHO Special Order" },
            { label: "Commissioned Output", value: "200+ Programs", sub: "Ministries & Utilities" },
          ].map((stat) => (
            <div key={stat.label} className="p-4 sm:p-5">
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">{stat.label}</div>
              <div className="font-mono font-bold text-base sm:text-lg text-blue-600 dark:text-blue-400 mt-0.5 tabular-nums">
                {stat.value}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {stat.sub}
              </div>
            </div>
          ))}
        </RevealBlock>
      </div>

      <div className="mt-10 sm:mt-14">
        <TimelineOscilloscopeStage />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14 pt-12 sm:pt-16">
        {/* Interactive Spatial Capability Trajectory SVG (1995 - 2026) with Scroll Path Draw */}
        <div id="timeline-curve" ref={curveRef} className="scroll-mt-24">
          <RevealBlock className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-blue-900 text-white p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-cyan-400">
                Engineering Evolution Curve · Click Node to Inspect Era
              </span>
              <span className="text-slate-400 tabular-nums">
                Active Era: {activeEra.range} · {activeEra.accuracyBenchmark}
              </span>
            </div>

            <svg
              viewBox="0 0 760 205"
              className="w-full h-auto block select-none"
              role="img"
              aria-label="GeoInformatics spatial capability progression from 1995 field geodesy to 2026 GeoAI and 3D twins"
            >
              <defs>
                <linearGradient id="timeline-curve-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#22d3ee" />
                </linearGradient>
                <linearGradient id="timeline-area-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(56,189,248,0.28)" />
                  <stop offset="100%" stopColor="rgba(56,189,248,0)" />
                </linearGradient>
              </defs>

              {[40, 90, 140, 185].map((yPos) => (
                <line
                  key={yPos}
                  x1="40"
                  y1={yPos}
                  x2="720"
                  y2={yPos}
                  stroke="rgba(148,163,184,0.12)"
                  strokeDasharray="4 4"
                  className="pointer-events-none"
                />
              ))}

              <path
                d={`M 90 165 C 185 150, 195 130, 280 122 C 365 114, 385 88, 470 74 C 555 60, 585 38, 670 28 L 670 185 L 90 185 Z`}
                fill="url(#timeline-area-grad)"
                className="pointer-events-none"
              />
              <motion.path
                d="M 90 165 C 185 150, 195 130, 280 122 C 365 114, 385 88, 470 74 C 555 60, 585 38, 670 28"
                fill="none"
                stroke="url(#timeline-curve-grad)"
                strokeWidth="2.8"
                style={{ pathLength: curvePathLength }}
                className="pointer-events-none"
              />

            {TIMELINE_EVOLUTION_CURVE.map((pt) => {
              const active = pt.eraId === activeEra.id;
              return (
                <g key={pt.eraId}>
                  <text
                    x={pt.svgX}
                    y={198}
                    textAnchor="middle"
                    className={`text-[10px] font-mono pointer-events-none ${active ? "fill-cyan-300" : "fill-slate-400"}`}
                  >
                    {pt.yearLabel}
                  </text>
                  <g
                    role="button"
                    tabIndex={0}
                    aria-label={`Select ${pt.yearLabel}: ${pt.shortTitle}`}
                    onClick={() => setSelectedEraId(pt.eraId)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedEraId(pt.eraId);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <circle
                      cx={pt.svgX}
                      cy={pt.svgY}
                      r={24}
                      fill="transparent"
                    />
                    {active && (
                      <circle
                        cx={pt.svgX}
                        cy={pt.svgY}
                        r={16}
                        fill="rgba(34,211,238,0.16)"
                        stroke="rgba(34,211,238,0.55)"
                        strokeWidth="1"
                      />
                    )}
                    <circle
                      cx={pt.svgX}
                      cy={pt.svgY}
                      r={active ? 6.5 : 4.5}
                      fill={active ? "#22d3ee" : "#2563eb"}
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <text
                      x={pt.svgX}
                      y={pt.svgY > 45 ? pt.svgY - 14 : pt.svgY + 24}
                      textAnchor="middle"
                      className={`text-[11px] font-mono ${active ? "fill-white font-bold" : "fill-slate-300"}`}
                    >
                      {pt.shortTitle}
                    </text>
                  </g>
                </g>
              );
            })}
            </svg>
          </RevealBlock>
        </div>

        {/* Interactive Era Switcher & Technical Evolution Inspector */}
        <div id="timeline-era" className="scroll-mt-24 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Inspect GeoInformatics historical engineering eras"
              className="flex flex-wrap items-center gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 self-start"
            >
              {TIMELINE_ERAS.map((era) => {
                const isSelected = era.id === activeEra.id;
                return (
                  <button
                    key={era.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedEraId(era.id)}
                    className={`relative px-3 py-2 rounded-lg text-xs font-mono font-medium whitespace-nowrap transition-colors ${
                      isSelected
                        ? "text-white"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="timeline-era-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-lg bg-blue-600 shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{era.range}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowAllMilestones((v) => !v)}
              className="self-start md:self-auto px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 text-xs font-mono text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
            >
              {showAllMilestones
                ? "Showing Full Trajectory · Filter to Active Era"
                : `Filtered: ${activeEra.range} · Show All 7 Milestones`}
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeEra.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-sm"
            >
              <ScrollNadirScanFrame
                label={activeEra.range}
                className="lg:col-span-5 relative aspect-[16/10] lg:aspect-auto lg:min-h-[300px] bg-blue-800 overflow-hidden"
              >
                <ScrollParallaxImage
                  src={activeEra.image}
                  alt={activeEra.title}
                  panPx={8}
                  className="absolute inset-0"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-5 right-5 pointer-events-none">
                  <div className="text-xs font-mono text-cyan-300">
                    Era · {activeEra.range}
                  </div>
                  <div className="font-display font-bold text-lg text-white mt-0.5">
                    {activeEra.flagshipProgram}
                  </div>
                </div>
              </ScrollNadirScanFrame>

              <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-blue-600 dark:text-blue-400">
                      <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{activeEra.coverageScale}</span>
                    </span>
                    <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
                      {activeEra.accuracyBenchmark}
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-950 dark:text-white">
                    {activeEra.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-[62ch]">
                    {activeEra.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                    <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <span>Primary Instrumentation &amp; Platforms Adopted</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {activeEra.primarySensors.map((sensor) => (
                      <div
                        key={sensor}
                        className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-800 dark:text-slate-200 truncate"
                      >
                        {sensor}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Scroll-Driven Progressive Vertical Spine */}
        <div id="timeline-spine" ref={trackRef} className="scroll-mt-24 relative pl-8 md:pl-14 space-y-7">
          <div
            className="absolute left-2.5 md:left-3 top-2 bottom-2 w-px bg-slate-200 dark:bg-slate-800"
            aria-hidden="true"
          />
          <motion.div
            style={{ scaleY }}
            className="absolute left-2.5 md:left-3 top-2 bottom-2 w-[2px] origin-top bg-gradient-to-b from-blue-600 via-cyan-400 to-blue-600"
            aria-hidden="true"
          />

          {displayedMilestones.map((m, idx) => {
            const isMatchedToEra = activeEra.yearsMatched.includes(m.year);
            return (
              <div key={m.year}>
                <motion.article
                  initial={
                    prefersReduced
                      ? { opacity: 1 }
                      : { opacity: 0.16, x: idx % 2 === 0 ? 24 : -24, y: 12 }
                  }
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  whileHover={prefersReduced ? undefined : { x: 4, transition: { duration: 0.18 } }}
                  viewport={{ once: true, amount: "some", margin: "40px 0px -28px 0px" }}
                  transition={{
                    duration: prefersReduced ? 0 : 0.46,
                    delay: prefersReduced ? 0 : Math.min(0.18, idx * 0.045),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`relative rounded-xl border p-5 sm:p-6 md:p-7 transition-colors ${
                    isMatchedToEra
                      ? "border-blue-500/70 bg-white dark:bg-blue-800 shadow-md shadow-blue-500/5"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[29px] md:-left-[50px] top-7 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-950 transition-colors ${
                      isMatchedToEra ? "bg-cyan-400 scale-110" : "bg-blue-600"
                    }`}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                      {m.year} · Milestone 0{TIMELINE_MILESTONES.findIndex((x) => x.year === m.year) + 1}
                    </div>
                    {isMatchedToEra && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-cyan-700 dark:text-cyan-300">
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Active Era Highlight</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-1.5 [text-wrap:balance]">
                    {m.title}
                  </h3>
                  <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 mt-2 leading-[1.7] max-w-[65ch]">
                    {m.description}
                  </p>
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-x-6 gap-y-2">
                      {m.achievements.map((ach) => (
                        <span
                          key={ach}
                          className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300"
                        >
                          <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                          <span>{ach}</span>
                        </span>
                      ))}
                    </div>

                    <Link
                      to="/about"
                      className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                    >
                      Capabilities &rarr;
                    </Link>
                  </div>
                </motion.article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
