import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { WHY_CHOOSE_US } from "../data/companyData";
import {
  ParallaxLayer,
  RevealBlock,
  SectionHeader,
  SectionParallaxBackdrop,
} from "./ScrollPrimitives";

export default function WhyChooseUs() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 75%", "end 70%"],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      ref={sectionRef}
      id="features"
      className="relative py-12 md:py-24 bg-white dark:bg-slate-950 transition-colors duration-300 overflow-x-clip"
    >
      {/* Multi-Plane Meridian Parallax Backdrop (clipped independently so sticky column works) */}
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="meridian"
        testId="why-choose-us-parallax-backdrop"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          {/* Sticky Editorial Lead — subtle counter-weighted parallax plane */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <ParallaxLayer targetRef={sectionRef} offset={-12}>
              <RevealBlock>
                <SectionHeader
                  index="07"
                  category="Engineering Standards"
                  title="Built for Long-Term"
                  highlight="Operational Governance"
                  description="Traditional map vendors deliver static files. We architect governed spatial infrastructures designed for high-concurrency enterprise workflows."
                />
              </RevealBlock>
            </ParallaxLayer>
          </div>

          {/* Scroll-linked vertical progress & parallax pillars (2-col compact on mobile) */}
          <div className="lg:col-span-7 relative pl-0 lg:pl-10">
            {/* Scroll progress track (desktop only) */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute left-0 top-2 bottom-2 w-px bg-slate-200 dark:bg-slate-800"
            />
            <motion.div
              aria-hidden="true"
              style={{ scaleY: lineScaleY }}
              className="hidden lg:block absolute left-0 top-2 bottom-2 w-[2px] origin-top bg-blue-600 dark:bg-blue-400"
            />

            <ParallaxLayer
              targetRef={sectionRef}
              offset={14}
              className="grid grid-cols-2 lg:grid-cols-1 gap-2.5 lg:gap-0 lg:space-y-9"
            >
              {WHY_CHOOSE_US.map((item, idx) => (
                <ParallaxLayer
                  key={item.title}
                  offset={idx % 2 === 0 ? 8 : -6}
                >
                  <motion.article
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileTap={{ scale: 0.985 }}
                    viewport={{ once: true, amount: 0.05 }}
                    transition={{ duration: 0.32, delay: idx * 0.04 }}
                    className="h-full relative rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/85 dark:bg-slate-900/80 p-3.5 sm:p-6 md:p-7 geo-card-surface"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 mb-1.5 sm:mb-3">
                      <span className="font-mono text-[10px] sm:text-xs font-semibold text-blue-600 dark:text-blue-400 truncate">
                        0{idx + 1} · {item.highlight}
                      </span>
                      <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400">
                        {item.tags.join(" · ")}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-xs sm:text-xl leading-snug text-slate-950 dark:text-white mb-1 sm:mb-2">
                      {item.title}
                    </h3>
                    <p className="text-[11px] sm:text-sm md:text-base text-slate-600 dark:text-slate-300 leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none">
                      {item.desc}
                    </p>
                  </motion.article>
                </ParallaxLayer>
              ))}
            </ParallaxLayer>
          </div>
        </div>
      </div>
    </section>
  );
}
