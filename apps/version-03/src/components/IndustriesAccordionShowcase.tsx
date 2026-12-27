import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { INDUSTRY_SOLUTIONS } from "../data/solutionsData";
import {
  computeSectorProgressPct,
  resolveIndustryScrollIndex,
} from "../utils/industriesShowcase";
import {
  RevealBlock,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
} from "./ScrollPrimitives";

export default function IndustriesAccordionShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const [scrollDrivenIdx, setScrollDrivenIdx] = useState(0);
  const [manualIdx, setManualIdx] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 75%", "end 30%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (prefersReduced) return;
    const nextIdx = resolveIndustryScrollIndex(latest, INDUSTRY_SOLUTIONS.length);
    setScrollDrivenIdx((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  const activeIdx = manualIdx !== null ? manualIdx : scrollDrivenIdx;
  const progressPct = computeSectorProgressPct(activeIdx, INDUSTRY_SOLUTIONS.length);

  return (
    <section
      ref={sectionRef}
      id="industries-showcase"
      aria-label="Industries vertical scroll showcase"
      className="scroll-mt-24 relative overflow-x-clip py-14 md:py-24 bg-[#17334d] text-white border-t border-slate-800/80"
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="orbital-grid"
        intensity={0.9}
        testId="industries-showcase-parallax-backdrop"
      />

      <ScrollSectionStage
        hairline={false}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 md:gap-6 mb-7 md:mb-10">
          <SectionHeader
            index="02B"
            category="Sectors & Operational Mandates"
            title="Delivering Spatial Precision Across"
            highlight="Strategic Industries"
            description="Hover, click, or scroll across our six operational sectors to inspect verified field tolerances, real-world deployments, and sovereign platform stacks."
            tone="light"
          />

          <div className="flex items-center gap-4 shrink-0 self-start lg:self-auto">
            <div className="hidden sm:flex items-center gap-2.5 text-xs font-mono text-slate-300">
              <span>Sector {String(activeIdx + 1).padStart(2, "0")}/06</span>
              <span className="h-1 w-20 rounded-full bg-slate-800 overflow-hidden">
                <span
                  style={{ width: `${progressPct}%` }}
                  className="block h-full bg-cyan-400 transition-all duration-300"
                />
              </span>
            </div>
            <Link
              to="/industries"
              className="group inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-slate-950 hover:bg-cyan-50 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <span>View All Industries</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </RevealBlock>

        {/* Desktop Expanding Sector Blades (QSIT-inspired fluid horizontal expansion) */}
        <div
          data-testid="industries-blades-desktop"
          onMouseLeave={() => setManualIdx(null)}
          className="hidden lg:flex items-stretch gap-2.5 h-[500px]"
        >
          {INDUSTRY_SOLUTIONS.map((sector, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={sector.id}
                onMouseEnter={() => setManualIdx(idx)}
                onClick={() => setManualIdx(idx)}
                className={`group relative rounded-xl overflow-hidden border will-change-[flex-grow] transition-[flex-grow,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? "flex-[3.6] border-cyan-400/70 shadow-2xl shadow-blue-950/60"
                    : "flex-[0.65] border-slate-800 hover:border-slate-600 cursor-pointer bg-blue-900/75"
                }`}
              >
                {/* Real Aerial / Field Sector Photo */}
                <img
                  src={sector.image}
                  alt={sector.name}
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                    isActive
                      ? "scale-[1.01] opacity-90"
                      : "scale-105 opacity-25 grayscale group-hover:opacity-45"
                  }`}
                />

                {/* Calibrated Readability Scrim */}
                <div
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    isActive
                      ? "bg-gradient-to-t from-slate-950 via-slate-950/65 to-slate-950/25"
                      : "bg-gradient-to-b from-slate-950/70 via-slate-950/85 to-slate-950/95"
                  }`}
                />

                {/* Top circular directional action icon */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setManualIdx(idx);
                  }}
                  aria-label={`Inspect ${sector.name} spatial blueprint`}
                  aria-expanded={isActive}
                  className={`absolute top-5 right-5 z-20 w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-200 ${
                    isActive
                      ? "border-cyan-400/80 bg-cyan-400/15 text-cyan-200"
                      : "border-slate-700 bg-blue-800/75 text-slate-300 group-hover:border-cyan-400 group-hover:text-white"
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>

                {/* Active Expanded Sector Narrative */}
                {isActive ? (
                  <motion.div
                    key={sector.id}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: prefersReduced ? 0 : 0.28,
                      delay: prefersReduced ? 0 : 0.14,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="relative z-10 w-[460px] xl:w-[560px] shrink-0 h-full p-7 flex flex-col justify-between"
                  >
                    <div className="max-w-md space-y-1">
                      <div className="text-xs font-mono text-cyan-300">
                        {sector.index} · {sector.complianceStandards || sector.platformsUsed.join(" · ")}
                      </div>
                      <div className="text-xs font-mono text-slate-300/85">
                        {sector.deploymentCadence}
                      </div>
                    </div>

                    <div className="space-y-4 max-w-xl">
                      <div>
                        <h3 className="font-display font-bold text-2xl xl:text-3xl text-white leading-tight">
                          {sector.name}
                        </h3>
                        <p className="mt-2 text-sm text-slate-200 leading-relaxed line-clamp-3">
                          {sector.summary}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-white/15">
                        {sector.outcomes.slice(0, 2).map((outcome) => (
                          <div
                            key={outcome}
                            className="flex items-start gap-2 text-xs text-slate-100 leading-snug"
                          >
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-cyan-400 mt-0.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="line-clamp-2">{outcome}</span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-1 flex items-center justify-between gap-4">
                        <div className="text-xs font-mono text-slate-300 truncate">
                          Stack · {sector.platformsUsed.join(" · ")}
                        </div>
                        <Link
                          to={`/industries?sector=${sector.id}`}
                          className="group/link inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-white whitespace-nowrap shrink-0 transition-colors"
                        >
                          <span>Explore Sector</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 transition-transform duration-150 group-hover/link:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  /* Collapsed Vertical Blade Title */
                  <div className="relative z-10 h-full flex flex-col items-center justify-between py-6 px-2">
                    <ArrowRight className="w-4 h-4 text-slate-400 mt-12" aria-hidden="true"/>
                    <span
                      style={{ writingMode: "vertical-rl" }}
                      className="rotate-180 font-display font-semibold text-xs tracking-[0.14em] uppercase text-slate-200 group-hover:text-cyan-300 whitespace-nowrap select-none transition-colors"
                    >
                      {sector.name}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Mobile / Tablet Responsive Expandable Sector Stack */}
        <div className="lg:hidden space-y-2.5">
          {INDUSTRY_SOLUTIONS.map((sector, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={sector.id}
                className={`rounded-xl border overflow-hidden transition-colors ${
                  isActive
                    ? "border-cyan-400/75 bg-blue-800/95"
                    : "border-slate-800 bg-blue-900/75"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setManualIdx(idx)}
                  aria-expanded={isActive}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="min-w-0">
                      <div className="font-display font-semibold text-sm text-white truncate">
                        {sector.name}
                      </div>
                      
                    </div>
                  </div>
                  <ArrowUpRight
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                      isActive ? "text-cyan-400 rotate-45" : "text-slate-400"
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isActive && (
                  <div className="px-4 pb-4 space-y-3 border-t border-slate-800/80 pt-3">
                    <div className="relative aspect-[16/9] rounded-lg overflow-hidden bg-blue-900">
                      <img
                        src={sector.image}
                        alt={sector.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                      <div className="absolute bottom-2.5 left-3 right-3 text-[11px] font-mono text-cyan-300 truncate">
                        {sector.deploymentCadence}
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{sector.summary}</p>
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="text-[11px] font-mono text-slate-400 truncate">
                        {sector.platformsUsed.join(" · ")}
                      </span>
                      <Link
                        to={`/industries?sector=${sector.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 whitespace-nowrap shrink-0"
                      >
                        <span>Explore</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </ScrollSectionStage>
    </section>
  );
}
