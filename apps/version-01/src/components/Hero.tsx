import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import HeroGlobe from "./HeroGlobe";
import { KEY_METRICS } from "../data/companyData";

interface HeroProps {
  isDark?: boolean;
}

const HERO_CAPABILITIES = [
  {
    index: "01",
    title: "Enterprise Spatial Data Infrastructure",
    desc: "High-availability ArcGIS Enterprise and PostGIS architectures built for ministries and utilities.",
  },
  {
    index: "02",
    title: "Remote Sensing & Automated GeoAI",
    desc: "Multi-spectral satellite imagery analysis, change detection, and deep-learning feature extraction.",
  },
  {
    index: "03",
    title: "BIM-GIS Digital Twins & LiDAR",
    desc: "Millimeter-grade UAV photogrammetry and live IoT-connected 3D city models.",
  },
];

function AnimatedMetric({
  value,
  suffix,
  label,
  detail,
}: {
  value: number;
  suffix: string;
  label: string;
  detail: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.05 });
  const [display, setDisplay] = useState<number>(value);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    if (!inView) return;

    const isDecimal = !Number.isInteger(value);
    const startVal = isDecimal ? Number((value * 0.7).toFixed(1)) : Math.round(value * 0.6);
    const duration = 650;
    const start = performance.now();
    let raf = 0;

    const update = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (value - startVal) * eased;
      setDisplay(isDecimal ? Number(current.toFixed(1)) : Math.round(current));
      if (progress < 1) {
        raf = requestAnimationFrame(update);
      }
    };

    raf = requestAnimationFrame(update);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <div
      ref={ref}
      className="px-3 py-3.5 sm:px-6 sm:py-6 border-l first:border-l-0 border-slate-800/80"
    >
      <div className="font-display font-bold text-xl sm:text-3xl md:text-4xl text-white font-mono tabular-nums tracking-tight">
        {display}
        <span className="text-blue-400">{suffix}</span>
      </div>
      <div className="mt-1 sm:mt-1.5 text-[11px] sm:text-sm font-semibold text-slate-100 leading-snug">
        {label}
      </div>
      <div className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs text-slate-400 leading-snug line-clamp-2 sm:line-clamp-none">
        {detail}
      </div>
    </div>
  );
}

export default function Hero({ isDark = true }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const [hoveredCapIdx, setHoveredCapIdx] = useState<number | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const capabilitiesY = useTransform(scrollYProgress, [0, 1], [0, prefersReduced ? 0 : -16]);
  const globeY = useTransform(scrollYProgress, [0, 1], [0, prefersReduced ? 0 : 28]);

  const scrollToCapabilities = () => {
    const target = document.getElementById("capabilities");
    if (target) {
      target.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative bg-[#020617] text-white overflow-hidden"
    >
      {/* Full-Bleed Cosmic Space Stage & Rotating Dark-Mode Earth Globe */}
      <motion.div
        style={{ y: globeY }}
        className="absolute inset-0 z-0 will-change-transform"
      >
        <HeroGlobe isDark={isDark || true} />
        {/* Soft gradient fade only on left side so Earth floats naturally without any hard frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#020617]/95 via-[#020617]/70 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#020617] to-transparent"
        />
      </motion.div>

      {/* Main Split Stage Over Transparent Full-Bleed Cosmos */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-28 md:pt-36 pb-8 sm:pb-12 lg:pb-16 pointer-events-none">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5 sm:space-y-7 pointer-events-auto">
            <motion.div
              style={{ y: capabilitiesY }}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4 sm:space-y-6"
            >
              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.38, delay: prefersReduced ? 0 : 0.05 }}
                className="flex items-center gap-2.5 sm:gap-3 text-[11px] sm:text-xs font-medium text-slate-300"
              >
                <motion.span
                  initial={{ scaleX: prefersReduced ? 1 : 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: prefersReduced ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="h-px w-6 sm:w-8 bg-blue-400 origin-left"
                  aria-hidden="true"
                />
                <span>Spatial Intelligence</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-400">30.0384° N, 31.2115° E</span>
              </motion.div>

              <motion.h1
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.42, delay: prefersReduced ? 0 : 0.1 }}
                className="font-display font-bold text-white tracking-tight leading-[1.1] text-[clamp(1.75rem,3.8vw,3.55rem)] [text-wrap:balance]"
              >
                Precision Geospatial Engineering at{" "}
                <span className="text-blue-400">National Scale</span>
              </motion.h1>

              <motion.p
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.4, delay: prefersReduced ? 0 : 0.16 }}
                className="text-sm sm:text-base md:text-lg text-slate-300 max-w-xl leading-relaxed"
              >
                GeoInformatics builds enterprise GIS infrastructure, remote sensing analytics, and 3D digital
                twins that power national corridors, smart cities, and environmental governance across the
                Middle East.
              </motion.p>

              {/* Interactive numbered capabilities list */}
              <div
                className="divide-y divide-slate-800/80 border-y border-slate-800/80"
                onMouseLeave={() => setHoveredCapIdx(null)}
              >
                {HERO_CAPABILITIES.map((cap, idx) => {
                  const isActive = hoveredCapIdx === idx;
                  return (
                    <motion.button
                      key={cap.index}
                      type="button"
                      onClick={scrollToCapabilities}
                      onMouseEnter={() => setHoveredCapIdx(idx)}
                      onFocus={() => setHoveredCapIdx(idx)}
                      onBlur={() => setHoveredCapIdx(null)}
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: prefersReduced ? 0 : 0.34,
                        delay: prefersReduced ? 0 : 0.2 + idx * 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="relative w-full text-left py-2.5 sm:py-3.5 px-2 -mx-2 rounded-lg flex items-start justify-between gap-3 sm:gap-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                    >
                      {isActive && (
                        <motion.span
                          layoutId="hero-cap-highlight"
                          aria-hidden="true"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-white/[0.05] pointer-events-none"
                        />
                      )}
                      <div className="relative z-10 flex items-start gap-3 sm:gap-4">
                        <span className="font-mono text-xs font-semibold text-blue-400 pt-0.5 sm:pt-1 shrink-0">
                          {cap.index}.
                        </span>
                        <div>
                          <h2 className="text-xs sm:text-sm md:text-base font-semibold text-slate-100 group-hover:text-blue-400 transition-colors">
                            {cap.title}
                          </h2>
                          <p className="text-[11px] sm:text-xs md:text-sm text-slate-400 mt-0.5 leading-snug">
                            {cap.desc}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        className={`relative z-10 w-3.5 h-3.5 mt-1 shrink-0 transition-all duration-150 ${
                          isActive
                            ? "text-blue-400 translate-x-0.5 opacity-100"
                            : "text-slate-500 opacity-0 group-hover:opacity-80"
                        }`}
                        aria-hidden="true"
                      />
                    </motion.button>
                  );
                })}
              </div>

              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.38, delay: prefersReduced ? 0 : 0.36 }}
                className="flex flex-wrap items-center gap-2.5 sm:gap-4 pt-1"
              >
                <motion.div
                  whileHover={prefersReduced ? undefined : { y: -1 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                  transition={{ duration: 0.14 }}
                >
                  <Link
                    to="/contact"
                    className="group inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-medium shadow-lg shadow-blue-600/25 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    <span>Request Consultation</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </motion.div>
                <motion.div
                  whileHover={prefersReduced ? undefined : { y: -1 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                  transition={{ duration: 0.14 }}
                >
                  <Link
                    to="/projects"
                    className="inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-lg border border-slate-700/90 bg-slate-900/60 hover:border-blue-400 text-slate-200 hover:text-white backdrop-blur-sm text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150"
                  >
                    <span>Explore Case Studies</span>
                  </Link>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>

          <div className="lg:col-span-6 min-h-[110px] sm:min-h-[200px] lg:min-h-[440px]" aria-hidden="true" />
        </div>
      </div>

      {/* Full-Width 3-Column KPI Strip */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12">
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: prefersReduced ? 0 : 0.35 }}
          className="rounded-xl bg-slate-950/75 backdrop-blur-md border border-slate-800/80 grid grid-cols-3 overflow-hidden"
        >
          {KEY_METRICS.map((metric) => (
            <AnimatedMetric
              key={metric.label}
              value={metric.value}
              suffix={metric.suffix}
              label={metric.label}
              detail={metric.detail}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
