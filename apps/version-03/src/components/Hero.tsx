import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import HeroGlobe from "./HeroGlobe";
import { KEY_METRICS } from "../data/companyData";
import { EDITORIAL_EASE } from "../utils/motionChoreography";
import { MagneticAction } from "./ScrollPrimitives";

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
  idx,
}: {
  value: number;
  suffix: string;
  label: string;
  detail: string;
  idx: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.05 });
  const prefersReduced = Boolean(useReducedMotion());
  const [display, setDisplay] = useState<number>(value);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    if (!inView) return;

    const isDecimal = !Number.isInteger(value);
    const startVal = isDecimal ? Number((value * 0.7).toFixed(1)) : Math.round(value * 0.6);
    const duration = 680;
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
  }, [inView, prefersReduced, value]);

  return (
    <motion.div
      ref={ref}
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReduced ? 0 : 0.42,
        delay: prefersReduced ? 0 : 0.36 + idx * 0.07,
        ease: EDITORIAL_EASE,
      }}
      className="px-3 py-3.5 sm:px-6 sm:py-6 border-l first:border-l-0 border-slate-800/80 group transition-colors hover:bg-white/[0.025]"
    >
      <div className="font-display font-bold text-xl sm:text-3xl md:text-4xl text-white font-mono tabular-nums tracking-tight">
        {display}
        <span className="text-blue-400">{suffix}</span>
      </div>
      <div className="mt-1 sm:mt-1.5 text-xs sm:text-sm font-semibold text-slate-100 leading-snug">
        {label}
      </div>
      <div className="mt-0.5 sm:mt-1 text-xs text-slate-300/85 leading-relaxed line-clamp-2 sm:line-clamp-none">
        {detail}
      </div>
    </motion.div>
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
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 28,
    mass: 0.3,
  });

  const capabilitiesY = useTransform(smoothProgress, [0, 1], [0, prefersReduced ? 0 : -18]);
  const capabilitiesScale = useTransform(smoothProgress, [0, 1], [1, prefersReduced ? 1 : 0.985]);
  const copyOpacity = useTransform(smoothProgress, [0.15, 0.92], [1, prefersReduced ? 1 : 0.85]);
  const globeY = useTransform(smoothProgress, [0, 1], [0, prefersReduced ? 0 : 36]);
  const globeScale = useTransform(smoothProgress, [0, 1], [1, prefersReduced ? 1 : 1.05]);
  const reticleScrollRotate = useTransform(smoothProgress, [0, 1], [0, prefersReduced ? 0 : 32]);
  const reticleScrollY = useTransform(smoothProgress, [0, 1], [0, prefersReduced ? 0 : 28]);
  const kpiY = useTransform(smoothProgress, [0, 1], [0, prefersReduced ? 0 : -10]);

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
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
        style={{ y: globeY, scale: globeScale }}
        className="absolute inset-0 z-0 will-change-transform origin-center"
      >
        <HeroGlobe isDark={isDark || true} />
        {/* Soft gradient fade only on left side so Earth floats naturally without any hard frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#020617]/80 via-[#020617]/65 to-[#020617]/90 lg:bg-gradient-to-r lg:from-[#020617]/95 lg:via-[#020617]/70 lg:to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#020617] to-transparent"
        />
      </motion.div>

      {/* Quiet scroll-coupled geodetic corner crosshairs in upper right horizon */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{ y: reticleScrollY, rotate: reticleScrollRotate }}
          className="hidden lg:block pointer-events-none absolute right-[8%] top-[18%] z-[1] w-[380px] h-[380px] text-blue-400/[0.08] will-change-transform"
        >
          <svg viewBox="0 0 420 420" className="w-full h-full" fill="none">
            <line x1="210" y1="12" x2="210" y2="34" stroke="currentColor" strokeWidth="1" />
            <line x1="210" y1="386" x2="210" y2="408" stroke="currentColor" strokeWidth="1" />
            <line x1="12" y1="210" x2="34" y2="210" stroke="currentColor" strokeWidth="1" />
            <line x1="386" y1="210" x2="408" y2="210" stroke="currentColor" strokeWidth="1" />
          </svg>
        </motion.div>
      )}

      {/* Main Split Stage Over Transparent Full-Bleed Cosmos */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 md:pt-28 pb-6 sm:pb-10 lg:pb-12 pointer-events-none">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5 sm:space-y-7 pointer-events-auto">
            <motion.div
              style={{ y: capabilitiesY, scale: capabilitiesScale, opacity: copyOpacity }}
              className="space-y-4 sm:space-y-6 will-change-transform origin-left"
            >
              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.42, ease: EDITORIAL_EASE }}
                className="flex items-center gap-2.5 sm:gap-3 text-xs font-medium text-slate-300"
              >
                <motion.span
                  initial={{ scaleX: prefersReduced ? 1 : 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: prefersReduced ? 0 : 0.55, ease: EDITORIAL_EASE }}
                  className="h-px w-6 sm:w-8 bg-blue-400 origin-left"
                  aria-hidden="true"
                />
                <span>Spatial Intelligence</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-mono text-slate-300/85 tabular-nums">30.0384° N, 31.2115° E</span>
              </motion.div>

              <motion.h1
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.52, delay: prefersReduced ? 0 : 0.06, ease: EDITORIAL_EASE }}
                className="font-display font-bold text-white tracking-tight leading-[1.08] text-[clamp(1.85rem,3.9vw,3.65rem)] [text-wrap:balance]"
              >
                <span className="block">Precision Geospatial</span>
                <span className="block">
                  Engineering at{" "}
                  <span className="relative inline-block text-blue-400">
                    National Scale
                    <span
                      aria-hidden="true"
                      className="hidden sm:block absolute left-0 right-0 -bottom-1 h-[2px] bg-gradient-to-r from-blue-400/80 via-cyan-300/60 to-transparent"
                    />
                  </span>
                </span>
              </motion.h1>

              <motion.p
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.48,
                  delay: prefersReduced ? 0 : 0.2,
                  ease: EDITORIAL_EASE,
                }}
                className="text-[15px] sm:text-base md:text-[17px] text-slate-200/90 max-w-[56ch] leading-[1.68]"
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
                      onClick={() => scrollToSection("capabilities")}
                      onMouseEnter={() => setHoveredCapIdx(idx)}
                      onFocus={() => setHoveredCapIdx(idx)}
                      onBlur={() => setHoveredCapIdx(null)}
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: prefersReduced ? 0 : 0.38,
                        delay: prefersReduced ? 0 : 0.24 + idx * 0.06,
                        ease: EDITORIAL_EASE,
                      }}
                      className="relative w-full text-left py-2.5 sm:py-3.5 px-2 -mx-2 rounded-lg flex items-start justify-between gap-3 sm:gap-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                    >
                      {isActive && (
                        <motion.span
                          layoutId="hero-cap-highlight"
                          aria-hidden="true"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-white/[0.06] pointer-events-none"
                        />
                      )}
                      <div className="relative z-10 flex items-start gap-3 sm:gap-4">
                        <span className="font-mono text-xs font-semibold text-blue-400 pt-0.5 sm:pt-1 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5">
                          {cap.index}.
                        </span>
                        <div>
                          <h2 className="text-sm md:text-base font-semibold text-white group-hover:text-blue-400 transition-colors">
                            {cap.title}
                          </h2>
                          <p className="text-xs sm:text-[13px] md:text-sm text-slate-300/85 mt-0.5 leading-relaxed">
                            {cap.desc}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        className={`relative z-10 w-3.5 h-3.5 mt-1 shrink-0 transition-all duration-150 ${
                          isActive
                            ? "text-blue-400 translate-x-1 opacity-100"
                            : "text-slate-500 opacity-0 group-hover:opacity-80"
                        }`}
                        aria-hidden="true"
                      />
                    </motion.button>
                  );
                })}
              </div>

              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.42,
                  delay: prefersReduced ? 0 : 0.42,
                  ease: EDITORIAL_EASE,
                }}
                className="flex flex-wrap items-center gap-2.5 sm:gap-4 pt-1"
              >
                <MagneticAction>
                  <Link
                    to="/contact"
                    className="geo-btn-sweep group inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-medium shadow-lg shadow-blue-600/25 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    <span>Request Consultation</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-150 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </MagneticAction>
                <MagneticAction strength={3}>
                  <Link
                    to="/projects"
                    className="inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-lg border border-slate-700/90 bg-slate-900/60 hover:border-blue-400 text-slate-200 hover:text-white backdrop-blur-sm text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150"
                  >
                    <span>Explore Case Studies</span>
                  </Link>
                </MagneticAction>
              </motion.div>
            </motion.div>
          </div>

          <div className="lg:col-span-6 min-h-[70px] sm:min-h-[160px] lg:min-h-[440px] relative flex items-end justify-start lg:justify-end">
            <button
              type="button"
              onClick={() => scrollToSection("about")}
              aria-label="Scroll to about GeoInformatics section"
              className="group pointer-events-auto inline-flex items-center gap-2.5 text-xs font-mono text-slate-300/85 hover:text-cyan-300 transition-colors py-1.5 px-2.5 rounded-lg hover:bg-white/[0.04]"
            >
              <span className="h-5 w-px bg-slate-600/80 group-hover:bg-cyan-400/80 transition-colors shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">Scroll to explore</span>
              <ArrowDown className="w-3.5 h-3.5 text-cyan-300 transition-transform duration-200 group-hover:translate-y-0.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Full-Width 3-Column KPI Strip with scroll-linked elevation bridge */}
      <motion.div
        style={{ y: kpiY }}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12 will-change-transform"
      >
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReduced ? 0 : 0.45, delay: prefersReduced ? 0 : 0.3, ease: EDITORIAL_EASE }}
          className="rounded-xl bg-slate-950/75 backdrop-blur-md border border-slate-800/80 grid grid-cols-3 overflow-hidden"
        >
          {KEY_METRICS.map((metric, idx) => (
            <AnimatedMetric
              key={metric.label}
              idx={idx}
              value={metric.value}
              suffix={metric.suffix}
              label={metric.label}
              detail={metric.detail}
            />
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}
