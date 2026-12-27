import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  GitCompareArrows,
} from "lucide-react";
import type { ServiceItem } from "../../data/companyData";
import { InteractiveSpotlightCard } from "../ScrollPrimitives";
import { getServiceTechnicalProfile } from "../../utils/serviceCatalogHelpers";

interface ServiceCatalogCardProps {
  service: ServiceItem;
  idx: number;
  isHovered: boolean;
  isExpanded: boolean;
  isCompared: boolean;
  onHoverChange: (hovered: boolean) => void;
  onToggleExpand: () => void;
  onToggleCompare: () => void;
  onInspectBrief: () => void;
}

type InlineSpecTab = "capabilities" | "workflow" | "deliverables";

export default function ServiceCatalogCard({
  service,
  idx,
  isHovered,
  isExpanded,
  isCompared,
  onHoverChange,
  onToggleExpand,
  onToggleCompare,
  onInspectBrief,
}: ServiceCatalogCardProps) {
  const [inlineTab, setInlineTab] = useState<InlineSpecTab>("capabilities");
  const prefersReducedMotion = Boolean(useReducedMotion());
  const profile = getServiceTechnicalProfile(service.id);

  return (
    <InteractiveSpotlightCard
      as="article"
      tilt
      variant={idx % 3 === 0 ? "left" : idx % 3 === 1 ? "scale" : "right"}
      delay={Math.min(idx * 0.045, 0.24)}
      testId={`service-card-${service.id}`}
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden flex flex-col geo-card-surface hover:border-blue-500/60 hover:shadow-lg transition-shadow duration-200"
    >
      <button
        type="button"
        onClick={onInspectBrief}
        onMouseEnter={() => onHoverChange(true)}
        onMouseLeave={() => onHoverChange(false)}
        onFocus={() => onHoverChange(true)}
        onBlur={() => onHoverChange(false)}
        aria-label={`Inspect technical brief for ${service.title}`}
        className="relative aspect-[16/10] bg-blue-800 overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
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
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent pointer-events-none" />
        <motion.div
          animate={{ opacity: isHovered ? 0 : 1 }}
          transition={{ duration: 0.15 }}
          className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-200 pointer-events-none"
        >
          <span className="truncate">
            {service.index} · {service.subtitle}
          </span>
          <span className="text-cyan-300 font-semibold tabular-nums shrink-0">
            {profile.leadKpiValue}
          </span>
        </motion.div>

        <AnimatePresence>
          {isHovered && (
            <motion.div
              key="service-detail-overlay"
              data-testid={`service-card-overlay-${service.id}`}
              initial={
                prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }
              }
              transition={{
                duration: prefersReducedMotion ? 0 : 0.2,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="absolute inset-0 z-10 bg-blue-900/92 backdrop-blur-[2px] p-4 sm:p-5 flex flex-col justify-between text-white pointer-events-none"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-cyan-300">
                  <span className="truncate">
                    {service.index} · {service.category}
                  </span>
                  <span className="shrink-0 tabular-nums">{profile.deliveryCadence}</span>
                </div>
                <p className="text-xs text-slate-100 leading-relaxed line-clamp-3">
                  {service.extendedContent}
                </p>
              </div>
              <div className="pt-2.5 border-t border-slate-700/80 space-y-1">
                <div className="text-[10px] font-mono text-slate-400 truncate">
                  Tolerance · {profile.tolerance}
                </div>
                <div className="text-[11px] font-medium text-blue-300 truncate">
                  Impact · {service.businessValue}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </button>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3 sm:gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs font-mono">
            <span className="text-blue-600 dark:text-blue-400 truncate">
              {service.index} · {service.category}
            </span>
            <span className="text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
              {profile.deliveryCadence}
            </span>
          </div>

          <h3 className="font-display font-bold text-base sm:text-lg text-slate-950 dark:text-white leading-snug [text-wrap:balance]">
            {service.title}
          </h3>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-[1.65]">
            {service.description}
          </p>

          <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
            {service.tags.join(" · ")}
          </div>

          {/* Tolerance & Metric Hairline Strip */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800/80 text-[11px]">
            <div>
              <span className="font-mono text-slate-400 dark:text-slate-500 block">
                Benchmark
              </span>
              <span className="font-mono font-semibold text-blue-700 dark:text-cyan-300 tabular-nums">
                {profile.leadKpiValue} · {profile.leadKpiLabel}
              </span>
            </div>
            <div>
              <span className="font-mono text-slate-400 dark:text-slate-500 block">
                Tolerance
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-200 truncate block">
                {profile.tolerance}
              </span>
            </div>
          </div>

          {/* Expandable Rich Multi-Tab Engineering Drawer */}
          <AnimatePresence initial={false}>
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
                className="overflow-hidden"
              >
                <div className="mt-2 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-900 border border-slate-200 dark:border-slate-800">
                    {(
                      [
                        { id: "capabilities", label: "Capabilities" },
                        { id: "workflow", label: "Workflow" },
                        { id: "deliverables", label: "Deliverables" },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setInlineTab(t.id)}
                        className={`flex-1 py-1 px-2 rounded-md text-[11px] font-medium transition-colors ${
                          inlineTab === t.id
                            ? "bg-blue-600 text-white"
                            : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {inlineTab === "capabilities" && (
                    <ul className="space-y-1.5 text-slate-700 dark:text-slate-200">
                      {service.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check
                            className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {inlineTab === "workflow" && (
                    <ol className="space-y-1.5 text-slate-700 dark:text-slate-200">
                      {service.process.map((step, stepIdx) => (
                        <li key={step} className="flex items-start gap-2">
                          <span className="font-mono text-[11px] text-blue-600 dark:text-cyan-400 tabular-nums">
                            0{stepIdx + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  )}

                  {inlineTab === "deliverables" && (
                    <div className="space-y-2">
                      <div className="font-mono text-[11px] text-slate-700 dark:text-slate-200">
                        {profile.deliverableFormats.join(" · ")}
                      </div>
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                        ROI · {service.businessValue}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onInspectBrief}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
          >
            <span>Inspect Brief</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleCompare}
              aria-pressed={isCompared}
              aria-label={`${isCompared ? "Remove" : "Add"} ${service.title} ${isCompared ? "from" : "to"} side-by-side comparison`}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-mono transition-colors ${
                isCompared
                  ? "border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-cyan-300"
                  : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-500/50"
              }`}
            >
              <GitCompareArrows className="w-3 h-3" aria-hidden="true" />
              <span>{isCompared ? "Compared" : "Compare"}</span>
            </button>

            <button
              type="button"
              onClick={onToggleExpand}
              aria-expanded={isExpanded}
              className="inline-flex items-center gap-1 text-xs font-mono text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <span>{isExpanded ? "Hide" : "Specs"}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  isExpanded ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </InteractiveSpotlightCard>
  );
}
