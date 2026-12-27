import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Check } from "lucide-react";
import { TIMELINE_MILESTONES } from "../data/companyData";
import { SectionHeader } from "../components/ScrollPrimitives";

export default function TimelinePage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 75%", "end 80%"],
  });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section className="pt-28 md:pt-32 pb-24 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <SectionHeader
            index="10"
            category="Company Trajectory"
            title="Over 30 Years of Spatial"
            highlight="Engineering Milestones"
            description="From early geomatics and field surveying foundations to national infrastructure and GeoAI programs across Egypt and the Gulf."
          />
        </div>

        {/* Cumulative Trajectory Summary */}
        <div className="mb-12 grid grid-cols-2 sm:grid-cols-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
          {[
            { label: "Heritage", value: "30+ Years" },
            { label: "Regional Hubs", value: "4 Offices" },
            { label: "Regional Coverage", value: "Egypt · KSA · Oman" },
            { label: "Cumulative Impact", value: "200+ Programs" },
          ].map((stat) => (
            <div key={stat.label} className="p-4">
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">{stat.label}</div>
              <div className="font-mono font-bold text-base text-blue-600 dark:text-blue-400 mt-0.5">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        <div ref={trackRef} className="relative pl-8 md:pl-12 space-y-8">
          <div className="absolute left-2 top-2 bottom-2 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
          <motion.div
            style={{ scaleY }}
            className="absolute left-2 top-2 bottom-2 w-[2px] origin-top bg-blue-600 dark:bg-blue-400"
            aria-hidden="true"
          />

          {TIMELINE_MILESTONES.map((m, idx) => (
            <motion.article
              key={m.year}
              initial={{ opacity: 0, x: 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className="relative rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-7"
            >
              <span
                aria-hidden="true"
                className="absolute -left-[31px] md:-left-[47px] top-7 w-3 h-3 rounded-full bg-blue-600 border-2 border-white dark:border-slate-950"
              />
              <div className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                {m.year}
              </div>
              <h3 className="font-display font-bold text-xl text-slate-950 dark:text-white mt-1">
                {m.title}
              </h3>
              <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                {m.description}
              </p>
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-x-6 gap-y-2">
                {m.achievements.map((ach) => (
                  <span key={ach} className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                    <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <span>{ach}</span>
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
