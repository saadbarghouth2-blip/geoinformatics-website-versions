import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Check, CheckSquare, ChevronDown, ChevronsUpDown, Copy, Search, Square } from "lucide-react";
import { FAQ_ITEMS } from "../data/faqData";
import { searchFaqKnowledge } from "../utils/spatialSearch";
import {
  RFP_CHECKLIST_OPTIONS,
  buildRfpChecklistScope,
} from "../utils/pageInteractiveHelpers";
import { computeRfpReadinessScore } from "../utils/subpageInteractions";
import { FaqComplianceStage } from "../components/scrollytelling/SystemsAndNetworkScrollyStages";
import {
  PageScrollRail,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
  SpringCountValue,
} from "../components/ScrollPrimitives";

export default function FAQPage() {
  const sectionRef = useRef<HTMLElement>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [openIds, setOpenIds] = useState<Set<string | number>>(
    () => new Set(FAQ_ITEMS[0] ? [FAQ_ITEMS[0].id] : [])
  );
  const [visibleCount, setVisibleCount] = useState(20);
  const [selectedRfpIds, setSelectedRfpIds] = useState<string[]>(["sovereign-onprem", "postgis-sdi"]);
  const [copiedRfp, setCopiedRfp] = useState(false);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(FAQ_ITEMS.map((item) => item.category)));
    return ["All", ...unique.slice(0, 7)];
  }, []);

  const results = useMemo(() => searchFaqKnowledge(FAQ_ITEMS, query, category), [query, category]);
  const displayed = results.slice(0, visibleCount);
  const rfpScope = useMemo(() => buildRfpChecklistScope(selectedRfpIds), [selectedRfpIds]);
  const rfpReadinessPct = useMemo(
    () => computeRfpReadinessScore(selectedRfpIds.length, RFP_CHECKLIST_OPTIONS.length),
    [selectedRfpIds.length]
  );
  const faqChapters = useMemo(
    () => [
      { id: "faq-standards", index: "01", label: "Standards" },
      { id: "faq-docs", index: "02", label: "Knowledge Docs" },
      { id: "faq-rfp", index: "03", label: "RFP Builder" },
    ],
    []
  );

  const allDisplayedOpen =
    displayed.length > 0 && displayed.every((item) => openIds.has(item.id));

  const toggleItem = (id: string | number) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllDisplayed = () => {
    if (allDisplayedOpen) {
      setOpenIds(new Set());
    } else {
      setOpenIds(new Set(displayed.map((d) => d.id)));
    }
  };

  const toggleRfpOption = (id: string) => {
    setSelectedRfpIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopyRfp = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(rfpScope.summaryText).catch(() => {});
    }
    setCopiedRfp(true);
    window.setTimeout(() => setCopiedRfp(false), 1800);
  };

  return (
    <section
      ref={sectionRef}
      className="relative overflow-x-clip pt-20 md:pt-32 pb-20 md:pb-24 bg-slate-50 dark:bg-blue-900 min-h-screen transition-colors duration-300"
    >
      <PageScrollRail chapters={faqChapters} ariaLabel="FAQ page chapter navigation" />
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="meridian"
        testId="faq-page-parallax-backdrop"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div id="faq-standards" className="scroll-mt-24 mb-8 sm:mb-10">
          <SectionHeader
            index="11"
            category="Technical Knowledge Base"
            title="Architecture &"
            highlight="Engineering FAQ"
            description="Search answers across Enterprise GIS deployments, OGC compliance, BIM-GIS pipelines, GeoAI automation, and training cohorts."
          />
        </div>

        {/* SLA & Procurement Quick Reference */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-4">
            <div className="text-xs font-mono font-medium text-blue-600 dark:text-blue-400">
              Deployment Security
            </div>
            <div className="mt-1 font-display font-bold text-sm text-slate-950 dark:text-white">
              On-Premise &amp; Air-Gapped Ready
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Full sovereign data residency for ministries and regulated utilities.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-4">
            <div className="text-xs font-mono font-medium text-blue-600 dark:text-blue-400">
              Standards Compliance
            </div>
            <div className="mt-1 font-display font-bold text-sm text-slate-950 dark:text-white">
              OGC · ISO 19115 · ASPRS RMSE
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Audit-ready metadata catalogs and sub-decimeter geodetic QA reports.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-4">
            <div className="text-xs font-mono font-medium text-blue-600 dark:text-blue-400">
              Response SLA
            </div>
            <div className="mt-1 font-display font-bold text-sm text-slate-950 dark:text-white">
              24/7 Mission Support Tier
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Dedicated Dokki engineering escalation desk &amp; knowledge transfer.
            </p>
          </div>
        </div>
      </div>

      {/* Pinned 3-Act ISO / OGC Tender Compliance Calibration Aperture */}
      <div className="my-10 sm:my-14">
        <FaqComplianceStage />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Asymmetric Sticky Documentation Explorer (4-col Controls + 8-col Accordion) */}
        <div id="faq-docs" className="scroll-mt-24">
          <ScrollSectionStage hairline depth={false}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <aside className="lg:col-span-4 lg:sticky lg:top-28 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-4 sm:p-5 space-y-4">
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <label htmlFor="faq-search" className="sr-only">
                    Search technical documentation
                  </label>
                  <input
                    id="faq-search"
                    type="search"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setVisibleCount(20);
                    }}
                    placeholder="Search GIS, LiDAR, PostGIS..."
                    className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1.5 text-[11px] font-mono">
                  <div className="text-slate-500 dark:text-slate-400">Popular Topics:</div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {["PostGIS", "LiDAR", "BIM", "SAR", "OGC"].map((topic) => {
                      const isTopic = query.toLowerCase() === topic.toLowerCase();
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => {
                            setQuery(isTopic ? "" : topic);
                            setVisibleCount(20);
                          }}
                          className={`px-2.5 py-1 rounded-md border transition-colors ${
                            isTopic
                              ? "bg-blue-600 border-blue-600 text-white"
                              : "bg-slate-50 dark:bg-blue-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-500"
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Knowledge Categories
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {categories.map((cat) => {
                      const isSelected = category === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setCategory(cat);
                            setVisibleCount(20);
                          }}
                          className={`relative px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                            isSelected
                              ? "text-white border-blue-600"
                              : "bg-slate-50 dark:bg-blue-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-500/50"
                          }`}
                        >
                          {isSelected && (
                            <motion.span
                              layoutId="faq-cat-highlight"
                              transition={{ type: "spring", stiffness: 360, damping: 30 }}
                              className="absolute inset-0 rounded-md bg-blue-600"
                            />
                          )}
                          <span className="relative z-10">{cat}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {results.length} matching entries
                  </div>
                  {displayed.length > 0 && (
                    <button
                      type="button"
                      onClick={toggleAllDisplayed}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
                    >
                      <ChevronsUpDown className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      <span>{allDisplayedOpen ? "Collapse" : "Expand All"}</span>
                    </button>
                  )}
                </div>
              </aside>

              <div className="lg:col-span-8 space-y-6">
                {displayed.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-10 text-center space-y-3">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      No matching documentation entries found for "{query}".
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setCategory("All");
                      }}
                      className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium"
                    >
                      Reset Search
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-blue-800 overflow-hidden">
                    {displayed.map((item) => {
                      const isOpen = openIds.has(item.id);
                      return (
                        <div key={item.id}>
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => toggleItem(item.id)}
                            className="w-full text-left px-6 py-4.5 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <div>
                              <span className="text-xs font-mono text-blue-600 dark:text-blue-400">
                                {item.category}
                              </span>
                              <div className="font-display font-semibold text-base text-slate-950 dark:text-white mt-0.5 [text-wrap:balance]">
                                {item.question}
                              </div>
                            </div>
                            <ChevronDown
                              className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                                isOpen ? "rotate-180 text-blue-600" : ""
                              }`}
                              aria-hidden="true"
                            />
                          </button>

                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                              >
                                <div className="px-6 pb-5 text-sm md:text-[15px] text-slate-600 dark:text-slate-300 leading-[1.72] max-w-[68ch]">
                                  {item.answer}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                )}

                {results.length > visibleCount && (
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((n) => n + 25)}
                      className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-blue-800 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-blue-500"
                    >
                      Load More ({results.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </ScrollSectionStage>
        </div>

        {/* Interactive RFP Requirements Builder with Live Readiness Meter */}
        <div id="faq-rfp" className="scroll-mt-24 mt-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-6 md:p-8 space-y-6 geo-card-surface">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-blue-600 dark:text-blue-400">
                RFP Readiness Completeness
              </span>
              <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                <SpringCountValue value={rfpReadinessPct} suffix="%" /> ({selectedRfpIds.length}/{RFP_CHECKLIST_OPTIONS.length})
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500"
                initial={false}
                animate={{ width: `${rfpReadinessPct}%` }}
                transition={{ type: "spring", stiffness: 240, damping: 28 }}
              />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                Interactive Procurement Workbench · {selectedRfpIds.length} Selected
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-1">
                Compile Technical RFP Checklist Scope
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={handleCopyRfp}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-blue-900 hover:border-blue-500 text-slate-700 dark:text-slate-200 text-xs font-medium whitespace-nowrap transition-colors"
              >
                {copiedRfp ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                    <span>Copied Spec</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <span>Copy Clause</span>
                  </>
                )}
              </button>
              <Link
                to={rfpScope.contactUrl}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0"
              >
                <span>Send Pre-Filled Scope</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {RFP_CHECKLIST_OPTIONS.map((opt) => {
              const checked = selectedRfpIds.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleRfpOption(opt.id)}
                  aria-pressed={checked}
                  className={`text-left p-3.5 rounded-lg border transition-colors flex items-start gap-2.5 ${
                    checked
                      ? "border-blue-600 bg-blue-50/80 dark:bg-blue-950/40 text-slate-950 dark:text-white"
                      : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 text-slate-700 dark:text-slate-300 hover:border-blue-500/50"
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <span className="text-xs font-medium leading-snug">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 p-4">
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-1">
              Compiled Scope Preview
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {rfpScope.summaryText}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-bold text-lg text-slate-950 dark:text-white">
              Need an architecture review for your specific GIS stack?
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Connect directly with our solution architects in Dokki, Giza.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium whitespace-nowrap shrink-0"
          >
            <span>Ask an Architect</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
