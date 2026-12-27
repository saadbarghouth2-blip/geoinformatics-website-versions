import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, ChevronDown, Search } from "lucide-react";
import { FAQ_ITEMS } from "../data/faqData";
import { searchFaqKnowledge } from "../utils/spatialSearch";
import { SectionHeader } from "../components/ScrollPrimitives";

export default function FAQPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [openId, setOpenId] = useState<string | number | null>(FAQ_ITEMS[0]?.id ?? null);
  const [visibleCount, setVisibleCount] = useState(20);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(FAQ_ITEMS.map((item) => item.category)));
    return ["All", ...unique.slice(0, 7)];
  }, []);

  const results = useMemo(() => searchFaqKnowledge(FAQ_ITEMS, query, category), [query, category]);
  const displayed = results.slice(0, visibleCount);

  return (
    <section className="pt-28 md:pt-32 pb-24 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <SectionHeader
            index="11"
            category="Technical Knowledge Base"
            title="Architecture &"
            highlight="Engineering FAQ"
            description="Search answers across Enterprise GIS deployments, OGC compliance, BIM-GIS pipelines, GeoAI automation, and training cohorts."
          />
        </div>

        {/* SLA & Procurement Quick Reference */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-[11px] font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Deployment Security
            </div>
            <div className="mt-1 font-display font-bold text-sm text-slate-950 dark:text-white">
              On-Premise &amp; Air-Gapped Ready
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Full sovereign data residency for ministries and regulated utilities.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-[11px] font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Standards Compliance
            </div>
            <div className="mt-1 font-display font-bold text-sm text-slate-950 dark:text-white">
              OGC · ISO 19115 · ASPRS RMSE
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Audit-ready metadata catalogs and sub-decimeter geodetic QA reports.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-[11px] font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Response SLA
            </div>
            <div className="mt-1 font-display font-bold text-sm text-slate-950 dark:text-white">
              24/7 Mission Support Tier
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Dedicated Dokki engineering escalation desk &amp; knowledge transfer.
            </p>
          </div>
        </div>

        {/* Search & Category Tabs */}
        <div className="space-y-4 mb-8">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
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
              placeholder="Search questions (e.g. ArcGIS Enterprise, LiDAR, BIM, PostGIS)..."
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setVisibleCount(20);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                  category === cat
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-500/50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
          {results.length} matching entries
        </div>

        {displayed.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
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
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden">
            {displayed.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full text-left px-6 py-4.5 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div>
                      <span className="text-[11px] font-mono text-blue-600 dark:text-blue-400">
                        {item.category}
                      </span>
                      <div className="font-display font-semibold text-base text-slate-950 dark:text-white mt-0.5">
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
                        <div className="px-6 pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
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
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((n) => n + 25)}
              className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-blue-500"
            >
              Load More ({results.length - visibleCount} remaining)
            </button>
          </div>
        )}

        <div className="mt-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
