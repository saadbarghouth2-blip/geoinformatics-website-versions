import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  GitCompareArrows,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { ServiceItem } from "../../data/companyData";
import { getServiceTechnicalProfile } from "../../utils/serviceCatalogHelpers";

interface ServiceCapabilityWorkbenchProps {
  services: ServiceItem[];
  activeServiceId: string;
  onSelectService: (id: string) => void;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onInspectBrief: (service: ServiceItem) => void;
}

type DossierTab = "capabilities" | "workflow" | "deliverables";

export default function ServiceCapabilityWorkbench({
  services,
  activeServiceId,
  onSelectService,
  compareIds,
  onToggleCompare,
  onInspectBrief,
}: ServiceCapabilityWorkbenchProps) {
  const [dossierTab, setDossierTab] = useState<DossierTab>("capabilities");
  const prefersReducedMotion = Boolean(useReducedMotion());

  const activeService =
    services.find((s) => s.id === activeServiceId) ?? services[0];

  if (!activeService) return null;

  const profile = getServiceTechnicalProfile(activeService.id);
  const isCompared = compareIds.includes(activeService.id);

  const gisGroup = services.filter((s) => s.category === "GIS & Engineering");
  const eoGroup = services.filter((s) => s.category === "Remote Sensing & EO");

  const renderSelectorButton = (service: ServiceItem) => {
    const isActive = service.id === activeService.id;

    return (
      <button
        key={service.id}
        type="button"
        onClick={() => onSelectService(service.id)}
        aria-pressed={isActive}
        className={`relative w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors flex items-center justify-between gap-3 ${
          isActive
            ? "border-blue-600/80 dark:border-blue-500/80 bg-blue-50/75 dark:bg-blue-950/35 text-slate-950 dark:text-white"
            : "border-transparent hover:border-slate-200 dark:hover:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300"
        }`}
      >
        <span className="min-w-0 text-xs sm:text-[13px] font-semibold">{service.title}</span>
        <ArrowRight className="w-4 h-4 shrink-0 text-blue-600 dark:text-blue-200" aria-hidden="true"/>
      </button>
    );
  };

  return (
    <div
      id="services-workbench"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden shadow-sm scroll-mt-24"
    >
      <div className="px-5 py-4 sm:px-7 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/80 dark:bg-blue-900/55">
        <div>
          <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
            Interactive Capability Workbench
          </div>
          <h2 className="font-display font-bold text-base sm:text-lg text-slate-950 dark:text-white mt-0.5">
            Select Any Practice Line to Inspect Tolerance Specs, Workflow &amp; Deliverables
          </h2>
        </div>
        <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
          Showing {services.length} Practice {services.length === 1 ? "Line" : "Lines"}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Navigation Rail */}
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4 max-h-[520px] lg:max-h-none overflow-y-auto">
          {gisGroup.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 pb-1.5 text-[11px] font-mono text-blue-600 dark:text-blue-400 border-b border-slate-200 dark:border-slate-800">
                GIS &amp; Spatial Engineering
              </div>
              <div className="space-y-1 pt-1">{gisGroup.map(renderSelectorButton)}</div>
            </div>
          )}

          {eoGroup.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 pb-1.5 text-[11px] font-mono text-cyan-700 dark:text-cyan-400 border-b border-slate-200 dark:border-slate-800">
                Remote Sensing &amp; Earth Observation
              </div>
              <div className="space-y-1 pt-1">{eoGroup.map(renderSelectorButton)}</div>
            </div>
          )}
        </div>

        {/* Right Live Animated Technical Dossier */}
        <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeService.id}
              initial={
                prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }
              }
              transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
              className="space-y-5"
            >
              {/* Visual Hero Card */}
              <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 h-44 sm:h-52 bg-blue-900">
                <img
                  src={activeService.image}
                  alt={activeService.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-transparent" />
                <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 px-3 py-1.5 rounded-lg bg-blue-900/80 border border-white/15 text-right">
                  <div className="font-mono font-bold text-base sm:text-lg text-cyan-300 tabular-nums leading-none">
                    {profile.leadKpiValue}
                  </div>
                  <div className="text-[10px] font-mono text-slate-300 mt-0.5">
                    {profile.leadKpiLabel}
                  </div>
                </div>
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5">
                  <div className="text-[11px] font-mono text-cyan-300">
                    {activeService.index} · {activeService.category} · {activeService.subtitle}
                  </div>
                  <h3 className="font-display font-bold text-lg sm:text-2xl text-white mt-0.5 [text-wrap:balance]">
                    {activeService.title}
                  </h3>
                </div>
              </div>

              {/* Extended Executive Description */}
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeService.extendedContent}
              </p>

              {/* 3-Column Engineering Specs Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-blue-900/60 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
                <div className="p-3.5">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Spatial Tolerance
                  </div>
                  <div className="text-xs font-semibold text-slate-950 dark:text-white mt-0.5 tabular-nums">
                    {profile.tolerance}
                  </div>
                </div>
                <div className="p-3.5">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Typical Cadence
                  </div>
                  <div className="text-xs font-semibold text-slate-950 dark:text-white mt-0.5 tabular-nums">
                    {profile.deliveryCadence}
                  </div>
                </div>
                <div className="p-3.5">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Verified Standards
                  </div>
                  <div className="text-xs font-semibold text-blue-700 dark:text-cyan-300 mt-0.5 truncate">
                    {profile.standards.slice(0, 2).join(" · ")}
                  </div>
                </div>
              </div>

              {/* Interactive Sub-Dossier Switcher */}
              <div className="space-y-3">
                <div
                  role="tablist"
                  aria-label="Inspect service technical details"
                  className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-900 border border-slate-200 dark:border-slate-800"
                >
                  {(
                    [
                      { id: "capabilities", label: "Core Capabilities (6)" },
                      { id: "workflow", label: "Execution Stages (4)" },
                      { id: "deliverables", label: "Deliverables & Sectors" },
                    ] as const
                  ).map((tab) => {
                    const selected = dossierTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setDossierTab(tab.id)}
                        className={`relative px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                          selected
                            ? "text-white"
                            : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                        }`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="workbench-dossier-tab"
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                            className="absolute inset-0 rounded-md bg-blue-600"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  {dossierTab === "capabilities" && (
                    <motion.div
                      key="tab-cap"
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1"
                    >
                      {activeService.features.map((feat) => (
                        <div
                          key={feat}
                          className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 p-2.5 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-blue-900/40"
                        >
                          <Check
                            className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </motion.div>
                  )}

                  {dossierTab === "workflow" && (
                    <motion.div
                      key="tab-flow"
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1"
                    >
                      {activeService.process.map((step, sIdx) => (
                        <div
                          key={step}
                          className="p-3 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-blue-900/50 flex items-start gap-3"
                        >
                          <span className="font-mono text-xs font-bold text-blue-600 dark:text-cyan-400 tabular-nums">
                            0{sIdx + 1}
                          </span>
                          <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                            {step}
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}

                  {dossierTab === "deliverables" && (
                    <motion.div
                      key="tab-deliv"
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1"
                    >
                      <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-blue-900/50 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-mono text-blue-600 dark:text-blue-400">
                          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Production Schemas &amp; Outputs</span>
                        </div>
                        <div className="text-xs font-mono text-slate-800 dark:text-slate-200 leading-relaxed">
                          {profile.deliverableFormats.join(" · ")}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-blue-900/50 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Primary Target Sectors</span>
                        </div>
                        <div className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                          {profile.targetSectors.join(" · ")}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Outcome ROI + Workbench Actions */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                  <Sparkles
                    className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{activeService.businessValue}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleCompare(activeService.id)}
                    aria-pressed={isCompared}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                      isCompared
                        ? "border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300"
                        : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-500/60"
                    }`}
                  >
                    <GitCompareArrows className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isCompared ? "In Matrix" : "Compare"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onInspectBrief(activeService)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/60 whitespace-nowrap transition-colors"
                  >
                    <span>Full Brief</span>
                  </button>

                  <Link
                    to={`/contact?service=${encodeURIComponent(activeService.title)}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap transition-colors"
                  >
                    <span>Scope Work</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
