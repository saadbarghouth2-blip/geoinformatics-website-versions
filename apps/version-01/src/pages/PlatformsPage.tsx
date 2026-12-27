import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, Check, Layers, Server, ShieldCheck, X } from "lucide-react";
import { GEO_PLATFORMS, PlatformProduct } from "../data/solutionsData";
import ArchitectureFlowSection from "../components/ArchitectureFlowSection";
import SpatialSatelliteInspector from "../components/SpatialSatelliteInspector";
import ModalPortal from "../components/ModalPortal";
import { RevealBlock, SectionHeader } from "../components/ScrollPrimitives";

const PLATFORM_CATEGORIES = [
  "All",
  "Enterprise Portal",
  "Workflow & Permitting",
  "Command & Safety",
  "3D Digital Twin",
  "Field Mobility",
  "Earth Observation",
] as const;

export default function PlatformsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selected, setSelected] = useState<PlatformProduct | null>(null);

  useEffect(() => {
    const focus = searchParams.get("focus");
    if (focus) {
      const match = GEO_PLATFORMS.find((p) => p.id === focus);
      if (match) setSelected(match);
    }
  }, [searchParams]);

  const closeModal = () => {
    setSelected(null);
    if (searchParams.has("focus")) {
      searchParams.delete("focus");
      setSearchParams(searchParams, { replace: true });
    }
  };

  const visiblePlatforms =
    activeCategory === "All"
      ? GEO_PLATFORMS
      : GEO_PLATFORMS.filter((p) => p.category === activeCategory);

  return (
    <section className="pt-20 md:pt-32 pb-16 md:pb-24 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-6 md:mb-10">
          <SectionHeader
            index="02"
            category="Enterprise Software Suite"
            title="GeoInformatics"
            highlight="Spatial Platforms"
            description="Production-tested software platforms engineered for national spatial data infrastructures, automated permitting workflows, incident command centers, subsurface 3D digital twins, and SAR satellite intelligence."
          />
          <Link
            to="/industries"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Explore Industry Deployments</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 mb-6 sm:mb-10">
          {PLATFORM_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeCategory === cat
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {cat === "All" ? "All Platforms" : cat}
            </button>
          ))}
        </div>

        {/* Platform Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
          {visiblePlatforms.map((platform, idx) => (
            <motion.article
              key={platform.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col geo-card-surface"
            >
              <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                <img
                  src={platform.image}
                  alt={platform.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
                <div className="absolute bottom-2 left-2.5 right-2.5 sm:bottom-3 sm:left-4 sm:right-4 flex items-center justify-between text-[10px] sm:text-xs font-mono text-blue-300">
                  <span className="truncate">{platform.code} · {platform.category}</span>
                </div>
              </div>

              <div className="p-3 sm:p-6 flex-1 flex flex-col justify-between gap-2.5 sm:gap-5">
                <div className="space-y-1.5 sm:space-y-3">
                  <div>
                    <h3 className="font-display font-bold text-xs sm:text-xl text-slate-950 dark:text-white leading-snug line-clamp-2 sm:line-clamp-none">
                      {platform.name}
                    </h3>
                    <p className="text-[11px] sm:text-xs font-medium text-blue-600 dark:text-blue-400 mt-0.5 sm:mt-1 line-clamp-1 sm:line-clamp-none">
                      {platform.tagline}
                    </p>
                  </div>

                  <p className="text-[11px] sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-3">
                    {platform.summary}
                  </p>

                  <div className="hidden sm:grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                    {platform.metrics.map((m) => (
                      <div key={m.label}>
                        <div className="font-mono font-semibold text-xs text-slate-950 dark:text-white">
                          {m.value}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                          {m.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2.5 sm:pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(platform);
                      setSearchParams({ focus: platform.id }, { replace: true });
                    }}
                    className="inline-flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                  >
                    <span className="sm:hidden">Architecture</span>
                    <span className="hidden sm:inline">Platform Architecture</span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                  </button>
                  <span className="hidden sm:inline text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {platform.deploymentModes[0]}
                  </span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Security, Sovereignty & API Interoperability Matrix */}
        <RevealBlock className="mt-10 sm:mt-16 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="p-4 sm:p-6 md:p-8 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Deployment Governance &amp; Interoperability</span>
              </div>
              <h2 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-1">
                Platform Security, OGC APIs &amp; Hosting Topologies
              </h2>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <span>Request Security Dossier</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-6 font-medium">Platform</th>
                  <th className="py-3.5 px-6 font-medium">API &amp; Telemetry Bus</th>
                  <th className="py-3.5 px-6 font-medium">Access &amp; Security Controls</th>
                  <th className="py-3.5 px-6 font-medium">Hosting Modes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {GEO_PLATFORMS.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-950/40">
                    <td className="py-4 px-6">
                      <div className="font-display font-semibold text-slate-950 dark:text-white">
                        {p.name}
                      </div>
                      <div className="text-xs font-mono text-blue-600 dark:text-blue-400">{p.code}</div>
                    </td>
                    <td className="py-4 px-6 font-mono text-xs text-slate-700 dark:text-slate-300">
                      {p.apiProtocol || p.architecture}
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-600 dark:text-slate-300">
                      {p.securitySpec || "Role-Based Access Control + TLS 1.3"}
                    </td>
                    <td className="py-4 px-6 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {p.deploymentModes.join(" · ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </RevealBlock>
      </div>

      {/* Connected 5-Stage Intelligence Funnel & Y1-Y7 Accuracy Simulator */}
      <div className="mt-10 sm:mt-16">
        <ArchitectureFlowSection sectionIndex="02B" />
        <SpatialSatelliteInspector compact sectionIndex="02C" />
      </div>

      {/* Platform Detailed Architecture Modal */}
      <ModalPortal isOpen={Boolean(selected)} onClose={closeModal}>
        {selected && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="platform-modal-title"
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[calc(100vh-3rem)] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl flex flex-col"
          >
            <div className="relative h-52 sm:h-60 shrink-0 bg-slate-900">
              <img
                src={selected.image}
                alt={selected.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-transparent" />
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close platform specifications"
                className="absolute top-4 right-4 z-10 h-9 w-9 rounded-lg bg-slate-950/80 text-white hover:bg-blue-600 inline-flex items-center justify-center transition-colors border border-white/15"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-5 left-6 right-6">
                <div className="text-xs font-mono text-blue-300">
                  {selected.code} · {selected.category}
                </div>
                <h3 id="platform-modal-title" className="font-display font-bold text-2xl text-white mt-1">
                  {selected.name}
                </h3>
                <div className="text-xs text-slate-300 mt-0.5">{selected.tagline}</div>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-6 md:p-7 space-y-6">
              <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {selected.summary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                {selected.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{m.label}</div>
                    <div className="font-mono font-bold text-base text-blue-600 dark:text-blue-400 mt-0.5">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-7">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                    Core Functional Modules
                  </h4>
                  <ul className="space-y-2.5">
                    {selected.capabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                        <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="md:col-span-5 space-y-5">
                  <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Reference Stack</span>
                    </div>
                    <p className="text-xs font-mono text-slate-800 dark:text-slate-200 leading-relaxed">
                      {selected.architecture}
                    </p>
                  </div>

                  <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <Server className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Deployment Topologies</span>
                    </div>
                    <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      {selected.deploymentModes.map((mode) => (
                        <li key={mode}>· {mode}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="shrink-0 px-6 md:px-7 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Close
              </button>
              <Link
                to={`/contact?service=${encodeURIComponent(selected.name)}&scope=${encodeURIComponent(
                  `Platform evaluation & architecture briefing for ${selected.name} (${selected.architecture}).`
                )}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
              >
                <span>Request Platform Demo</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        )}
      </ModalPortal>
    </section>
  );
}
