import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowDown, ArrowRight, Sliders } from "lucide-react";
import { PROJECTS } from "../data/companyData";
import { INDUSTRY_SOLUTIONS } from "../data/solutionsData";
import { buildSectorDeploymentEstimate, SectorCadence } from "../utils/pageInteractiveHelpers";
import { getIndustryChapterSpec } from "../utils/deepPageHelpers";
import { buildIndustryBenchmarkMatrix } from "../utils/platformPageHelpers";
import { motion } from "motion/react";
import IndustrySectorChapter from "../components/IndustrySectorChapter";
import { IndustriesStrataStage } from "../components/scrollytelling/EngineeringFieldScrollyStages";
import {
  PageScrollRail,
  RevealBlock,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
  useScrollActiveStep,
} from "../components/ScrollPrimitives";

export default function IndustriesPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const estimatorRef = useRef<HTMLDivElement>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [estimatorSectorId, setEstimatorSectorId] = useState<string>(() => {
    const q = searchParams.get("sector");
    return INDUSTRY_SOLUTIONS.some((i) => i.id === q)
      ? (q as string)
      : INDUSTRY_SOLUTIONS[0].id;
  });
  const [areaKm2, setAreaKm2] = useState<number>(350);
  const [cadence, setCadence] = useState<SectorCadence>("weekly-uav");

  const sectorStepIds = useMemo(
    () => INDUSTRY_SOLUTIONS.map((ind) => `sector-${ind.id}`),
    []
  );
  const activeChapterDomId = useScrollActiveStep(sectorStepIds, sectorStepIds[0]);

  const scrollChapters = useMemo(
    () => [
      ...INDUSTRY_SOLUTIONS.map((ind) => ({
        id: `sector-${ind.id}`,
        index: ind.index,
        label: ind.name,
      })),
      { id: "sector-estimator", index: "07", label: "Estimator" },
      { id: "sector-matrix", index: "08", label: "Matrix" },
    ],
    []
  );

  useEffect(() => {
    const q = searchParams.get("sector");
    if (q && INDUSTRY_SOLUTIONS.some((i) => i.id === q)) {
      setEstimatorSectorId(q);
      const timer = window.setTimeout(() => {
        const target = document.getElementById(`sector-${q}`);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [searchParams]);

  const jumpToSector = (id: string) => {
    setEstimatorSectorId(id);
    setSearchParams({ sector: id }, { replace: true });
    const target = document.getElementById(`sector-${id}`);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectForEstimator = (sectorId: string) => {
    setEstimatorSectorId(sectorId);
    estimatorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const estimatorSector =
    INDUSTRY_SOLUTIONS.find((i) => i.id === estimatorSectorId) || INDUSTRY_SOLUTIONS[0];
  const sectorEstimate = useMemo(
    () => buildSectorDeploymentEstimate(estimatorSectorId, areaKm2, cadence),
    [estimatorSectorId, areaKm2, cadence]
  );
  const benchmarkRows = useMemo(
    () => buildIndustryBenchmarkMatrix(INDUSTRY_SOLUTIONS),
    []
  );

  return (
    <section className="relative bg-slate-50 dark:bg-blue-900 min-h-screen transition-colors duration-300">
      <PageScrollRail
        chapters={scrollChapters}
        ariaLabel="Industry vertical scroll chapters"
      />

      {/* Editorial Top Stage — No Horizontal Pill Bar */}
      <div
        ref={heroRef}
        className="relative overflow-hidden pt-20 md:pt-32 pb-12 md:pb-16"
      >
        <SectionParallaxBackdrop
          targetRef={heroRef}
          variant="meridian"
          testId="industries-page-parallax-backdrop"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
            <SectionHeader
              index="03"
              category="Industry Verticals"
              title="Spatial Solutions Tailored to"
              highlight="Critical Sectors"
              description="Domain-specific GIS architectures, remote sensing workflows, and COTS platform deployments engineered for regional infrastructure, energy, agriculture, security, and governance."
            />
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <a
                href="#sector-oil-gas"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap"
              >
                <span>Scroll 6 Vertical Chapters</span>
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </a>
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
              >
                <span>Browse Full Project Portfolio</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Unboxed Sector Portfolio Summary Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 divide-x divide-y lg:divide-y-0 divide-slate-200 dark:divide-slate-800 overflow-hidden">
            {[
              { label: "Vertical Disciplines", value: "06 Sectors", note: "Energy · Grid · Agri · Safety · Gov · Transit" },
              { label: "Smart Urban Programs", value: "45+ Cities", note: "NUCA, Ministries & Regional Authorities" },
              { label: "Corridor & EO Scale", value: "900+ km / 1.8M ha", note: "CORS RTK · UAV LiDAR · Sentinel-1/2" },
              { label: "Compliance Baseline", value: "ISO 19115 / LADM", note: "PODS · ASPRS Class I · IHO S-44" },
            ].map((item) => (
              <div key={item.label} className="p-4 sm:p-5">
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {item.label}
                </div>
                <div className="font-mono font-bold text-base sm:text-lg text-blue-600 dark:text-blue-400 mt-1 tabular-nums">
                  {item.value}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-snug">
                  {item.note}
                </div>
              </div>
            ))}
          </div>
          {/* Sector Quick-Jump Scroll Index Bar */}
          <div className="pt-2 flex flex-wrap items-center gap-2 border-t border-slate-200 dark:border-slate-800">
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 mr-1">
              Jump to Chapter:
            </span>
            {INDUSTRY_SOLUTIONS.map((sec) => {
              const isInView = activeChapterDomId === `sector-${sec.id}`;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => jumpToSector(sec.id)}
                  className={`relative px-2.5 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-colors ${
                    isInView
                      ? "text-white"
                      : "bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-500/50"
                  }`}
                >
                  {isInView && (
                    <motion.span
                      layoutId="industries-active-jump"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-blue-600"
                    />
                  )}
                  <span className="relative z-10">{sec.name.split(" ")[0]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pinned 3-Act Vertical Twin & Subsurface Stratum Separation Cinema */}
      <IndustriesStrataStage />

      {/* 6 Distinct Vertical Scroll-Down Architectural Chapters */}
      <div>
        {INDUSTRY_SOLUTIONS.map((sector) => {
          const spec = getIndustryChapterSpec(sector.id);
          const relatedProjects = PROJECTS.filter((p) =>
            sector.relatedProjectIds.includes(p.id)
          );
          return (
            <IndustrySectorChapter
              key={sector.id}
              sector={sector}
              spec={spec}
              relatedProjects={relatedProjects}
              onSelectForEstimator={handleSelectForEstimator}
            />
          );
        })}
      </div>

      {/* Interactive Deployment Estimator + Cross-Sector Reference Matrix */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10 sm:space-y-14">
        <div id="sector-estimator" ref={estimatorRef} className="scroll-mt-24">
          <ScrollSectionStage hairline depth>
            <RevealBlock className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-5 sm:p-7 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                    <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>07 · Interactive Deployment Estimator</span>
                  </div>
                  <h2 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-0.5">
                    Configure Sector Area &amp; Observation Cadence ({estimatorSector.name})
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor="estimator-sector-select" className="sr-only">
                    Select sector for rollout estimate
                  </label>
                  <select
                    id="estimator-sector-select"
                    value={estimatorSectorId}
                    onChange={(e) => setEstimatorSectorId(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                  >
                    {INDUSTRY_SOLUTIONS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>

                  <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-900 border border-slate-200 dark:border-slate-800">
                    {(
                      [
                        { id: "monthly-eo", label: "Monthly EO" },
                        { id: "weekly-uav", label: "Weekly UAV" },
                        { id: "realtime-iot", label: "1 Hz Live Twin" },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setCadence(item.id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                          cadence === item.id
                            ? "bg-blue-600 text-white"
                            : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                <div className="lg:col-span-5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <label
                      htmlFor="sector-area-slider"
                      className="text-slate-600 dark:text-slate-300"
                    >
                      Target Geographic Coverage
                    </label>
                    <span className="font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                      {areaKm2} km²
                    </span>
                  </div>
                  <input
                    id="sector-area-slider"
                    type="range"
                    min={25}
                    max={1500}
                    step={25}
                    value={areaKm2}
                    onChange={(e) => setAreaKm2(Number(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-400">
                    <span>25 km² Site</span>
                    <span>500 km² Corridor</span>
                    <span>1,500 km² Regional</span>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      Delivery Window
                    </div>
                    <div className="font-mono font-bold text-sm text-blue-600 dark:text-blue-400 mt-0.5 tabular-nums">
                      {sectorEstimate.deliveryWeeks}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      Squad Size
                    </div>
                    <div className="font-mono font-bold text-xs sm:text-sm text-slate-950 dark:text-white mt-0.5">
                      {sectorEstimate.fieldCrewSize}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      Refresh Rate
                    </div>
                    <div className="font-mono font-bold text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 mt-0.5">
                      {sectorEstimate.refreshRate}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      QA Benchmark
                    </div>
                    <div className="font-mono text-[11px] text-slate-800 dark:text-slate-200 mt-0.5 leading-snug">
                      {sectorEstimate.qaAccuracyTarget}
                    </div>
                  </div>
                </div>
              </div>
            </RevealBlock>
          </ScrollSectionStage>
        </div>

        {/* Cross-Sector Reference Matrix */}
        <div id="sector-matrix" className="scroll-mt-24">
          <ScrollSectionStage hairline depth>
            <RevealBlock className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                    08 · Cross-Sector Reference Matrix · Click Any Sector to Jump
                  </div>
                  <h3 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-0.5">
                    Spatial Standards, Cadence &amp; Operational ROI by Vertical
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {benchmarkRows.length} Verticals Indexed
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      <th className="py-3 px-5 font-semibold">Sector Vertical</th>
                      <th className="py-3 px-5 font-semibold">Core Stack</th>
                      <th className="py-3 px-5 font-semibold">Compliance / Datum</th>
                      <th className="py-3 px-5 font-semibold">Deployment Cadence</th>
                      <th className="py-3 px-5 font-semibold">Key Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {benchmarkRows.map((row) => {
                      const isActiveRow = row.sectorId === estimatorSectorId;
                      return (
                        <tr
                          key={row.sectorId}
                          className={
                            isActiveRow
                              ? "bg-blue-50/70 dark:bg-blue-950/30"
                              : "hover:bg-slate-50 dark:hover:bg-blue-900/50 transition-colors"
                          }
                        >
                          <td className="py-3.5 px-5">
                            <button
                              type="button"
                              onClick={() => jumpToSector(row.sectorId)}
                              className={`text-left font-display font-semibold hover:underline ${
                                isActiveRow
                                  ? "text-blue-600 dark:text-blue-400"
                                  : "text-slate-950 dark:text-white"
                              }`}
                            >
                              {row.name}
                            </button>
                          </td>
                          <td className="py-3.5 px-5 font-mono text-xs text-slate-700 dark:text-slate-300">
                            {row.primarySensor}
                          </td>
                          <td className="py-3.5 px-5 font-mono text-xs text-slate-600 dark:text-slate-400">
                            {row.targetDatum}
                          </td>
                          <td className="py-3.5 px-5 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {row.updateCadence}
                          </td>
                          <td className="py-3.5 px-5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                            {row.impactMetric}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </RevealBlock>
          </ScrollSectionStage>
        </div>
      </div>
    </section>
  );
}
