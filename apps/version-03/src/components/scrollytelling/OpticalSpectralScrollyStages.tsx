import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Crosshair, Satellite, ScanEye } from "lucide-react";
import StickyScrollyShell from "../StickyScrollyShell";
import { ProjectItem, PROJECTS } from "../../data/companyData";
import { SCROLLY_MEDIA } from "./scrollyMedia";
import {
  SPECTRAL_PRISM_SIGNATURES,
  lerp,
} from "../../utils/scrollytellingEngines";

/* -------------------------------------------------------------------------- */
/*  1. /remote-sensing: Dual-Band Satellite Optical vs Analytical Pair        */
/* -------------------------------------------------------------------------- */
const SIGNATURE_PHOTO_MAP: Record<
  string,
  { opticalImg: string; calibratedImg: string; modeTag: string; refTag: string }
> = {
  ndvi: {
    opticalImg: SCROLLY_MEDIA.precisionAgPivots,
    calibratedImg: SCROLLY_MEDIA.rsLulcMosaic,
    modeTag: "NIR Vegetation Vigor & Parcel Mosaic",
    refTag: "True-Color Reclamation Capture",
  },
  hydrocarbon: {
    opticalImg: SCROLLY_MEDIA.remoteSensingDelta,
    calibratedImg: SCROLLY_MEDIA.rsDisasterImpact,
    modeTag: "SWIR Alteration & Basin Classification",
    refTag: "Optical Orbital Pass",
  },
  "sar-spill": {
    opticalImg: SCROLLY_MEDIA.rsNatureReserve,
    calibratedImg: SCROLLY_MEDIA.sarMaritimeCoast,
    modeTag: "Sentinel-1 VV/VH SAR Backscatter",
    refTag: "Coastal Laguna Reference",
  },
  "urban-thermal": {
    opticalImg: SCROLLY_MEDIA.urbanBuildingsAerial,
    calibratedImg: SCROLLY_MEDIA.rsThermalUhi,
    modeTag: "Landsat TIRS Radiant Skin Temp (°C)",
    refTag: "Aerial District Baseline",
  },
};

export function SpectralPrismStage() {
  const [sigId, setSigId] = useState<string>(SPECTRAL_PRISM_SIGNATURES[0].id);
  const sig =
    SPECTRAL_PRISM_SIGNATURES.find((s) => s.id === sigId) || SPECTRAL_PRISM_SIGNATURES[0];
  const plate = SIGNATURE_PHOTO_MAP[sig.id] || SIGNATURE_PHOTO_MAP.ndvi;

  return (
    <StickyScrollyShell
      id="rs-spectral-cinema"
      sectionIndex="01"
      theme="deep-space"
      title="Dual-Band Orbital Calibration Lab"
      subtitle="Scroll down to wipe across real orbital captures comparing raw optical reflectance with calibrated NIR, SWIR, SAR, and thermal layers."
      ariaLabel="Interactive satellite spectral reflectance wipe comparison stage"
      skipTargetId="rs-altitude"
      skipLabel="Skip to Altitude"
      acts={[
        { index: "01", title: "Raw Orbital Frame", metric: "13 Bands L2A", detail: "True-color radiometrically corrected satellite capture" },
        { index: "02", title: "Radiometric Split Sweep", metric: "SWIR / SAR", detail: "Interactive wipe contrasting optical vs calibrated spectral bands" },
        { index: "03", title: "Calibrated Index Lock", metric: "NDVI 0.78", detail: "Diagnostic index classification locked to field metrics" },
      ]}
      bottomBar={() => (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Inspect spectral reflectance target"
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl border border-slate-700/80 bg-blue-900/85 backdrop-blur-md self-start w-full sm:w-auto max-w-full"
          >
            {SPECTRAL_PRISM_SIGNATURES.map((s) => {
              const selected = s.id === sig.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSigId(s.id)}
                  className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected ? "bg-blue-600 text-white" : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          <div className="w-full sm:w-auto sm:max-w-[320px] rounded-xl border border-slate-700/80 bg-blue-900/85 backdrop-blur-md px-3.5 py-2 flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <div className="text-xs font-mono text-sky-300 truncate">{sig.sensor}</div>
              <div className="text-[11px] text-slate-300 truncate">{sig.primaryMetric}</div>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Use Cases</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    >
      {(state) => {
        const wipePct = Math.round(lerp(18, 84, state.progress));
        const activePeak = Math.round(
          (sig.wavelengthPts[sig.wavelengthPts.length - 2] || 0.72) * 100
        );

        return (
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
            <div className="lg:col-span-4 space-y-2 sm:space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-sky-300">
                <Satellite className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{sig.bandRange}</span>
              </div>
              <h2 className="font-display font-bold text-xl sm:text-3xl text-white tracking-tight [text-wrap:balance]">
                {sig.label}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
                {sig.insight}
              </p>

              {/* Crisp Band Strength Readout */}
              <div className="hidden sm:grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-xs font-mono">
                <div className="p-2.5 rounded-lg border border-slate-800 bg-blue-800/75">
                  <div className="text-slate-400 text-[10px]">Diagnostic Index</div>
                  <div className="text-white font-semibold mt-0.5 truncate">{sig.primaryMetric}</div>
                </div>
                <div className="p-2.5 rounded-lg border border-slate-800 bg-blue-800/75">
                  <div className="text-slate-400 text-[10px]">Peak Reflectance</div>
                  <div className="text-sky-300 font-semibold mt-0.5 tabular-nums">{activePeak}% Signal</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="relative h-[165px] sm:h-[300px] lg:h-[330px] rounded-2xl border border-slate-700 bg-blue-900 overflow-hidden shadow-2xl">
                {/* Right Side: Raw True-Color Orbital Reference */}
                <img
                  src={plate.opticalImg}
                  alt={`Optical reference scene for ${sig.label}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />

                {/* Left Side Wiped Curtain: Calibrated Analytical Layer */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ clipPath: `inset(0 ${100 - wipePct}% 0 0)` }}
                >
                  <img
                    src={plate.calibratedImg}
                    alt={`Calibrated spectral output for ${sig.label}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Vertical Calibration Shutter Handle */}
                <div
                  className="absolute inset-y-0 w-[2px] bg-white shadow-lg pointer-events-none"
                  style={{ left: `${wipePct}%` }}
                >
                  <div className="hidden sm:flex absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full border-2 border-white bg-blue-900/90 items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  </div>
                </div>

                {/* Readable Photo Scrim Captions */}
                <div className="absolute inset-x-0 top-0 px-3.5 py-2.5 bg-gradient-to-b from-slate-950/90 via-slate-950/55 to-transparent flex items-center justify-between text-[11px] font-mono">
                  <span className="text-sky-300 truncate drop-shadow-sm">{plate.modeTag}</span>
                  <span className="text-slate-100 shrink-0 tabular-nums drop-shadow-sm">{plate.refTag} · {wipePct}%</span>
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
/*  2. /gallery: Optical Light-Table Split Curtain Over True GIS Delivery     */
/* -------------------------------------------------------------------------- */
const GALLERY_PAIR_MAP: Record<string, { fieldImg: string; gisImg: string }> = {
  elDabaa: {
    fieldImg: SCROLLY_MEDIA.fieldGnssCorridor,
    gisImg: SCROLLY_MEDIA.corridorLidarContour,
  },
  kalabsha: {
    fieldImg: SCROLLY_MEDIA.droneLidarBridge,
    gisImg: SCROLLY_MEDIA.enterpriseCommandWall,
  },
  qous: {
    fieldImg: SCROLLY_MEDIA.precisionAgPivots,
    gisImg: SCROLLY_MEDIA.rsLulcMosaic,
  },
  dahshour: {
    fieldImg: SCROLLY_MEDIA.urbanBuildingsAerial,
    gisImg: SCROLLY_MEDIA.rsThermalUhi,
  },
};

export function GalleryLightTableStage() {
  const curatedPlates: ProjectItem[] = PROJECTS.slice(0, 4);
  const [plateIdx, setPlateIdx] = useState<number>(0);
  const plate = curatedPlates[plateIdx] || curatedPlates[0];
  const pair = GALLERY_PAIR_MAP[plate.slug] || GALLERY_PAIR_MAP.elDabaa;

  return (
    <StickyScrollyShell
      id="gallery-lighttable-cinema"
      sectionIndex="01"
      theme="deep-space"
      title="Archive Plate & Vector GIS Comparison"
      subtitle="Scroll down to glide the split shutter across verified MENA project captures and inspect georeferenced GIS outputs."
      ariaLabel="Interactive optical cartographic light-table inspection stage"
      skipTargetId="gallery-console"
      skipLabel="Skip to Archive"
      acts={[
        { index: "01", title: "Field Site Plate", metric: "Ortho Plate", detail: "Verified field photography across Egypt, KSA, and Oman" },
        { index: "02", title: "Vector GIS Wipe", metric: "Vector Split", detail: "Synchronized GIS analytical classification shutter sweep" },
        { index: "03", title: "Coordinate Stamp", metric: "WGS84 Lock", detail: "Georeferenced extent, sensor stack, and EPSG stamping" },
      ]}
      bottomBar={() => (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Inspect calibrated project plate"
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl border border-slate-700/80 bg-blue-900/85 backdrop-blur-md self-start w-full sm:w-auto max-w-full"
          >
            {curatedPlates.map((p, i) => {
              const selected = i === plateIdx;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setPlateIdx(i)}
                  className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected ? "bg-blue-600 text-white" : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  Plate 0{i + 1} · {p.shortTitle}
                </button>
              );
            })}
          </div>

          <div className="w-full sm:w-auto sm:max-w-[330px] rounded-xl border border-slate-700/80 bg-blue-900/85 backdrop-blur-md px-3.5 py-2 flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <div className="text-xs font-mono text-sky-300 truncate">{plate.coords}</div>
              <div className="text-[11px] text-slate-300 truncate">{plate.sensor}</div>
            </div>
            <ScanEye className="w-5 h-5 text-sky-300 shrink-0" aria-hidden="true" />
          </div>
        </div>
      )}
    >
      {(state) => {
        const wipePct = Math.round(lerp(16, 86, state.progress));
        return (
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
            <div className="lg:col-span-4 space-y-2 sm:space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-sky-300">
                <Crosshair className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{plate.epsg || "EPSG:22992 ETM"}</span>
              </div>
              <h2 className="font-display font-bold text-xl sm:text-3xl text-white tracking-tight [text-wrap:balance]">
                {plate.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-3">
                {plate.description}
              </p>
              <div className="font-mono text-xs text-amber-300 tabular-nums">
                GIS Overlay Wipe: {wipePct}% · {plate.extent}
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="relative h-[165px] sm:h-[310px] lg:h-[340px] rounded-2xl border border-slate-700 bg-blue-900 overflow-hidden shadow-2xl">
                <img
                  src={pair.fieldImg}
                  alt={plate.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />

                {/* Classified Analytical GIS Surface clipped cleanly by scroll */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ clipPath: `inset(0 ${100 - wipePct}% 0 0)` }}
                >
                  <img
                    src={pair.gisImg}
                    alt={`${plate.title} classified GIS analytical model`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Vertical Calibration Hairline */}
                <div
                  className="absolute inset-y-0 w-[2px] bg-white shadow-md pointer-events-none"
                  style={{ left: `${wipePct}%` }}
                />

                <div className="absolute inset-x-0 top-0 px-3.5 py-2.5 bg-gradient-to-b from-slate-950/90 via-slate-950/55 to-transparent flex items-center justify-between text-[11px] font-mono">
                  <span className="text-sky-300 drop-shadow-sm">GIS Analytical Model ({wipePct}%)</span>
                  <span className="text-slate-100 truncate drop-shadow-sm">{plate.coords}</span>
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
/*  3. /insights (Standalone): Studio-Light Sector Photography & KPI Cards    */
/* -------------------------------------------------------------------------- */
export function InsightsTelemetryStage() {
  const [channelIdx, setChannelIdx] = useState<number>(0);
  const channels = [
    {
      label: "Agricultural NDVI",
      metric: "+0.78 Vigorous Canopy",
      detail: "10 m Sentinel-2 L2A crop stress & canal irrigation auditing across 1.4M hectares.",
      image: SCROLLY_MEDIA.precisionAgPivots,
    },
    {
      label: "Urban Heat Flux",
      metric: "-4.8°C Island Mitigation",
      detail: "3D city green-corridor & thermal surface albedo benchmarking for new urban developments.",
      image: SCROLLY_MEDIA.rsThermalUhi,
    },
    {
      label: "Pipeline Integrity",
      metric: "0 Unpermitted Encroachments",
      detail: "Automated corridor buffer alerts along regional transmission and energy right-of-ways.",
      image: SCROLLY_MEDIA.corridorLidarContour,
    },
    {
      label: "Flash-Flood DEM",
      metric: "±3 cm Basin Calibration",
      detail: "High-density UAV watershed hydrology modeling protecting desert highway crossings.",
      image: SCROLLY_MEDIA.rsDisasterImpact,
    },
  ];
  const activeChannel = channels[channelIdx] || channels[0];

  return (
    <StickyScrollyShell
      id="insights-telemetry-cinema"
      sectionIndex="04A"
      theme="studio-light"
      title="Sector Monitoring & Verified Metrics"
      subtitle="Scroll down to step through live applied spatial models across agriculture, thermal governance, energy corridors, and watershed safety."
      ariaLabel="Interactive multi-sector spatial monitoring plates"
      skipTargetId="insights-brief"
      skipLabel="Skip to Brief"
      acts={[
        { index: "01", title: "Field Observation", metric: "1.4M ha NDVI", detail: "Baseline agricultural, urban, and pipeline acquisitions" },
        { index: "02", title: "Cross-Sector Focus", metric: "-4.8°C UHI", detail: "Thermal governance and encroachment buffer classification" },
        { index: "03", title: "Operational Outcome", metric: "±3 cm DEM", detail: "Watershed hydrology and multi-sector KPI verification" },
      ]}
      bottomBar={() => (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Highlight sector telemetry card"
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm self-start w-full sm:w-auto max-w-full"
          >
            {channels.map((ch, idx) => {
              const selected = idx === channelIdx;
              return (
                <button
                  key={ch.label}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setChannelIdx(idx)}
                  className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-blue-800"
                  }`}
                >
                  {ch.label}
                </button>
              );
            })}
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm px-3.5 py-2 text-xs font-mono text-blue-700 dark:text-blue-200 font-medium tabular-nums truncate">
            {activeChannel.label} · {activeChannel.metric}
          </div>
        </div>
      )}
    >
      {(state) => (
        <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {channels.map((ch, idx) => {
            const isFocus = idx === channelIdx;
            const revealOffset = Math.round(lerp(12, 0, Math.min(1, state.progress * 1.4 - idx * 0.12)));
            return (
              <button
                key={ch.label}
                type="button"
                onClick={() => setChannelIdx(idx)}
                style={{ transform: `translateY(${Math.max(0, revealOffset)}px)` }}
                className={`text-left rounded-2xl border bg-white dark:bg-blue-800 overflow-hidden shadow-sm transition-colors duration-200 will-change-transform ${
                  isFocus
                    ? "border-blue-600 ring-2 ring-blue-600/20 shadow-md"
                    : "border-slate-200 dark:border-slate-700 hover:border-slate-300 opacity-85"
                }`}
              >
                <div className="h-[88px] sm:h-[165px] bg-slate-100 dark:bg-blue-950 overflow-hidden">
                  <img
                    src={ch.image}
                    alt={ch.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-2.5 sm:p-4 space-y-1">
                  <div className="text-[10px] sm:text-xs font-mono text-blue-700 dark:text-blue-200 font-semibold truncate">
                    {ch.metric}
                  </div>
                  <div className="font-display font-bold text-xs sm:text-base text-slate-950 dark:text-slate-50 truncate">
                    {ch.label}
                  </div>
                  <p className="hidden sm:block text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {ch.detail}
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
