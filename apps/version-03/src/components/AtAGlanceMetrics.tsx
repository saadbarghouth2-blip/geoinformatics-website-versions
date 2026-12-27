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
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  AtAGlanceMetric,
  METRIC_SCOPES,
  MetricImageKey,
  MetricScopeId,
  formatCounterDisplay,
  getAtAGlanceScope,
} from "../utils/metricsCounter";
import { AT_A_GLANCE_IMAGES } from "./atAGlanceMedia";
import {
  ParallaxLayer,
  REVEAL_VIEWPORT,
  RevealBlock,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
} from "./ScrollPrimitives";

function FramerCounterNumber({
  value,
  decimals = 0,
  active,
  reducedMotion,
  testId,
  className,
}: {
  value: number;
  decimals?: number;
  active: boolean;
  reducedMotion: boolean;
  testId: string;
  className?: string;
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
      duration: 1.05,
      ease: [0.16, 1, 0.3, 1],
    });
    return () => controls.stop();
  }, [active, motionVal, reducedMotion, value]);

  return (
    <motion.span
      data-testid={testId}
      className={
        className ??
        "font-display font-bold font-mono tabular-nums tracking-tight leading-none"
      }
    >
      {formatted}
    </motion.span>
  );
}

function MetricPhoto({
  imageKey,
  alt,
  className = "",
  imgClassName = "",
}: {
  imageKey: MetricImageKey;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [useBackup, setUseBackup] = useState(false);
  const src = AT_A_GLANCE_IMAGES[imageKey];
  const filename = src?.split("/").pop()?.replace(/-[A-Za-z0-9_-]{8}(?=\.jpg$)/, "");
  const backupSrc = filename?.startsWith("real-") ? `/assets/images/${filename}` : null;

  useEffect(() => {
    setFailed(false);
    setUseBackup(false);
  }, [imageKey]);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 ${className}`}
    >
      {!failed && src ? (
        <img
          src={useBackup && backupSrc ? backupSrc : src}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => {
            if (!useBackup && backupSrc && backupSrc !== src) setUseBackup(true);
            else setFailed(true);
          }}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(37,99,235,0.22),transparent_65%)]"
        />
      )}
    </div>
  );
}

function BenchmarkMeter({
  fillRatio,
  inView,
  reducedMotion,
  delay = 0.08,
  darkTrack = false,
}: {
  fillRatio: number;
  inView: boolean;
  reducedMotion: boolean;
  delay?: number;
  darkTrack?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`h-1 w-full rounded-full overflow-hidden ${
        darkTrack ? "bg-white/20" : "bg-slate-200/80 dark:bg-slate-800"
      }`}
    >
      <motion.div
        initial={{ scaleX: reducedMotion ? fillRatio : 0 }}
        animate={{ scaleX: inView ? fillRatio : 0 }}
        transition={{
          duration: reducedMotion ? 0 : 0.85,
          delay: reducedMotion ? 0 : delay,
          ease: [0.16, 1, 0.3, 1],
        }}
        className={`h-full w-full origin-left rounded-full ${
          darkTrack ? "bg-blue-400" : "bg-blue-600 dark:bg-blue-500"
        }`}
      />
    </div>
  );
}

function LeadVisualMetricCard({
  metric,
  inView,
  reducedMotion,
}: {
  metric: AtAGlanceMetric;
  inView: boolean;
  reducedMotion: boolean;
}) {
  return (
    <motion.article
      data-testid={`at-a-glance-card-${metric.id}`}
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: reducedMotion ? 0 : 0.48, ease: [0.16, 1, 0.3, 1] }}
      className="group relative h-full min-h-[390px] sm:min-h-[450px] lg:min-h-[560px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-blue-900 flex flex-col justify-between shadow-sm"
    >
      {/* Full-bleed photographic canvas with smooth scope crossfade */}
      <AnimatePresence mode="wait">
        <motion.div
          key={metric.imageKey}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0.45, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0.35 }}
          transition={{ duration: reducedMotion ? 0 : 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <MetricPhoto
            imageKey={metric.imageKey}
            alt={metric.imageAlt}
            className="w-full h-full"
            imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </motion.div>
      </AnimatePresence>

      {/* Measured contrast scrims top + bottom for >= 4.5:1 text legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/70 via-transparent to-slate-950/95"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-transparent"
      />

      {/* Survey viewport corner crosshairs on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
      >
        <span className="absolute top-0 left-0 w-3 h-3 border-t border-l border-blue-400/80" />
        <span className="absolute top-0 right-0 w-3 h-3 border-t border-r border-blue-400/80" />
        <span className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-blue-400/80" />
        <span className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-blue-400/80" />
      </div>

      {/* Top quiet unboxed coordinate/category bar */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-4 pt-4 sm:px-7 sm:pt-6 text-xs font-mono text-slate-200/95">
        <span className="flex items-center gap-2 whitespace-nowrap shrink-0">
          <span className="text-blue-400 font-semibold">{metric.index}</span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span>{metric.categoryNote}</span>
        </span>
        <span className="hidden sm:inline text-slate-300/90 tabular-nums truncate">
          {metric.captureDatum}
        </span>
      </div>

      {/* Bottom focal telemetry readout */}
      <div className="relative z-10 px-5 pb-5 sm:px-7 sm:pb-7 space-y-4">
        <div>
          <div className="flex items-baseline flex-wrap gap-x-1.5">
            <FramerCounterNumber
              value={metric.value}
              decimals={metric.decimals ?? 0}
              active={inView}
              reducedMotion={reducedMotion}
              testId={`at-a-glance-value-${metric.id}`}
              className="font-display font-bold text-4xl sm:text-5xl xl:text-[54px] font-mono tabular-nums tracking-tight text-white leading-none"
            />
            <span className="font-display font-bold text-2xl sm:text-4xl font-mono text-blue-400 leading-none">
              {metric.suffix}
            </span>
            <span className="text-xs sm:text-sm font-mono text-slate-300 ml-1">
              {metric.unit}
            </span>
          </div>

          <h3 className="mt-2.5 font-display font-bold text-xl sm:text-2xl text-white leading-snug">
            {metric.title}
          </h3>
          <p className="mt-1.5 text-sm text-slate-200/90 leading-relaxed max-w-[46ch]">
            {metric.detail}
          </p>
        </div>

        <div className="pt-3 border-t border-white/15 space-y-2">
          <BenchmarkMeter
            fillRatio={metric.fillRatio}
            inView={inView}
            reducedMotion={reducedMotion}
            delay={0.08}
            darkTrack
          />
          <div className="text-xs font-mono text-slate-300">{metric.benchmark}</div>
        </div>
      </div>
    </motion.article>
  );
}

function WideSplitMetricCard({
  metric,
  inView,
  reducedMotion,
  embedded = false,
}: {
  metric: AtAGlanceMetric;
  inView: boolean;
  reducedMotion: boolean;
  embedded?: boolean;
}) {
  return (
    <motion.article
      data-testid={`at-a-glance-card-${metric.id}`}
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: reducedMotion ? 0 : 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
      className={`group sm:col-span-2 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 dark:hover:border-blue-400/50 transition-colors grid grid-cols-1 sm:grid-cols-12 ${
        embedded ? "bg-slate-50/90 dark:bg-blue-900/70" : "bg-white dark:bg-blue-800"
      }`}
    >
      {/* Left typography & counter surface */}
      <div className="sm:col-span-7 p-4 sm:p-6 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 mb-3">
            <span className="flex items-center gap-1.5">
              <span className="text-blue-600 dark:text-blue-400 font-semibold">{metric.index}</span>
              <span aria-hidden="true">·</span>
              <span>{metric.categoryNote}</span>
            </span>
          </div>

          <div className="flex items-baseline flex-wrap gap-x-1">
            <FramerCounterNumber
              value={metric.value}
              decimals={metric.decimals ?? 0}
              active={inView}
              reducedMotion={reducedMotion}
              testId={`at-a-glance-value-${metric.id}`}
              className="font-display font-bold text-3xl sm:text-4xl font-mono tabular-nums tracking-tight text-slate-950 dark:text-white leading-none"
            />
            <span className="font-display font-bold text-2xl sm:text-3xl font-mono text-blue-600 dark:text-blue-400">
              {metric.suffix}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 ml-1">
              {metric.unit}
            </span>
          </div>

          <h3 className="mt-2 font-display font-bold text-lg text-slate-950 dark:text-white leading-snug">
            {metric.title}
          </h3>
          <p className="mt-1 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
            {metric.detail}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
          <BenchmarkMeter
            fillRatio={metric.fillRatio}
            inView={inView}
            reducedMotion={reducedMotion}
            delay={0.14}
          />
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {metric.benchmark}
          </div>
        </div>
      </div>

      {/* Right full-bleed territorial imagery pane */}
      <div className="sm:col-span-5 relative min-h-[175px] sm:min-h-full overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={metric.imageKey}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0.45 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0.35 }}
            transition={{ duration: reducedMotion ? 0 : 0.35 }}
            className="w-full h-full"
          >
            <MetricPhoto
              imageKey={metric.imageKey}
              alt={metric.imageAlt}
              className="w-full h-full"
              imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          </motion.div>
        </AnimatePresence>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent"
        />
        <div className="absolute bottom-3 left-3.5 right-3.5 text-[11px] font-mono text-slate-200 truncate">
          {metric.captureDatum}
        </div>
      </div>
    </motion.article>
  );
}

function PhotoEvidenceMetricCard({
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
    <motion.article
      data-testid={`at-a-glance-card-${metric.id}`}
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{
        duration: reducedMotion ? 0 : 0.45,
        delay: 0.08 + idx * 0.05,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`group rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 dark:hover:border-blue-400/50 transition-colors flex flex-col justify-between ${
        embedded ? "bg-slate-50/90 dark:bg-blue-900/70" : "bg-white dark:bg-blue-800"
      }`}
    >
      <div>
        {/* Editorial photo header */}
        <div className="relative h-36 sm:h-40 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={metric.imageKey}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0.45 }}
              animate={{ opacity: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0.35 }}
              transition={{ duration: reducedMotion ? 0 : 0.35 }}
              className="w-full h-full"
            >
              <MetricPhoto
                imageKey={metric.imageKey}
                alt={metric.imageAlt}
                className="w-full h-full"
                imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            </motion.div>
          </AnimatePresence>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent"
          />
          <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-200">
            <span className="font-semibold text-blue-300 shrink-0">{metric.index}</span>
            <span className="truncate text-right text-slate-200/95">{metric.captureDatum}</span>
          </div>
        </div>

        {/* Clean metric body */}
        <div className="p-4 sm:p-5">
          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate mb-2">
            {metric.categoryNote}
          </div>

          <div className="flex items-baseline flex-wrap gap-x-1">
            <FramerCounterNumber
              value={metric.value}
              decimals={metric.decimals ?? 0}
              active={inView}
              reducedMotion={reducedMotion}
              testId={`at-a-glance-value-${metric.id}`}
              className="font-display font-bold text-2xl sm:text-3xl font-mono tabular-nums tracking-tight text-slate-950 dark:text-white leading-none"
            />
            <span className="font-display font-bold text-xl sm:text-2xl font-mono text-blue-600 dark:text-blue-400">
              {metric.suffix}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 ml-0.5">
              {metric.unit}
            </span>
          </div>

          <h3 className="mt-2 font-display font-bold text-base text-slate-950 dark:text-white leading-snug">
            {metric.title}
          </h3>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {metric.detail}
          </p>
        </div>
      </div>

      <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
        <BenchmarkMeter
          fillRatio={metric.fillRatio}
          inView={inView}
          reducedMotion={reducedMotion}
          delay={0.18 + idx * 0.05}
        />
        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 leading-snug">
          {metric.benchmark}
        </div>
      </div>
    </motion.article>
  );
}

export default function AtAGlanceMetrics({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, REVEAL_VIEWPORT);
  const prefersReduced = Boolean(useReducedMotion());
  const [activeScope, setActiveScope] = useState<MetricScopeId>("all");

  const scopeData = getAtAGlanceScope(activeScope);
  const [leadMetric, wideMetric, cardThreeMetric, cardFourMetric] = scopeData.metrics;

  return (
    <section
      ref={sectionRef}
      id="at-a-glance"
      aria-label="GeoInformatics At a Glance operational metrics"
      className={`scroll-mt-24 relative overflow-x-clip ${
        embedded
          ? "rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-4 sm:p-6 md:p-10"
          : "py-12 md:py-24 bg-slate-50/70 dark:bg-blue-800/25 border-b border-slate-200 dark:border-slate-800/80 transition-colors duration-300"
      }`}
    >
      {!embedded && (
        <SectionParallaxBackdrop
          targetRef={sectionRef}
          variant="coordinate-wash"
          testId="at-a-glance-parallax-backdrop"
        />
      )}

      <ScrollSectionStage
        hairline={!embedded}
        depth={!embedded}
        className={embedded ? "relative z-10" : "relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"}
      >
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
            className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-blue-800 border border-slate-200 dark:border-slate-800 shrink-0"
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

        {/* Asymmetric Editorial Photographic Bento Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch"
        >
          {/* Left Focal Visual Anchor (6 cols) */}
          {leadMetric && (
            <div className="lg:col-span-6 flex flex-col">
              <ParallaxLayer
                targetRef={sectionRef}
                offset={-10}
                className="flex-1 flex flex-col"
              >
                <LeadVisualMetricCard
                  metric={leadMetric}
                  inView={inView}
                  reducedMotion={prefersReduced}
                />
              </ParallaxLayer>
            </div>
          )}

          {/* Right Stacked Evidence Bento (6 cols: 1 panoramic split + 2 photo cards) */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {wideMetric && (
              <WideSplitMetricCard
                metric={wideMetric}
                inView={inView}
                reducedMotion={prefersReduced}
                embedded={embedded}
              />
            )}
            {cardThreeMetric && (
              <PhotoEvidenceMetricCard
                metric={cardThreeMetric}
                idx={0}
                inView={inView}
                reducedMotion={prefersReduced}
                embedded={embedded}
              />
            )}
            {cardFourMetric && (
              <PhotoEvidenceMetricCard
                metric={cardFourMetric}
                idx={1}
                inView={inView}
                reducedMotion={prefersReduced}
                embedded={embedded}
              />
            )}
          </div>
        </div>

        {/* Photographic Regional Delivery Ledger */}
        <RevealBlock
          delay={0.08}
          className={`mt-4 sm:mt-6 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col xl:flex-row xl:items-stretch justify-between ${
            embedded ? "bg-slate-50/80 dark:bg-blue-900/60" : "bg-white dark:bg-blue-800"
          }`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeScope}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: prefersReduced ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800 flex-1"
            >
              {scopeData.regions.map((item) => (
                <Link
                  key={item.region}
                  to={`/projects?region=${encodeURIComponent(item.region)}`}
                  className="group p-3.5 sm:p-4 flex items-center gap-3.5 hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors min-w-0"
                >
                  <MetricPhoto
                    imageKey={item.imageKey}
                    alt={item.imageAlt}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg shrink-0"
                    imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="font-semibold text-slate-950 dark:text-white flex items-center gap-1.5 min-w-0">
                        <span>{item.region}</span>
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <span className="text-blue-600 dark:text-blue-400 tabular-nums truncate">
                          {item.mandates}
                        </span>
                      </span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors shrink-0"
                      />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug line-clamp-2">
                      {item.focus}
                    </p>
                    <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                      {item.coords}
                    </div>
                  </div>
                </Link>
              ))}
            </motion.div>
          </AnimatePresence>

          <div className="px-4 py-3.5 xl:px-5 xl:py-4 border-t xl:border-t-0 xl:border-l border-slate-200 dark:border-slate-800 flex items-center justify-between xl:justify-center bg-slate-50/50 dark:bg-blue-900/40 shrink-0">
            <Link
              to="/projects"
              className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-800 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-all active:scale-[0.98]"
            >
              <span>Explore Case Studies</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
        </RevealBlock>
      </ScrollSectionStage>
    </section>
  );
}
