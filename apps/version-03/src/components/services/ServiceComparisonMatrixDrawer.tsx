import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, GitCompareArrows, RotateCcw, X } from "lucide-react";
import type { ServiceItem } from "../../data/companyData";
import { buildServiceComparisonMatrix } from "../../utils/serviceCatalogHelpers";

interface ServiceComparisonMatrixDrawerProps {
  allServices: ServiceItem[];
  selectedIds: string[];
  onRemoveService: (id: string) => void;
  onResetStarter: () => void;
  onInspectBrief: (service: ServiceItem) => void;
}

export default function ServiceComparisonMatrixDrawer({
  allServices,
  selectedIds,
  onRemoveService,
  onResetStarter,
  onInspectBrief,
}: ServiceComparisonMatrixDrawerProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const matrix = buildServiceComparisonMatrix(allServices, selectedIds);

  return (
    <div
      id="services-compare"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden shadow-sm scroll-mt-24"
    >
      <div className="p-5 sm:p-7 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-50/75 dark:bg-blue-900/60">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
            <GitCompareArrows className="w-4 h-4" aria-hidden="true" />
            <span>02 · Side-by-Side Service Comparison Matrix (Up to 3 Practice Lines)</span>
          </div>
          <h2 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-0.5">
            Compare Tolerances, Standards, Deliverables &amp; Operational ROI
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onResetStarter}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Compare Twin + LiDAR + GeoAI</span>
          </button>

          {matrix.services.length > 0 && (
            <Link
              to={`/contact?service=${encodeURIComponent(
                matrix.services.map((s) => s.title).join(" + ")
              )}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap transition-colors"
            >
              <span>Bundle Scope ({matrix.services.length})</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {matrix.services.length === 0 ? (
          <motion.div
            key="empty-compare"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-8 text-center space-y-3"
          >
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Select up to 3 services using the Compare button on any practice card or load a recommended engineering trio.
            </p>
            <button
              type="button"
              onClick={onResetStarter}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors"
            >
              <span>Load Suggested 3-Service Stack</span>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key={matrix.services.map((s) => s.id).join("-")}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-x-auto"
          >
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-blue-900/35">
                  <th className="py-4 px-5 text-xs font-mono text-slate-500 dark:text-slate-400 w-48 align-top">
                    Technical Parameter
                  </th>
                  {matrix.services.map((svc) => (
                    <th key={svc.id} className="py-4 px-5 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-mono text-blue-600 dark:text-cyan-400">
                            {svc.index} · {svc.category}
                          </div>
                          <button
                            type="button"
                            onClick={() => onInspectBrief(svc)}
                            className="font-display font-bold text-sm text-slate-950 dark:text-white hover:text-blue-600 dark:hover:text-cyan-300 text-left mt-0.5 transition-colors"
                          >
                            {svc.title}
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveService(svc.id)}
                          aria-label={`Remove ${svc.title} from comparison`}
                          className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                {matrix.rows.map((row) => (
                  <tr
                    key={row.label}
                    className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3.5 px-5 font-mono text-slate-500 dark:text-slate-400 align-top">
                      {row.label}
                    </td>
                    {row.values.map((val, colIdx) => (
                      <td
                        key={`${row.label}-${matrix.services[colIdx].id}`}
                        className="py-3.5 px-5 text-slate-800 dark:text-slate-200 leading-relaxed align-top tabular-nums"
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
