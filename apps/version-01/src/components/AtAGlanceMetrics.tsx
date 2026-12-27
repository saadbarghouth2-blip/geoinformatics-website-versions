import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { ArrowRight } from "lucide-react";
import {
  AtAGlanceMetric,
  METRIC_SCOPES,
  MetricScopeId,
  formatCounterDisplay,
  getAtAGlanceScope,
} from "../utils/metricsCounter";
import {
  InteractiveSpotlightCard,
  RevealBlock,
  SectionHeader,
  SectionParallaxBackdrop,
} from "./ScrollPrimitives";

function FramerCounterNumber({
  value,
  decimals = 0,
  active,
  reducedMotion,
  testId,
}: {
  value: number;
  decimals?: number;
  active: boolean;
  reducedMotion: boolean;
  testId: string;
}) {
  const motionVal = useMotionValue(reducedMotion ? value : 0);
  const formatted = useTransform(motionVal, (latest) =>
    formatCounterDisplay(latest, decimals)
  );

  useEffect(() => {
    if (reducedMotion) {
      motionVal.set(value);
      return;
    }
    if (!active) return;

    const controls = animate(motionVal, value, {
      duration: 1.15,
      ease: [0.16, 1, 0.3, 1],
    });
    return () => controls.stop();
  }, [active, motionVal, reducedMotion, value]);

  return (
    <motion.span
      data-testid={testId}
      className="font-display font-bold text-xl sm:text-3xl md:text-4xl xl:text-[42px] font-mono tabular-nums tracking-tight text-slate-950 dark:text-white leading-none"
    >
      {formatted}
    </motion.span>
  );
}

function MetricCard({
  metric,
  idx,
  inView,
  reducedMotion,
  embedded = false,
}: {
  metric: AtAGlanceMetric;
  idx: number;
  inView: boolean;
  reducedMotion: boolean;
  embedded?: boolean;
}) {
  return (
    <InteractiveSpotlightCard
      as="article"
      testId={`at-a-glance-card-${metric.id}`}
      delay={idx * 0.05}
      className={`flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/40 dark:hover:border-blue-500/40 p-3.5 sm:p-5 md:p-6 transition-colors ${
        embedded ? "bg-slate-50/80 dark:bg-slate-950/60" : "bg-white dark:bg-slate-900"
      }`}
    >
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-2.5 sm:mb-5">
          <span className="text-blue-600 dark:text-blue-400 font-semibold shrink-0">{metric.index}</span>
          <span className="text-right truncate">{metric.categoryNote}</span>
        </div>

        <div className="flex items-baseline flex-wrap gap-x-0.5 sm:gap-x-1">
          <FramerCounterNumber
            value={metric.value}
            decimals={metric.decimals ?? 0}
            active={inView}
            reducedMotion={reducedMotion}
            testId={`at-a-glance-value-${metric.id}`}
          />
          <span className="font-display font-bold text-lg sm:text-3xl font-mono text-blue-600 dark:text-blue-400">
            {metric.suffix}
          </span>
          <span className="text-[10px] sm:text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-0.5 sm:ml-1">
            {metric.unit}
          </span>
        </div>

        <h3 className="mt-2 sm:mt-3 font-display font-bold text-xs sm:text-base md:text-lg text-slate-950 dark:text-white leading-snug">
          {metric.title}
        </h3>

        <p className="mt-1 sm:mt-2 text-[11px] sm:text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
          {metric.detail}
        </p>
      </div>

      <div className="relative z-10 mt-3 sm:mt-6 pt-2.5 sm:pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5 sm:space-y-2.5">
        <div
          aria-hidden="true"
          className="h-1 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden"
        >
          <motion.div
            initial={{ scaleX: reducedMotion ? metric.fillRatio : 0 }}
            animate={{ scaleX: inView ? metric.fillRatio : 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.85,
              delay: reducedMotion ? 0 : 0.08 + idx * 0.05,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="h-full w-full origin-left rounded-full bg-blue-600 dark:bg-blue-500"
          />
        </div>
        <div className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 leading-snug line-clamp-1 sm:line-clamp-none">
          {metric.benchmark}
        </div>
      </div>
    </InteractiveSpotlightCard>
  );
}

export default function AtAGlanceMetrics({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, { once: true, amount: 0.08 });
  const prefersReduced = Boolean(useReducedMotion());
  const [activeScope, setActiveScope] = useState<MetricScopeId>("all");

  const scopeData = getAtAGlanceScope(activeScope);

  return (
    <section
      ref={sectionRef}
      id="at-a-glance"
      aria-label="GeoInformatics At a Glance operational metrics"
      className={`relative overflow-hidden ${
        embedded
          ? "rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 md:p-10"
          : "py-12 md:py-24 bg-slate-50/70 dark:bg-slate-900/25 border-b border-slate-200 dark:border-slate-800/80 transition-colors duration-300"
      }`}
    >
      {!embedded && (
        <SectionParallaxBackdrop
          targetRef={sectionRef}
          variant="coordinate-wash"
          testId="at-a-glance-parallax-backdrop"
        />
      )}

      <div className={embedded ? "relative z-10" : "relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"}>
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-10">
          <SectionHeader
            index={embedded ? "04B" : "01B"}
            category="Operational Scale & Proof"
            title="At a Glance"
            highlight="Verified Spatial Output"
            description={scopeData.summary}
          />

          <div
            role="tablist"
            aria-label="Operational metrics scope"
            className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0"
          >
            {METRIC_SCOPES.map((scope) => {
              const selected = scope.id === activeScope;
              return (
                <button
                  key={scope.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveScope(scope.id)}
                  className={`relative px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-md text-[11px] sm:text-xs font-medium text-center whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? "text-slate-950 dark:text-white"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="at-a-glance-scope-bg"
                      aria-hidden="true"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 440, damping: 34 }
                      }
                      className="absolute inset-0 rounded-md bg-white dark:bg-blue-600 shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{scope.label}</span>
                </button>
              );
            })}
          </div>
        </RevealBlock>

        {/* 4-Column Animated Achievement Cards (2x2 on mobile) */}
        <div
          ref={gridRef}
          className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5"
        >
          {scopeData.metrics.map((metric, idx) => (
            <MetricCard
              key={metric.id}
              metric={metric}
              idx={idx}
              inView={inView}
              reducedMotion={prefersReduced}
              embedded={embedded}
            />
          ))}
        </div>

        {/* Regional Delivery Footprint Strip */}
        <RevealBlock
          delay={0.08}
          className={`mt-4 sm:mt-6 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-3.5 sm:px-6 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5 ${
            embedded ? "bg-slate-50/80 dark:bg-slate-950/60" : "bg-white dark:bg-slate-900"
          }`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeScope}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: prefersReduced ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-3 gap-2.5 sm:gap-4 lg:gap-8 flex-1"
            >
              {scopeData.regions.map((item) => (
                <div key={item.region} className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-1.5 text-[10px] sm:text-xs font-mono">
                    <span className="font-semibold text-slate-950 dark:text-white">
                      {item.region}
                    </span>
                    <span className="text-blue-600 dark:text-blue-400 tabular-nums truncate">
                      {item.mandates}
                    </span>
                  </div>
                  <p className="text-[10px] sm:text-xs text-slate-600 dark:text-slate-400 leading-snug line-clamp-2 sm:line-clamp-none">
                    {item.focus}
                  </p>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>

          <Link
            to="/projects"
            className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 self-start lg:self-auto transition-all active:scale-[0.98]"
          >
            <span>Explore Case Studies</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </RevealBlock>
      </div>
    </section>
  );
}
