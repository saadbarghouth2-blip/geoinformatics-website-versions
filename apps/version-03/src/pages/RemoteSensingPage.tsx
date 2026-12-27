import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Layers, Radar, Satellite } from "lucide-react";
import RemoteSensingCatalog from "../components/RemoteSensingCatalog";
import RemoteSensingTimelineMap from "../components/RemoteSensingTimelineMap";
import SpatialGlobeViewer from "../components/SpatialGlobeViewer";
import SpatialSatelliteInspector from "../components/SpatialSatelliteInspector";
import { SpectralPrismStage } from "../components/scrollytelling/OpticalSpectralScrollyStages";
import {
  PageScrollRail,
  RevealBlock,
  ScrollNadirScanFrame,
  ScrollParallaxImage,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
} from "../components/ScrollPrimitives";
import {
  RS_ALTITUDE_TIERS,
  computeSensorAltitudeBarPct,
} from "../utils/subpageInteractions";

const MOSAIC_PLATES = [
  {
    src: "https://images-assets.nasa.gov/image/PIA23786/PIA23786~medium.jpg",
    title: "LST & Urban Heat Island",
    meta: "Landsat TIRS · 30 m Thermal",
    tierId: "landsat-tirs",
  },
  {
    src: "https://images-assets.nasa.gov/image/iss072e905240/iss072e905240~medium.jpg",
    title: "LULC Delta Mosaic",
    meta: "WorldView-3 · Multi-Class",
    tierId: "worldview-3",
  },
  {
    src: "https://images-assets.nasa.gov/image/PIA26112/PIA26112~medium.jpg",
    title: "Disaster & Flood Impact",
    meta: "Sentinel-1 SAR · < 6 Hr COP",
    tierId: "sentinel-1-sar",
  },
  {
    src: "https://images-assets.nasa.gov/image/PIA23781/PIA23781~orig.jpg",
    title: "Carbon & Water Vapor",
    meta: "TROPOMI · Atmospheric Limb",
    tierId: "sentinel-1-sar",
  },
  {
    src: "https://images-assets.nasa.gov/image/PIA06661/PIA06661~medium.jpg",
    title: "LAS → DTM & DSM Rasters",
    meta: "ASPRS Class I · ±3 cm RMSE",
    tierId: "uav-lidar",
  },
  {
    src: "https://images-assets.nasa.gov/image/iss005e12804/iss005e12804~medium.jpg",
    title: "Nature Reserve EO",
    meta: "Biome & Mangrove Patrol",
    tierId: "terrestrial-tls",
  },
];

export default function RemoteSensingPage() {
  const heroBandRef = useRef<HTMLDivElement>(null);
  const [selectedTierId, setSelectedTierId] = useState<string>(RS_ALTITUDE_TIERS[0].id);
  const [selectedPlateTitle, setSelectedPlateTitle] = useState<string>(MOSAIC_PLATES[0].title);
  const prefersReduced = Boolean(useReducedMotion());

  const activeTier =
    RS_ALTITUDE_TIERS.find((t) => t.id === selectedTierId) || RS_ALTITUDE_TIERS[0];
  const activePlate =
    MOSAIC_PLATES.find((p) => p.title === selectedPlateTitle) || MOSAIC_PLATES[0];

  const scrollChapters = useMemo(
    () => [
      { id: "rs-altitude", index: "01", label: "Altitude Stack" },
      { id: "rs-globe", index: "02", label: "Orbital Globe" },
      { id: "rs-timeline", index: "03", label: "Epoch Slider" },
      { id: "rs-catalog", index: "04", label: "Spectral Engine" },
      { id: "rs-inspector", index: "05", label: "Pixel Workbench" },
    ],
    []
  );

  return (
    <section className="relative pb-20 md:pb-24 bg-slate-50 dark:bg-blue-900 min-h-screen transition-colors duration-300">
      <PageScrollRail chapters={scrollChapters} ariaLabel="Remote sensing section navigation" />

      <div id="rs-altitude" ref={heroBandRef} className="relative overflow-hidden pt-20 md:pt-32 pb-12 scroll-mt-24">
        <SectionParallaxBackdrop
          targetRef={heroBandRef}
          variant="orbital-grid"
          testId="remote-sensing-page-parallax-backdrop"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <SectionHeader
              index="02"
              category="Earth Observation & Orbital Analytics"
              title="Remote Sensing"
              highlight="& GeoAI Visual Atlas"
              description="Multi-spectral indices, thermal LST & Urban Heat Island modeling, greenhouse plume tracking, LAS terrain surfaces, and satellite reserve surveillance—engineered from 693 km orbit down to millimetric tripod scans."
            />
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/services?category=Remote+Sensing+%26+EO"
                className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-blue-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 whitespace-nowrap shrink-0"
              >
                All Service Disciplines
              </Link>
              <Link
                to="/contact?service=GeoAI+%26+Deep+Learning+Extraction"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0"
              >
                <span>Request EO Tasking</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Unique Orbit-to-Ground Sensor Altitude Curtain + Synced Swath Viewer */}
          <RevealBlock className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden shadow-sm">
            <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-cyan-400">
                  <Radar className="w-4 h-4" aria-hidden="true" />
                  <span>01 · Orbit-to-Ground Acquisition Pyramid</span>
                </div>
                <h2 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-0.5">
                  Interactive Multi-Altitude Sensor Calibration Stack
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Active Band · {activeTier.index} ({activeTier.altitudeLabel})
              </span>
            </div>

            <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left: Altitude Stack Bars */}
              <div className="lg:col-span-6 space-y-2.5 flex flex-col justify-between">
                {RS_ALTITUDE_TIERS.map((tier) => {
                  const isActive = tier.id === activeTier.id;
                  const barPct = computeSensorAltitudeBarPct(tier.altitudeKm);
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => {
                        setSelectedTierId(tier.id);
                        const linkedPlate = MOSAIC_PLATES.find((p) => p.tierId === tier.id);
                        if (linkedPlate) setSelectedPlateTitle(linkedPlate.title);
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                        isActive
                          ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/35"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-blue-900/50 hover:border-blue-500/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-mono">
                        <span className="font-semibold text-blue-600 dark:text-cyan-400">
                          {tier.index} · {tier.sensorName}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                          {tier.gsdLabel}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <motion.div
                          initial={false}
                          animate={{ width: `${barPct}%` }}
                          transition={{ duration: prefersReduced ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
                          style={{ backgroundColor: tier.accentColor }}
                          className="h-full rounded-full"
                        />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        <span>{tier.altitudeLabel}</span>
                        <span>{tier.swathLabel}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right: Live Nadir Pass Swath Preview Frame */}
              <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-blue-900 text-white overflow-hidden flex flex-col justify-between">
                <ScrollNadirScanFrame
                  label={`${activeTier.index} SCAN · ${activeTier.gsdLabel}`}
                  className="aspect-[16/10] bg-blue-800"
                >
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activePlate.src}
                      src={activePlate.src}
                      alt={activePlate.title}
                      referrerPolicy="no-referrer"
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0.4, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0.4 }}
                      transition={{ duration: 0.25 }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-cyan-300 truncate">{activePlate.title}</span>
                    <span className="text-slate-300 shrink-0">{activePlate.meta}</span>
                  </div>
                </ScrollNadirScanFrame>

                <div className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <span className="inline-flex items-center gap-1.5 text-cyan-400">
                      <Satellite className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{activeTier.spectrum}</span>
                    </span>
                    <span className="text-emerald-400">{activeTier.revisitOrSpeed}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {activeTier.primaryUse}
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive 6-Plate Swath Strip Selector */}
            <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {MOSAIC_PLATES.map((plate) => {
                const isSelected = plate.title === activePlate.title;
                return (
                  <button
                    key={plate.title}
                    type="button"
                    onClick={() => {
                      setSelectedPlateTitle(plate.title);
                      setSelectedTierId(plate.tierId);
                    }}
                    className={`group relative aspect-[4/3] rounded-xl overflow-hidden bg-blue-800 border text-left transition-all ${
                      isSelected
                        ? "border-cyan-400 ring-2 ring-cyan-500/40"
                        : "border-slate-200 dark:border-slate-800 hover:border-cyan-400/70"
                    }`}
                  >
                    <ScrollParallaxImage
                      src={plate.src}
                      alt={plate.title}
                      panPx={5}
                      className="absolute inset-0"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-transparent pointer-events-none" />
                    <div className="absolute bottom-2 left-2.5 right-2.5 pointer-events-none">
                      <div className="font-display font-semibold text-xs text-white leading-tight truncate">
                        {plate.title}
                      </div>
                      <div className="font-mono text-[10px] text-cyan-300 truncate mt-0.5">
                        {plate.meta}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </RevealBlock>
        </div>
      </div>

      {/* Pinned 3-Act Spectral Dispersion & Reflectance Spectroscopy Cinema */}
      <SpectralPrismStage />

      {/* Interactive 3D WebGL Orbital & Spatial Intelligence Globe */}
      <div id="rs-globe" className="mt-10 scroll-mt-24">
        <ScrollSectionStage hairline depth>
          <SpatialGlobeViewer compact sectionIndex="02" />
        </ScrollSectionStage>
      </div>

      {/* Interactive Multi-Epoch Satellite Timeline Comparison Map */}
      <div id="rs-timeline" className="mt-12 scroll-mt-24">
        <ScrollSectionStage hairline depth>
          <RemoteSensingTimelineMap compact sectionIndex="03" />
        </ScrollSectionStage>
      </div>

      <div id="rs-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14 scroll-mt-24">
        <ScrollSectionStage hairline depth>
          <RemoteSensingCatalog sectionIndex="04" />
        </ScrollSectionStage>
      </div>

      {/* Interactive Split-Slider Workbench */}
      <div id="rs-inspector" className="mt-16 scroll-mt-24">
        <ScrollSectionStage hairline depth>
          <SpatialSatelliteInspector compact sectionIndex="05" />
        </ScrollSectionStage>
      </div>
    </section>
  );
}
