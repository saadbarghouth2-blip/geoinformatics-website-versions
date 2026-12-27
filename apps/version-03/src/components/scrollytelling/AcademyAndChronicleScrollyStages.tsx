import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Award, BookOpen, CalendarClock, Crosshair } from "lucide-react";
import StickyScrollyShell from "../StickyScrollyShell";
import { SCROLLY_MEDIA } from "./scrollyMedia";
import { TIMELINE_ERAS } from "../../utils/pageInteractiveHelpers";
import {
  ABOUT_CALIPER_TIERS,
  CAREER_RADAR_PROFILES,
  CONTACT_FLIGHT_ARCHETYPES,
  TIMELINE_WAVEFORM_ERAS,
  lerp,
  smoothstep,
} from "../../utils/scrollytellingEngines";

/* -------------------------------------------------------------------------- */
/*  1. /training: Clear Competency Syllabus Matrix & Studio Plate (Light)     */
/* -------------------------------------------------------------------------- */
const TRACK_PHOTO_MAP: Record<string, string> = {
  "gis-specialist": SCROLLY_MEDIA.trainingGeomaticsLab,
  "spatial-analyst": SCROLLY_MEDIA.courseCartography,
  "rs-sar-scientist": SCROLLY_MEDIA.academyMentorship,
  "python-automation": SCROLLY_MEDIA.coursePythonCode,
};

export function TrainingRadarStage() {
  const [trackId, setTrackId] = useState<string>(CAREER_RADAR_PROFILES[0].id);
  const track =
    CAREER_RADAR_PROFILES.find((t) => t.id === trackId) || CAREER_RADAR_PROFILES[0];
  const trackImage = TRACK_PHOTO_MAP[track.id] || SCROLLY_MEDIA.trainingGeomaticsLab;

  return (
    <StickyScrollyShell
      id="training-competency-cinema"
      sectionIndex="06F"
      theme="studio-light"
      title="Career Track Skill Progression & Capstone"
      subtitle="Scroll down to see exact skill proficiency weights across geodatabases, SQL automation, remote sensing, and production web GIS."
      ariaLabel="Interactive academy career skill progression stage"
      skipTargetId="live-schedule"
      skipLabel="Skip to Schedule"
      acts={[
        { index: "01", title: "Core Foundation", metric: "Core GIS", detail: "Datums, topology, and cartographic quality baselines" },
        { index: "02", title: "Hands-On Lab Skills", metric: "Python / SQL", detail: "PostGIS tuning, spatial scripting, and remote sensing workflows" },
        { index: "03", title: "Capstone Delivery", metric: "2026 Capstone", detail: "Production enterprise project audited by senior architects" },
      ]}
      bottomBar={() => (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Inspect academy specialization track"
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm self-start w-full sm:w-auto max-w-full"
          >
            {CAREER_RADAR_PROFILES.map((t) => {
              const selected = t.id === track.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTrackId(t.id)}
                  className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-blue-800"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="w-full sm:w-auto sm:max-w-[350px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm px-3.5 py-2 flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <div className="text-xs font-mono text-blue-700 dark:text-blue-200 font-medium truncate">{track.hoursLabel}</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">{track.capstone}</div>
            </div>
            <Award className="w-5 h-5 text-amber-600 dark:text-amber-300 shrink-0" aria-hidden="true" />
          </div>
        </div>
      )}
    >
      {(state) => (
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
          <div className="lg:col-span-5 space-y-2 sm:space-y-3">
            <div className="font-mono text-xs text-blue-700 dark:text-blue-200 font-medium">{track.hoursLabel}</div>
            <h2 className="font-display font-bold text-xl sm:text-3xl text-slate-950 dark:text-slate-50 tracking-tight [text-wrap:balance]">
              {track.label} Track
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{track.targetRole}</p>

            {/* Real Track Workspace Preview with High-Contrast Footer */}
            <div className="hidden sm:flex flex-col rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 overflow-hidden shadow-sm">
              <div className="h-[135px] overflow-hidden bg-slate-100 dark:bg-blue-950">
                <img
                  src={trackImage}
                  alt={`${track.label} training lab workflow`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="bg-blue-800 px-3 py-2 text-[11px] font-mono text-white truncate">
                Capstone: {track.capstone}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 p-3.5 sm:p-6 shadow-sm space-y-2 sm:space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400 pb-1 border-b border-slate-100 dark:border-slate-700">
              <span>Syllabus Skill Weight Matrix</span>
              <span className="text-blue-700 dark:text-blue-200 font-semibold">Official 2026 Curriculum</span>
            </div>
            {track.axesLabels.map((lbl, idx) => {
              const targetPct = Math.round((track.scores[idx] || 0.7) * 100);
              const fillPct = Math.round(targetPct * (0.35 + 0.65 * state.act2Progress));
              return (
                <div key={lbl} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-800 dark:text-slate-100 font-medium">{lbl}</span>
                    <span className="text-blue-700 dark:text-blue-200 font-semibold tabular-nums">{fillPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-blue-950 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </StickyScrollyShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. /about: Real Resolution Scale Ladder (Orbital -> UAV -> Terrestrial)   */
/* -------------------------------------------------------------------------- */
const CALIPER_PHOTOS: Record<string, string> = {
  orbital: SCROLLY_MEDIA.remoteSensingDelta,
  aerial: SCROLLY_MEDIA.urbanBuildingsAerial,
  lidar: SCROLLY_MEDIA.droneLidarBridge,
  tls: SCROLLY_MEDIA.fieldGnssCorridor,
};

export function AboutCaliperStage() {
  const [tierIdx, setTierIdx] = useState<number>(2);
  const tier = ABOUT_CALIPER_TIERS[tierIdx] || ABOUT_CALIPER_TIERS[0];
  const photo = CALIPER_PHOTOS[tier.id] || SCROLLY_MEDIA.droneLidarBridge;

  return (
    <StickyScrollyShell
      id="about-precision-cinema"
      sectionIndex="01A"
      theme="studio-light"
      title="Mapping Precision From 10 m Orbital to ±1.5 mm TLS"
      subtitle="Scroll down to step across every spatial resolution band delivered by GeoInformatics since 1995."
      ariaLabel="Interactive multi-scale spatial resolution showcase"
      skipTargetId="about-divisions"
      skipLabel="Skip to Divisions"
      acts={[
        { index: "01", title: "Regional Orbital (10 m)", metric: "10 m Orbital", detail: "Continental Sentinel & Landsat time-series mapping" },
        { index: "02", title: "Corridor Photogrammetry", metric: "5 cm Ortho", detail: "Low-altitude UAV photogrammetry & LiDAR contours" },
        { index: "03", title: "±1.5 mm Geodetic Lock", metric: "±1.5 mm TLS", detail: "Terrestrial laser scanning & CORS static monument control" },
      ]}
      bottomBar={() => (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Inspect engineering tolerance tier"
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm self-start w-full sm:w-auto max-w-full"
          >
            {ABOUT_CALIPER_TIERS.map((t, idx) => {
              const selected = idx === tierIdx;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTierIdx(idx)}
                  className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-blue-800"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm px-3.5 py-2 text-xs font-mono text-blue-700 dark:text-blue-200 font-medium tabular-nums">
            {tier.division} · {tier.tolerance}
          </div>
        </div>
      )}
    >
      {(state) => (
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
          <div className="lg:col-span-5 space-y-2 sm:space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-blue-200 font-medium">
              <Crosshair className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tier.scale}</span>
            </div>
            <h2 className="font-display font-bold text-xl sm:text-3xl text-slate-950 dark:text-slate-50 tracking-tight [text-wrap:balance]">
              {tier.label} Standard
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
              Founded in 1995 in Dokki, Giza, every survey campaign is audited against independent geodetic benchmarks across all four accuracy tiers.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
              {ABOUT_CALIPER_TIERS.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTierIdx(idx)}
                  className={`p-2 rounded-lg border text-left transition-colors ${
                    idx === tierIdx
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "bg-white dark:bg-blue-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="text-[10px] font-mono opacity-80">BAND 0{idx + 1}</div>
                  <div className="text-xs font-bold truncate">{t.label}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-[160px] sm:h-[295px] lg:h-[330px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 overflow-hidden shadow-lg">
              <img
                src={photo}
                alt={`${tier.label} real engineering capture`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                style={{ transform: `scale(${lerp(1, 1.07, state.progress)})` }}
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent p-3 sm:p-4 flex items-center justify-between gap-2">
                <div className="text-xs font-mono text-white truncate">{tier.division}</div>
                <div className="text-xs font-mono text-sky-300 shrink-0">{tier.tolerance}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </StickyScrollyShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. /timeline: 3-Era Chronological Triptych (Slate Drafting Theme)         */
/* -------------------------------------------------------------------------- */
export function TimelineOscilloscopeStage() {
  const [eraIdx, setEraIdx] = useState<number>(2);
  const era = TIMELINE_WAVEFORM_ERAS[eraIdx] || TIMELINE_WAVEFORM_ERAS[2];
  const matchedEra = TIMELINE_ERAS[Math.min(TIMELINE_ERAS.length - 1, eraIdx)] || TIMELINE_ERAS[0];

  const eraPlates = [
    {
      span: "1995 – 2004",
      title: "Primary Geodesy & CAD Control",
      img: SCROLLY_MEDIA.timelineCairoHist,
    },
    {
      span: "2005 – 2016",
      title: "Mega-Corridors & GCC Hydrography",
      img: SCROLLY_MEDIA.timelineCoastMod,
    },
    {
      span: "2017 – 2026",
      title: "GeoAI, 3D Twins & Cloud SDI",
      img: SCROLLY_MEDIA.timelineCairoMod,
    },
  ];

  return (
    <StickyScrollyShell
      id="timeline-era-cinema"
      sectionIndex="01A"
      theme="slate-drafting"
      title="30-Year Engineering Chronicle (1995 – 2026)"
      subtitle="Explore our progression from field surveys to regional corridors and GeoAI. Images are illustrative and do not document the depicted periods."
      ariaLabel="Interactive three-decade engineering chronicle triptych"
      skipTargetId="timeline-spine"
      skipLabel="Skip to Spine"
      acts={[
        { index: "01", title: "1995–2004 Field Geodesy", metric: "ETM Geodesy", detail: "National primary GNSS control & CAD engineering base" },
        { index: "02", title: "2005–2016 Enterprise SDE", metric: "SDE / Sonar", detail: "Regional mega-corridors, utilities, and GCC hydrography" },
        { index: "03", title: "2017–2026 GeoAI & SAR", metric: "GeoAI Cloud", detail: "3D urban twins, automated SAR slick AI, and sovereign SDI" },
      ]}
      bottomBar={() => (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Inspect engineering compute era"
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl border border-slate-700/80 bg-blue-900/85 backdrop-blur-md self-start w-full sm:w-auto max-w-full"
          >
            {TIMELINE_WAVEFORM_ERAS.map((e, idx) => {
              const selected = idx === eraIdx;
              return (
                <button
                  key={e.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setEraIdx(idx)}
                  className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected ? "bg-blue-600 text-white" : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {e.span}
                </button>
              );
            })}
          </div>
          <div className="rounded-xl border border-slate-700/80 bg-blue-900/85 px-3.5 py-2 text-xs font-mono text-sky-300 truncate">
            {era.architecture} · {era.throughput}
          </div>
        </div>
      )}
    >
      {(state) => (
        <div className="w-full space-y-3 sm:space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="font-mono text-xs text-sky-300">{era.span} · {matchedEra.accuracyBenchmark}</div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-white">
                {era.label}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl line-clamp-2 sm:line-clamp-none">
              {era.summary}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            {eraPlates.map((plate, idx) => {
              const active = idx === eraIdx || state.activeAct === idx + 1;
              const vis = smoothstep(state.progress, idx * 0.14, idx * 0.14 + 0.35);
              return (
                <button
                  key={plate.span}
                  type="button"
                  onClick={() => setEraIdx(idx)}
                  style={{ opacity: 0.48 + vis * 0.52 }}
                  className={`text-left rounded-2xl border overflow-hidden bg-blue-900 transition-colors duration-200 will-change-transform ${
                    active ? "border-blue-500 ring-2 ring-blue-500/25 shadow-lg" : "border-slate-800"
                  }`}
                >
                  <div className="h-[100px] sm:h-[205px] overflow-hidden bg-blue-800">
                    <img
                      src={plate.img}
                      alt={plate.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-2.5 sm:p-3.5">
                    <div className="text-[10px] sm:text-xs font-mono text-sky-300">{plate.span}</div>
                    <div className="font-display font-semibold text-xs sm:text-sm text-white truncate">
                      {plate.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </StickyScrollyShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. /blog: Editorial Research Monograph Cards (Studio Light Theme)         */
/* -------------------------------------------------------------------------- */
export function BlogKnowledgeGraphStage() {
  const nodes = [
    {
      id: "postgis",
      label: "PostGIS Spatial Indexing",
      metric: "Sub-90 ms Vector Tiles",
      summary: "Partitioned GiST geometries serving high-concurrency municipal & corridor GIS portals.",
      img: SCROLLY_MEDIA.enterpriseCommandWall,
    },
    {
      id: "sar",
      label: "C-Band SAR Monitoring",
      metric: "24/7 Cloud-Free Detection",
      summary: "Sentinel-1 VV backscatter thresholding for maritime oil-slick & shoreline tracking.",
      img: SCROLLY_MEDIA.sarMaritimeCoast,
    },
    {
      id: "utility",
      label: "Utility Network Topology",
      metric: "132 kV + Water Isolation",
      summary: "Strict connectivity rules connecting substation breakers and mainline isolation valves.",
      img: SCROLLY_MEDIA.utilitySubsurfaceCutaway,
    },
    {
      id: "uav",
      label: "UAV Photogrammetry & DTM",
      metric: "±3 cm ASPRS Class I",
      summary: "CORS-calibrated aerial corridors producing bare-earth terrain and earthwork volumes.",
      img: SCROLLY_MEDIA.droneLidarBridge,
    },
  ];
  const [selectedId, setSelectedId] = useState<string>(nodes[0].id);
  const active = nodes.find((n) => n.id === selectedId) || nodes[0];

  return (
    <StickyScrollyShell
      id="blog-monograph-cinema"
      sectionIndex="01A"
      theme="studio-light"
      title="Featured Engineering Field Briefs"
      subtitle="Scroll down to browse technical briefs connecting PostGIS scaling, SAR radar physics, utility topology, and UAV corridor control."
      ariaLabel="Interactive engineering research dossier showcase"
      skipTargetId="blog-library"
      skipLabel="Skip to Articles"
      acts={[
        { index: "01", title: "PostGIS & Indexing", metric: "Sub-90 ms MVT", detail: "Partitioned spatial indexes & vector tile tuning" },
        { index: "02", title: "SAR & UAV Capture", metric: "C-SAR / UAV", detail: "All-weather microwave radar & ASPRS Class I terrain capture" },
        { index: "03", title: "Applied Handbooks", metric: "Field Guides", detail: "Production architecture notes from active MENA engineers" },
      ]}
      bottomBar={() => (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Inspect engineering research monograph topic"
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm self-start w-full sm:w-auto max-w-full"
          >
            {nodes.map((n) => {
              const selected = n.id === active.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedId(n.id)}
                  className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-blue-800"
                  }`}
                >
                  {n.label}
                </button>
              );
            })}
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm px-3.5 py-2 flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-blue-200 font-medium truncate">
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{active.metric}</span>
          </div>
        </div>
      )}
    >
      {(state) => (
        <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {nodes.map((n, idx) => {
            const isFocus = n.id === active.id;
            const shift = Math.round(lerp(12, 0, smoothstep(state.progress, idx * 0.1, idx * 0.1 + 0.4)));
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelectedId(n.id)}
                style={{ transform: `translateY(${shift}px)` }}
                className={`text-left rounded-2xl border bg-white dark:bg-blue-800 overflow-hidden shadow-sm transition-colors duration-200 will-change-transform ${
                  isFocus
                    ? "border-blue-600 ring-2 ring-blue-600/20 shadow-md"
                    : "border-slate-200 dark:border-slate-700 hover:border-slate-300 opacity-85"
                }`}
              >
                <div className="h-[88px] sm:h-[165px] bg-slate-100 dark:bg-blue-950 overflow-hidden">
                  <img
                    src={n.img}
                    alt={n.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-2.5 sm:p-4 space-y-1">
                  <div className="text-[10px] sm:text-xs font-mono text-blue-700 dark:text-blue-200 font-semibold truncate">
                    {n.metric}
                  </div>
                  <div className="font-display font-bold text-xs sm:text-base text-slate-950 dark:text-slate-50 leading-snug line-clamp-1">
                    {n.label}
                  </div>
                  <p className="hidden sm:block text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {n.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </StickyScrollyShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  5. /contact: Crisp Studio-Light Mobilization Delivery Schedule            */
/* -------------------------------------------------------------------------- */
export function ContactFlightPlanStage() {
  const [archId, setArchId] = useState<string>(CONTACT_FLIGHT_ARCHETYPES[0].id);
  const arch =
    CONTACT_FLIGHT_ARCHETYPES.find((a) => a.id === archId) || CONTACT_FLIGHT_ARCHETYPES[0];

  return (
    <StickyScrollyShell
      id="contact-mobilization-cinema"
      sectionIndex="01A"
      theme="studio-light"
      title="Typical Program Kickoff Schedule"
      subtitle="Scroll down to preview phase timing from initial datum audit through field capture and production GIS portal handover."
      ariaLabel="Interactive project mobilization timeline sheet"
      skipTargetId="contact-scope"
      skipLabel="Skip to Form"
      acts={[
        { index: "01", title: "Scope & Datum Audit", metric: "Datum Audit", detail: "Requirement discovery, EPSG baselines, and SLA sizing" },
        { index: "02", title: "Field & Schema Mobilize", metric: "Crew + Schema", detail: "Field crew dispatch paired with PostGIS/Utility schema modeling" },
        { index: "03", title: "Portal Sign-Off", metric: "Portal UAT", detail: "ISO QA/QC acceptance testing and team handover" },
      ]}
      bottomBar={() => (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Inspect mobilization timeline profile"
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm self-start w-full sm:w-auto max-w-full"
          >
            {CONTACT_FLIGHT_ARCHETYPES.map((a) => {
              const selected = a.id === arch.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setArchId(a.id)}
                  className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-blue-800"
                  }`}
                >
                  {a.label}
                </button>
              );
            })}
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm px-3.5 py-2 flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-blue-200 font-medium truncate">
            <CalendarClock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{arch.durationTotal} · {arch.deliverable}</span>
          </div>
        </div>
      )}
    >
      {(state) => (
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
          <div className="lg:col-span-4 space-y-2 sm:space-y-3">
            <div className="font-mono text-xs text-blue-700 dark:text-blue-200 font-medium">{arch.durationTotal}</div>
            <h2 className="font-display font-bold text-xl sm:text-3xl text-slate-950 dark:text-slate-50 tracking-tight [text-wrap:balance]">
              {arch.label} Roadmap
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{arch.deliverable}</p>
            <Link
              to="#contact-scope"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("contact-scope")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors"
            >
              <span>Complete Scope Brief Below</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="lg:col-span-8 space-y-2.5 sm:space-y-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 p-4 sm:p-6 shadow-sm">
            {arch.phases.map((ph, idx) => {
              const barScale = smoothstep(state.progress, idx * 0.14, idx * 0.14 + 0.38);
              return (
                <div key={ph.code} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-800 dark:text-slate-100 font-medium">{ph.code} · {ph.name}</span>
                    <span className="text-blue-700 dark:text-blue-200 font-semibold tabular-nums">{ph.week}</span>
                  </div>
                  <div className="relative h-3.5 rounded-lg bg-slate-100 dark:bg-blue-950 border border-slate-200 dark:border-slate-700 overflow-hidden">
                    <div
                      className="absolute inset-y-0 rounded-md bg-blue-600"
                      style={{
                        left: `${ph.pctStart}%`,
                        width: `${Math.max(4, ph.pctSpan * barScale)}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </StickyScrollyShell>
  );
}
