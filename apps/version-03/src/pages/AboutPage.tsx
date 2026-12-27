import companyPhotos from "../data/companyPhotos.json";
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Globe2,
  Layers,
  ShieldCheck,
  Users,
} from "lucide-react";
import { COMPANY_INFO } from "../data/companyData";
import {
  QA_VERIFICATION_GATES,
  SENSOR_PRECISION_PROFILES,
} from "../utils/platformPageHelpers";
import { GEODETIC_TOLERANCE_TIERS } from "../utils/subpageInteractions";
import {
  InteractiveSpotlightCard,
  PageScrollRail,
  ParallaxLayer,
  RevealBlock,
  ScrollParallaxImage,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
  SpringCountValue,
} from "../components/ScrollPrimitives";
import AtAGlanceMetrics from "../components/AtAGlanceMetrics";
import { AboutCaliperStage } from "../components/scrollytelling/AcademyAndChronicleScrollyStages";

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

const DIVISIONS = [
  {
    code: "DIV-01",
    title: "Geodesy & UAV LiDAR",
    headcount: "Field Survey Fleet",
    datumBenchmark: "EPSG:22992 ETM / ±1.5 cm RTK Closure",
    qaRate: "100% Independent Checkpoints",
    desc: "CORS GNSS primary control networks, bathymetric sonar, and high-density aerial corridor scanning across Egypt and GCC.",
    deliverables: [
      "CORS-Synced Primary Control Grids",
      "ASPRS Class I Classified LAS/LAZ",
      "IHO S-44 Multibeam Bathymetry",
    ],
    stack: "Trimble R12i GNSS · UAV LiDAR · Multibeam Sonar",
    route: "/projects?category=Transport",
  },
  {
    code: "DIV-02",
    title: "Enterprise SDI & Cloud",
    headcount: "Cloud Spatial Core",
    datumBenchmark: "PostGIS GiST / Sub-120 ms Vector Tiles",
    qaRate: "0% Unchecked Overlap Gate",
    desc: "High-availability PostGIS, ArcGIS Enterprise, and GeoServer clusters running multi-agency Web GIS and BPM permitting engines.",
    deliverables: [
      "Branch-Versioned SDE & PostGIS HA",
      "OGC API Features & Vector Tiles",
      "GeoFlow Automated Permitting",
    ],
    stack: "ArcGIS Enterprise · PostGIS · Kubernetes",
    route: "/platforms",
  },
  {
    code: "DIV-03",
    title: "GeoAI & Earth Observation",
    headcount: "Orbital & ML Ops",
    datumBenchmark: "WorldView-3 30 cm / Sentinel-1 SAR",
    qaRate: "> 94% Validation F1 Score",
    desc: "Automated PyTorch segmentation over WorldView-3, Sentinel-2 multispectral, and Sentinel-1 C-band maritime SAR imagery.",
    deliverables: [
      "Automated Encroachment Change Alerts",
      "C-Band SAR Oil Spill Monitoring",
      "Seasonal NDVI / Crop Stress Models",
    ],
    stack: "PyTorch · ESA SNAP · Google Earth Engine",
    route: "/remote-sensing",
  },
  {
    code: "DIV-04",
    title: "BIM-GIS & Utility Networks",
    headcount: "Digital Twin CAD/BIM",
    datumBenchmark: "IFC 4.3 / CityGML LoD-3 Subsurface",
    qaRate: "100% Connected Subnetworks",
    desc: "CityGML LoD-3 digital twins, Revit-to-GIS semantic pipelines, and live SCADA Utility Network clash protection.",
    deliverables: [
      "Revit/IFC-to-CityGML 3D Twins",
      "Upstream/Downstream Valve Tracing",
      "Live SCADA/MQTT Subsurface Sync",
    ],
    stack: "Cesium 3D Tiles · ArcGIS Utility Network · IFC",
    route: "/industries?sector=utilities",
  },
] as const;

const HARDWARE_INVENTORY = [
  {
    group: "Aerial & UAV",
    system: "UAV RTK/PPK + LiDAR Payloads",
    capability: "Corridor topographic flights, DTM & canopy penetration",
    tolerance: "±1.5 cm Horizontal / 450 pts/m²",
    output: "Classified LAS/LAZ & True-Ortho",
  },
  {
    group: "GNSS & Hydrography",
    system: "Multi-Constellation GNSS Rovers",
    capability: "CORS-synced geodetic control and cadastral staking",
    tolerance: "±8 mm + 1 ppm Static",
    output: "EPSG-Verified Control Network",
  },
  {
    group: "GNSS & Hydrography",
    system: "Multibeam Hydrographic Sonar",
    capability: "Marina, Nile river channel, and coastal dredging surveys",
    tolerance: "IHO S-44 Special Order",
    output: "Bathymetric TIN & Isopach Maps",
  },
  {
    group: "Aerial & UAV",
    system: "Terrestrial 3D Laser Scanners (TLS)",
    capability: "Heritage documentation and industrial as-built BIM capture",
    tolerance: "1.0 mm Point Registration",
    output: "Textured 3D Mesh & Revit BIM",
  },
  {
    group: "GeoAI Compute",
    system: "GPU GeoAI & PostGIS Compute Cluster",
    capability: "Mask R-CNN satellite extraction & billion-row spatial joins",
    tolerance: "Sub-second Partitioned Queries",
    output: "OGC 3D Tiles, GeoParquet & APIs",
  },
] as const;

export default function AboutPage() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeDivCode, setActiveDivCode] = useState<string>(DIVISIONS[0].code);
  const [hardwareFilter, setHardwareFilter] = useState<string>("All");
  const [selectedSensorId, setSelectedSensorId] = useState<string>(
    SENSOR_PRECISION_PROFILES[2].id
  );
  const [toleranceId, setToleranceId] = useState<string>(
    GEODETIC_TOLERANCE_TIERS[1].id
  );
  const [activeGateStep, setActiveGateStep] = useState<string>(
    QA_VERIFICATION_GATES[0].step
  );
  const activeTolerance =
    GEODETIC_TOLERANCE_TIERS.find((t) => t.id === toleranceId) ||
    GEODETIC_TOLERANCE_TIERS[1];

  const scrollChapters = useMemo(
    () => [
      { id: "about-overview", index: "01", label: "Overview" },
      { id: "about-heritage", index: "02", label: "30-Yr Heritage" },
      { id: "about-hq", index: "03", label: "Dokki & Gulf" },
      { id: "about-divisions", index: "04", label: "Divisions" },
      { id: "about-hardware", index: "05", label: "Fleet Specs" },
      { id: "about-qa", index: "06", label: "QA Gates" },
    ],
    []
  );

  const activeDivision =
    DIVISIONS.find((d) => d.code === activeDivCode) || DIVISIONS[0];
  const visibleHardware =
    hardwareFilter === "All"
      ? HARDWARE_INVENTORY
      : HARDWARE_INVENTORY.filter((row) => row.group === hardwareFilter);
  const activePrecision =
    SENSOR_PRECISION_PROFILES.find((s) => s.id === selectedSensorId) ||
    SENSOR_PRECISION_PROFILES[2];
  const activeGate =
    QA_VERIFICATION_GATES.find((g) => g.step === activeGateStep) ||
    QA_VERIFICATION_GATES[0];

  return (
    <section
      ref={sectionRef}
      className="relative overflow-x-clip pt-20 md:pt-32 pb-16 md:pb-24 bg-slate-50 dark:bg-blue-900 min-h-screen transition-colors duration-300"
    >
      <PageScrollRail
        chapters={scrollChapters}
        ariaLabel="About page section navigation"
      />

      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="topographic"
        testId="about-page-parallax-backdrop"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-20">
        {/* Top Story Split */}
        <div
          id="about-overview"
          className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-center"
        >
          <div className="lg:col-span-6 space-y-6">
            <SectionHeader
              index="01"
              category="About GeoInformatics"
              title="Architecting the Future of"
              highlight="Geospatial Intelligence"
              description="With over 30 years of cumulative engineering heritage, GeoInformatics for Information Systems bridges the gap between field surveying precision and scalable enterprise software."
            />
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-[1.7] max-w-[62ch]">
              We partner with national ministries, urban community authorities,
              energy operators, and private developers to build resilient Spatial
              Data Infrastructures, automated GeoAI extraction pipelines, and
              3D digital twins.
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
            <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-blue-800 aspect-[4/3]">
              <ScrollParallaxImage
                src={companyPhotos.reception}
                alt="GeoInformatics Geospatial Engineering Team Studio"
                panPx={8}
                className="absolute inset-0"
              />
            </div>
          </div>
        </div>

        {/* 3 Engineering Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <InteractiveSpotlightCard
                key={pillar.title}
                tilt
                variant={idx === 0 ? "left" : idx === 1 ? "scale" : "right"}
                delay={idx * 0.07}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-5 sm:p-6 space-y-3"
              >
                <Icon
                  className="w-5 h-5 text-blue-600 dark:text-blue-400"
                  aria-hidden="true"
                />
                <h3 className="font-display font-bold text-base sm:text-lg text-slate-950 dark:text-white leading-snug">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {pillar.desc}
                </p>
              </InteractiveSpotlightCard>
            );
          })}
        </div>
      </div>

      {/* Pinned 3-Act Geodetic Vernier Tolerance Microscope */}
      <div className="my-12 sm:my-16">
        <AboutCaliperStage />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-20">
        {/* 30-Year Heritage Telemetry & At A Glance Metrics */}
        <div id="about-heritage" className="scroll-mt-24 space-y-8">
          <ScrollSectionStage hairline depth>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                    02 · Three Decades of Geomatics &amp; Enterprise GIS
                  </div>
                  <h2 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-0.5">
                    Cumulative Regional Delivery Scale
                  </h2>
                </div>
                <Link
                  to="/timeline"
                  className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                >
                  Inspect Full Milestones Timeline &rarr;
                </Link>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-slate-200 dark:divide-slate-800">
                <div className="p-4 sm:p-6">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Engineering Heritage
                  </div>
                  <div className="font-mono font-bold text-2xl text-blue-600 dark:text-blue-400 mt-1 tabular-nums">
                    <SpringCountValue value={30} suffix="+" />{" "}
                    <span className="text-xs font-normal text-slate-400">
                      Years
                    </span>
                  </div>
                </div>
                <div className="p-4 sm:p-6">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Smart City Deployments
                  </div>
                  <div className="font-mono font-bold text-2xl text-slate-950 dark:text-white mt-1 tabular-nums">
                    <SpringCountValue value={45} suffix="+" />{" "}
                    <span className="text-xs font-normal text-slate-400">
                      Communities
                    </span>
                  </div>
                </div>
                <div className="p-4 sm:p-6">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Highway &amp; Corridor Axes
                  </div>
                  <div className="font-mono font-bold text-2xl text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                    <SpringCountValue value={900} suffix="+" />{" "}
                    <span className="text-xs font-normal text-slate-400">
                      Linear km
                    </span>
                  </div>
                </div>
                <div className="p-4 sm:p-6">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Agricultural &amp; EO Coverage
                  </div>
                  <div className="font-mono font-bold text-2xl text-blue-600 dark:text-blue-400 mt-1 tabular-nums">
                    1.8M+{" "}
                    <span className="text-xs font-normal text-slate-400">
                      Hectares
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-8">
              <AtAGlanceMetrics embedded />
            </div>
          </ScrollSectionStage>
        </div>

        {/* Headquarters & Leadership Snapshot */}
        <div id="about-hq" className="scroll-mt-24">
          <ScrollSectionStage hairline depth>
            <RevealBlock className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-4 sm:p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                  03 · Headquarters · {COMPANY_INFO.coords}
                </div>
                <h3 className="font-display font-bold text-2xl text-slate-950 dark:text-white">
                  Multidisciplinary Leadership in Dokki, Giza &amp; Across the Gulf
                </h3>
                <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-[1.7] max-w-[62ch]">
                  Our principal architects and engineering leads guide
                  multidisciplinary teams across GIS architecture, Deep Learning
                  Earth Observation, DevOps spatial virtualization, and UAV
                  LiDAR surveying.
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  {[
                    "Integrated Enterprise GIS Systems",
                    "Massive Spatial Databases (PostGIS / SDE)",
                    "BIM-GIS Digital Twin Engineering",
                    "ISO 19115 Automated QA/QC Workflows",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200"
                    >
                      <CheckCircle2
                        className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                {COMPANY_INFO.hqImages.slice(0, 4).map((img, i) => (
                  <ParallaxLayer key={img} offset={i % 2 === 0 ? -8 : 8}>
                    <div className="relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 aspect-[4/3] bg-blue-800">
                      <ScrollParallaxImage
                        src={img}
                        alt={`GeoInformatics Giza office interior ${i + 1}`}
                        panPx={8}
                        className="absolute inset-0"
                      />
                    </div>
                  </ParallaxLayer>
                ))}
              </div>
            </RevealBlock>
          </ScrollSectionStage>
        </div>

        {/* Interactive Specialized Engineering Divisions */}
        <div id="about-divisions" className="scroll-mt-24">
          <ScrollSectionStage hairline depth>
            <RevealBlock className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      04 · Interactive Division Explorer · Click a Division
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-xl sm:text-2xl text-slate-950 dark:text-white mt-0.5">
                    Core Engineering Divisions
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
                {DIVISIONS.map((div) => {
                  const isSelected = div.code === activeDivision.code;
                  return (
                    <button
                      key={div.code}
                      type="button"
                      onClick={() => setActiveDivCode(div.code)}
                      aria-pressed={isSelected}
                      className={`text-left rounded-xl border p-3.5 sm:p-5 space-y-1.5 sm:space-y-2.5 transition-all ${
                        isSelected
                          ? "border-blue-500 bg-white dark:bg-blue-800 shadow-md shadow-blue-500/10"
                          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 hover:border-blue-500/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-xs font-mono">
                        <span className="text-blue-600 dark:text-blue-400 font-semibold shrink-0">
                          {div.code}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 truncate">
                          {div.headcount}
                        </span>
                      </div>
                      <h4 className="font-display font-bold text-[13px] sm:text-base text-slate-950 dark:text-white leading-snug [text-wrap:balance]">
                        {div.title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 sm:line-clamp-none">
                        {div.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDivision.code}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="rounded-xl border border-blue-200/80 dark:border-blue-900/60 bg-white dark:bg-blue-800 p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="space-y-2.5 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                      <span className="text-blue-600 dark:text-blue-400 font-semibold">
                        {activeDivision.code} Specification ·{" "}
                        {activeDivision.stack}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-400">
                        {activeDivision.qaRate}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      Primary Tolerance · {activeDivision.datumBenchmark}
                    </div>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
                      {activeDivision.deliverables.map((del) => (
                        <span
                          key={del}
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                        >
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{del}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                  <Link
                    to={activeDivision.route}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 self-start lg:self-auto"
                  >
                    <span>Explore {activeDivision.title}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </motion.div>
              </AnimatePresence>
            </RevealBlock>
          </ScrollSectionStage>
        </div>

        {/* Field Hardware & Geospatial Instrumentation Inventory */}
        <div id="about-hardware" className="scroll-mt-24">
          <ScrollSectionStage hairline depth>
            <RevealBlock className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden">
              <div className="p-4 sm:p-6 md:p-8 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                    05 · Owned Survey Fleet &amp; Compute Systems
                  </div>
                  <h3 className="font-display font-bold text-xl text-slate-950 dark:text-white mt-0.5">
                    Field Hardware &amp; Geospatial Instrumentation
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 self-start md:self-auto">
                  {[
                    "All",
                    "Aerial & UAV",
                    "GNSS & Hydrography",
                    "GeoAI Compute",
                  ].map((grp) => (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setHardwareFilter(grp)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                        hardwareFilter === grp
                          ? "bg-blue-600 text-white"
                          : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                      }`}
                    >
                      {grp}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-blue-900/60 text-xs font-mono text-slate-500 dark:text-slate-400">
                      <th className="py-3.5 px-6 font-medium">System Class</th>
                      <th className="py-3.5 px-6 font-medium">
                        Operational Capability
                      </th>
                      <th className="py-3.5 px-6 font-medium">
                        Rated Tolerance
                      </th>
                      <th className="py-3.5 px-6 font-medium">
                        Primary Output
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {visibleHardware.map((row) => (
                      <tr
                        key={row.system}
                        className="hover:bg-slate-50/60 dark:hover:bg-blue-900/40 transition-colors"
                      >
                        <td className="py-4 px-6 font-semibold text-slate-950 dark:text-white">
                          {row.system}
                        </td>
                        <td className="py-4 px-6 text-slate-600 dark:text-slate-300">
                          {row.capability}
                        </td>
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
          </ScrollSectionStage>
        </div>

        {/* Interactive Spatial Precision Hierarchy & 5-Gate QA/QC Verification Bench */}
        <div id="about-qa" className="scroll-mt-24">
          <ScrollSectionStage hairline depth>
            <RevealBlock className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden">
              <div className="p-5 sm:p-7 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>
                      06 · Geodetic Calibration &amp; ISO 19115 QA Governance
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-xl text-slate-950 dark:text-white mt-0.5">
                    Spatial Tolerance Comparator &amp; Verification Gates
                  </h3>
                </div>
                <Link
                  to="/contact?service=GIS+%26+Surveying+Consultation"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 self-start lg:self-auto"
                >
                  <span>Request QA Sample Dossier</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
                <div className="lg:col-span-6 p-5 sm:p-7 space-y-5">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    01. Compare Acquisition Modality Tolerances
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {SENSOR_PRECISION_PROFILES.map((prof) => {
                      const selected = prof.id === activePrecision.id;
                      return (
                        <button
                          key={prof.id}
                          type="button"
                          onClick={() => setSelectedSensorId(prof.id)}
                          aria-pressed={selected}
                          className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors ${
                            selected
                              ? "border-blue-600 bg-blue-600 text-white"
                              : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 text-slate-700 dark:text-slate-200 hover:border-blue-500/50"
                          }`}
                        >
                          <div className="font-semibold truncate">
                            {prof.label}
                          </div>
                          <div
                            className={`font-mono text-[11px] mt-0.5 tabular-nums ${
                              selected
                                ? "text-blue-100"
                                : "text-blue-600 dark:text-blue-400"
                            }`}
                          >
                            {prof.displayRmse}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display font-bold text-base text-slate-950 dark:text-white">
                        {activePrecision.label}
                      </span>
                      <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                        {activePrecision.isoStandard}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                      <div>
                        <div className="text-slate-500 dark:text-slate-400">
                          Horizontal RMSE
                        </div>
                        <div className="font-mono font-bold text-slate-950 dark:text-white mt-0.5 tabular-nums">
                          {activePrecision.displayRmse}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500 dark:text-slate-400">
                          Resolution / Density
                        </div>
                        <div className="font-mono font-semibold text-slate-900 dark:text-slate-200 mt-0.5">
                          {activePrecision.typicalDensity}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500 dark:text-slate-400">
                          Primary Scope
                        </div>
                        <div className="font-medium text-slate-900 dark:text-slate-200 mt-0.5">
                          {activePrecision.idealCorridor}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 p-5 sm:p-7 space-y-5">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    02. Interactive Geodetic Uncertainty Reticle (100 m Reference Parcel)
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {GEODETIC_TOLERANCE_TIERS.map((tier) => {
                      const isSel = tier.id === activeTolerance.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setToleranceId(tier.id)}
                          className={`p-2 rounded-lg border text-left transition-colors ${
                            isSel
                              ? "border-blue-600 bg-blue-600 text-white"
                              : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 text-slate-700 dark:text-slate-300 hover:border-blue-500/50"
                          }`}
                        >
                          <div className="font-mono font-bold text-xs tabular-nums">
                            {tier.badge}
                          </div>
                          <div className="text-[11px] truncate opacity-85">
                            {tier.label}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Animated Precision Envelope SVG + Selected Scope */}
                  <div className="rounded-xl bg-blue-900 border border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center text-white">
                    <div className="sm:col-span-5 flex items-center justify-center">
                      <svg
                        viewBox="0 0 120 120"
                        className="w-28 h-28 select-none"
                        role="img"
                        aria-label={`Spatial envelope radius for ${activeTolerance.label}`}
                      >
                        <rect
                          x="10"
                          y="10"
                          width="100"
                          height="100"
                          fill="none"
                          stroke="rgba(148,163,184,0.25)"
                          strokeWidth="1"
                          strokeDasharray="3 3"
                        />
                        <line x1="60" y1="6" x2="60" y2="114" stroke="rgba(56,189,248,0.22)" strokeWidth="0.8" />
                        <line x1="6" y1="60" x2="114" y2="60" stroke="rgba(56,189,248,0.22)" strokeWidth="0.8" />
                        <motion.circle
                          cx={60}
                          cy={60}
                          animate={{ r: activeTolerance.boxRadiusSvg }}
                          transition={{ type: "spring", stiffness: 220, damping: 24 }}
                          fill="rgba(56,189,248,0.22)"
                          stroke="#22d3ee"
                          strokeWidth="1.5"
                        />
                        <circle cx="60" cy="60" r="2" fill="#ffffff" />
                      </svg>
                    </div>
                    <div className="sm:col-span-7 space-y-1.5 text-xs">
                      <div className="font-mono text-cyan-400">
                        {activeTolerance.label} · {activeTolerance.rmseDisplay}
                      </div>
                      <div className="font-mono text-slate-300 tabular-nums">
                        {activeTolerance.gridCellsPerHectare}
                      </div>
                      <div className="text-slate-400 leading-snug">
                        {activeTolerance.parcelFootprintError}
                      </div>
                      <div className="text-emerald-400 font-medium pt-1">
                        Ideal · {activeTolerance.recommendedFor}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400 pt-1">
                    03. Five-Stage Sign-Off Pipeline · Click Gate to Audit
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {QA_VERIFICATION_GATES.map((gate) => {
                      const isActive = gate.step === activeGate.step;
                      return (
                        <button
                          key={gate.step}
                          type="button"
                          onClick={() => setActiveGateStep(gate.step)}
                          aria-pressed={isActive}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-mono whitespace-nowrap transition-colors ${
                            isActive
                              ? "border-blue-600 bg-blue-600 text-white"
                              : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 text-slate-700 dark:text-slate-300 hover:border-blue-500"
                          }`}
                        >
                          {gate.step} · {gate.title}
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeGate.step}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.16 }}
                      className="p-4 rounded-xl bg-blue-900 text-white border border-slate-800 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                        <span className="text-cyan-400">
                          Gate {activeGate.step} · {activeGate.title}
                        </span>
                        <span className="text-slate-400">
                          {activeGate.gateOwner}
                        </span>
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        {activeGate.rule}
                      </p>
                      <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
                        <span className="text-slate-400">
                          Signed Release Artifact
                        </span>
                        <span className="text-emerald-400">
                          {activeGate.artifact}
                        </span>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </RevealBlock>
          </ScrollSectionStage>
        </div>
      </div>
    </section>
  );
}
