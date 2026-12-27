import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { WHY_CHOOSE_US } from "../data/companyData";
import {
  InteractiveSpotlightCard,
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
  const beaconTop = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section
      ref={sectionRef}
      id="features"
      className="scroll-mt-24 relative py-12 md:py-24 bg-white dark:bg-blue-900 transition-colors duration-300 overflow-x-clip"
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
            <ParallaxLayer targetRef={sectionRef} offset={-6}>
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

          {/* Scroll-linked vertical progress spine & pillars (2-col compact on mobile) */}
          <div className="lg:col-span-7 relative pl-0 lg:pl-10">
            {/* Scroll progress track (desktop only) */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute left-0 top-2 bottom-2 w-px bg-slate-200 dark:bg-slate-800"
            />
            <motion.div
              aria-hidden="true"
              style={{ scaleY: lineScaleY }}
              className="hidden lg:block absolute left-0 top-2 bottom-2 w-[2px] origin-top bg-gradient-to-b from-blue-600 via-cyan-500 to-blue-400"
            />
            <motion.span
              aria-hidden="true"
              style={{ top: beaconTop }}
              className="hidden lg:block absolute -left-[3px] w-2 h-2 rotate-45 border border-cyan-400 bg-white dark:bg-blue-900 shadow-sm"
            />

            <ParallaxLayer
              targetRef={sectionRef}
              offset={8}
              className="grid grid-cols-2 lg:grid-cols-1 gap-2.5 lg:gap-0 lg:space-y-8"
            >
              {WHY_CHOOSE_US.map((item, idx) => (
                <InteractiveSpotlightCard
                  key={item.title}
                  as="article"
                  tilt
                  variant={idx % 2 === 0 ? "left" : "right"}
                  delay={idx * 0.055}
                  className="h-full rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/45 dark:hover:border-blue-400/45 bg-slate-50/85 dark:bg-blue-800/80 p-3.5 sm:p-6 md:p-7 transition-colors"
                >
                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 mb-1.5 sm:mb-3">
                    <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 truncate tabular-nums">
                      0{idx + 1} · {item.highlight}
                    </span>
                    <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400">
                      {item.tags.join(" · ")}
                    </span>
                  </div>
                  <h3 className="relative z-10 font-display font-bold text-[13px] sm:text-xl leading-snug text-slate-950 dark:text-white mb-1.5 sm:mb-2 [text-wrap:balance]">
                    {item.title}
                  </h3>
                  <p className="relative z-10 text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-300 leading-[1.62] sm:leading-[1.68] line-clamp-3 sm:line-clamp-none max-w-[60ch]">
                    {item.desc}
                  </p>
                </InteractiveSpotlightCard>
              ))}
            </ParallaxLayer>
          </div>
        </div>
      </div>
    </section>
  );
}
