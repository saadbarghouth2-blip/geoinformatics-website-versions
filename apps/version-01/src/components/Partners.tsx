import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, Building2, GraduationCap, Landmark } from "lucide-react";
import { PARTNERS } from "../data/companyData";
import { SectionHeader, RevealBlock } from "./ScrollPrimitives";

const SECTORS = ["All", "Government", "Private", "Education"] as const;

export default function Partners({ standalone = false }: { standalone?: boolean }) {
  const [sector, setSector] = useState<string>("All");
  const filtered = sector === "All" ? PARTNERS : PARTNERS.filter((p) => p.sector === sector);

  const sectorIcon = (s: string) => {
    if (s === "Government") return <Landmark className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />;
    if (s === "Education") return <GraduationCap className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />;
    return <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />;
  };

  return (
    <section
      className={`${
        standalone ? "pt-20 md:pt-32 pb-14 md:pb-20" : "py-12 md:py-24"
      } bg-white dark:bg-slate-950 transition-colors duration-300`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-10">
          <SectionHeader
            index="09"
            category="Strategic Alliances"
            title="Public & Enterprise"
            highlight="Partners"
            description="Long-term spatial engineering collaborations with ministries, urban development authorities, energy operators, and research universities."
          />

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0 overflow-x-auto">
            {SECTORS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setSector(tab)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  sector === tab
                    ? "bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </RevealBlock>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
          {filtered.map((partner, idx) => (
            <motion.article
              key={partner.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileTap={{ scale: 0.985 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.28, delay: idx * 0.03 }}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 p-3 sm:p-6 flex flex-col justify-between gap-3 sm:gap-5 geo-card-surface"
            >
              <div className="space-y-1.5 sm:space-y-3">
                <div className="flex items-center justify-between gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1 font-medium truncate">
                    {sectorIcon(partner.sector)}
                    <span>{partner.sector}</span>
                  </span>
                  <span className="hidden sm:inline font-mono shrink-0">{partner.location}</span>
                </div>
                <h3 className="font-display font-bold text-xs sm:text-lg leading-snug text-slate-950 dark:text-white line-clamp-2 sm:line-clamp-none">
                  {partner.name}
                </h3>
                <p className="text-[11px] sm:text-sm text-slate-600 dark:text-slate-300 leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                  {partner.desc}
                </p>
              </div>

              <div className="pt-2.5 sm:pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[10px] sm:text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                <span>{partner.projectsCount} Programs</span>
                <span className="hidden sm:inline">Since {partner.since}</span>
                <span className="sm:hidden">{partner.since}</span>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="mt-6 sm:mt-10 flex justify-end">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
          >
            <span>Discuss an enterprise partnership</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
