import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Layers, ShieldCheck, X } from "lucide-react";
import { SERVICES, ServiceItem } from "../data/companyData";
import { filterServicesByCategory } from "../data/solutionsData";
import SpatialSatelliteInspector from "../components/SpatialSatelliteInspector";
import RemoteSensingCatalog from "../components/RemoteSensingCatalog";
import RemoteSensingTimelineMap from "../components/RemoteSensingTimelineMap";
import ModalPortal from "../components/ModalPortal";
import { SectionHeader } from "../components/ScrollPrimitives";

const SERVICE_FILTERS = ["All", "GIS & Engineering", "Remote Sensing & EO"] as const;

export default function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState<string>("All");
  const [selected, setSelected] = useState<ServiceItem | null>(null);
  const [hoveredServiceId, setHoveredServiceId] = useState<string | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    const focus = searchParams.get("focus");
    if (focus) {
      const match = SERVICES.find((s) => s.id === focus);
      if (match) {
        setSelected(match);
        setCategory("All");
      }
    }
    const catParam = searchParams.get("category");
    if (catParam && SERVICE_FILTERS.includes(catParam as (typeof SERVICE_FILTERS)[number])) {
      setCategory(catParam);
    }
  }, [searchParams]);

  const closeModal = () => {
    setSelected(null);
    if (searchParams.has("focus")) {
      searchParams.delete("focus");
      setSearchParams(searchParams, { replace: true });
    }
  };

  const visibleServices = filterServicesByCategory(SERVICES, category) as ServiceItem[];

  return (
    <section className="pt-20 md:pt-32 pb-14 md:pb-24 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-6 md:mb-12">
          <SectionHeader
            index="01"
            category="Service Catalog"
            title="Spatial Engineering &"
            highlight="Remote Sensing Services"
            description="Complete lifecycle services spanning Enterprise GIS, Utility Networks, Digital Twins, UAV LiDAR, GeoAI, Digital Maps, DEM/DSM terrain models, Building Heights, Crop Monitoring, and Marine Oil Spill Detection."
          />

          <div
            role="tablist"
            aria-label="Filter services by discipline"
            className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0 self-start lg:self-auto"
          >
            {SERVICE_FILTERS.map((tab) => (
              <button
                key={tab}
                role="tab"
                type="button"
                aria-selected={category === tab}
                onClick={() => setCategory(tab)}
                className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  category === tab
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Service Engineering Standards Bar */}
        <div className="mb-6 sm:mb-10 grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-x divide-y lg:divide-y-0 divide-slate-200 dark:divide-slate-800 overflow-hidden">
          {[
            { label: "Disciplines Covered", value: "GIS & EO Suite", detail: "Enterprise Engineering · Remote Sensing" },
            { label: "Spatial Tolerance", value: "±1.5 cm RTK", detail: "CORS geodetic & ASPRS Class I standards" },
            { label: "Governance Audit", value: "ISO 19115 / 19157", detail: "Automated topology & metadata validation" },
            { label: "Radar & Optical EO", value: "30 cm – SAR", detail: "WorldView-3, Pleiades, Sentinel-1 & L2" },
          ].map((stat) => (
            <div key={stat.label} className="p-3 sm:p-5">
              <div className="text-[10px] sm:text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                {stat.label}
              </div>
              <div className="font-mono font-bold text-sm sm:text-lg text-blue-600 dark:text-blue-400 mt-0.5 sm:mt-1 tabular-nums">
                {stat.value}
              </div>
              <div className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 mt-0.5 sm:mt-1 line-clamp-2 sm:line-clamp-none">
                {stat.detail}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
          {visibleServices.map((service, idx) => {
            const isHovered = hoveredServiceId === service.id;
            return (
              <motion.article
                key={service.id}
                data-testid={`service-card-${service.id}`}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 18, scale: 0.96 }
                }
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.05 }}
                whileHover={
                  prefersReducedMotion ? undefined : { scale: 1.022, y: -3 }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.28,
                  delay: prefersReducedMotion ? 0 : Math.min(idx * 0.035, 0.22),
                  ease: [0.16, 1, 0.3, 1],
                }}
                onHoverStart={() => setHoveredServiceId(service.id)}
                onHoverEnd={() =>
                  setHoveredServiceId((curr) =>
                    curr === service.id ? null : curr
                  )
                }
                onFocus={() => setHoveredServiceId(service.id)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setHoveredServiceId((curr) =>
                      curr === service.id ? null : curr
                    );
                  }
                }}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col geo-card-surface hover:border-blue-500/60 hover:shadow-lg transition-shadow duration-200"
              >
                <button
                  type="button"
                  onClick={() => setSelected(service)}
                  aria-label={`Inspect technical brief for ${service.title}`}
                  className="relative aspect-[16/10] bg-slate-900 overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <motion.img
                    src={service.image}
                    alt={service.title}
                    referrerPolicy="no-referrer"
                    animate={{
                      scale: isHovered && !prefersReducedMotion ? 1.07 : 1,
                    }}
                    transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full h-full object-cover will-change-transform"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent pointer-events-none" />
                  <motion.div
                    animate={{ opacity: isHovered ? 0 : 1 }}
                    transition={{ duration: 0.15 }}
                    className="absolute bottom-2 left-2.5 right-2.5 sm:bottom-3 sm:left-4 sm:right-4 flex items-center justify-between text-[10px] sm:text-xs font-mono text-slate-200 pointer-events-none"
                  >
                    <span className="truncate">
                      {service.index} · {service.subtitle}
                    </span>
                  </motion.div>

                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        key="service-detail-overlay"
                        data-testid={`service-card-overlay-${service.id}`}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { opacity: 0, y: 14 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: 10 }
                        }
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.2,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="absolute inset-0 z-10 bg-slate-950/92 backdrop-blur-[2px] p-4 sm:p-5 flex flex-col justify-between text-white pointer-events-none"
                      >
                        <div className="space-y-2">
                          <div className="text-[10px] font-mono text-cyan-300 truncate">
                            {service.index} · {service.category}
                          </div>
                          <p className="text-xs text-slate-100 leading-relaxed line-clamp-3">
                            {service.extendedContent}
                          </p>
                        </div>
                        <div className="pt-2.5 border-t border-slate-700/80 space-y-1">
                          <div className="text-[10px] font-mono text-slate-400 truncate">
                            Workflow · {service.process.slice(0, 3).join(" → ")}
                          </div>
                          <div className="text-[11px] font-medium text-blue-300 truncate">
                            Impact · {service.businessValue}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>

                <div className="p-3 sm:p-6 flex-1 flex flex-col justify-between gap-2.5 sm:gap-5">
                  <div className="space-y-1.5 sm:space-y-3">
                    <div className="text-[10px] sm:text-[11px] font-mono text-blue-600 dark:text-blue-400 truncate">
                      {service.category}
                    </div>
                    <h3 className="font-display font-bold text-xs sm:text-xl text-slate-950 dark:text-white leading-snug line-clamp-2 sm:line-clamp-none">
                      {service.title}
                    </h3>
                    <p className="text-[11px] sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
                      {service.description}
                    </p>
                    <div className="hidden sm:block text-xs font-mono text-slate-500 dark:text-slate-400">
                      {service.tags.join(" · ")}
                    </div>
                  </div>

                  <div className="pt-2.5 sm:pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => setSelected(service)}
                      className="inline-flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                    >
                      <span className="sm:hidden">Technical Brief</span>
                      <span className="hidden sm:inline">Inspect Technical Brief</span>
                      <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Service-Level Engineering Guarantees */}
        <div className="mt-8 sm:mt-14 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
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
          <div className="flex flex-col justify-between p-4 sm:p-5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">Deliverable Formats</div>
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
        {/* Expanded 13-Module Visual Remote Sensing & 7-Index Spectral Engine */}
        <div className="mt-10 sm:mt-16">
          <RemoteSensingCatalog sectionIndex="01B" />
        </div>
      </div>

      {/* Multi-Epoch Historical vs Modern Satellite Timeline Map */}
      <div className="mt-10 sm:mt-16">
        <RemoteSensingTimelineMap compact sectionIndex="01C" />
      </div>

      {/* Live Remote Sensing & GIS Extraction Interactive Workbench */}
      <div className="mt-10 sm:mt-16">
        <SpatialSatelliteInspector compact sectionIndex="01D" />
      </div>

      {/* Technical Brief Modal */}
      <ModalPortal isOpen={Boolean(selected)} onClose={closeModal}>
        {selected && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[calc(100vh-3rem)] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl flex flex-col"
          >
            <div className="relative h-52 sm:h-60 shrink-0 bg-slate-900">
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
                className="absolute top-4 right-4 z-10 h-9 w-9 rounded-lg bg-slate-950/80 text-white hover:bg-blue-600 inline-flex items-center justify-center transition-colors border border-white/15"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-5 left-6 right-6">
                <div className="text-xs font-mono text-blue-300">
                  {selected.index} · {selected.subtitle}
                </div>
                <h3 id="service-modal-title" className="font-display font-bold text-2xl text-white mt-1">
                  {selected.title}
                </h3>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-6 md:p-7 space-y-6">
              <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {selected.extendedContent}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                    Solution Capabilities
                  </h4>
                  <ul className="space-y-2">
                    {selected.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                        <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                      Implementation Workflow
                    </h4>
                    <ol className="space-y-2">
                      {selected.process.map((step, i) => (
                        <li key={step} className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                          <span className="font-mono text-xs text-blue-600 dark:text-blue-400">
                            0{i + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white mb-1">
                      Operational ROI
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {selected.businessValue}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="shrink-0 px-6 md:px-7 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Stack · {selected.tags.join(" / ")}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Close
                </button>
                <Link
                  to="/contact"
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
