import { imageUrl } from "../utils/imageUrl";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Globe2, ShieldCheck, Users } from "lucide-react";
import { COMPANY_INFO } from "../data/companyData";
import {
  InteractiveSpotlightCard,
  ParallaxLayer,
  RevealBlock,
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

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative overflow-hidden py-12 md:py-24 bg-slate-50/80 dark:bg-slate-900/35 border-b border-slate-200 dark:border-slate-800/80 transition-colors duration-300"
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="topographic"
        testId="about-parallax-backdrop"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-12">
          <SectionHeader
            index="01"
            category="About GeoInformatics"
            title="Engineering Sovereign"
            highlight="Spatial Infrastructure · 30+ Years"
            description="Bridging field surveying tolerances with enterprise GIS software, GeoAI extraction pipelines, and 3D digital twins for governments and infrastructure leaders."
          />
          <Link
            to="/about"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Company Profile &amp; Divisions</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </RevealBlock>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-8 items-stretch">
          {/* Left Visual Engineering Studio Frame with subtle depth parallax */}
          <RevealBlock className="lg:col-span-5 flex flex-col">
            <div className="group relative flex-1 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 min-h-[200px] sm:min-h-[260px] lg:min-h-[380px] shadow-sm">
              <ParallaxLayer
                targetRef={sectionRef}
                offset={20}
                scale={1.08}
                className="absolute inset-0"
              >
                <img
                  src={imageUrl("geo_ops_team_studio_1796644725262.jpg")}
                  alt="GeoInformatics Spatial Engineering Team Studio"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </ParallaxLayer>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 space-y-1.5 sm:space-y-2 transition-transform duration-300 ease-out group-hover:-translate-y-1">
                <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono text-blue-300">
                  <span>HEADQUARTERS · GIZA, EGYPT</span>
                  <span>{COMPANY_INFO.coords}</span>
                </div>
                <h3 className="font-display font-bold text-base sm:text-xl text-white">
                  {COMPANY_INFO.legalName}
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
                  200+ national corridors, smart cities, and sovereign geospatial platforms delivered across Egypt, KSA, and Oman.
                </p>
              </div>
            </div>
          </RevealBlock>

          {/* Right Engineering Pillars & Credentials */}
          <RevealBlock className="lg:col-span-7 flex flex-col justify-between gap-4 sm:gap-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-6 md:p-8 shadow-sm">
            <div className="space-y-4 sm:space-y-6">
              <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                From CORS-calibrated RTK/PPK surveying and marine hydrography to federated PostGIS clusters and automated satellite GeoAI, our multidisciplinary teams turn complex physical territory into live decision systems.
              </p>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-4">
                {ABOUT_PILLARS.map((pillar, idx) => {
                  const Icon = pillar.icon;
                  return (
                    <InteractiveSpotlightCard
                      key={pillar.code}
                      delay={idx * 0.05}
                      className={`rounded-lg border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/40 dark:hover:border-blue-500/40 bg-slate-50/75 dark:bg-slate-950/60 p-3 sm:p-4 space-y-1.5 sm:space-y-2 transition-colors ${
                        idx === 2 ? "col-span-2 md:col-span-1" : ""
                      }`}
                    >
                      <div className="relative z-10 flex items-center justify-between">
                        <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
                        <span className="font-mono text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500">
                          {pillar.code}
                        </span>
                      </div>
                      <h4 className="relative z-10 font-display font-semibold text-xs sm:text-sm text-slate-950 dark:text-white leading-snug">
                        {pillar.title}
                      </h4>
                      <p className="relative z-10 text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none">
                        {pillar.desc}
                      </p>
                    </InteractiveSpotlightCard>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2 sm:gap-2.5 pt-1">
                {[
                  "Enterprise ArcGIS & PostGIS SDI",
                  "Multi-Spectral & SAR EO Lab",
                  "BIM-GIS Digital Twins & Networks",
                  "Certified Technical Training",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-1.5 sm:gap-2 text-[11px] sm:text-xs md:text-sm text-slate-700 dark:text-slate-200"
                  >
                    <CheckCircle2
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="leading-snug">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 sm:pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
              <div className="text-[11px] sm:text-xs font-mono text-slate-500 dark:text-slate-400">
                4 REGIONAL OFFICES · EGYPT · KSA · OMAN
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 text-xs font-medium whitespace-nowrap transition-colors"
                >
                  <span>Case Studies</span>
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap transition-colors"
                >
                  <span>Company Story</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
