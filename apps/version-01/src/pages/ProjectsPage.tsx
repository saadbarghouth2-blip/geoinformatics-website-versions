import { useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Search, X } from "lucide-react";
import { PROJECTS, ProjectItem } from "../data/companyData";
import { filterProjects } from "../utils/spatialSearch";
import ModalPortal from "../components/ModalPortal";
import { SectionHeader } from "../components/ScrollPrimitives";

const CATEGORIES = [
  { id: "All", label: "All Projects" },
  { id: "Transport", label: "Transport & Infrastructure" },
  { id: "Environment", label: "Environment & Agriculture" },
  { id: "Private", label: "Private Sector" },
  { id: "NUCA", label: "New Cities (NUCA)" },
] as const;

export default function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const filtered = useMemo(() => filterProjects(PROJECTS, category, query), [category, query]);

  useEffect(() => {
    const id = searchParams.get("project");
    if (id) {
      const found = PROJECTS.find((p) => p.id === id);
      if (found) setActiveProject(found);
    }
  }, [searchParams]);

  const closeModal = () => {
    setActiveProject(null);
    if (searchParams.has("project")) {
      searchParams.delete("project");
      setSearchParams(searchParams, { replace: true });
    }
  };

  const navigateModal = (dir: 1 | -1) => {
    if (!activeProject || filtered.length === 0) return;
    const idx = filtered.findIndex((p) => p.id === activeProject.id);
    const currentIdx = idx === -1 ? 0 : idx;
    const nextIdx = (currentIdx + dir + filtered.length) % filtered.length;
    setActiveProject(filtered[nextIdx]);
  };

  return (
    <section className="pt-20 md:pt-32 pb-16 md:pb-24 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 md:mb-10">
          <SectionHeader
            index="02"
            category="Strategic Portfolio"
            title="Delivered Spatial Programs"
            highlight="Across MENA"
            description="National transport corridors, urban utility networks, environmental monitoring, and luxury coastal masterplans."
          />
        </div>

        {/* Regional Portfolio Summary Metrics */}
        <div className="mb-6 grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-x divide-y lg:divide-y-0 divide-slate-200 dark:divide-slate-800 overflow-hidden">
          {[
            { label: "Documented Case Studies", value: "Regional Portfolio" },
            { label: "Surveyed Highway Axes", value: "900+ Linear km" },
            { label: "Reclamation & EO Coverage", value: "1.8M+ Hectares" },
            { label: "Regional Jurisdictions", value: "Egypt · KSA · Oman" },
          ].map((stat) => (
            <div key={stat.label} className="p-3 sm:p-4 md:p-5">
              <div className="text-[10px] sm:text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                {stat.label}
              </div>
              <div className="font-mono font-bold text-sm sm:text-lg text-blue-600 dark:text-blue-400 mt-0.5 sm:mt-1 tabular-nums">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Filter & Search Bar */}
        <div className="mb-6 sm:mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  category === cat.id
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="project-search" className="sr-only">
              Search projects
            </label>
            <input
              id="project-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by corridor, entity, or city..."
              className="w-full pl-10 pr-4 py-2 sm:py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Results Context */}
        <div className="mb-4 sm:mb-6 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
          {query || category !== "All"
            ? `${filtered.length} matching case studies`
            : "Delivered case studies across Egypt, KSA & Oman"}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No projects matched your current filter criteria.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("All");
                setQuery("");
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
            {filtered.map((project, idx) => (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.25) }}
                className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col geo-card-surface"
              >
                <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                  <img
                    src={project.image}
                    alt={project.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2.5 right-2.5 sm:bottom-3 sm:left-4 sm:right-4 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono text-slate-200">
                    <span className="truncate">{project.entity}</span>
                    <span className="hidden sm:inline shrink-0">{project.coords}</span>
                  </div>
                </div>

                <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between gap-2.5 sm:gap-4">
                  <div>
                    <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mb-0.5 sm:mb-1 truncate">
                      <span>{project.category}</span>
                      <span aria-hidden="true" className="mx-1 sm:mx-1.5">·</span>
                      <span>{project.shortTitle}</span>
                      {project.year && (
                        <span className="hidden sm:inline">
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span className="font-mono">{project.year}</span>
                        </span>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-xs sm:text-lg text-slate-950 dark:text-white leading-snug line-clamp-2 sm:line-clamp-none">
                      {project.title}
                    </h3>
                    <p className="mt-1 sm:mt-2 text-[11px] sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                      {project.description}
                    </p>
                    {(project.extent || project.sensor) && (
                      <div className="hidden sm:grid mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/70 grid-cols-2 gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        <span className="truncate">{project.extent}</span>
                        <span className="truncate text-right text-blue-600 dark:text-blue-400">
                          {project.sensor}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2.5 sm:pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setActiveProject(project)}
                      className="inline-flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                    >
                      <span className="sm:hidden">Case Study</span>
                      <span className="hidden sm:inline">Explore Case Study</span>
                      <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Case Study Detail Modal */}
      <ModalPortal isOpen={Boolean(activeProject)} onClose={closeModal}>
        {activeProject && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[calc(100vh-3rem)] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl flex flex-col"
          >
            <div className="relative h-52 sm:h-60 shrink-0 bg-slate-900">
              <img
                src={activeProject.image}
                alt={activeProject.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close case study"
                className="absolute top-4 right-4 z-10 h-9 w-9 rounded-lg bg-slate-950/80 text-white hover:bg-blue-600 inline-flex items-center justify-center transition-colors border border-white/15"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-5 left-6 right-6">
                <div className="text-xs font-mono text-blue-300">
                  {activeProject.category} · {activeProject.entity} · {activeProject.coords}
                </div>
                <h3 id="project-modal-title" className="font-display font-bold text-2xl text-white mt-1">
                  {activeProject.title}
                </h3>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-6 md:p-7 space-y-5">
              {(activeProject.extent || activeProject.sensor || activeProject.epsg) && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Survey Extent</div>
                    <div className="font-mono font-semibold text-slate-950 dark:text-white mt-0.5">
                      {activeProject.extent || "Multi-Zone"}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Instrumentation</div>
                    <div className="font-mono font-semibold text-blue-600 dark:text-blue-400 mt-0.5">
                      {activeProject.sensor || "GNSS + GIS"}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">CRS / Datum</div>
                    <div className="font-mono font-semibold text-slate-950 dark:text-white mt-0.5">
                      {activeProject.epsg || "WGS84 UTM"}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Strategic Overview
                </h4>
                <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeProject.description}
                </p>
                {activeProject.outcome && (
                  <p className="mt-2.5 text-xs md:text-sm font-medium text-emerald-700 dark:text-emerald-400">
                    Measured Impact: {activeProject.outcome}
                  </p>
                )}
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                  Technical Highlights
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeProject.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                      <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="shrink-0 px-6 md:px-7 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigateModal(-1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateModal(1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
                >
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors"
              >
                <span>Discuss Similar Scope</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        )}
      </ModalPortal>
    </section>
  );
}
