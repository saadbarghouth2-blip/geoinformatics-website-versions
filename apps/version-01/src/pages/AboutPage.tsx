import { imageUrl } from "../utils/imageUrl";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Globe2, ShieldCheck, Users } from "lucide-react";
import { COMPANY_INFO } from "../data/companyData";
import {
  ParallaxLayer,
  RevealBlock,
  SectionHeader,
  SectionParallaxBackdrop,
} from "../components/ScrollPrimitives";
import AtAGlanceMetrics from "../components/AtAGlanceMetrics";

const PILLARS = [
  {
    icon: Users,
    title: "Elite Technical Experts",
    desc: "Geomatics engineers, BIM architects, and full-stack GIS developers collaborating under unified QA/QC governance.",
  },
  {
    icon: ShieldCheck,
    title: "Supreme Data Precision",
    desc: "Rigorous survey control and ISO 19115 metadata verification ensuring spatial accuracy down to engineering tolerances.",
  },
  {
    icon: Globe2,
    title: "Regional Standards & Scale",
    desc: "Proven multi-projection systems across Egypt, Saudi Arabia, and Oman for ministries and mega-developments.",
  },
];

export default function AboutPage() {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden pt-20 md:pt-32 pb-16 md:pb-24 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-300"
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="topographic"
        testId="about-page-parallax-backdrop"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-20">
        {/* Top Story Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <SectionHeader
              index="04"
              category="About GeoInformatics"
              title="Architecting the Future of"
              highlight="Geospatial Intelligence"
              description="With over 30 years of cumulative engineering heritage, GeoInformatics for Information Systems bridges the gap between field surveying precision and scalable enterprise software."
            />
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              We partner with national ministries, urban community authorities, energy operators, and
              private developers to build resilient Spatial Data Infrastructures, automated GeoAI
              extraction pipelines, and 3D digital twins.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
              >
                <span>Explore Delivered Projects</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/timeline"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium hover:border-blue-500"
              >
                <span>Company Milestones (30+ Years)</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 aspect-[4/3]">
              <ParallaxLayer
                targetRef={sectionRef}
                offset={18}
                scale={1.08}
                className="absolute inset-0"
              >
                <img
                  src={imageUrl("geo_ops_team_studio_1796644725262.jpg")}
                  alt="GeoInformatics Geospatial Engineering Team Studio"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </ParallaxLayer>
            </div>
          </div>
        </div>

        {/* 3 Engineering Pillars */}
        <RevealBlock className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-6">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-6 space-y-2 sm:space-y-3 ${
                  idx === PILLARS.length - 1 ? "col-span-2 md:col-span-1" : ""
                }`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <h3 className="font-display font-bold text-sm sm:text-lg text-slate-950 dark:text-white leading-snug">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </RevealBlock>

        {/* At a Glance Operational Metrics */}
        <AtAGlanceMetrics embedded />

        {/* Headquarters & Leadership Snapshot */}
        <RevealBlock className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
              Headquarters · {COMPANY_INFO.coords}
            </div>
            <h3 className="font-display font-bold text-2xl text-slate-950 dark:text-white">
              Multidisciplinary Leadership in Dokki, Giza &amp; Across the Gulf
            </h3>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Our principal architects and engineering leads guide multidisciplinary teams
              across GIS architecture, Deep Learning Earth Observation, DevOps spatial
              virtualization, and UAV LiDAR surveying.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              {[
                "Integrated Enterprise GIS Systems",
                "Massive Spatial Databases (PostGIS / SDE)",
                "BIM-GIS Digital Twin Engineering",
                "ISO 19115 Automated QA/QC Workflows",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            {COMPANY_INFO.hqImages.slice(0, 4).map((img, i) => (
              <div
                key={img}
                className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 aspect-[4/3] bg-slate-900"
              >
                <img
                  src={img}
                  alt={`GeoInformatics Giza office interior ${i + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </RevealBlock>

        {/* Specialized Engineering Divisions & Compliance Matrix */}
        <RevealBlock className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
          {[
            {
              code: "DIV-01",
              title: "Geodesy & UAV LiDAR",
              headcount: "Field Survey Fleet",
              desc: "CORS GNSS primary control networks, bathymetric sonar, and high-density aerial corridor scanning across Egypt and GCC.",
            },
            {
              code: "DIV-02",
              title: "Enterprise SDI & Cloud",
              headcount: "Cloud Spatial Core",
              desc: "High-availability PostGIS, ArcGIS Enterprise, and GeoServer clusters running multi-agency Web GIS and BPM permitting engines.",
            },
            {
              code: "DIV-03",
              title: "GeoAI & Earth Observation",
              headcount: "Orbital & ML Ops",
              desc: "Automated PyTorch segmentation over WorldView-3, Sentinel-2 multispectral, and Sentinel-1 C-band maritime SAR imagery.",
            },
            {
              code: "DIV-04",
              title: "BIM-GIS & Utility Networks",
              headcount: "Digital Twin CAD/BIM",
              desc: "CityGML LoD-3 digital twins, Revit-to-GIS semantic pipelines, and live SCADA Utility Network clash protection.",
            },
          ].map((div) => (
            <div
              key={div.code}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 space-y-1.5 sm:space-y-2.5"
            >
              <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs font-mono">
                <span className="text-blue-600 dark:text-blue-400 font-semibold shrink-0">{div.code}</span>
                <span className="text-slate-500 dark:text-slate-400 truncate">{div.headcount}</span>
              </div>
              <h4 className="font-display font-bold text-xs sm:text-base text-slate-950 dark:text-white leading-snug">
                {div.title}
              </h4>
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 sm:line-clamp-none">
                {div.desc}
              </p>
            </div>
          ))}
        </RevealBlock>

        {/* Field Hardware & Geospatial Instrumentation Inventory */}
        <RevealBlock className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="p-4 sm:p-6 md:p-8 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                Owned Survey Fleet &amp; Compute Systems
              </div>
              <h3 className="font-display font-bold text-xl text-slate-950 dark:text-white mt-0.5">
                Field Hardware &amp; Geospatial Instrumentation
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
              <Link to="/locations" className="text-blue-600 dark:text-blue-400 hover:underline">
                Regional Offices
              </Link>
              <Link to="/faq" className="text-blue-600 dark:text-blue-400 hover:underline">
                Engineering FAQ
              </Link>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-6 font-medium">System Class</th>
                  <th className="py-3.5 px-6 font-medium">Operational Capability</th>
                  <th className="py-3.5 px-6 font-medium">Rated Tolerance</th>
                  <th className="py-3.5 px-6 font-medium">Primary Output</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {[
                  {
                    system: "UAV RTK/PPK + LiDAR Payloads",
                    capability: "Corridor topographic flights, DTM & canopy penetration",
                    tolerance: "±1.5 cm Horizontal / 450 pts/m²",
                    output: "Classified LAS/LAZ & True-Ortho",
                  },
                  {
                    system: "Multi-Constellation GNSS Rovers",
                    capability: "CORS-synced geodetic control and cadastral staking",
                    tolerance: "±8 mm + 1 ppm Static",
                    output: "EPSG-Verified Control Network",
                  },
                  {
                    system: "Multibeam Hydrographic Sonar",
                    capability: "Marina, Nile river channel, and coastal dredging surveys",
                    tolerance: "IHO S-44 Special Order",
                    output: "Bathymetric TIN & Isopach Maps",
                  },
                  {
                    system: "Terrestrial 3D Laser Scanners (TLS)",
                    capability: "Heritage documentation and industrial as-built BIM capture",
                    tolerance: "1.0 mm Point Registration",
                    output: "Textured 3D Mesh & Revit BIM",
                  },
                  {
                    system: "GPU GeoAI & PostGIS Compute Cluster",
                    capability: "Mask R-CNN satellite extraction & billion-row spatial joins",
                    tolerance: "Sub-second Partitioned Queries",
                    output: "OGC 3D Tiles, GeoParquet & APIs",
                  },
                ].map((row) => (
                  <tr key={row.system} className="hover:bg-slate-50/60 dark:hover:bg-slate-950/40 transition-colors">
                    <td className="py-4 px-6 font-semibold text-slate-950 dark:text-white">{row.system}</td>
                    <td className="py-4 px-6 text-slate-600 dark:text-slate-300">{row.capability}</td>
                    <td className="py-4 px-6 font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
                      {row.tolerance}
                    </td>
                    <td className="py-4 px-6 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {row.output}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
