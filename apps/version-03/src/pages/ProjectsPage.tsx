import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  GitCompare,
  LayoutGrid,
  Search,
  Table2,
  X,
} from "lucide-react";
import { PROJECTS, ProjectItem } from "../data/companyData";
import {
  filterProjectsByScope,
  inferProjectJurisdiction,
  ProjectJurisdiction,
} from "../utils/pageInteractiveHelpers";
import { summarizeFilteredPortfolio } from "../utils/deepPageHelpers";
import {
  FLAGSHIP_MANDATE_STORIES,
  ProjectSortMode,
  sortProjectsList,
} from "../utils/subpageInteractions";
import ModalPortal from "../components/ModalPortal";
import { ProjectsProfileStage } from "../components/scrollytelling/EngineeringFieldScrollyStages";
import {
  InteractiveSpotlightCard,
  PageScrollRail,
  RevealBlock,
  ScrollNadirScanFrame,
  ScrollParallaxImage,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
  SpringCountValue,
  useScrollActiveStep,
} from "../components/ScrollPrimitives";

const CATEGORIES = [
  { id: "All", label: "All Projects" },
  { id: "Transport", label: "Transport & Infrastructure" },
  { id: "Environment", label: "Environment & Agriculture" },
  { id: "Private", label: "Private Sector" },
  { id: "NUCA", label: "New Cities (NUCA)" },
] as const;

const JURISDICTIONS: readonly ProjectJurisdiction[] = [
  "All",
  "Egypt",
  "KSA",
  "Oman",
];

export default function ProjectsPage() {
  const sectionRef = useRef<HTMLElement>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState<string>(
    () => searchParams.get("category") || "All"
  );
  const [jurisdiction, setJurisdiction] = useState<ProjectJurisdiction>(() => {
    const r = searchParams.get("region");
    return JURISDICTIONS.includes(r as ProjectJurisdiction)
      ? (r as ProjectJurisdiction)
      : "All";
  });
  const [viewMode, setViewMode] = useState<"grid" | "register">("grid");
  const [sortBy, setSortBy] = useState<ProjectSortMode>("default");
  const [query, setQuery] = useState("");
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const prefersReduced = Boolean(useReducedMotion());

  const mandateStepIds = useMemo(
    () => FLAGSHIP_MANDATE_STORIES.map((s) => s.id),
    []
  );
  const activeMandateId = useScrollActiveStep(
    mandateStepIds,
    FLAGSHIP_MANDATE_STORIES[0].id
  );
  const activeMandate =
    FLAGSHIP_MANDATE_STORIES.find((s) => s.id === activeMandateId) ||
    FLAGSHIP_MANDATE_STORIES[0];

  const filtered = useMemo(() => {
    const base = filterProjectsByScope(PROJECTS, category, jurisdiction, query);
    return sortProjectsList(base, sortBy);
  }, [category, jurisdiction, query, sortBy]);

  const scopeSummary = useMemo(
    () => summarizeFilteredPortfolio(filtered),
    [filtered]
  );

  const comparedProjects = useMemo(
    () =>
      compareIds
        .map((id) => PROJECTS.find((p) => p.id === id))
        .filter((p): p is ProjectItem => Boolean(p)),
    [compareIds]
  );

  const scrollChapters = useMemo(
    () => [
      { id: "projects-summary", index: "01", label: "Regional Scope" },
      { id: "projects-flagship", index: "02", label: "Pinned Flagships" },
      { id: "projects-filters", index: "03", label: "Filter Matrix" },
      { id: "projects-portfolio", index: "04", label: "Delivered Index" },
    ],
    []
  );

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  useEffect(() => {
    const id = searchParams.get("project");
    if (id) {
      const found = PROJECTS.find((p) => p.id === id);
      if (found) setActiveProject(found);
    }
    const regionParam = searchParams.get("region");
    if (
      regionParam &&
      JURISDICTIONS.includes(regionParam as ProjectJurisdiction)
    ) {
      setJurisdiction(regionParam as ProjectJurisdiction);
    }
    const catParam = searchParams.get("category");
    if (catParam && CATEGORIES.some((c) => c.id === catParam)) {
      setCategory(catParam);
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
    <section
      ref={sectionRef}
      className="relative overflow-x-clip pt-20 md:pt-32 pb-16 md:pb-24 bg-slate-50 dark:bg-blue-900 min-h-screen transition-colors duration-300"
    >
      <PageScrollRail
        chapters={scrollChapters}
        ariaLabel="Projects portfolio section navigation"
      />

      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="coordinate-wash"
        testId="projects-page-parallax-backdrop"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <div id="projects-summary" className="scroll-mt-24 space-y-6">
          <SectionHeader
            index="02"
            category="Strategic Portfolio"
            title="Delivered Spatial Programs"
            highlight="Across MENA"
            description="National transport corridors, urban utility networks, environmental monitoring, and luxury coastal masterplans."
          />
          <p className="text-sm text-slate-600 dark:text-slate-200">Project images are illustrative reference photography and do not depict the listed project sites.</p>

          {/* Live Spring-Animated Portfolio Summary Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 divide-x divide-y lg:divide-y-0 divide-slate-200 dark:divide-slate-800 overflow-hidden">
            <div className="p-3.5 sm:p-5">
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Active Programs Shown
              </div>
              <div className="font-mono font-bold text-lg sm:text-2xl text-blue-600 dark:text-blue-400 mt-0.5 tabular-nums">
                <SpringCountValue value={scopeSummary.total} />{" "}
                <span className="text-xs font-normal text-slate-400">
                  Case Studies
                </span>
              </div>
            </div>
            <div className="p-3.5 sm:p-5">
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Egypt · KSA · Oman Split
              </div>
              <div className="font-mono font-bold text-sm sm:text-lg text-slate-950 dark:text-white mt-1 tabular-nums">
                <SpringCountValue value={scopeSummary.byJurisdiction.Egypt} /> ·{" "}
                <SpringCountValue value={scopeSummary.byJurisdiction.KSA} /> ·{" "}
                <SpringCountValue value={scopeSummary.byJurisdiction.Oman} />
              </div>
            </div>
            <div className="p-3.5 sm:p-5">
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Contracting Authorities
              </div>
              <div className="font-mono font-bold text-lg sm:text-2xl text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">
                <SpringCountValue value={scopeSummary.uniqueEntities} />{" "}
                <span className="text-xs font-normal text-slate-400">
                  Entities
                </span>
              </div>
            </div>
            <div className="p-3.5 sm:p-5">
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Cumulative Axes &amp; EO
              </div>
              <div className="font-mono font-bold text-sm sm:text-lg text-slate-950 dark:text-white mt-1 tabular-nums">
                900+ km · 1.8M+ ha
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pinned 3-Act Corridor Chainage & Cut/Fill Elevation Profiler */}
      <div className="my-8 sm:my-10">
        <ProjectsProfileStage />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {/* Split-Pinned Spatial Mandate Story Scroller */}
        <div id="projects-flagship" className="scroll-mt-24 pt-2">
          <ScrollSectionStage hairline depth={false}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Scrolling Flagship Story Cards */}
              <div className="lg:col-span-6 space-y-4">
                <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                  02 · Scroll-Synchronized Flagship Mandates
                </div>
                {FLAGSHIP_MANDATE_STORIES.map((story) => {
                  const isActive = story.id === activeMandate.id;
                  const targetObj = PROJECTS.find((p) => p.id === story.targetProjectId);
                  return (
                    <div
                      key={story.id}
                      id={story.id}
                      className={`p-5 rounded-2xl border transition-all duration-300 ${
                        isActive
                          ? "border-blue-500 bg-white dark:bg-blue-800 shadow-md"
                          : "border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-blue-800/50 opacity-85 hover:opacity-100"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-mono">
                        <span className="text-blue-600 dark:text-cyan-400 font-semibold">
                          {story.chapter}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {story.jurisdiction}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-lg text-slate-950 dark:text-white mt-1.5 leading-snug">
                        {story.title}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {story.narrative}
                      </p>
                      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                          {story.headlineMetric}
                        </span>
                        {targetObj && (
                          <button
                            type="button"
                            onClick={() => setActiveProject(targetObj)}
                            className="inline-flex items-center gap-1 font-medium text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            <span>Open Full Brief</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pinned Live Observatory Frame */}
              <div className="lg:col-span-6 lg:sticky lg:top-28">
                <div className="rounded-2xl border border-slate-800 bg-blue-900 text-white overflow-hidden shadow-xl">
                  <ScrollNadirScanFrame
                    label={activeMandate.jurisdiction}
                    className="aspect-[16/10] bg-blue-800"
                  >
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={activeMandate.image}
                        src={activeMandate.image}
                        alt={activeMandate.title}
                        referrerPolicy="no-referrer"
                        initial={prefersReduced ? { opacity: 1 } : { opacity: 0.35, scale: 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0.35 }}
                        transition={{ duration: 0.25 }}
                        className="w-full h-full object-cover"
                      />
                    </AnimatePresence>
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent pointer-events-none" />
                    <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="text-cyan-300 truncate">{activeMandate.datum}</span>
                    </div>
                  </ScrollNadirScanFrame>

                  <div className="p-5 sm:p-6 space-y-3">
                    <div className="text-[11px] font-mono text-slate-400">
                      Sensor Architecture · {activeMandate.sensorStack}
                    </div>
                    <h4 className="font-display font-bold text-lg text-white">
                      {activeMandate.title}
                    </h4>
                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
                      <span className="text-emerald-400">{activeMandate.headlineMetric}</span>
                      <span className="text-slate-400">Scroll Left Track to Switch</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollSectionStage>
        </div>

        {/* Filter, Jurisdiction & View Mode Stage */}
        <div id="projects-filters" className="scroll-mt-24 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800">
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`relative px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      isSelected
                        ? "text-white"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="projects-cat-tab"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-blue-600"
                      />
                    )}
                    <span className="relative z-10">{cat.label}</span>
                  </button>
                );
              })}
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
                className="w-full pl-10 pr-4 py-2 sm:py-2.5 rounded-lg bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 mr-1">
                Jurisdiction:
              </span>
              {JURISDICTIONS.map((jur) => (
                <button
                  key={jur}
                  type="button"
                  onClick={() => setJurisdiction(jur)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    jurisdiction === jur
                      ? "bg-blue-800 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600"
                      : "bg-white dark:bg-blue-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-500/50"
                  }`}
                >
                  {jur === "All" ? "All Regions" : jur}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="project-sort-select" className="sr-only">
                Sort projects order
              </label>
              <select
                id="project-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as ProjectSortMode)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 text-xs font-mono text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500"
              >
                <option value="default">Sort: Featured Order</option>
                <option value="year-desc">Sort: Newest First</option>
                <option value="year-asc">Sort: Earliest First</option>
                <option value="title-asc">Sort: Alphabetical</option>
              </select>

              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-pressed={viewMode === "grid"}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    viewMode === "grid"
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Cards</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("register")}
                  aria-pressed={viewMode === "register"}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    viewMode === "register"
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Technical Register</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 text-xs font-mono">
            <div className="text-slate-600 dark:text-slate-300 tabular-nums">
              Active Sensor Disciplines:{" "}
              <span className="text-blue-600 dark:text-blue-400">
                {scopeSummary.sensorsList.join(" · ") || "CORS GNSS · GIS"}
              </span>
            </div>
            <div className="text-blue-600 dark:text-blue-400 tabular-nums">
              Pinned for Diff: {comparedProjects.length}/2
            </div>
          </div>
        </div>

        {/* Dual-Program Side-by-Side Architectural Comparison */}
        {comparedProjects.length > 0 && (
          <RevealBlock className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-white dark:bg-blue-800 p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                <GitCompare className="w-4 h-4" aria-hidden="true" />
                <span>
                  Side-by-Side Program Architectural Comparison ({comparedProjects.length}/2 Pinned)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="text-xs font-mono text-slate-500 hover:text-rose-500 transition-colors"
              >
                Clear Comparison
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {comparedProjects.map((cp) => (
                <div
                  key={cp.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-blue-600 dark:text-blue-400">
                        {inferProjectJurisdiction(cp)} · {cp.entity}
                      </div>
                      <h3 className="font-display font-bold text-sm sm:text-base text-slate-950 dark:text-white mt-0.5">
                        {cp.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCompare(cp.id)}
                      aria-label={`Remove ${cp.title} from comparison`}
                      className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 font-mono text-[11px]">
                    <div>
                      <span className="text-slate-400 block">Extent</span>
                      <span className="text-slate-900 dark:text-slate-100">
                        {cp.extent || cp.shortTitle}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Sensor</span>
                      <span className="text-blue-600 dark:text-blue-400">
                        {cp.sensor || "GNSS + GIS"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Datum</span>
                      <span className="text-slate-900 dark:text-slate-100">
                        {cp.epsg || "WGS84"}
                      </span>
                    </div>
                  </div>
                  <ul className="space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                    {cp.highlights.slice(0, 3).map((hl) => (
                      <li key={hl} className="flex items-center gap-1.5">
                        <Check
                          className="w-3 h-3 text-blue-600 dark:text-blue-400 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                  {cp.outcome && (
                    <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 pt-1">
                      Outcome: {cp.outcome}
                    </div>
                  )}
                </div>
              ))}
              {comparedProjects.length === 1 && (
                <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 font-mono">
                  Select a second program card (&quot;Compare&quot;) to view a side-by-side architectural diff.
                </div>
              )}
            </div>
          </RevealBlock>
        )}

        {/* Portfolio Index */}
        <div id="projects-portfolio" className="scroll-mt-24 pt-4 sm:pt-6">
          <ScrollSectionStage hairline depth>
            {filtered.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-12 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  No projects matched your current filter criteria.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCategory("All");
                    setJurisdiction("All");
                    setQuery("");
                  }}
                  className="mt-4 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium"
                >
                  Reset Filters
                </button>
              </div>
            ) : viewMode === "register" ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 text-xs font-mono text-slate-500 dark:text-slate-400">
                        <th className="py-3.5 px-5 font-medium">Program Title</th>
                        <th className="py-3.5 px-5 font-medium">Region</th>
                        <th className="py-3.5 px-5 font-medium">Authority</th>
                        <th className="py-3.5 px-5 font-medium">Sensor &amp; CRS</th>
                        <th className="py-3.5 px-5 font-medium text-right">Brief</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                      {filtered.map((project) => (
                        <tr
                          key={project.id}
                          className="hover:bg-slate-50/70 dark:hover:bg-blue-900/40"
                        >
                          <td className="py-3.5 px-5 font-semibold text-slate-950 dark:text-white">
                            <div>{project.title}</div>
                            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {project.extent || project.shortTitle}
                            </div>
                          </td>
                          <td className="py-3.5 px-5 font-mono text-blue-600 dark:text-blue-400 whitespace-nowrap">
                            {inferProjectJurisdiction(project)}
                          </td>
                          <td className="py-3.5 px-5 text-slate-700 dark:text-slate-300">
                            {project.entity}
                          </td>
                          <td className="py-3.5 px-5 font-mono text-slate-600 dark:text-slate-400">
                            {project.sensor || "CORS GNSS"} ·{" "}
                            {project.epsg || "WGS84"}
                          </td>
                          <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-3">
                            <button
                              type="button"
                              onClick={() => toggleCompare(project.id)}
                              className={`font-mono text-[11px] px-2 py-1 rounded border transition-colors ${
                                compareIds.includes(project.id)
                                  ? "bg-blue-600 border-blue-600 text-white"
                                  : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-500"
                              }`}
                            >
                              {compareIds.includes(project.id)
                                ? "Pinned"
                                : "+ Compare"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveProject(project)}
                              className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                            >
                              Inspect &rarr;
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {filtered.map((project, idx) => (
                  <InteractiveSpotlightCard
                    key={project.id}
                    as="article"
                    tilt
                    variant={idx % 3 === 0 ? "left" : idx % 3 === 1 ? "scale" : "right"}
                    delay={Math.min(idx * 0.04, 0.24)}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden flex flex-col geo-card-surface"
                  >
                    <div className="relative aspect-[16/10] bg-blue-800 overflow-hidden">
                      <ScrollParallaxImage
                        src={project.image}
                        alt={project.title}
                        panPx={14}
                        className="absolute inset-0"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />
                      <div className="absolute bottom-2.5 left-4 right-4 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-200 pointer-events-none">
                        <span className="truncate">{project.entity}</span>
                        <span className="shrink-0 text-cyan-300">
                          {inferProjectJurisdiction(project)} · {project.coords}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 truncate">
                          <span>{project.category}</span>
                          <span aria-hidden="true" className="mx-1.5">
                            ·
                          </span>
                          <span>{project.shortTitle}</span>
                          {project.year && (
                            <>
                              <span aria-hidden="true" className="mx-1.5">
                                ·
                              </span>
                              <span className="font-mono tabular-nums">
                                {project.year}
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="font-display font-bold text-base sm:text-lg text-slate-950 dark:text-white leading-snug [text-wrap:balance]">
                          {project.title}
                        </h3>
                        <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-[1.6] line-clamp-3">
                          {project.description}
                        </p>
                        {(project.extent || project.sensor) && (
                          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/70 grid grid-cols-2 gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                            <span className="truncate">{project.extent}</span>
                            <span className="truncate text-right text-blue-600 dark:text-blue-400">
                              {project.sensor}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                        >
                          <span>Explore Case Study</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                            aria-hidden="true"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCompare(project.id)}
                          aria-pressed={compareIds.includes(project.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-mono border transition-colors ${
                            compareIds.includes(project.id)
                              ? "bg-blue-600 border-blue-600 text-white"
                              : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-500"
                          }`}
                        >
                          <GitCompare className="w-3 h-3" aria-hidden="true" />
                          <span>
                            {compareIds.includes(project.id)
                              ? "Pinned"
                              : "Compare"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </InteractiveSpotlightCard>
                ))}
              </div>
            )}
          </ScrollSectionStage>
        </div>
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
            className="w-full max-w-3xl max-h-[calc(100vh-3rem)] rounded-2xl bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl flex flex-col"
          >
            <div className="relative h-52 sm:h-60 shrink-0 bg-blue-800">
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
                className="absolute top-4 right-4 z-10 h-9 w-9 rounded-lg bg-blue-900/80 text-white hover:bg-blue-600 inline-flex items-center justify-center transition-colors border border-white/15"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-5 left-6 right-6">
                <div className="text-xs font-mono text-blue-300">
                  {activeProject.category} · {activeProject.entity} ·{" "}
                  {activeProject.coords}
                </div>
                <h3
                  id="project-modal-title"
                  className="font-display font-bold text-2xl text-white mt-1"
                >
                  {activeProject.title}
                </h3>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-6 md:p-7 space-y-5">
              {(activeProject.extent ||
                activeProject.sensor ||
                activeProject.epsg) && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 text-xs">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">
                      Survey Extent
                    </div>
                    <div className="font-mono font-semibold text-slate-950 dark:text-white mt-0.5">
                      {activeProject.extent || "Multi-Zone"}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">
                      Instrumentation
                    </div>
                    <div className="font-mono font-semibold text-blue-600 dark:text-blue-400 mt-0.5">
                      {activeProject.sensor || "GNSS + GIS"}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">
                      CRS / Datum
                    </div>
                    <div className="font-mono font-semibold text-slate-950 dark:text-white mt-0.5">
                      {activeProject.epsg || "WGS84 UTM"}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-display text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300 mb-2">
                  Strategic Overview
                </h4>
                <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-[1.7] max-w-[65ch]">
                  {activeProject.description}
                </p>
                {activeProject.outcome && (
                  <p className="mt-2.5 text-xs md:text-sm font-medium text-emerald-700 dark:text-emerald-400">
                    Measured Impact: {activeProject.outcome}
                  </p>
                )}
              </div>

              <div>
                <h4 className="font-display text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300 mb-3">
                  Technical Highlights
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeProject.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200"
                    >
                      <Check
                        className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="shrink-0 px-6 md:px-7 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-blue-900/60 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigateModal(-1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-blue-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateModal(1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-blue-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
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
