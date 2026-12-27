import companyPhotos from "../data/companyPhotos.json";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, CheckCircle2, Globe2, ShieldCheck, Users } from "lucide-react";
import { COMPANY_INFO } from "../data/companyData";
import { EDITORIAL_EASE } from "../utils/motionChoreography";
import {
  MagneticAction,
  REVEAL_VIEWPORT,
  RevealBlock,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
} from "./ScrollPrimitives";

const ABOUT_PILLARS = [
  {
    icon: Users,
    code: "01",
    title: "Multidisciplinary Geomatics & GeoAI Engineers",
    desc: "Geodesists, PostGIS architects, deep-learning specialists, and UAV LiDAR pilots collaborating under ISO QA/QC governance.",
  },
  {
    icon: ShieldCheck,
    code: "02",
    title: "ISO 19115 & ASPRS Precision",
    desc: "Survey-grade ground control and automated spatial validation built for ministerial and utility production tolerances.",
  },
  {
    icon: Globe2,
    code: "03",
    title: "Regional Operations Across MENA",
    desc: "Proven multi-datum deployments operating from Dokki (Giza), New Administrative Capital, Riyadh, and Muscat backed by 30+ years of experience.",
  },
];

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = Boolean(useReducedMotion());

  return (
    <section
      ref={sectionRef}
      id="about"
      className="scroll-mt-24 relative overflow-x-clip py-12 md:py-24 bg-slate-50/80 dark:bg-blue-800/35 border-b border-slate-200 dark:border-slate-800/80 transition-colors duration-300"
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="topographic"
        testId="about-parallax-backdrop"
      />

      <ScrollSectionStage className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-12">
          <SectionHeader
            index="01"
            category="About GeoInformatics"
            title="Engineering Sovereign"
            highlight="Spatial Infrastructure · 30+ Years"
            description="Bridging field surveying tolerances with enterprise GIS software, GeoAI extraction pipelines, and 3D digital twins for governments and infrastructure leaders."
          />
          <RevealBlock variant="right" delay={0.1}>
            <Link
              to="/about"
              className="group inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              <span>Company Profile &amp; Divisions</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </RevealBlock>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-8 items-stretch">
          {/* Left Visual Engineering Studio Frame */}
          <div className="lg:col-span-5 flex flex-col">
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0.14, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={{ duration: prefersReduced ? 0 : 0.5, ease: EDITORIAL_EASE }}
              className="flex-1 flex flex-col"
            >
            <div className="group relative flex-1 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-blue-800 min-h-[240px] sm:min-h-[280px] lg:min-h-[380px] shadow-sm">
              <div className="absolute inset-0">
                <img
                  src={companyPhotos.reception}
                  alt="GeoInformatics Spatial Engineering Team Studio"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/40 to-transparent" />

              {/* Precision corner crosshair brackets appearing on hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
              >
                <span className="absolute top-0 left-0 w-3 h-3 border-t border-l border-blue-400/75" />
                <span className="absolute top-0 right-0 w-3 h-3 border-t border-r border-blue-400/75" />
                <span className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-blue-400/75" />
                <span className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-blue-400/75" />
              </div>

              <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 space-y-1.5 sm:space-y-2 transition-transform duration-300 ease-out group-hover:-translate-y-1">
                <div className="flex items-center justify-between text-xs font-mono text-blue-300">
                  <span>Headquarters · Giza, Egypt</span>
                  <span className="tabular-nums">{COMPANY_INFO.coords}</span>
                </div>
                <h3 className="font-display font-bold text-lg sm:text-xl text-white leading-snug">
                  {COMPANY_INFO.legalName}
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-200/90 leading-relaxed line-clamp-2 sm:line-clamp-none">
                  200+ national corridors, smart cities, and sovereign geospatial platforms delivered across Egypt, KSA, and Oman.
                </p>
              </div>
            </div>
            </motion.div>
          </div>

          {/* Right Engineering Pillars & Credentials */}
          <div className="lg:col-span-7 flex flex-col">
            <RevealBlock
              variant="right"
              delay={0.05}
              className="flex-1 flex flex-col justify-between gap-5 sm:gap-6 rounded-xl bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 p-5 sm:p-7 md:p-8 shadow-sm"
            >
            <div className="space-y-5 sm:space-y-6">
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-[1.68] max-w-[62ch]">
                From CORS-calibrated RTK/PPK surveying and marine hydrography to federated PostGIS clusters and automated satellite GeoAI, our multidisciplinary teams turn complex physical territory into live decision systems.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                {ABOUT_PILLARS.map((pillar, idx) => {
                  const Icon = pillar.icon;
                  return (
                    <motion.div
                      key={pillar.code}
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0.16, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={REVEAL_VIEWPORT}
                      transition={{
                        duration: prefersReduced ? 0 : 0.42,
                        delay: prefersReduced ? 0 : 0.05 + idx * 0.06,
                        ease: EDITORIAL_EASE,
                      }}
                      className={`py-4 md:py-5 space-y-2 group ${
                        idx === 0
                          ? "md:pr-5"
                          : idx === 1
                          ? "md:px-5"
                          : "md:pl-5"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
                        <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                          {pillar.code}
                        </span>
                      </div>
                      <h4 className="font-display font-semibold text-sm sm:text-[15px] text-slate-950 dark:text-white leading-snug">
                        {pillar.title}
                      </h4>
                      <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        {pillar.desc}
                      </p>
                    </motion.div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pt-1">
                {[
                  "Enterprise ArcGIS & PostGIS SDI",
                  "Multi-Spectral & SAR EO Lab",
                  "BIM-GIS Digital Twins & Networks",
                  "Certified Technical Training",
                ].map((item, idx) => (
                  <motion.div
                    key={item}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0.2, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={REVEAL_VIEWPORT}
                    transition={{
                      duration: prefersReduced ? 0 : 0.36,
                      delay: prefersReduced ? 0 : 0.08 + idx * 0.05,
                      ease: EDITORIAL_EASE,
                    }}
                    className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="leading-snug">{item}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="pt-4 sm:pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                4 Regional Offices · Egypt · KSA · Oman
              </div>
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 text-xs font-medium whitespace-nowrap transition-colors"
                >
                  <span>Case Studies</span>
                </Link>
                <MagneticAction strength={3}>
                  <Link
                    to="/about"
                    className="geo-btn-sweep group inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap transition-colors"
                  >
                    <span>Company Story</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </MagneticAction>
              </div>
            </div>
            </RevealBlock>
          </div>
        </div>
      </ScrollSectionStage>
    </section>
  );
}
