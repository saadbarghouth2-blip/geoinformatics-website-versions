import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  Cpu,
  LayoutGrid,
  Layers,
  Search,
  ShieldCheck,
  Table2,
  X,
} from "lucide-react";
import { SERVICES, ServiceItem } from "../data/companyData";
import {
  PipelineEngineTarget,
  PipelineSensorInput,
  SERVICE_LIFECYCLE_GATES,
  buildDeliveryPipelineSpec,
} from "../utils/deepPageHelpers";
import {
  SERVICE_SUB_TRACKS,
  ServiceSubTrackId,
  filterAndSearchServices,
  getServiceTechnicalProfile,
  groupServicesIntoSubTracks,
} from "../utils/serviceCatalogHelpers";
import SpatialSatelliteInspector from "../components/SpatialSatelliteInspector";
import RemoteSensingCatalog from "../components/RemoteSensingCatalog";
import RemoteSensingTimelineMap from "../components/RemoteSensingTimelineMap";
import ModalPortal from "../components/ModalPortal";
import ServiceCapabilityWorkbench from "../components/services/ServiceCapabilityWorkbench";
import ServiceCatalogCard from "../components/services/ServiceCatalogCard";
import ServiceComparisonMatrixDrawer from "../components/services/ServiceComparisonMatrixDrawer";
import { ServicesAcquisitionStage } from "../components/scrollytelling/EngineeringFieldScrollyStages";
import {
  PageScrollRail,
  RevealBlock,
  ScrollScrubBar,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
} from "../components/ScrollPrimitives";

const SERVICE_FILTERS = ["All", "GIS & Engineering", "Remote Sensing & EO"] as const;
const SUB_TRACK_FILTERS: { id: "all" | ServiceSubTrackId; label: string }[] = [
  { id: "all", label: "All Practice Tracks" },
  { id: "sdi-platforms", label: "Track A · SDI & Spatial Apps" },
  { id: "geodesy-twins", label: "Track B · Utilities, LiDAR & Twins" },
  { id: "orbital-geoai", label: "Track C · Orbital EO & GeoAI" },
];
const DEFAULT_COMPARE_IDS = ["digital-twins", "drone-mapping", "geo-ai"];

export default function ServicesPage() {
  const navigate = useNavigate();
  const openService = (service: ServiceItem) => navigate(`/services/${service.id}`);
  const catalogRef = useRef<HTMLDivElement>(null);
  const trackRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState<string>("All");
  const [subTrackFilter, setSubTrackFilter] = useState<"all" | ServiceSubTrackId>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewMode, setViewMode] = useState<"tracks" | "matrix">("tracks");

  const [workbenchServiceId, setWorkbenchServiceId] = useState<string>(SERVICES[0].id);
  const [selected, setSelected] = useState<ServiceItem | null>(null);
  const [hoveredServiceId, setHoveredServiceId] = useState<string | null>(null);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>(DEFAULT_COMPARE_IDS);

  const [activeGateStep, setActiveGateStep] = useState<string>(
    SERVICE_LIFECYCLE_GATES[0].step
  );
  const [pipelineSensor, setPipelineSensor] =
    useState<PipelineSensorInput>("uav-lidar");
  const [pipelineTarget, setPipelineTarget] =
    useState<PipelineEngineTarget>("postgis-ogc");
  const prefersReducedMotion = Boolean(useReducedMotion());

  const pipelineSpec = buildDeliveryPipelineSpec(pipelineSensor, pipelineTarget);
  const activeGate =
    SERVICE_LIFECYCLE_GATES.find((g) => g.step === activeGateStep) ||
    SERVICE_LIFECYCLE_GATES[0];

  const scrollChapters = useMemo(
    () => [
      { id: "services-workbench", index: "01", label: "Workbench" },
      { id: "services-catalog", index: "02", label: "Practice Tracks" },
      { id: "services-compare", index: "03", label: "Compare Matrix" },
      { id: "services-gates", index: "04", label: "QA Gates" },
      { id: "services-simulator", index: "05", label: "Pipeline Sim" },
      { id: "services-eo-atlas", index: "06", label: "RS 13-Module" },
      { id: "services-timeline", index: "07", label: "Epoch Slider" },
      { id: "services-inspector", index: "08", label: "Spectral Lab" },
    ],
    []
  );

  useEffect(() => {
    const focus = searchParams.get("focus");
    if (focus) {
      const match = SERVICES.find((s) => s.id === focus);
      if (match) {
        navigate(`/services/${match.id}`, { replace: true });
        return;
      }
    }
    const catParam = searchParams.get("category");
    if (
      catParam &&
      SERVICE_FILTERS.includes(catParam as (typeof SERVICE_FILTERS)[number])
    ) {
      setCategory(catParam);
    }
  }, [searchParams, navigate]);

  const closeModal = () => {
    setSelected(null);
    if (searchParams.has("focus")) {
      searchParams.delete("focus");
      setSearchParams(searchParams, { replace: true });
    }
  };

  const visibleServices = useMemo(
    () => filterAndSearchServices(SERVICES, category, searchQuery, subTrackFilter),
    [category, searchQuery, subTrackFilter]
  );

  useEffect(() => {
    if (
      visibleServices.length > 0 &&
      !visibleServices.some((s) => s.id === workbenchServiceId)
    ) {
      setWorkbenchServiceId(visibleServices[0].id);
    }
  }, [visibleServices, workbenchServiceId]);

  const subTrackGroups = useMemo(
    () => groupServicesIntoSubTracks(visibleServices),
    [visibleServices]
  );

  const toggleCompareService = (serviceId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(serviceId)) {
        return prev.filter((id) => id !== serviceId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), serviceId];
      }
      return [...prev, serviceId];
    });
  };

  const resetAllFilters = () => {
    setCategory("All");
    setSubTrackFilter("all");
    setSearchQuery("");
  };

  const selectedProfile = selected
    ? getServiceTechnicalProfile(selected.id)
    : null;

  return (
    <section className="relative bg-slate-50 dark:bg-blue-900 min-h-screen transition-colors duration-300">
      <PageScrollRail
        chapters={scrollChapters}
        ariaLabel="Services page section navigation"
      />

      {/* 01 · Hero, Command Filter Toolbar & Live Interactive Capability Workbench */}
      <div
        ref={catalogRef}
        className="relative overflow-x-clip pt-20 md:pt-28 pb-10 md:pb-14"
      >
        <SectionParallaxBackdrop
          targetRef={catalogRef}
          variant="topographic"
          testId="services-page-parallax-backdrop"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 md:space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
            <SectionHeader
              index="01"
              category="Spatial Engineering Directory"
              title="Structured GIS,"
              highlight="LiDAR & Earth Observation"
              description="Explore 12 production engineering practices organized across enterprise SDI platforms, utility & 3D twins, and orbital GeoAI pipelines—complete with calibrated accuracy tolerances, deliverables, and interactive comparison."
            />

            <div
              role="tablist"
              aria-label="Filter services by discipline"
              className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 shrink-0 self-start lg:self-auto"
            >
              {SERVICE_FILTERS.map((tab) => {
                const isSelected = category === tab;
                return (
                  <button
                    key={tab}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    onClick={() => setCategory(tab)}
                    className={`relative px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      isSelected
                        ? "text-white"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="service-filter-tab"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-blue-600 -z-0"
                      />
                    )}
                    <span className="relative z-10">{tab}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Service Engineering Standards Ledger */}
          <div className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 divide-x divide-y lg:divide-y-0 divide-slate-200 dark:divide-slate-800 overflow-hidden">
            {[
              {
                label: "Disciplines Matched",
                value: `${visibleServices.length} of ${SERVICES.length} Practices`,
                detail: "3 Integrated Practice Tracks",
              },
              {
                label: "Spatial Tolerance",
                value: "±1.5 cm RTK",
                detail: "CORS geodetic & ASPRS Class I",
              },
              {
                label: "Governance Audit",
                value: "ISO 19115 / 19157",
                detail: "Automated topology validation",
              },
              {
                label: "Radar & Optical EO",
                value: "30 cm – SAR",
                detail: "WorldView-3, Pleiades & Sentinel-1",
              },
            ].map((stat) => (
              <div key={stat.label} className="p-3.5 sm:p-4">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                  {stat.label}
                </div>
                <div className="font-mono font-bold text-sm sm:text-base text-blue-600 dark:text-blue-400 mt-0.5 tabular-nums">
                  {stat.value}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                  {stat.detail}
                </div>
              </div>
            ))}
          </div>

          {/* Search + Practice Track Selector + View Switcher Bar */}
          <div className="p-3 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 flex flex-col xl:flex-row xl:items-center justify-between gap-3 shadow-sm">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search stack, sensor, or deliverable..."
                  aria-label="Search engineering services"
                  className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-blue-900 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear service search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {SUB_TRACK_FILTERS.map((tr) => {
                  const active = subTrackFilter === tr.id;
                  return (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => setSubTrackFilter(tr.id)}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? "border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-cyan-300"
                          : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-500/40"
                      }`}
                    >
                      {tr.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 w-full xl:w-auto">
              <div
                role="group"
                aria-label="Switch catalog layout mode"
                className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-900 border border-slate-200 dark:border-slate-800"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("tracks")}
                  aria-pressed={viewMode === "tracks"}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    viewMode === "tracks"
                      ? "bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Track Cards</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("matrix")}
                  aria-pressed={viewMode === "matrix"}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    viewMode === "matrix"
                      ? "bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Spec Matrix</span>
                </button>
              </div>
            </div>
          </div>

          {/* Live Split 12-Service Capability Workbench */}
          {visibleServices.length > 0 ? (
            <ServiceCapabilityWorkbench
              services={visibleServices}
              activeServiceId={workbenchServiceId}
              onSelectService={setWorkbenchServiceId}
              compareIds={compareIds}
              onToggleCompare={toggleCompareService}
              onInspectBrief={openService}
            />
          ) : (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-10 text-center space-y-3">
              <div className="text-sm font-medium text-slate-900 dark:text-white">
                No engineering practice lines match “{searchQuery}” under the selected track filters.
              </div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors"
              >
                <span>Reset All Service Filters</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 02 · Structured 3-Track Catalog & Comparison Matrix */}
      <div
        id="services-catalog"
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 md:pb-16 scroll-mt-24 space-y-12 sm:space-y-16"
      >
        {visibleServices.length > 0 && viewMode === "tracks" && (
          <div className="space-y-12 sm:space-y-16">
            {subTrackGroups.map((group) => (
              <div
                key={group.meta.id}
                ref={(el) => {
                  trackRefs.current[group.meta.id] = el;
                }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
              >
                <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-3">
                  <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                    {group.meta.code}
                  </div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-950 dark:text-white leading-snug [text-wrap:balance]">
                    {group.meta.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {group.meta.subtitle}
                  </p>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {group.meta.accentNote}
                  </div>
                  <div className="pt-2 space-y-2 border-t border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>{group.items.length} Active Practices</span>
                      <span>Track Progress</span>
                    </div>
                    <ScrollScrubBar
                      targetRef={{
                        current: trackRefs.current[group.meta.id] ?? null,
                      }}
                    />
                  </div>
                </div>

                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 items-start">
                  {group.items.map((service, idx) => (
                    <ServiceCatalogCard
                      key={service.id}
                      service={service}
                      idx={idx}
                      isHovered={hoveredServiceId === service.id}
                      isExpanded={expandedCardId === service.id}
                      isCompared={compareIds.includes(service.id)}
                      onHoverChange={(hovered) =>
                        setHoveredServiceId((curr) =>
                          hovered ? service.id : curr === service.id ? null : curr
                        )
                      }
                      onToggleExpand={() =>
                        setExpandedCardId((prev) =>
                          prev === service.id ? null : service.id
                        )
                      }
                      onToggleCompare={() => toggleCompareService(service.id)}
                      onInspectBrief={() => openService(service)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {visibleServices.length > 0 && viewMode === "matrix" && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/75 dark:bg-blue-900/60">
              <div>
                <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                  Compact Technical Specification Matrix
                </div>
                <h2 className="font-display font-bold text-base sm:text-lg text-slate-950 dark:text-white">
                  All {visibleServices.length} Matched Disciplines at a Glance
                </h2>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-slate-50/40 dark:bg-blue-900/30">
                    <th className="py-3.5 px-4">Service Line</th>
                    <th className="py-3.5 px-4">Track</th>
                    <th className="py-3.5 px-4">Tolerance &amp; KPI</th>
                    <th className="py-3.5 px-4">Cadence</th>
                    <th className="py-3.5 px-4">Core Deliverables</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                  {visibleServices.map((svc, idx) => {
                    const prof = getServiceTechnicalProfile(svc.id);
                    const trackMeta = SERVICE_SUB_TRACKS.find(
                      (t) => t.id === prof.subTrackId
                    );
                    const compared = compareIds.includes(svc.id);
                    return (
                      <motion.tr
                        key={svc.id}
                        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.16, delay: Math.min(idx * 0.025, 0.2) }}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/35 transition-colors"
                      >
                        <td className="py-3.5 px-4 align-top">
                          <div className="font-mono text-[11px] text-blue-600 dark:text-cyan-400">
                            {svc.index} · {svc.category}
                          </div>
                          <div className="font-display font-bold text-sm text-slate-950 dark:text-white mt-0.5">
                            {svc.title}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 align-top">
                          {trackMeta?.code.split("·")[0].trim()}
                        </td>
                        <td className="py-3.5 px-4 align-top tabular-nums">
                          <div className="font-mono font-semibold text-blue-700 dark:text-cyan-300">
                            {prof.leadKpiValue} · {prof.leadKpiLabel}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {prof.tolerance}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-slate-200 align-top tabular-nums">
                          {prof.deliveryCadence}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300 align-top max-w-xs">
                          {prof.deliverableFormats.join(" · ")}
                        </td>
                        <td className="py-3.5 px-4 align-top text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => toggleCompareService(svc.id)}
                            className={`px-2.5 py-1 rounded border text-[11px] font-mono ${
                              compared
                                ? "border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-cyan-300"
                                : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                            }`}
                          >
                            {compared ? "In Matrix" : "+ Compare"}
                          </button>
                          <button
                            type="button"
                            onClick={() => openService(svc)}
                            className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-medium"
                          >
                            Brief
                          </button>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Interactive Side-by-Side Comparison Matrix */}
        <ServiceComparisonMatrixDrawer
          allServices={SERVICES}
          selectedIds={compareIds}
          onRemoveService={(id) =>
            setCompareIds((prev) => prev.filter((item) => item !== id))
          }
          onResetStarter={() => setCompareIds(DEFAULT_COMPARE_IDS)}
          onInspectBrief={openService}
        />
      </div>

      {/* Pinned 3-Act Geodesy-to-QA Field Pipeline Cinema (Positioned after catalog discovery) */}
      <ServicesAcquisitionStage />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 md:pt-16">
        {/* 04 · Four-Gate Spatial Delivery Protocol */}
        <div id="services-gates" className="scroll-mt-24">
          <ScrollSectionStage hairline depth>
            <RevealBlock className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden">
              <div className="p-5 sm:p-7 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>04 · Engineering Delivery Protocol</span>
                  </div>
                  <h2 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-0.5">
                    Four-Gate Quality Assurance From GNSS Field Control to Cloud Cutover
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 self-start lg:self-auto">
                  {SERVICE_LIFECYCLE_GATES.map((gate) => {
                    const isActive = gate.step === activeGate.step;
                    return (
                      <button
                        key={gate.step}
                        type="button"
                        onClick={() => setActiveGateStep(gate.step)}
                        className={`px-3 py-1.5 rounded-md text-xs font-mono whitespace-nowrap transition-colors ${
                          isActive
                            ? "bg-blue-600 text-white"
                            : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                        }`}
                      >
                        Gate {gate.step}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SERVICE_LIFECYCLE_GATES.map((gate) => {
                    const isActive = gate.step === activeGate.step;
                    return (
                      <button
                        key={gate.step}
                        type="button"
                        onClick={() => setActiveGateStep(gate.step)}
                        className={`text-left p-4 rounded-xl border transition-all ${
                          isActive
                            ? "border-blue-500 bg-blue-50/60 dark:bg-blue-950/30"
                            : "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-blue-900/60 hover:border-blue-500/40"
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="text-blue-600 dark:text-blue-400 font-semibold">
                            Gate {gate.step}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                            {gate.metric}
                          </span>
                        </div>
                        <div className="font-display font-bold text-sm text-slate-950 dark:text-white mt-1">
                          {gate.title}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="lg:col-span-5">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeGate.step}
                      initial={
                        prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                      }
                      transition={{ duration: 0.2 }}
                      className="rounded-xl bg-blue-900 text-white p-5 border border-slate-800 space-y-3"
                    >
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-cyan-400">
                          Active Gate {activeGate.step} · {activeGate.title}
                        </span>
                        <span className="text-emerald-400 tabular-nums">
                          {activeGate.metric}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                        {activeGate.summary}
                      </p>
                      <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
                        <span className="text-slate-400">Signed Release Artifact</span>
                        <span className="text-white">{activeGate.deliverable}</span>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </RevealBlock>
          </ScrollSectionStage>
        </div>

        {/* Service-Level Engineering Guarantees */}
        <div className="mt-8 sm:mt-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-4 sm:p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>Multi-Projection Rigor</span>
            </div>
            <h2 className="font-display font-bold text-base sm:text-lg text-slate-950 dark:text-white">
              National Datum Harmonization
            </h2>
            <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Every project is mathematically tied to verified national grids (ETM-Egypt, WGS84 UTM Zones 35–40N, Ain el Abd) with documented affine &amp; conformal control residuals.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Automated QA/QC Gates</span>
            </div>
            <h2 className="font-display font-bold text-base sm:text-lg text-slate-950 dark:text-white">
              Zero Unchecked Topology Errors
            </h2>
            <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Before any deliverable ships, Python &amp; ArcGIS Data Reviewer rules validate sliver elimination, connectivity completeness, nDSM continuity, and schema domains.
            </p>
          </div>
          <div className="flex flex-col justify-between p-4 sm:p-5 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Deliverable Formats
              </div>
              <div className="font-mono text-xs text-slate-800 dark:text-slate-200 mt-1.5 leading-relaxed">
                FileGDB · PostGIS · COG GeoTIFF · LAS/LAZ · OGC 3D Tiles · CityGML · Shapefile
              </div>
            </div>
            <Link
              to="/contact"
              className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              <span>Request Custom Scope Matrix</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* 05 · Interactive Raw Sensor-to-Platform Spatial Pipeline Simulator */}
        <div id="services-simulator" className="mt-10 sm:mt-16 scroll-mt-24">
          <ScrollSectionStage hairline depth>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden shadow-sm">
              <div className="p-5 sm:p-7 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-50/70 dark:bg-blue-900/60">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                    <Cpu className="w-4 h-4" aria-hidden="true" />
                    <span>05 · Interactive Architecture Pipeline Simulator</span>
                  </div>
                  <h2 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-0.5">
                    Configure Sensor Ingest &amp; Target Enterprise Engine
                  </h2>
                </div>

                <Link
                  to={`/contact?service=${encodeURIComponent(
                    pipelineSpec.recommendedService
                  )}&scope=${encodeURIComponent(
                    `Pipeline Spec: ${pipelineSpec.sensorLabel} -> ${pipelineSpec.targetLabel} (${pipelineSpec.rmseTolerance})`
                  )}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 self-start lg:self-auto"
                >
                  <span>Scope This Pipeline</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="p-5 sm:p-7 space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      1. Select Raw Field / Orbital Input
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: "uav-lidar", label: "UAV LiDAR LAS" },
                          { id: "vhr-optical", label: "WorldView-3 VHR" },
                          { id: "sentinel-sar", label: "Sentinel-1 SAR" },
                          { id: "bim-ifc", label: "Revit / IFC BIM" },
                        ] as const
                      ).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setPipelineSensor(item.id)}
                          className={`px-3 py-2 rounded-lg border text-xs font-medium text-left transition-colors ${
                            pipelineSensor === item.id
                              ? "bg-blue-600 border-blue-600 text-white"
                              : "bg-slate-50 dark:bg-blue-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500/50"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      2. Select Target Spatial Engine
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: "arcgis-un", label: "ArcGIS Utility Net" },
                          { id: "postgis-ogc", label: "PostGIS & MVT" },
                          { id: "cesium-3d", label: "Cesium 3D Tiles" },
                          { id: "pytorch-geoai", label: "PyTorch GeoAI" },
                        ] as const
                      ).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setPipelineTarget(item.id)}
                          className={`px-3 py-2 rounded-lg border text-xs font-medium text-left transition-colors ${
                            pipelineTarget === item.id
                              ? "bg-blue-800 dark:bg-blue-600 border-slate-900 dark:border-blue-600 text-white"
                              : "bg-slate-50 dark:bg-blue-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500/50"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {pipelineSpec.stages.map((st, idx) => (
                    <motion.div
                      key={`${pipelineSensor}-${pipelineTarget}-${st.step}`}
                      initial={
                        prefersReducedMotion ? { opacity: 1 } : { opacity: 0.7, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.22,
                        delay: prefersReducedMotion ? 0 : idx * 0.04,
                      }}
                      className="relative p-4 rounded-xl bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono text-blue-600 dark:text-blue-400">
                        <span>
                          Stage {st.step} · {st.title}
                        </span>
                        {idx < pipelineSpec.stages.length - 1 && (
                          <ArrowRight
                            className="w-3.5 h-3.5 text-slate-400 hidden lg:inline"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="text-xs font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                        {st.detail}
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="font-mono text-slate-500 dark:text-slate-400 block">
                      Calibrated RMSE / Resolution
                    </span>
                    <span className="font-mono font-semibold text-blue-600 dark:text-blue-400 mt-0.5 block">
                      {pipelineSpec.rmseTolerance}
                    </span>
                  </div>
                  <div>
                    <span className="font-mono text-slate-500 dark:text-slate-400 block">
                      Verified Deliverable Schemas
                    </span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 block">
                      {pipelineSpec.formats.join(" · ")}
                    </span>
                  </div>
                  <div>
                    <span className="font-mono text-slate-500 dark:text-slate-400 block">
                      Benchmarked Throughput
                    </span>
                    <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5 block">
                      {pipelineSpec.throughputNote}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </ScrollSectionStage>
        </div>

        {/* 06 · Expanded 13-Module Visual Remote Sensing & 7-Index Spectral Engine */}
        <div id="services-eo-atlas" className="mt-10 sm:mt-16 scroll-mt-24">
          <ScrollSectionStage hairline depth>
            <RemoteSensingCatalog sectionIndex="06" />
          </ScrollSectionStage>
        </div>
      </div>

      {/* 07 · Multi-Epoch Historical vs Modern Satellite Timeline Map */}
      <div id="services-timeline" className="mt-10 sm:mt-16 scroll-mt-24">
        <ScrollSectionStage hairline depth>
          <RemoteSensingTimelineMap compact sectionIndex="07" />
        </ScrollSectionStage>
      </div>

      {/* 08 · Live Remote Sensing & GIS Extraction Interactive Workbench */}
      <div id="services-inspector" className="mt-10 sm:mt-16 scroll-mt-24">
        <ScrollSectionStage hairline depth>
          <SpatialSatelliteInspector compact sectionIndex="08" />
        </ScrollSectionStage>
      </div>

      {/* Enriched Technical Brief Modal */}
      <ModalPortal isOpen={Boolean(selected)} onClose={closeModal}>
        {selected && selectedProfile && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[calc(100vh-3rem)] rounded-2xl bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl flex flex-col"
          >
            <div className="relative h-52 sm:h-60 shrink-0 bg-blue-800">
              <img
                src={selected.image}
                alt={selected.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close technical brief"
                className="absolute top-4 right-4 z-10 h-9 w-9 rounded-lg bg-blue-900/80 text-white hover:bg-blue-600 inline-flex items-center justify-center transition-colors border border-white/15"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-5 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <div className="text-xs font-mono text-blue-300">
                    {selected.index} · {selected.subtitle}
                  </div>
                  <h3
                    id="service-modal-title"
                    className="font-display font-bold text-2xl text-white mt-1"
                  >
                    {selected.title}
                  </h3>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <div className="font-mono font-bold text-lg text-cyan-300 tabular-nums">
                    {selectedProfile.leadKpiValue}
                  </div>
                  <div className="text-[11px] font-mono text-slate-300">
                    {selectedProfile.leadKpiLabel}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-6 md:p-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900/60 p-3.5 text-xs">
                <div>
                  <span className="font-mono text-slate-500 dark:text-slate-400 block">
                    Accuracy / Tolerance
                  </span>
                  <span className="font-semibold text-slate-950 dark:text-white mt-0.5 block">
                    {selectedProfile.tolerance}
                  </span>
                </div>
                <div>
                  <span className="font-mono text-slate-500 dark:text-slate-400 block">
                    Delivery Cadence
                  </span>
                  <span className="font-semibold text-slate-950 dark:text-white mt-0.5 block tabular-nums">
                    {selectedProfile.deliveryCadence}
                  </span>
                </div>
                <div>
                  <span className="font-mono text-slate-500 dark:text-slate-400 block">
                    Standards Compliance
                  </span>
                  <span className="font-semibold text-blue-700 dark:text-cyan-300 mt-0.5 block">
                    {selectedProfile.standards.join(" · ")}
                  </span>
                </div>
              </div>

              <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-[1.7] max-w-[65ch]">
                {selected.extendedContent}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-display text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300 mb-3">
                    Solution Capabilities
                  </h4>
                  <ul className="space-y-2">
                    {selected.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200"
                      >
                        <Check
                          className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-display text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300 mb-3">
                      Implementation Workflow
                    </h4>
                    <ol className="space-y-2">
                      {selected.process.map((step, i) => (
                        <li
                          key={step}
                          className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                        >
                          <span className="font-mono text-xs text-blue-600 dark:text-blue-400">
                            0{i + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      Deliverables &amp; Operational ROI
                    </div>
                    <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300">
                      {selectedProfile.deliverableFormats.join(" · ")}
                    </div>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 leading-relaxed">
                      {selected.businessValue}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="shrink-0 px-6 md:px-7 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-blue-900/60 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Stack · {selected.tags.join(" / ")}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-blue-800 text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Close
                </button>
                <Link
                  to={`/contact?service=${encodeURIComponent(selected.title)}`}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
                >
                  <span>Request Technical Proposal</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </ModalPortal>
    </section>
  );
}
