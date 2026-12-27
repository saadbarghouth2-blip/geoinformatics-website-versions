import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Building2,
  Compass,
  Layers,
  Mail,
  MapPin,
  Phone,
  Radio,
  Users,
} from "lucide-react";
import { COMPANY_INFO, REGIONAL_OFFICES } from "../data/companyData";
import {
  MENA_GEODETIC_HUBS,
  computeGeodesicBaselineKm,
} from "../utils/deepPageHelpers";
import { computeCorridorMobilization, formatHubLocalTime } from "../utils/subpageInteractions";
import { LocationsBaselineRadarStage } from "../components/scrollytelling/SystemsAndNetworkScrollyStages";
import {
  InteractiveSpotlightCard,
  PageScrollRail,
  RevealBlock,
  ScrollParallaxImage,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
  SpringCountValue,
} from "../components/ScrollPrimitives";

const HUB_TELEMETRY: Record<
  number,
  {
    datum: string;
    timezone: string;
    crews: string;
    corridors: string[];
    instrumentation: string;
    jurisdictionQuery: string;
  }
> = {
  1: {
    datum: "EPSG:22992 ETM Egypt · WGS 84 UTM 36N",
    timezone: "EET (UTC+2) · Giza Command Hub",
    crews: "6 Field Geodesy & UAV Crews + Core GeoAI Team",
    corridors: [
      "Ring Road & Regional Ring",
      "El-Dabaa Coastal Corridor",
      "Nile Bridges Bathymetry",
    ],
    instrumentation: "CORS RTK Network · UAV LiDAR · PostGIS GPU Cluster",
    jurisdictionQuery: "Egypt",
  },
  2: {
    datum: "WGS 84 UTM 36N · CityGML LoD-3 Grid",
    timezone: "EET (UTC+2) · Eastern Cairo Desk",
    crews: "3 Utility Network & BIM-GIS Integration Squads",
    corridors: [
      "New Obour City SDI",
      "New Suez Utility Twin",
      "NUCA Government Sector",
    ],
    instrumentation: "ArcGIS Utility Network · Revit/IFC Sync · GNSS Rovers",
    jurisdictionQuery: "Egypt",
  },
  3: {
    datum: "MTRF-2000 / Ain el Abd · UTM 37–39N",
    timezone: "AST (UTC+3) · Riyadh Operations Desk",
    crews: "4 Environmental EO & Industrial GIS Leads",
    corridors: [
      "Red Sea Offshore SAR Watch",
      "Tuwaiq Reserve Ecology",
      "Riyadh MCDA Disposal",
    ],
    instrumentation: "Sentinel-1 C-Band SAR · WorldView-3 · PyTorch GeoAI",
    jurisdictionQuery: "KSA",
  },
  4: {
    datum: "PSD93 / WGS 84 UTM 40N · IHO S-44",
    timezone: "GST (UTC+4) · Muscat Coastal Desk",
    crews: "2 Hydrographic Sonar & Marine Mapping Teams",
    corridors: [
      "Sohar Port Digital Twin",
      "Al Batinah Shoreline Erosion",
      "Marina Bathymetry",
    ],
    instrumentation: "Multibeam Echosounder · Tide Gauges · Oblique Aerial",
    jurisdictionQuery: "Oman",
  },
};

const HUB_TAB_LABELS: Record<number, string> = {
  1: "Giza HQ",
  2: "New Capital",
  3: "Riyadh KSA",
  4: "Muscat Oman",
};

export default function LocationsPage() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedOfficeId, setSelectedOfficeId] = useState<number>(
    REGIONAL_OFFICES[0].id
  );

  const scrollChapters = useMemo(
    () => [
      { id: "locations-command", index: "01", label: "Command Hub" },
      { id: "locations-network", index: "02", label: "Geodetic Map" },
      { id: "locations-dossiers", index: "03", label: "Office Dossiers" },
      { id: "locations-campus", index: "04", label: "Dokki Campus" },
    ],
    []
  );

  const selectedOffice = useMemo(
    () =>
      REGIONAL_OFFICES.find((o) => o.id === selectedOfficeId) ||
      REGIONAL_OFFICES[0],
    [selectedOfficeId]
  );
  const telemetry = HUB_TELEMETRY[selectedOffice.id] || HUB_TELEMETRY[1];
  const gizaNode = MENA_GEODETIC_HUBS[0];
  const activeHubNode = useMemo(
    () =>
      MENA_GEODETIC_HUBS.find((h) => h.officeId === selectedOffice.id) ||
      gizaNode,
    [selectedOffice.id, gizaNode]
  );
  const baselineFromGizaKm = useMemo(
    () => computeGeodesicBaselineKm(gizaNode, activeHubNode),
    [gizaNode, activeHubNode]
  );
  const mobilizationSpec = useMemo(
    () => computeCorridorMobilization(selectedOffice.id, baselineFromGizaKm),
    [selectedOffice.id, baselineFromGizaKm]
  );
  const utcNow = Date.now();
  const activeHubLocalClock = formatHubLocalTime(
    utcNow,
    mobilizationSpec.hubSpec.utcOffsetHours
  );

  return (
    <section
      ref={sectionRef}
      className="relative overflow-x-clip pt-20 md:pt-32 pb-16 md:pb-24 bg-slate-50 dark:bg-blue-900 min-h-screen transition-colors duration-300"
    >
      <PageScrollRail
        chapters={scrollChapters}
        ariaLabel="Locations page section navigation"
      />

      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="coordinate-wash"
        testId="locations-page-parallax-backdrop"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
        <div
          id="locations-command"
          className="scroll-mt-24 flex flex-col lg:flex-row lg:items-end justify-between gap-4"
        >
          <SectionHeader
            index="09"
            category="Regional Footprint"
            title="Engineering Offices Across"
            highlight="Egypt & The Gulf"
            description="Inspect our active command hubs across Giza, New Administrative Capital, Riyadh, and Muscat—each calibrated to regional coordinate datums and field logistics."
          />
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Explore Regional Case Studies</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Pinned 3-Act Geodetic Triangulation Rangefinder (Non-Globe) */}
      <div className="my-10 sm:my-14">
        <LocationsBaselineRadarStage />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
        {/* Interactive Regional Command Hub Console & Geodetic Network Map */}
        <div id="locations-network" className="scroll-mt-24">
          <ScrollSectionStage hairline depth>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden shadow-sm">
              <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-blue-900/60 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                  <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>01 · Regional Operations Command Switcher</span>
                </div>

                <div
                  role="tablist"
                  aria-label="Inspect regional office command hub"
                  className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-800 border border-slate-200 dark:border-slate-800"
                >
                  {REGIONAL_OFFICES.map((office) => {
                    const isSelected = office.id === selectedOffice.id;
                    return (
                      <button
                        key={office.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setSelectedOfficeId(office.id)}
                        className={`relative px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                          isSelected
                            ? "text-white"
                            : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="location-hub-tab"
                            transition={{
                              type: "spring",
                              stiffness: 360,
                              damping: 30,
                            }}
                            className="absolute inset-0 rounded-md bg-blue-600"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">
                          {HUB_TAB_LABELS[office.id] ||
                            office.city.split(",")[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedOffice.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
                >
                  <div className="lg:col-span-5 space-y-3">
                    <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                      {selectedOffice.coordsLabel} · {telemetry.timezone}
                    </div>
                    <h2 className="font-display font-bold text-2xl text-slate-950 dark:text-white">
                      {selectedOffice.name}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {selectedOffice.focus} — operating out of{" "}
                      {selectedOffice.address}.
                    </p>
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <Link
                        to={`/projects?region=${telemetry.jurisdictionQuery}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors"
                      >
                        <span>
                          View {telemetry.jurisdictionQuery} Programs
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                      <Link
                        to={`/contact?scope=${encodeURIComponent(
                          `Regional Engineering Desk (${selectedOffice.name} — ${selectedOffice.city})`
                        )}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
                      >
                        <span>Dispatch Field Crew</span>
                      </Link>
                    </div>
                  </div>

                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 space-y-1">
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        Active Coordinate Reference System
                      </div>
                      <div className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                        {telemetry.datum}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        <span>Local Time &amp; Mobilization</span>
                        <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {activeHubLocalClock} Local
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-950 dark:text-white">
                        {mobilizationSpec.mobilizationHours}h Ready · {mobilizationSpec.transportMode}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 space-y-1">
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        Active Corridors &amp; Programs
                      </div>
                      <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        {telemetry.corridors.join(" · ")}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 space-y-1">
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        Stationed Squads &amp; Instrumentation
                      </div>
                      <div className="text-xs font-mono text-slate-700 dark:text-slate-300 leading-relaxed">
                        {mobilizationSpec.hubSpec.fleetReadiness}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Interactive MENA Geodetic Network Map & CRS Calibration Panel */}
              <div className="border-t border-slate-200 dark:border-slate-800 bg-blue-900 text-white p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 relative rounded-xl border border-slate-800 bg-blue-800/80 overflow-hidden p-3 sm:p-4">
                  <div className="flex items-center justify-between text-[11px] font-mono text-cyan-300 mb-2">
                    <span>
                      02 · Interactive MENA Operations Network · Click Hub Node
                    </span>
                    <span className="tabular-nums text-slate-300">
                      Giza Baseline:{" "}
                      {baselineFromGizaKm === 0 ? (
                        "0 km (Origin)"
                      ) : (
                        <>
                          <SpringCountValue value={baselineFromGizaKm} /> km
                        </>
                      )}
                    </span>
                  </div>
                  <svg
                    viewBox="0 0 760 320"
                    className="w-full h-auto block select-none"
                    role="img"
                    aria-label="Interactive MENA corridor map connecting Giza, New Capital, Riyadh, and Muscat hubs"
                  >
                    <defs>
                      <pattern
                        id="loc-grid"
                        width="38"
                        height="38"
                        patternUnits="userSpaceOnUse"
                      >
                        <path
                          d="M 38 0 L 0 0 0 38"
                          fill="none"
                          stroke="rgba(56,189,248,0.08)"
                          strokeWidth="1"
                        />
                      </pattern>
                    </defs>
                    <rect width="760" height="320" fill="url(#loc-grid)" rx="8" />

                    <path
                      d="M 40 70 L 235 76 L 265 135 L 330 220 L 395 255 L 545 278 L 690 250 L 705 210 L 635 190 L 560 175 L 485 110 L 330 88 L 245 70 Z"
                      fill="rgba(30, 58, 138, 0.14)"
                      stroke="rgba(59, 130, 246, 0.25)"
                      strokeWidth="1.2"
                    />

                    {MENA_GEODETIC_HUBS.slice(1).map((node) => {
                      const isTarget = node.officeId === activeHubNode.officeId;
                      const dPath = `M ${gizaNode.svgX} ${gizaNode.svgY} Q ${
                        (gizaNode.svgX + node.svgX) / 2
                      } ${Math.min(gizaNode.svgY, node.svgY) - 42} ${
                        node.svgX
                      } ${node.svgY}`;
                      return (
                        <g key={`link-${node.officeId}`}>
                          <path
                            d={dPath}
                            fill="none"
                            stroke="rgba(148,163,184,0.32)"
                            strokeWidth={1.2}
                            strokeDasharray="5 5"
                          />
                          {isTarget && (
                            <motion.path
                              key={`arc-beam-${node.officeId}`}
                              d={dPath}
                              fill="none"
                              stroke="#38bdf8"
                              strokeWidth={2.5}
                              initial={{ pathLength: 0, opacity: 0.5 }}
                              animate={{ pathLength: 1, opacity: 1 }}
                              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                            />
                          )}
                        </g>
                      );
                    })}

                    {MENA_GEODETIC_HUBS.map((node) => {
                      const active = node.officeId === activeHubNode.officeId;
                      return (
                        <g
                          key={node.officeId}
                          role="button"
                          tabIndex={0}
                          aria-label={`Select ${node.label} (${node.city})`}
                          onClick={() => setSelectedOfficeId(node.officeId)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedOfficeId(node.officeId);
                            }
                          }}
                          className="cursor-pointer focus:outline-none"
                        >
                          {active && (
                            <circle
                              cx={node.svgX}
                              cy={node.svgY}
                              r={18}
                              fill="rgba(56,189,248,0.16)"
                              stroke="rgba(56,189,248,0.55)"
                              strokeWidth="1"
                            />
                          )}
                          <circle
                            cx={node.svgX}
                            cy={node.svgY}
                            r={active ? 7 : 5}
                            fill={active ? "#38bdf8" : "#2563eb"}
                            stroke="#ffffff"
                            strokeWidth="1.5"
                          />
                          <text
                            x={
                              node.officeId === 1
                                ? node.svgX - 10
                                : node.officeId === 2
                                  ? node.svgX + 10
                                  : node.svgX
                            }
                            y={
                              node.officeId === 2
                                ? node.svgY + 20
                                : node.svgY - 14
                            }
                            textAnchor={
                              node.officeId === 1
                                ? "end"
                                : node.officeId === 2
                                  ? "start"
                                  : "middle"
                            }
                            className={`text-[11px] font-mono ${
                              active
                                ? "fill-white font-bold"
                                : "fill-slate-300"
                            }`}
                          >
                            {node.city.split(",")[0]}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="lg:col-span-5 space-y-3">
                  <div className="text-xs font-mono text-cyan-400">
                    Geodetic Reference Parameters · {activeHubNode.label}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 text-xs">
                    <div className="p-3 rounded-lg bg-blue-800 border border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-slate-400 font-mono">
                        CRS / Projection
                      </span>
                      <span className="font-mono font-semibold text-white">
                        {activeHubNode.epsgCode}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-blue-800 border border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-slate-400 font-mono">
                        Reference Ellipsoid
                      </span>
                      <span className="font-mono text-slate-200">
                        {activeHubNode.ellipsoid}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-blue-800 border border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-slate-400 font-mono">
                        Central Meridian / Scale
                      </span>
                      <span className="font-mono text-cyan-300">
                        {activeHubNode.centralMeridian} · k=
                        {activeHubNode.scaleFactor}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-blue-800 border border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-slate-400 font-mono">
                        CORS Telemetry
                      </span>
                      <span className="font-mono text-emerald-400">
                        {activeHubNode.corsStatus}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollSectionStage>
        </div>

        {/* 4 Regional Office Cards with Alternating Scroll Parallax & Corridor Quick-Links */}
        <div id="locations-dossiers" className="scroll-mt-24">
          <ScrollSectionStage hairline depth>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {REGIONAL_OFFICES.map((office, idx) => {
                const isSelected = office.id === selectedOffice.id;
                const officeTelemetry =
                  HUB_TELEMETRY[office.id] || HUB_TELEMETRY[1];
                return (
                  <div key={office.id}>
                    <InteractiveSpotlightCard
                      as="article"
                      tilt
                      variant={idx % 2 === 0 ? "left" : "right"}
                      delay={idx * 0.06}
                      className={`rounded-xl border p-4 sm:p-6 md:p-7 flex flex-col justify-between gap-4 sm:gap-6 geo-card-surface transition-all ${
                        isSelected
                          ? "border-blue-500 bg-white dark:bg-blue-800 shadow-lg shadow-blue-500/5"
                          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800"
                      }`}
                    >
                      <div className="space-y-3 sm:space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                              <Compass
                                className="w-3.5 h-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span className="truncate">
                                {office.coordsLabel}
                              </span>
                            </div>
                            <h3 className="font-display font-bold text-lg sm:text-xl md:text-2xl text-slate-950 dark:text-white mt-1 leading-snug [text-wrap:balance]">
                              {office.name}
                            </h3>
                            <div className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                              {office.city} · {officeTelemetry.datum}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedOfficeId(office.id)}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-mono shrink-0 transition-colors ${
                              isSelected
                                ? "bg-blue-600 text-white"
                                : "border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-500"
                            }`}
                          >
                            {isSelected ? "Active Hub" : "Inspect Hub"}
                          </button>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-[1.68] max-w-[58ch]">
                          {office.focus}
                        </p>

                        <div className="grid grid-cols-2 gap-4 py-3.5 border-y border-slate-200 dark:border-slate-800 text-xs">
                          <div className="flex items-center gap-2.5">
                            <Building2
                              className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
                              aria-hidden="true"
                            />
                            <div>
                              <div className="text-slate-500 dark:text-slate-400">
                                Delivered Programs
                              </div>
                              <div className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                                {office.projects} Projects
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <Users
                              className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
                              aria-hidden="true"
                            />
                            <div>
                              <div className="text-slate-500 dark:text-slate-400">
                                Engineering Team
                              </div>
                              <div className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                                {office.teamSize} Specialists
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2 text-xs md:text-sm text-slate-600 dark:text-slate-300">
                          <div className="flex items-start gap-2.5">
                            <MapPin
                              className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{office.address}</span>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <Phone
                              className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
                              aria-hidden="true"
                            />
                            <a
                              href={`tel:${office.phone.replace(/\s+/g, "")}`}
                              className="font-mono hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            >
                              {office.phone}
                            </a>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <Mail
                              className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
                              aria-hidden="true"
                            />
                            <a
                              href={`mailto:${office.email}`}
                              className="font-mono break-all hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            >
                              {office.email}
                            </a>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                        <Link
                          to={`/contact?scope=${encodeURIComponent(
                            `Consultation with ${office.name} (${office.city})`
                          )}`}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-800 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap transition-colors"
                        >
                          <span>
                            Schedule Consultation · {office.city.split(",")[0]}
                          </span>
                          <ArrowRight
                            className="w-3.5 h-3.5 shrink-0"
                            aria-hidden="true"
                          />
                        </Link>
                        <Link
                          to={`/projects?region=${officeTelemetry.jurisdictionQuery}`}
                          className="text-xs font-mono text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                        >
                          {officeTelemetry.jurisdictionQuery} Portfolio &rarr;
                        </Link>
                      </div>
                    </InteractiveSpotlightCard>
                  </div>
                );
              })}
            </div>
          </ScrollSectionStage>
        </div>

        {/* Dokki Engineering Facility Photo Strip with ScrollParallaxImage */}
        <div id="locations-campus" className="scroll-mt-24">
          <ScrollSectionStage hairline depth>
            <RevealBlock className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      04 · 48 Giza St, Dokki · Command &amp; Training Campus
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-0.5">
                    Inside Our Giza Operations Center
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {COMPANY_INFO.coords}
                </span>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
                {COMPANY_INFO.hqImages.map((img, i) => (
                  <div
                    key={img}
                    className="relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 aspect-[4/3] bg-blue-800"
                  >
                    <ScrollParallaxImage
                      src={img}
                      alt={`GeoInformatics Giza engineering studio ${i + 1}`}
                      panPx={8}
                      className="absolute inset-0"
                    />
                  </div>
                ))}
              </div>
            </RevealBlock>
          </ScrollSectionStage>
        </div>
      </div>
    </section>
  );
}
