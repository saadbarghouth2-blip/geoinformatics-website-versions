import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, Layers, ShieldCheck } from "lucide-react";
import { PROJECTS } from "../data/companyData";
import { GEO_PLATFORMS, INDUSTRY_SOLUTIONS } from "../data/solutionsData";
import { SectionHeader } from "../components/ScrollPrimitives";

export default function IndustriesPage() {
  const [searchParams] = useSearchParams();
  const [activeId, setActiveId] = useState<string>(() => {
    const q = searchParams.get("sector");
    return INDUSTRY_SOLUTIONS.some((i) => i.id === q) ? (q as string) : INDUSTRY_SOLUTIONS[0].id;
  });

  useEffect(() => {
    const q = searchParams.get("sector");
    if (q && INDUSTRY_SOLUTIONS.some((i) => i.id === q)) {
      setActiveId(q);
    }
  }, [searchParams]);

  const current = INDUSTRY_SOLUTIONS.find((i) => i.id === activeId) || INDUSTRY_SOLUTIONS[0];
  const relatedProjects = PROJECTS.filter((p) => current.relatedProjectIds.includes(p.id));

  const resolvePlatformRoute = (label: string) => {
    const lower = label.toLowerCase();
    const match = GEO_PLATFORMS.find(
      (p) =>
        p.name.toLowerCase().includes(lower) ||
        lower.includes(p.name.split(" ")[0].toLowerCase())
    );
    return match ? `/platforms?focus=${match.id}` : "/platforms";
  };

  return (
    <section className="pt-20 md:pt-32 pb-16 md:pb-24 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-6 md:mb-10">
          <SectionHeader
            index="03"
            category="Industry Verticals"
            title="Spatial Solutions Tailored to"
            highlight="Critical Sectors"
            description="Domain-specific GIS architectures, remote sensing workflows, and COTS platform deployments engineered for regional infrastructure, energy, agriculture, security, and governance."
          />
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Browse Full Project Portfolio</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Active Industry Deep Architecture View */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            className="space-y-5 sm:space-y-8"
          >
            {/* Hero Visual Banner + Summary */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5 relative min-h-[190px] sm:min-h-[240px] lg:min-h-[340px] bg-slate-900">
                <img
                  src={current.image}
                  alt={current.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-6 sm:right-6">
                  <div className="text-[11px] sm:text-xs font-mono text-blue-300">
                    Sector {current.index} · {current.name}
                  </div>
                  <div className="font-display font-bold text-lg sm:text-xl text-white mt-0.5 sm:mt-1">
                    {current.tagline}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 p-4 md:p-8 flex flex-col justify-between gap-4 sm:gap-6">
                <div className="space-y-3 sm:space-y-4">
                  <h2 className="font-display font-bold text-xl sm:text-2xl md:text-3xl text-slate-950 dark:text-white tracking-tight">
                    {current.name} Geospatial Solutions
                  </h2>
                  <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    {current.summary}
                  </p>

                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                      Integrated GeoInformatics Platforms
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {current.platformsUsed.map((plat) => (
                        <Link
                          key={plat}
                          to={resolvePlatformRoute(plat)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-medium text-blue-600 dark:text-blue-400 hover:border-blue-500 transition-colors"
                        >
                          <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{plat}</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {(current.complianceStandards || current.deploymentCadence) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {current.complianceStandards && (
                        <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                          <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                            <span>Standards &amp; Schemas</span>
                          </div>
                          <div className="text-xs font-mono text-slate-900 dark:text-slate-100 mt-1">
                            {current.complianceStandards}
                          </div>
                        </div>
                      )}
                      {current.deploymentCadence && (
                        <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                          <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                            <span>Typical Rollout</span>
                          </div>
                          <div className="text-xs font-mono text-slate-900 dark:text-slate-100 mt-1">
                            {current.deploymentCadence}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Tailored SLA &amp; deployment across Egypt &amp; GCC operations
                  </div>
                  <Link
                    to={`/contact?scope=${encodeURIComponent(
                      `Industry consultation for ${current.name}: ${current.tagline}`
                    )}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span>Schedule Sector Consultation</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Challenges · Architecture Solutions · Outcomes */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-6">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-3 sm:space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
                  <span>Operational Challenges</span>
                </div>
                <ul className="space-y-2 sm:space-y-3">
                  {current.challenges.map((ch) => (
                    <li key={ch} className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex items-start gap-2.5">
                      <span className="font-mono text-xs text-slate-400 mt-0.5">·</span>
                      <span>{ch}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-3 sm:space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                  <span>GeoInformatics Solutions</span>
                </div>
                <ul className="space-y-2 sm:space-y-3">
                  {current.solutions.map((sol) => (
                    <li key={sol} className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{sol}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-3 sm:space-y-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Verified Impact &amp; KPIs
                </div>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                  {current.outcomes.map((out) => (
                    <div key={out} className="py-2.5 sm:py-3 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                      {out}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Related Delivered Case Studies */}
            {relatedProjects.length > 0 && (
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white">
                    Delivered {current.name} Programs
                  </h3>
                  <Link
                    to="/projects"
                    className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    All Projects
                  </Link>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-5">
                  {relatedProjects.map((project) => (
                    <Link
                      key={project.id}
                      to={`/projects?project=${project.id}`}
                      className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col geo-card-surface active:scale-[0.985] transition-transform"
                    >
                      <div className="relative aspect-[16/9] bg-slate-900 overflow-hidden">
                        <img
                          src={project.image}
                          alt={project.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                        <div className="absolute bottom-2 left-2.5 right-2.5 sm:bottom-2.5 sm:left-3 sm:right-3 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono text-slate-200">
                          <span className="truncate">{project.entity}</span>
                          <span className="hidden sm:inline shrink-0">{project.coords}</span>
                        </div>
                      </div>
                      <div className="p-2.5 sm:p-4 space-y-1 sm:space-y-1.5">
                        <div className="font-display font-semibold text-xs sm:text-base text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug line-clamp-2">
                          {project.title}
                        </div>
                        <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                          {project.description}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
