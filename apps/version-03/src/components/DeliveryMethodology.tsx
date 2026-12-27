import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { Check, Layers, ArrowRight, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import {
  EDITORIAL_EASE,
  computeStepTransitionDirection,
} from "../utils/motionChoreography";
import { useScrollStageSync } from "../hooks/useScrollStageSync";
import {
  RevealBlock,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
} from "./ScrollPrimitives";

interface PipelinePhase {
  index: string;
  id: string;
  title: string;
  shortTitle: string;
  leadTime: string;
  instruments: string[];
  qaGate: string;
  deliverables: string[];
  summary: string;
  benchmark: {
    automated: string;
    manual: string;
    metricLabel: string;
  };
}

const PIPELINE_PHASES: PipelinePhase[] = [
  {
    index: "01",
    id: "geodesy",
    title: "Geodetic Control & CORS Synchronization",
    shortTitle: "Geodetic Control",
    leadTime: "Weeks 01–02",
    instruments: ["Trimble R12i GNSS RTK/PPK", "CORS Base Stations", "Robotic Total Stations"],
    qaGate: "Horizontal RMSE <= 1.5 cm · Vertical RMSE <= 2.0 cm tied to local national datum",
    deliverables: ["Ground Control Network (GCP)", "CORS Calibration Report", "EPSG Datum Parameters"],
    summary:
      "Every engineering corridor and urban twin begins with traceable geodetic control anchored to national coordinate grids (ETM-Egypt, Ain el Abd, WGS 84 UTM), eliminating downstream projection drift.",
    benchmark: {
      metricLabel: "Control Fix Reliability",
      automated: "99.4% PPK Fix in Dense Urban Canyon",
      manual: "62% Single-Baseline RTK Fix",
    },
  },
  {
    index: "02",
    id: "capture",
    title: "Multi-Sensor Field & Orbital Acquisition",
    shortTitle: "Sensor Capture",
    leadTime: "Weeks 02–05",
    instruments: ["DJI Matrice 350 RTK + L2 LiDAR", "Multibeam Bathymetry", "Sentinel-2 & WorldView-3"],
    qaGate: "450+ pts/m² LiDAR pulse density · 80/75 photogrammetric overlap · zero cloud occlusion",
    deliverables: ["Raw Classified LAS/LAZ Clouds", "Multi-Spectral GeoTIFFs", "Hydrographic Soundings"],
    summary:
      "Simultaneous aerial LiDAR, terrestrial laser scanning, hydrographic sonar, and multi-spectral satellite tasking capture millimeter-grade terrain and sub-surface geometry in days instead of months.",
    benchmark: {
      metricLabel: "Corridor Acquisition Rate",
      automated: "15x Faster Corridor Coverage",
      manual: "Conventional Terrestrial Crews",
    },
  },
  {
    index: "03",
    id: "schema",
    title: "Enterprise Geodatabase & Schema Modeling",
    shortTitle: "Schema Modeling",
    leadTime: "Weeks 05–08",
    instruments: ["PostgreSQL / PostGIS", "ArcGIS Enterprise SDE", "Declarative Spatial Partitioning"],
    qaGate: "GiST / BRIN Spatial Indexing · Branch Versioning enabled · Referential domain constraints",
    deliverables: ["Partitioned Spatial Schema", "Utility Network Topology", "Automated ETL Jobs"],
    summary:
      "We normalize raw CAD and field surveys into versioned, high-concurrency PostGIS and ArcGIS Enterprise geodatabases engineered to serve millions of features without latency bottlenecks.",
    benchmark: {
      metricLabel: "100M+ Feature Query Speed",
      automated: "< 180 ms Partitioned Spatial Join",
      manual: "14–40 s Unindexed File Reads",
    },
  },
  {
    index: "04",
    id: "qaqc",
    title: "Automated GeoAI Extraction & ISO QA/QC",
    shortTitle: "GeoAI & QA/QC",
    leadTime: "Weeks 08–10",
    instruments: ["Python / ArcPy Automated Rules", "Mask R-CNN Feature Extraction", "ArcGIS Data Reviewer"],
    qaGate: "Zero topological gaps or overlaps · ISO 19115 & ISO 19157 schema validation score 100%",
    deliverables: ["Topology Audit Certificate", "AI Encroachment & LULC Masks", "Attribute Completeness Log"],
    summary:
      "Custom Python and Deep Learning scripts audit millions of vertices for dangles, slivers, and attribute violations while extracting buildings, roads, and vegetation health automatically.",
    benchmark: {
      metricLabel: "QA/QC Verification Throughput",
      automated: "Automated Nightly Batch Validation",
      manual: "Weeks of Manual CAD Inspection",
    },
  },
  {
    index: "05",
    id: "handover",
    title: "Cloud SDI Deployment & Knowledge Transfer",
    shortTitle: "SDI Handover",
    leadTime: "Weeks 10–12",
    instruments: ["Kubernetes / Docker Spatial Stack", "OGC WMS/WFS/3D Tiles", "Operations Dashboards"],
    qaGate: "Role-based SSO access · OGC interoperability verified · Executive & staff certification completed",
    deliverables: ["Production Web GIS Portal", "Operations Playbook & API Docs", "Certified Client Team"],
    summary:
      "We deploy containerized OGC services and real-time Operations Dashboards to your on-premise or cloud environment—then train your engineers directly on your live data.",
    benchmark: {
      metricLabel: "Cross-Departmental Efficiency",
      automated: "+40% Verified Operational Speed",
      manual: "Fragmented File Silos",
    },
  },
];

export default function DeliveryMethodology() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const prevIndexRef = useRef(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [comparisonMode, setComparisonMode] = useState<"automated" | "manual">("automated");

  const {
    activeIndex,
    overallProgress,
    isManualOverride,
    selectManual,
    resumeScrollSync,
  } = useScrollStageSync({
    targetRef: sectionRef,
    itemCount: PIPELINE_PHASES.length,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    if (prevIndexRef.current !== activeIndex) {
      setDirection(computeStepTransitionDirection(prevIndexRef.current, activeIndex));
      prevIndexRef.current = activeIndex;
    }
  }, [activeIndex]);

  const current = PIPELINE_PHASES[activeIndex];

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const conduitSpring = useSpring(scrollYProgress, {
    stiffness: 125,
    damping: 28,
    mass: 0.36,
  });

  const handleSelectStage = (idx: number) => {
    if (idx !== activeIndex) {
      setDirection(computeStepTransitionDirection(activeIndex, idx));
    }
    selectManual(idx);
  };

  return (
    <section
      ref={sectionRef}
      id="methodology"
      data-scroll-sync={isManualOverride ? "manual" : "scroll"}
      data-active-phase={current.id}
      className="scroll-mt-24 relative overflow-x-clip lg:min-h-[250vh] bg-white dark:bg-blue-900 border-t border-slate-200/70 dark:border-slate-900 transition-colors duration-300"
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="coordinate-wash"
        intensity={0.85}
        testId="methodology-parallax-backdrop"
      />
      <div className="lg:sticky lg:top-16 py-4 md:py-5">
        <ScrollSectionStage className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 lg:gap-5 mb-4 md:mb-6">
          <SectionHeader
            index="03"
            category="Engineering Methodology"
            title="Five-Stage Geospatial"
            highlight="Delivery Pipeline"
            description="Every engagement follows a traceable engineering workflow from geodetic field control to ISO-validated enterprise handover."
          />

          <RevealBlock variant="right" delay={0.08} className="flex flex-wrap items-center gap-3">
            {isManualOverride ? (
              <button
                type="button"
                onClick={resumeScrollSync}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-blue-500/50 bg-blue-500/10 text-xs font-mono text-blue-700 dark:text-cyan-300 hover:bg-blue-500/20 transition-colors"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Resume Scroll Sync</span>
              </button>
            ) : (
              <span className="text-xs font-mono text-blue-600 dark:text-cyan-400 tabular-nums">
                Scroll Auto · {Math.round(overallProgress * 100)}%
              </span>
            )}
            <div
              role="group"
              aria-label="Compare engineering workflow mode"
              className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-blue-800 border border-slate-200 dark:border-slate-800 shrink-0 self-start lg:self-auto"
            >
              {(
                [
                  { id: "automated", label: "Automated SDI Pipeline" },
                  { id: "manual", label: "Conventional CAD Baseline" },
                ] as const
              ).map((mode) => {
                const selected = comparisonMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setComparisonMode(mode.id)}
                    className={`relative px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      selected
                        ? "text-slate-950 dark:text-white"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="methodology-mode-pill"
                        aria-hidden="true"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 440, damping: 34 }
                        }
                        className={`absolute inset-0 rounded-md shadow-sm ${
                          mode.id === "automated"
                            ? "bg-white dark:bg-blue-600"
                            : "bg-white dark:bg-slate-800"
                        }`}
                      />
                    )}
                    <span className="relative z-10">{mode.label}</span>
                  </button>
                );
              })}
            </div>
          </RevealBlock>
        </div>

        {/* Horizontal Interactive Stepper */}
        <div className="relative mb-4 sm:mb-6">
          <div
            aria-hidden="true"
            className="hidden lg:block relative h-[2px] w-full bg-slate-200 dark:bg-slate-800 rounded-t-xl overflow-hidden"
          >
            <motion.div
              style={prefersReduced ? { scaleX: 1 } : { scaleX: conduitSpring }}
              className="h-full w-full origin-left bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-400"
            />
          </div>

          <div
            role="tablist"
            aria-label="Engineering delivery stages"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border border-slate-200 dark:border-slate-800 lg:border-t-0 rounded-xl lg:rounded-t-none overflow-hidden bg-slate-50 dark:bg-blue-800/50"
          >
            {PIPELINE_PHASES.map((phase, idx) => {
              const selected = idx === activeIndex;
              const passed = idx < activeIndex;
              const completed = idx <= activeIndex;
              const isLast = idx === PIPELINE_PHASES.length - 1;
              return (
                <button
                  key={phase.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => handleSelectStage(idx)}
                  className={`relative text-left px-3 py-2.5 sm:px-4 sm:py-3.5 border-b lg:border-b-0 border-r border-slate-200 dark:border-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                    isLast ? "col-span-2 sm:col-span-1 border-b-0 lg:border-r-0" : ""
                  } ${
                    selected
                      ? "bg-white dark:bg-blue-800 text-slate-950 dark:text-white"
                      : passed
                      ? "bg-emerald-50/35 dark:bg-blue-800/60 text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-blue-800/80"
                      : "text-slate-600 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-blue-800/70"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] sm:text-xs font-mono mb-1">
                    <span
                      className={`inline-flex items-center gap-1 ${
                        selected
                          ? "text-blue-600 dark:text-blue-400 font-semibold"
                          : completed
                          ? "text-emerald-600 dark:text-emerald-400 font-medium"
                          : "text-slate-400"
                      }`}
                    >
                      {passed && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
                      Stage {phase.index}
                    </span>
                    <span className="hidden sm:inline text-slate-400 dark:text-slate-500 tabular-nums">
                      {phase.leadTime}
                    </span>
                  </div>
                  <div className="font-display font-semibold text-xs sm:text-sm leading-snug truncate">
                    {phase.shortTitle}
                  </div>
                  <div
                    className={`hidden sm:block mt-0.5 text-[10px] font-mono truncate ${
                      selected
                        ? "text-blue-600/90 dark:text-cyan-300/90"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {phase.instruments[0]}
                  </div>
                  <div className="mt-1.5 sm:mt-2.5 h-0.5 relative bg-slate-200/70 dark:bg-slate-800/70 rounded-full overflow-hidden" aria-hidden="true">
                    {passed && !selected && (
                      <div className="absolute inset-0 bg-emerald-500/70 rounded-full" />
                    )}
                    {selected && (
                      <motion.div
                        layoutId="methodology-phase-bar"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 420, damping: 34 }
                        }
                        className="absolute inset-0 bg-blue-600 dark:bg-blue-400 rounded-full"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Synchronized Stage Specification Panel */}
        <div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-blue-800/70 p-4 md:p-6 overflow-hidden">
            <motion.div
              key={current.id}
              custom={direction}
              initial={
                prefersReduced
                  ? { opacity: 1 }
                  : { opacity: 0.72, x: direction * 12 }
              }
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.28, ease: EDITORIAL_EASE }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6"
            >
              <div className="lg:col-span-7 space-y-3.5 sm:space-y-5">
                <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                  Phase {current.index} · {current.leadTime}
                </div>
                <h3 className="font-display font-bold text-lg sm:text-2xl text-slate-950 dark:text-white leading-snug">
                  {current.title}
                </h3>
                <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-[1.68] max-w-[60ch]">
                  {current.summary}
                </p>

                <div className="pt-3 sm:pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="font-display text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-slate-200 mb-2 sm:mb-3">
                    Instrumentation &amp; Software Stack
                  </div>
                  <div className="flex flex-wrap gap-x-4 sm:gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                    {current.instruments.map((inst) => (
                      <div key={inst} className="flex items-center gap-1.5 sm:gap-2">
                        <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                        <span>{inst}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-blue-900/70">
                <div className="p-3.5 sm:p-5 space-y-1 sm:space-y-1.5">
                  <div className="text-[11px] sm:text-xs font-mono text-slate-500 dark:text-slate-400">
                    QA/QC Acceptance Gate
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                    {current.qaGate}
                  </div>
                </div>

                <div className="p-3.5 sm:p-5 space-y-2">
                  <div className="text-[11px] sm:text-xs font-mono text-slate-500 dark:text-slate-400">
                    Client Deliverables
                  </div>
                  <ul className="space-y-1.5 sm:space-y-2">
                    {current.deliverables.map((item, dIdx) => (
                      <motion.li
                        key={item}
                        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: prefersReduced ? 0 : 0.22,
                          delay: prefersReduced ? 0 : dIdx * 0.04,
                          ease: EDITORIAL_EASE,
                        }}
                        className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                      >
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 sm:p-5 flex items-center justify-between gap-3 sm:gap-4">
                  <div>
                    <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                      {current.benchmark.metricLabel}
                    </div>
                    <div className="text-xs sm:text-sm font-mono font-semibold text-blue-600 dark:text-blue-400 mt-0.5">
                      {comparisonMode === "automated"
                        ? current.benchmark.automated
                        : current.benchmark.manual}
                    </div>
                  </div>
                  <Link
                    to="/contact"
                    className="group inline-flex items-center gap-1.5 text-xs font-medium text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap shrink-0"
                  >
                    <span>Discuss Scope</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </motion.div>
        </div>
        </div>
        </ScrollSectionStage>
      </div>
    </section>
  );
}
