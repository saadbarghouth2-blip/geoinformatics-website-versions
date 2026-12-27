import { useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Layers, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import {
  RevealBlock,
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
  const [activeIndex, setActiveIndex] = useState(0);
  const [comparisonMode, setComparisonMode] = useState<"automated" | "manual">("automated");
  const current = PIPELINE_PHASES[activeIndex];

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-12 md:py-24 bg-white dark:bg-slate-950 border-t border-slate-200/70 dark:border-slate-900 transition-colors duration-300"
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="coordinate-wash"
        intensity={0.85}
        testId="methodology-parallax-backdrop"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 lg:gap-6 mb-6 md:mb-12">
          <SectionHeader
            index="03"
            category="Engineering Methodology"
            title="Five-Stage Geospatial"
            highlight="Delivery Pipeline"
            description="Every engagement follows a traceable engineering workflow from geodetic field control to ISO-validated enterprise handover."
          />

          <div
            role="group"
            aria-label="Compare engineering workflow mode"
            className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0 self-start lg:self-auto"
          >
            <button
              type="button"
              onClick={() => setComparisonMode("automated")}
              className={`px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                comparisonMode === "automated"
                  ? "bg-white dark:bg-blue-600 text-slate-950 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Automated SDI Pipeline
            </button>
            <button
              type="button"
              onClick={() => setComparisonMode("manual")}
              className={`px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                comparisonMode === "manual"
                  ? "bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Conventional CAD Baseline
            </button>
          </div>
        </RevealBlock>

        {/* Horizontal Interactive Stepper (2-col compact mobile) */}
        <div
          role="tablist"
          aria-label="Engineering delivery stages"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-900/50 mb-4 sm:mb-6"
        >
          {PIPELINE_PHASES.map((phase, idx) => {
            const selected = idx === activeIndex;
            const isLast = idx === PIPELINE_PHASES.length - 1;
            return (
              <button
                key={phase.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveIndex(idx)}
                className={`text-left px-3 py-2.5 sm:px-5 sm:py-4 border-b lg:border-b-0 border-r border-slate-200 dark:border-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                  isLast ? "col-span-2 sm:col-span-1 border-b-0 lg:border-r-0" : ""
                } ${
                  selected
                    ? "bg-white dark:bg-slate-900 text-slate-950 dark:text-white"
                    : "text-slate-600 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-900/70"
                }`}
              >
                <div className="flex items-center justify-between text-[11px] sm:text-xs font-mono mb-1 sm:mb-1.5">
                  <span className={selected ? "text-blue-600 dark:text-blue-400 font-semibold" : "text-slate-400"}>
                    Stage {phase.index}
                  </span>
                  <span className="hidden sm:inline text-slate-400 dark:text-slate-500">{phase.leadTime}</span>
                </div>
                <div className="font-display font-semibold text-xs sm:text-sm leading-snug truncate">
                  {phase.shortTitle}
                </div>
                <div
                  className={`mt-1.5 sm:mt-3 h-0.5 transition-colors ${
                    selected ? "bg-blue-600 dark:bg-blue-400" : "bg-transparent"
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        {/* Synchronized Stage Specification Panel */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-4 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8"
            >
              <div className="lg:col-span-7 space-y-3.5 sm:space-y-5">
                <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                  Phase {current.index} · {current.leadTime}
                </div>
                <h3 className="font-display font-bold text-lg sm:text-2xl text-slate-950 dark:text-white">
                  {current.title}
                </h3>
                <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {current.summary}
                </p>

                <div className="pt-3 sm:pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 sm:mb-3">
                    Instrumentation &amp; Software Stack
                  </div>
                  <div className="flex flex-wrap gap-x-4 sm:gap-x-6 gap-y-1.5 sm:gap-y-2 text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                    {current.instruments.map((inst) => (
                      <div key={inst} className="flex items-center gap-1.5 sm:gap-2">
                        <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                        <span>{inst}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950/70">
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
                    {current.deliverables.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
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
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap shrink-0"
                  >
                    <span>Discuss Scope</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
