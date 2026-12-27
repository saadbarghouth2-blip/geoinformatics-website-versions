import { useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { TESTIMONIALS } from "../data/companyData";
import {
  RevealBlock,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
} from "./ScrollPrimitives";

export default function Testimonials({ standalone = false }: { standalone?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const current = TESTIMONIALS[index];

  const prev = () => setIndex((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  const next = () => setIndex((i) => (i + 1) % TESTIMONIALS.length);

  return (
    <section
      ref={sectionRef}
      className={`relative overflow-hidden ${
        standalone ? "pt-28 md:pt-32 pb-20" : "py-20 md:py-28"
      } bg-slate-50 dark:bg-blue-800/40 border-y border-slate-200 dark:border-slate-800/80 transition-colors duration-300`}
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="coordinate-wash"
        testId="testimonials-parallax-backdrop"
      />
      <ScrollSectionStage className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <SectionHeader
            index="08"
            category="Client Evidence"
            title="Verified Outcomes from"
            highlight="Regional Stakeholders"
            description="Measurable cycle-time reductions and spatial governance results reported by project directors."
          />

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous testimonial"
              className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 px-2 tabular-nums">
              {String(index + 1).padStart(2, "0")} / {String(TESTIMONIALS.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={next}
              aria-label="Next testimonial"
              className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </RevealBlock>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Active Quote Panel */}
          <div className="lg:col-span-8 rounded-xl bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 p-7 md:p-10 flex flex-col justify-between min-h-[280px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <Quote className="w-7 h-7 text-blue-600/70 dark:text-blue-400/70" aria-hidden="true" />
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Project · {current.project}
                  </span>
                </div>

                <blockquote className="font-display text-xl md:text-2xl text-slate-900 dark:text-slate-100 leading-relaxed">
                  “{current.text}”
                </blockquote>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-slate-950 dark:text-white">{current.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {current.position} · {current.company}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Interactive Stakeholder Index */}
          <div className="lg:col-span-4 flex flex-col divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-blue-800 overflow-hidden">
            {TESTIMONIALS.map((item, i) => {
              const active = i === index;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`w-full text-left px-5 py-4 transition-colors ${
                    active
                      ? "bg-blue-50/80 dark:bg-blue-950/40 text-slate-950 dark:text-white"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  }`}
                >
                  <div className="text-sm font-semibold">{item.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {item.company}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </ScrollSectionStage>
    </section>
  );
}
