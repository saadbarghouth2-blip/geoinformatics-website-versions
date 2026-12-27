import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Layers, Radar, ShieldCheck } from "lucide-react";
import StickyScrollyShell from "../StickyScrollyShell";
import { SCROLLY_MEDIA } from "./scrollyMedia";
import {
  CORRIDOR_LIDAR_ACTS,
  INDUSTRY_STRATA_PRESETS,
  PROJECT_CHAINAGE_CORRIDORS,
  SERVICES_ACQUISITION_MODES,
  SUBSURFACE_UTILITY_STRATA,
  buildCorridorProfileGeometry,
  computeCorridorStationTelemetry,
  lerp,
  smoothstep,
} from "../../utils/scrollytellingEngines";

/* -------------------------------------------------------------------------- */
/*  1. HOME STAGE 2: Real Corridor Field Survey vs LiDAR Contour Split        */
/* -------------------------------------------------------------------------- */
export function CorridorLidarStage({ sectionIndex = "05A" }: { sectionIndex?: string }) {
  const [selectedStratumId, setSelectedStratumId] = useState<string>(SUBSURFACE_UTILITY_STRATA[0].id);
  const activeStratum =
    SUBSURFACE_UTILITY_STRATA.find((s) => s.id === selectedStratumId) ||
    SUBSURFACE_UTILITY_STRATA[0];

  const surfacePhoto = SCROLLY_MEDIA.fieldGnssCorridor;
  const corridorMeshPhoto = SCROLLY_MEDIA.corridorLidarContour;

  return (
    <StickyScrollyShell
      id="lidar-corridor-twin"
      sectionIndex={sectionIndex}
      theme="slate-drafting"
      title="Corridor Survey & Utility Twin"
      subtitle="Scroll down to compare real corridor field photography against classified LiDAR elevation contours and inspect verified subsurface trench depths."
      ariaLabel="Interactive corridor survey photography and buried utility depth inspector"
      skipTargetId="projects"
      skipLabel="Skip to Projects"
      acts={[
        { index: "01", title: "Field Corridor Survey", metric: "450 pts/m²", detail: "CORS RTK GNSS monumentation & aerial UAV control" },
        { index: "02", title: "LiDAR Contour Alignment", metric: "±3 cm RMSE", detail: "Classified terrain contours matched to corridor centerline" },
        { index: "03", title: "Subsurface Trench Depths", metric: "0 Clashes", detail: "GPR verified power, water, gas, and fiber vault clearances" },
      ]}
      bottomBar={(_state, isLight) => (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Inspect subsurface utility strata"
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl border border-slate-700/80 bg-blue-900/85 backdrop-blur-md self-start w-full sm:w-auto max-w-full"
          >
            {SUBSURFACE_UTILITY_STRATA.map((s) => {
              const selected = s.id === activeStratum.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedStratumId(s.id)}
                  className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {s.depthLabel} · {s.id === "hydrocarbon" ? "Gas" : s.id.charAt(0).toUpperCase() + s.id.slice(1)}
                </button>
              );
            })}
          </div>

          <div
            className={`w-full sm:w-auto sm:max-w-[360px] rounded-xl border px-3.5 py-2 flex items-center justify-between gap-3 shrink-0 ${
              isLight ? "border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800" : "border-slate-700/80 bg-blue-900/85"
            }`}
          >
            <div className="min-w-0">
              <div className="text-xs font-mono text-sky-300 truncate tabular-nums">
                {activeStratum.depthLabel} · {activeStratum.label}
              </div>
              <div className="text-[11px] text-slate-300 truncate">{activeStratum.spec}</div>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Projects</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    >
      {(state) => {
        const wipePct = Math.round(lerp(18, 76, smoothstep(state.progress, 0.14, 0.72)));
        const strataOpen = state.act3Progress;
        const activeCopy = CORRIDOR_LIDAR_ACTS[state.activeAct - 1] || CORRIDOR_LIDAR_ACTS[0];
        const zoomScale = lerp(1, 1.06, state.act1Progress);

        return (
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
            {/* Left Editorial Narrative Panel */}
            <div className="lg:col-span-4 space-y-2 sm:space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-300 tabular-nums">
                <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{activeCopy.metric}</span>
              </div>
              <h2 className="font-display font-bold text-xl sm:text-3xl tracking-tight text-white leading-tight [text-wrap:balance]">
                {activeCopy.headline}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
                {activeCopy.detail}
              </p>

              <div className="hidden sm:grid grid-cols-3 gap-2 pt-2.5 border-t border-slate-800 text-[11px] font-mono">
                <div>
                  <div className="text-slate-400">Point Density</div>
                  <div className="text-white font-semibold tabular-nums">450 pts/m²</div>
                </div>
                <div>
                  <div className="text-slate-400">Vertical RMSE</div>
                  <div className="text-sky-300 font-semibold tabular-nums">±3.0 cm</div>
                </div>
                <div>
                  <div className="text-slate-400">Utility Clashes</div>
                  <div className="text-emerald-400 font-semibold tabular-nums">0 Active</div>
                </div>
              </div>
            </div>

            {/* Right Authentic Corridor Photo + Real LiDAR Contour Wipe + Buried Depth Schedule */}
            <div className="lg:col-span-8 space-y-2.5">
              <div className="relative h-[160px] sm:h-[260px] lg:h-[290px] rounded-2xl border border-slate-700 bg-blue-900 overflow-hidden shadow-xl">
                {/* Base Field Survey Photograph */}
                <img
                  src={surfacePhoto}
                  alt="Field GNSS RTK crew surveying multi-lane desert expressway corridor"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center will-change-transform"
                  style={{ transform: `scale(${zoomScale})` }}
                />

                {/* Classified LiDAR Contour Corridor Overlay */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ clipPath: `inset(0 ${100 - wipePct}% 0 0)` }}
                >
                  <img
                    src={corridorMeshPhoto}
                    alt="Classified aerial LiDAR elevation contours draped across expressway interchange"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                    style={{ transform: `scale(${zoomScale})` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/35" />
                </div>

                {/* Clean Mechanical Inspection Divider */}
                <div
                  className="absolute inset-y-0 w-[2px] bg-white shadow-md pointer-events-none"
                  style={{ left: `${wipePct}%` }}
                />

                {/* Crisp Caption Overlay */}
                <div className="absolute inset-x-0 top-0 px-3.5 py-2.5 bg-gradient-to-b from-slate-950/90 via-slate-950/55 to-transparent flex items-center justify-between text-[11px] font-mono">
                  <span className="text-sky-300 font-medium tabular-nums drop-shadow-sm">
                    LiDAR Contour Surface ({wipePct}%)
                  </span>
                  <span className="text-slate-100 truncate drop-shadow-sm">CORS RTK Field Control · EPSG:22992</span>
                </div>
              </div>

              {/* Act 03: Clear Architectural Subsurface Utility Depth Ledger */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SUBSURFACE_UTILITY_STRATA.map((st, idx) => {
                  const isFocused = st.id === activeStratum.id;
                  const vis = smoothstep(strataOpen, idx * 0.12, idx * 0.12 + 0.4);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSelectedStratumId(st.id)}
                      style={{ opacity: 0.55 + vis * 0.45 }}
                      className={`text-left p-2 sm:p-2.5 rounded-xl border transition-colors ${
                        isFocused
                          ? "bg-slate-800 border-blue-500 text-white"
                          : "bg-blue-900/80 border-slate-800 text-slate-300 hover:border-slate-600"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
                        <span style={{ color: st.color }} className="font-bold tabular-nums">
                          {st.depthLabel}
                        </span>
                        <span className="text-[10px] text-slate-400">STR-0{idx + 1}</span>
                      </div>
                      <div className="text-xs font-medium truncate mt-0.5">{st.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      }}
    </StickyScrollyShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. /services: Studio-Light Authentic Field-to-GIS Photographic Pipeline   */
/* -------------------------------------------------------------------------- */
const ACQUISITION_MEDIA: Record<
  string,
  { fieldImg: string; processingImg: string; deliverableImg: string; caption: string }
> = {
  cors: {
    fieldImg: SCROLLY_MEDIA.fieldGnssCorridor,
    processingImg: SCROLLY_MEDIA.satelliteOpsBriefing,
    deliverableImg: SCROLLY_MEDIA.hqReception,
    caption: "Trimble GNSS Monumentation · ETM / UTM Datum Lock",
  },
  lidar: {
    fieldImg: SCROLLY_MEDIA.droneLidarBridge,
    processingImg: SCROLLY_MEDIA.corridorLidarContour,
    deliverableImg: SCROLLY_MEDIA.urbanBuildingsAerial,
    caption: "Low-Altitude UAV Corridor Scanning · 450 pts/m²",
  },
  sonar: {
    fieldImg: SCROLLY_MEDIA.sarMaritimeCoast,
    processingImg: SCROLLY_MEDIA.remoteSensingDelta,
    deliverableImg: SCROLLY_MEDIA.enterpriseCommandWall,
    caption: "Coastal Multibeam Bathymetry · IHO S-44",
  },
  qaqc: {
    fieldImg: SCROLLY_MEDIA.hqOperations,
    processingImg: SCROLLY_MEDIA.studioTeamReview,
    deliverableImg: SCROLLY_MEDIA.enterpriseCommandWall,
    caption: "Automated ISO 19115 / 19157 Topology Validation",
  },
};

export function ServicesAcquisitionStage() {
  const [modeId, setModeId] = useState<string>(SERVICES_ACQUISITION_MODES[0].id);
  const activeMode =
    SERVICES_ACQUISITION_MODES.find((m) => m.id === modeId) || SERVICES_ACQUISITION_MODES[0];
  const media = ACQUISITION_MEDIA[activeMode.id] || ACQUISITION_MEDIA.cors;

  return (
    <StickyScrollyShell
      id="services-cinema"
      sectionIndex="01A"
      theme="studio-light"
      title="Field-to-Enterprise Workflow"
      subtitle="See step by step how our teams capture field geodetic data, process multi-sensor corridors, and validate production GIS deliverables."
      ariaLabel="Interactive three-step field acquisition and QA engineering stage"
      skipTargetId="services-catalog"
      skipLabel="Skip to Catalog"
      acts={[
        { index: "01", title: "Field Capture", metric: "±1.5 cm RTK", detail: "GNSS base/rover & multi-sensor aerial corridor sweeps" },
        { index: "02", title: "Engineering Processing", metric: "LAS / LAZ", detail: "Bare-earth classification, ortho-rectification, and DTM grading" },
        { index: "03", title: "QA & Portal Handover", metric: "ISO 19115", detail: "Automated topology validation & enterprise SDE publishing" },
      ]}
      bottomBar={() => (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Inspect field acquisition instrument"
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm self-start w-full sm:w-auto max-w-full"
          >
            {SERVICES_ACQUISITION_MODES.map((m) => {
              const selected = m.id === activeMode.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setModeId(m.id)}
                  className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-blue-800"
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          <div className="w-full sm:w-auto sm:max-w-[350px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm px-3.5 py-2 flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <div className="text-xs font-mono text-blue-700 dark:text-blue-200 truncate font-medium">{activeMode.instrument}</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate tabular-nums">{activeMode.tolerance}</div>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Scope Work</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    >
      {(state) => {
        const stages = [
          {
            step: "01 · Field Capture",
            title: "Survey Control & Sensors",
            img: media.fieldImg,
            highlight: state.activeAct === 1,
            progress: state.act1Progress,
          },
          {
            step: "02 · Corridor Reduction",
            title: "Geo-Referencing & DTM",
            img: media.processingImg,
            highlight: state.activeAct === 2,
            progress: state.act2Progress,
          },
          {
            step: "03 · Enterprise QA",
            title: activeMode.outputFormat,
            img: media.deliverableImg,
            highlight: state.activeAct === 3,
            progress: state.act3Progress,
          },
        ];

        return (
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
            <div className="lg:col-span-4 space-y-1.5 sm:space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-blue-200 font-medium">
                <Radar className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{activeMode.outputFormat}</span>
              </div>
              <h2 className="font-display font-bold text-xl sm:text-3xl tracking-tight text-slate-950 dark:text-slate-50 leading-tight [text-wrap:balance]">
                {activeMode.label}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
                {activeMode.summary}
              </p>
              <div className="hidden lg:block p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm text-xs font-mono space-y-1">
                <div className="text-slate-500 dark:text-slate-400">Certified Closure Tolerance</div>
                <div className="text-emerald-700 font-semibold tabular-nums">{activeMode.tolerance}</div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="flex overflow-x-auto snap-x snap-mandatory sm:grid sm:grid-cols-3 gap-3 sm:gap-4 pb-1 no-scrollbar">
                {stages.map((st, idx) => (
                  <div
                    key={st.step}
                    style={{
                      transform: `translateY(${st.highlight ? -4 : idx * 2}px)`,
                      opacity: 0.65 + 0.35 * st.progress,
                    }}
                    className={`min-w-[220px] sm:min-w-0 snap-center shrink-0 rounded-2xl border overflow-hidden bg-white dark:bg-blue-800 shadow-sm transition-colors duration-200 ${
                      st.highlight
                        ? "border-blue-600 ring-2 ring-blue-600/20 shadow-md"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <div className="relative h-[130px] sm:h-[210px] lg:h-[245px] bg-slate-100 dark:bg-blue-950 overflow-hidden">
                      <img
                        src={st.img}
                        alt={st.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-2.5 sm:p-3.5 space-y-0.5">
                      <div className="text-[11px] font-mono text-blue-700 dark:text-blue-200 font-medium truncate">
                        {st.step}
                      </div>
                      <div className="font-display font-semibold text-xs sm:text-sm text-slate-950 dark:text-slate-50 truncate">
                        {st.title}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      }}
    </StickyScrollyShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. /projects: Real Corridor Site Photography + Elevation Profile Dossier  */
/* -------------------------------------------------------------------------- */
const PROJECT_IMAGES_MAP: Record<string, string> = {
  dabaa: "/assets/service-photos/utility-networks.jpg",
  kalabsha: "/assets/service-photos/drone-mapping.jpg",
  ring: "/assets/service-photos/utility-networks-detail.jpg",
};

export function ProjectsProfileStage() {
  const [corridorId, setCorridorId] = useState<string>(PROJECT_CHAINAGE_CORRIDORS[0].id);
  const [hoverProgress, setHoverProgress] = useState<number | null>(null);
  const corridor =
    PROJECT_CHAINAGE_CORRIDORS.find((c) => c.id === corridorId) || PROJECT_CHAINAGE_CORRIDORS[0];
  const heroPhoto = PROJECT_IMAGES_MAP[corridor.id] || SCROLLY_MEDIA.fieldGnssCorridor;

  return (
    <StickyScrollyShell
      id="projects-corridor-cinema"
      sectionIndex="01A"
      theme="studio-light"
      bgClassName="bg-[#eef4fb] dark:bg-blue-950 text-slate-950 dark:text-slate-50 border-y border-blue-100 dark:border-blue-800"
      title="Delivered Project Corridor & Elevation Profile"
      subtitle="Explore an illustrative terrain and road-grade profile. Move along the alignment to see how ground elevation and earthwork change."
      ariaLabel="Interactive project photography and engineering elevation dossier"
      skipTargetId="projects-flagship"
      skipLabel="Skip to Flagships"
      acts={[
        { index: "01", title: "Explore the corridor", metric: "Station", detail: "Move along the alignment and inspect each position" },
        { index: "02", title: "Compare elevations", metric: "Ground / grade", detail: "See how the terrain relates to the proposed grade" },
        { index: "03", title: "Understand earthworks", metric: "Cut / fill", detail: "Explore where the terrain is above or below the grade" },
      ]}
      bottomBar={() => (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div
            role="tablist"
            aria-label="Inspect mega-project corridor profile"
            className="flex sm:inline-flex items-center gap-1 p-1 rounded-xl border border-blue-100 dark:border-blue-800 bg-white/95 shadow-sm self-start max-w-full overflow-x-auto no-scrollbar"
          >
            {PROJECT_CHAINAGE_CORRIDORS.map((c) => {
              const selected = c.id === corridor.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => { setCorridorId(c.id); setHoverProgress(null); }}
                  className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-200 hover:bg-blue-50"
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>

          <div className="hidden sm:flex w-full sm:w-auto sm:max-w-[360px] rounded-xl border border-blue-100 dark:border-blue-800 bg-white/95 shadow-sm px-3.5 py-2 items-center justify-between gap-4 shrink-0">
            <div className="min-w-0">
              <div className="text-xs font-mono text-blue-700 dark:text-blue-200 truncate tabular-nums">{corridor.lengthKm}</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">Illustrative alignment</div>
            </div>
            <div className="text-right font-mono text-[11px] tabular-nums shrink-0">
              <div className="text-slate-700 dark:text-slate-200">Example profile</div>
              <div className="text-slate-500 dark:text-slate-400">Not survey data</div>
            </div>
          </div>
        </div>
      )}
    >
      {(state) => {
        const xStart = 64;
        const xEnd = 718;
        const yTop = 26;
        const yBottom = 152;
        const activeProgress = hoverProgress ?? state.progress;
        const geom = buildCorridorProfileGeometry(corridor, {
          xStart,
          xEnd,
          yTop,
          yBottom,
          svgHeight: 198,
        }, 257);

        const telemetry = computeCorridorStationTelemetry(activeProgress, corridor);
        const caliperX = Number(lerp(xStart, xEnd, activeProgress).toFixed(1));
        const sweepWidth = Math.max(0, caliperX - xStart);
        const groundYAtCaliper = geom.mapElevToY(telemetry.groundElevM);
        const designYAtCaliper = geom.mapElevToY(telemetry.designElevM);

        const elevTicks = [
          { label: `+${corridor.maxElevM} m`, y: yTop, major: true },
          {
            label: `+${Math.round(corridor.minElevM + (corridor.maxElevM - corridor.minElevM) * 0.75)} m`,
            y: Math.round(lerp(yBottom, yTop, 0.75)),
            major: false,
          },
          {
            label: `+${Math.round((corridor.maxElevM + corridor.minElevM) / 2)} m`,
            y: Math.round((yTop + yBottom) / 2),
            major: true,
          },
          {
            label: `+${Math.round(corridor.minElevM + (corridor.maxElevM - corridor.minElevM) * 0.25)} m`,
            y: Math.round(lerp(yBottom, yTop, 0.25)),
            major: false,
          },
          { label: `+${corridor.minElevM} m`, y: yBottom, major: true },
        ];
        const kpTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
          const metres = Math.round(t * corridor.totalKm * 1000);
          return {
            x: Math.round(lerp(xStart, xEnd, t)),
            label: `${Math.floor(metres / 1000)}+${String(metres % 1000).padStart(3, "0")}`,
          };
        });
        const minorTicks = Array.from({ length: 21 }, (_, idx) =>
          Math.round(lerp(xStart, xEnd, idx / 20))
        );

        const handleSvgPointerMove = (e: React.MouseEvent<SVGSVGElement>) => {
          const rect = e.currentTarget.getBoundingClientRect();
          if (rect.width <= 0) return;
          const viewX = ((e.clientX - rect.left) / rect.width) * 760;
          const pct = Math.max(0, Math.min(1, (viewX - xStart) / (xEnd - xStart)));
          setHoverProgress(pct);
        };

        return (
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-4 lg:gap-8 items-center">
            {/* Left Authentic Site Field Photo Card */}
            <div className="lg:col-span-5">
              <div className="relative h-[92px] sm:h-[260px] lg:h-[295px] rounded-2xl border border-slate-700 overflow-hidden bg-blue-900 shadow-xl">
                <img
                  src={heroPhoto}
                  alt="Illustrative NASA infrastructure and survey photography"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center will-change-transform"
                  style={{ transform: `scale(${lerp(1, 1.045, state.progress)})` }}
                />

                <div className="absolute inset-x-0 top-0 px-3 sm:px-4 pt-2 sm:pt-2.5 pb-5 bg-gradient-to-b from-slate-950/90 via-slate-950/50 to-transparent flex items-center justify-between text-[10px] sm:text-[11px] font-mono text-slate-100">
                  <span className="drop-shadow-[0_1px_2px_rgba(2,6,23,0.95)]">Illustrative image</span>
                  <span className="text-sky-300 font-semibold tabular-nums drop-shadow-[0_1px_2px_rgba(2,6,23,0.95)]">
                    {telemetry.stationLabel}
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 px-3 sm:px-4 pt-8 pb-2 sm:pb-3.5 bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-transparent flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] sm:text-[11px] font-mono font-medium text-amber-300 truncate drop-shadow-[0_1px_3px_rgba(2,6,23,0.95)]">
                      Illustrative NASA photography
                    </div>
                    <div className="font-display font-bold text-sm sm:text-xl text-white truncate drop-shadow-[0_1px_4px_rgba(2,6,23,0.95)]">
                      {corridor.label}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Calibrated Civil Longitudinal DTM & Cut/Fill Engineering Sheet */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-300 dark:border-slate-600 bg-[#f8f7f3] dark:bg-blue-800 p-3 sm:p-5 shadow-2xl space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-300 dark:border-slate-600 pb-3">
                  <div>
                    <div className="flex items-center gap-2 text-[10px] font-mono tracking-[.16em] text-teal-700 uppercase"><span className="h-1.5 w-1.5 rounded-full bg-teal-600 motion-safe:animate-pulse" /> Alignment explorer <span className="text-slate-500 dark:text-slate-400">/ Sample</span></div>
                    <h3 className="mt-1 text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 tracking-tight">Longitudinal elevation profile</h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] sm:text-[11px] font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1.5 text-teal-800 dark:text-teal-200">
                      <span className="w-4 h-0.5 bg-teal-700 inline-block" /> Ground
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-orange-800 dark:text-orange-200">
                      <span className="w-4 h-0.5 border-t border-dashed border-orange-700 inline-block" /> Design grade
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300"><span className="h-2 w-2 rounded-sm bg-orange-600/60" /> Cut</span>
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300"><span className="h-2 w-2 rounded-sm bg-teal-600/60" /> Fill</span>
                  </div>
                </div>

                <svg
                  viewBox="0 0 760 198"
                  preserveAspectRatio="none"
                  onMouseMove={handleSvgPointerMove}
                  onMouseLeave={() => setHoverProgress(null)}
                  className="w-full h-[155px] sm:h-[230px] cursor-crosshair select-none rounded-lg terrain-profile-chart bg-[#eaf0ec] dark:bg-[#183b3d]"
                  fill="none"
                  aria-label="Longitudinal ground elevation profile, cut-fill polygons, and station caliper"
                >
                  <defs>
                    <linearGradient id="dtmSubsurfaceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8da999" stopOpacity="0.55" />
                      <stop offset="48%" stopColor="#aec3b0" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#dce7dc" stopOpacity="0.2" />
                    </linearGradient>
                    <pattern id="terrainHatch" patternUnits="userSpaceOnUse" width="9" height="9" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" stroke="#476b59" strokeOpacity="0.12" strokeWidth="1" /></pattern>
                    <clipPath id={`cutZoneClip-${corridor.id}`}>
                      <path d={geom.dAbovePglClip} />
                    </clipPath>
                    <clipPath id={`fillZoneClip-${corridor.id}`}>
                      <path d={geom.dBelowPglClip} />
                    </clipPath>
                    <clipPath id={`caliperSweepClip-${corridor.id}`}>
                      <rect x={xStart - 2} y="0" width={sweepWidth + 4} height="198" />
                    </clipPath>
                  </defs>

                  <path d={geom.dSubsurfaceFill} fill="url(#dtmSubsurfaceGrad)" />
                  <path d={geom.dSubsurfaceFill} fill="url(#terrainHatch)" />

                  {/* Elevation Horizontal Gridlines & Major ASL Labels */}
                  {elevTicks.map((tick, idx) => (
                    <g key={idx}>
                      <line
                        x1={xStart}
                        y1={tick.y}
                        x2={xEnd}
                        y2={tick.y}
                        stroke={tick.major ? "var(--terrain-grid-major,#afc1b7)" : "var(--terrain-grid-minor,#cedbd2)"}
                        strokeWidth={tick.major ? "1" : "0.6"}
                        strokeDasharray={tick.major ? "3 5" : "2 6"}
                      />
                      {tick.major && (
                        <text
                          x={xStart - 8}
                          y={tick.y + 4}
                          textAnchor="end"
                          fill="var(--terrain-label,#475c54)"
                          fontSize="11"
                          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                        >
                          {tick.label}
                        </text>
                      )}
                    </g>
                  ))}

                  {/* Baseline & Minor Survey Chainage Ticks */}
                  <line x1={xStart} y1={yBottom + 16} x2={xEnd} y2={yBottom + 16} stroke="#9caf9f" strokeWidth="1" />
                  {minorTicks.map((mx, idx) => (
                    <line
                      key={idx}
                      x1={mx}
                      y1={yBottom + 13}
                      x2={mx}
                      y2={yBottom + 16}
                      stroke="#91a69a"
                      strokeWidth="0.9"
                    />
                  ))}

                  {/* Vertical Major Station Reference Gridlines & KP Labels */}
                  {kpTicks.map((kp) => (
                    <g key={kp.label}>
                      <line
                        x1={kp.x}
                        y1={yTop - 6}
                        x2={kp.x}
                        y2={yBottom + 16}
                        stroke="var(--terrain-grid-minor,#c0d0c5)"
                        strokeWidth="1"
                      />
                      <text
                        x={kp.x}
                        y={190}
                        textAnchor="middle"
                        fill="var(--terrain-label,#475c54)"
                        fontSize="11"
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      >
                        {kp.label}
                      </text>
                    </g>
                  ))}

                  {/* Full Survey Baseline Ghost Layers (Clear & Continuous Across 100% Span Even at 0%) */}
                  <path
                    d={geom.dCutFillZone}
                    fill="#c86d42"
                    fillOpacity="0.19"
                    clipPath={`url(#cutZoneClip-${corridor.id})`}
                  />
                  <path
                    d={geom.dCutFillZone}
                    fill="#2e8f7b"
                    fillOpacity="0.19"
                    clipPath={`url(#fillZoneClip-${corridor.id})`}
                  />
                  <path
                    d={geom.dDesignGradeLine}
                    stroke="var(--terrain-design,#b75a2f)"
                    strokeOpacity="0.8"
                    strokeWidth="1.7"
                    strokeDasharray="4 5"
                  />
                  <path
                    d={geom.dGroundLine}
                    stroke="var(--terrain-ground,#277568)"
                    strokeOpacity="0.75"
                    strokeWidth="2"
                  />

                  {/* Active Caliper-Swept Regions (Strictly Bounded to Measured Caliper X) */}
                  <g clipPath={`url(#caliperSweepClip-${corridor.id})`}>
                    <path
                      d={geom.dCutFillZone}
                      fill="#c86d42"
                      fillOpacity="0.24"
                      clipPath={`url(#cutZoneClip-${corridor.id})`}
                    />
                    <path
                      d={geom.dCutFillZone}
                      fill="#2e8f7b"
                      fillOpacity="0.24"
                      clipPath={`url(#fillZoneClip-${corridor.id})`}
                    />
                    <path
                      d={geom.dDesignGradeLine}
                      stroke="var(--terrain-design,#b75a2f)"
                      strokeWidth="1.75"
                      strokeDasharray="6 4"
                    />
                    <path
                      d={geom.dGroundLine}
                      stroke="var(--terrain-ground,#176e61)"
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Authentic Grade-Crossing Balance Pivots (Cut-to-Fill Transitions) */}
                  {geom.crossingPts.map((cp, idx) => (
                    <polygon
                      key={idx}
                      points={`${cp.x},${cp.y - 3.5} ${cp.x + 3.5},${cp.y} ${cp.x},${cp.y + 3.5} ${cp.x - 3.5},${cp.y}`}
                      fill="#f8faf6"
                      stroke="#58776a"
                      strokeWidth="1.1"
                      opacity={cp.x <= caliperX + 2 ? 0.9 : 0.25}
                    />
                  ))}

                  {/* Live Station Caliper & Dual Elevation Intersections */}
                  <line
                    x1={caliperX}
                    y1={yTop - 8}
                    x2={caliperX}
                    y2={yBottom + 16}
                    stroke="var(--terrain-label,#425d52)"
                    strokeOpacity="0.7"
                    strokeDasharray="2 3"
                  />
                  <line
                    x1={caliperX}
                    y1={groundYAtCaliper}
                    x2={caliperX}
                    y2={designYAtCaliper}
                    stroke={telemetry.earthworkMode === "CUT" ? "var(--terrain-design,#b75a2f)" : "#16806d"}
                    strokeWidth="2.2"
                  />
                  <circle cx={caliperX} cy={groundYAtCaliper} r="4" fill="var(--terrain-ground,#176e61)" stroke="#fff" strokeWidth="1.4" />
                  <circle cx={caliperX} cy={designYAtCaliper} r="3.4" fill="var(--terrain-design,#b75a2f)" stroke="#fff" strokeWidth="1.2" />
                  <circle cx={caliperX} cy={groundYAtCaliper} r="8" fill="none" stroke="var(--terrain-ground,#176e61)" strokeOpacity="0.4" strokeWidth="1" />
                  <g transform={`translate(${Math.min(Math.max(caliperX - 45, xStart), xEnd - 90)}, 3)`}>
                    <rect width="90" height="20" rx="4" fill="#165f53" stroke="#165f53" />
                    <text x="45" y="13.5" fill="#fff" textAnchor="middle" fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">{telemetry.stationLabel}</text>
                  </g>
                </svg>

                <div className="flex justify-between px-1 text-[10px] font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300"><span>Elevation · m ASL</span><span>Chainage · km + m</span></div>

                <div className="flex items-center gap-3 px-1 pb-1">
                  <label htmlFor="corridor-station" className="shrink-0 text-[10px] sm:text-xs text-slate-700 dark:text-slate-200">Explore station</label>
                  <input id="corridor-station" type="range" min="0" max="1000" value={Math.round(activeProgress * 1000)} onChange={(event) => setHoverProgress(Number(event.target.value) / 1000)} aria-valuetext={telemetry.stationLabel} className="w-full h-1.5 cursor-pointer accent-teal-700" />
                  <button type="button" onClick={() => setHoverProgress(null)} className="shrink-0 text-[10px] sm:text-xs text-teal-800 dark:text-teal-200 hover:text-teal-950 dark:hover:text-teal-200 underline underline-offset-2">Follow scroll</button>
                </div>
                <p className="px-1 text-[10px] leading-relaxed text-slate-600 dark:text-slate-300">Sample profile for demonstration. Move over the chart or use the slider to inspect a station.</p>

                {/* Live Station Cross-Section Telemetry Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 pt-1.5 sm:pt-2 border-t border-slate-300 dark:border-slate-600 text-[10px] sm:text-[11px] font-mono tabular-nums">
                  <div className="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-slate-500 dark:text-slate-400 text-[9px] sm:text-[10px]">Active Chainage</div>
                    <div className="text-slate-900 dark:text-slate-100 font-semibold">{telemetry.stationLabel}</div>
                  </div>
                  <div className="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-slate-500 dark:text-slate-400 text-[9px] sm:text-[10px]">Natural Ground RL</div>
                    <div className="text-teal-800 dark:text-teal-200 font-semibold">+{telemetry.groundElevM} m ASL</div>
                  </div>
                  <div className="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-slate-500 dark:text-slate-400 text-[9px] sm:text-[10px]">Design Grade (PGL)</div>
                    <div className="text-orange-800 dark:text-orange-200 font-semibold">+{telemetry.designElevM.toFixed(1)} m ASL</div>
                  </div>
                  <div className="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-slate-500 dark:text-slate-400 text-[9px] sm:text-[10px]">Cut / Fill Offset</div>
                    <div
                      className={`font-semibold ${
                        telemetry.earthworkMode === "CUT"
                          ? "text-orange-800 dark:text-orange-200"
                          : telemetry.earthworkMode === "FILL"
                          ? "text-teal-800 dark:text-teal-200"
                          : "text-slate-800 dark:text-slate-100"
                      }`}
                    >
                      {telemetry.deltaM > 0 ? `+${telemetry.deltaM}` : telemetry.deltaM} m ({telemetry.earthworkMode})
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </StickyScrollyShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. /industries: Studio-Light Cascading Photographic & SCADA Strata Cards  */
/* -------------------------------------------------------------------------- */
const INDUSTRY_SURFACE_MEDIA: Record<string, { surface: string; console: string; surfaceTag: string }> = {
  energy: {
    surface: SCROLLY_MEDIA.sarMaritimeCoast,
    console: SCROLLY_MEDIA.enterpriseCommandWall,
    surfaceTag: "SAR Pipeline ROW Monitor",
  },
  utilities: {
    surface: SCROLLY_MEDIA.utilitySubsurfaceCutaway,
    console: SCROLLY_MEDIA.satelliteOpsBriefing,
    surfaceTag: "Utility Network Trench Stack",
  },
  "smart-cities": {
    surface: SCROLLY_MEDIA.urbanBuildingsAerial,
    console: SCROLLY_MEDIA.rsThermalUhi,
    surfaceTag: "LoD-3 Urban Parcels & nDSM",
  },
  transport: {
    surface: SCROLLY_MEDIA.fieldGnssCorridor,
    console: SCROLLY_MEDIA.corridorLidarContour,
    surfaceTag: "Corridor GNSS + LiDAR DTM",
  },
};

export function IndustriesStrataStage() {
  const [presetId, setPresetId] = useState<string>(INDUSTRY_STRATA_PRESETS[0].id);
  const preset =
    INDUSTRY_STRATA_PRESETS.find((p) => p.id === presetId) || INDUSTRY_STRATA_PRESETS[0];
  const media = INDUSTRY_SURFACE_MEDIA[preset.id] || INDUSTRY_SURFACE_MEDIA.energy;

  return (
    <StickyScrollyShell
      id="industries-twin-cinema"
      sectionIndex="01"
      theme="studio-light"
      title="Sector Surface-to-Subsurface Architecture"
      subtitle="Scroll down to inspect how surface aerial reality, GIS utility networks, and live SCADA metrics unify for each strategic sector."
      ariaLabel="Interactive vertical digital twin stage across industry verticals"
      skipTargetId="sector-oil-gas"
      skipLabel="Skip to Sectors"
      acts={[
        { index: "01", title: "Surface Reality", metric: "SAR + UAV", detail: "High-resolution optical, SAR, and aerial surface baselines" },
        { index: "02", title: "Asset & Utility Schema", metric: "UN-4 Schema", detail: "Subsurface trench elevation and utility connectivity schema" },
        { index: "03", title: "Operational Verification", metric: "Live SCADA", detail: "Automated KPI monitoring and clash-free field sign-off" },
      ]}
      bottomBar={() => (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Inspect industry vertical layers"
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm self-start w-full sm:w-auto max-w-full"
          >
            {INDUSTRY_STRATA_PRESETS.map((p) => {
              const selected = p.id === preset.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setPresetId(p.id)}
                  className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-blue-800"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="w-full sm:w-auto sm:max-w-[350px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm px-3.5 py-2 flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <div className="text-xs font-mono text-blue-700 dark:text-blue-200 font-semibold truncate">{preset.kpi}</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">{preset.alertMessage}</div>
            </div>
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-300 shrink-0" aria-hidden="true" />
          </div>
        </div>
      )}
    >
      {(state) => {
        const layerShift = Math.round(lerp(0, 12, state.act2Progress));
        return (
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
            <div className="lg:col-span-5 space-y-2 sm:space-y-3">
              <div className="font-mono text-xs text-blue-700 dark:text-blue-200 font-medium">{preset.datum}</div>
              <h2 className="font-display font-bold text-xl sm:text-3xl text-slate-950 dark:text-slate-50 tracking-tight [text-wrap:balance]">
                {preset.label} Twin Architecture
              </h2>
              <div className="space-y-2 text-xs">
                <div className="p-2.5 sm:p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm">
                  <div className="font-mono text-blue-700 dark:text-blue-200 font-semibold mb-0.5">01 · Surface Capture</div>
                  <div className="text-slate-700 dark:text-slate-200">{preset.surfaceLayer}</div>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm">
                  <div className="font-mono text-amber-700 font-semibold mb-0.5">02 · Subsurface &amp; Telemetry</div>
                  <div className="text-slate-700 dark:text-slate-200">{preset.subsurfaceLayer}</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="grid grid-cols-2 gap-3 sm:gap-4 items-stretch">
                {/* Real Industry Site Imagery */}
                <div
                  style={{ transform: `translateY(${-layerShift}px)` }}
                  className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 overflow-hidden shadow-md will-change-transform"
                >
                  <div className="h-[115px] sm:h-[225px] bg-slate-100 dark:bg-blue-950 overflow-hidden">
                    <img
                      src={media.surface}
                      alt={preset.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-2.5 sm:p-3.5">
                    <div className="text-[10px] font-mono text-blue-700 dark:text-blue-200 font-medium">LAYER 01 · FIELD / EO</div>
                    <div className="text-xs sm:text-sm font-display font-semibold text-slate-950 dark:text-slate-50 truncate">
                      {media.surfaceTag}
                    </div>
                  </div>
                </div>

                {/* Live Asset Portal & Operations Control Plate */}
                <div
                  style={{ transform: `translateY(${layerShift}px)` }}
                  className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 overflow-hidden shadow-md flex flex-col justify-between will-change-transform"
                >
                  <div className="h-[115px] sm:h-[225px] bg-slate-100 dark:bg-blue-950 overflow-hidden">
                    <img
                      src={media.console}
                      alt={`${preset.label} enterprise GIS control room`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-2.5 sm:p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono text-emerald-700 font-medium">LAYER 02 · LIVE GIS KPI</div>
                      <div className="text-xs sm:text-sm font-display font-semibold text-slate-950 dark:text-slate-50 truncate">
                        {preset.kpi}
                      </div>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-300 shrink-0" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </StickyScrollyShell>
  );
}
