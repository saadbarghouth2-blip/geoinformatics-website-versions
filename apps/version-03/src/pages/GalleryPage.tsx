import { useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Crosshair, Maximize2, ZoomIn, ZoomOut, X } from "lucide-react";
import { PROJECTS, ProjectItem } from "../data/companyData";
import { GALLERY_BAND_MODES, GalleryBandMode } from "../utils/deepPageHelpers";
import ModalPortal from "../components/ModalPortal";
import { GalleryLightTableStage } from "../components/scrollytelling/OpticalSpectralScrollyStages";
import {
  PageScrollRail,
  RevealBlock,
  ScrollParallaxImage,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
  VelocityParallaxColumn,
} from "../components/ScrollPrimitives";

const SECTIONS = ["All", "Transport", "Environment", "Private", "NUCA"] as const;

export default function GalleryPage() {
  const sectionRef = useRef<HTMLElement>(null);
  const [section, setSection] = useState<string>("All");
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const [zoomScale, setZoomScale] = useState<1 | 1.5 | 2>(1);
  const [bandMode, setBandMode] = useState<GalleryBandMode["id"]>("natural");
  const [loupeGridEnabled, setLoupeGridEnabled] = useState<boolean>(true);
  const prefersReduced = Boolean(useReducedMotion());

  const items = section === "All" ? PROJECTS : PROJECTS.filter((p) => p.category === section);
  const activeBand = GALLERY_BAND_MODES.find((b) => b.id === bandMode) || GALLERY_BAND_MODES[0];
  const selectedIndex = selected ? items.findIndex((p) => p.id === selected.id) : -1;

  // Split into 3 counter-drifting masonry columns on desktop
  const columns = useMemo(() => {
    const col0: ProjectItem[] = [];
    const col1: ProjectItem[] = [];
    const col2: ProjectItem[] = [];
    items.forEach((item, idx) => {
      if (idx % 3 === 0) col0.push(item);
      else if (idx % 3 === 1) col1.push(item);
      else col2.push(item);
    });
    return [col0, col1, col2];
  }, [items]);

  const scrollChapters = useMemo(
    () => [
      { id: "gallery-console", index: "01", label: "Light-Table" },
      { id: "gallery-plates", index: "02", label: "Plate Archive" },
    ],
    []
  );

  const stepPlate = (dir: 1 | -1) => {
    if (!selected || items.length === 0) return;
    const idx = items.findIndex((p) => p.id === selected.id);
    const nextIdx = (idx + dir + items.length) % items.length;
    setSelected(items[nextIdx]);
    setZoomScale(1);
  };

  const openPlate = (item: ProjectItem) => {
    setZoomScale(1);
    setSelected(item);
  };

  const renderPlateCard = (item: ProjectItem, index: number) => (
    <RevealBlock
      key={item.id}
      variant={index % 3 === 0 ? "left" : index % 3 === 1 ? "scale" : "right"}
      delay={Math.min((index % 6) * 0.045, 0.2)}
    >
      <button
        type="button"
        onClick={() => openPlate(item)}
        aria-label={`Inspect visual deliverable for ${item.title}`}
        className="w-full group text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden geo-card-surface hover:border-cyan-500/60 hover:shadow-lg transition-all active:scale-[0.985]"
      >
        <div className="relative aspect-[4/3] bg-blue-800 overflow-hidden">
          <div
            style={{ filter: activeBand.filterCss }}
            className="w-full h-full transition-[filter] duration-200"
          >
            <ScrollParallaxImage
              src={item.image}
              alt={item.title}
              panPx={12}
              className="w-full h-full"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent pointer-events-none" />

          {/* Metric Reticle Crosshair Overlay when Loupe Grid Enabled */}
          {loupeGridEnabled && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 border border-cyan-400/20 group-hover:border-cyan-400/55 transition-colors"
            >
              <span className="absolute -top-px -left-px w-2 h-2 border-t border-l border-cyan-400/70" />
              <span className="absolute -top-px -right-px w-2 h-2 border-t border-r border-cyan-400/70" />
              <span className="absolute -bottom-px -left-px w-2 h-2 border-b border-l border-cyan-400/70" />
              <span className="absolute -bottom-px -right-px w-2 h-2 border-b border-r border-cyan-400/70" />
            </div>
          )}

          <span className="hidden sm:inline-flex absolute top-3 right-3 h-8 w-8 rounded-lg bg-blue-900/75 text-white opacity-0 group-hover:opacity-100 transition-opacity items-center justify-center border border-white/15">
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <div className="absolute bottom-2.5 left-3 right-3 pointer-events-none">
            <div className="text-[11px] font-mono text-cyan-300 truncate">
              Plate {String(index + 1).padStart(2, "0")} · {item.category} · {item.epsg || "WGS84"}
              <span className="hidden sm:inline"> · {item.coords}</span>
            </div>
            <div className="font-display font-semibold text-sm sm:text-base text-white mt-0.5 truncate">
              {item.shortTitle}
            </div>
          </div>
        </div>
        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs border-t border-slate-200 dark:border-slate-800">
          <span className="font-mono text-slate-600 dark:text-slate-300 truncate">
            {item.sensor || "Multi-Sensor Geomatics"}
          </span>
          <span className="font-mono text-blue-600 dark:text-blue-400 whitespace-nowrap shrink-0 tabular-nums">
            {item.extent || item.year || "Production"}
          </span>
        </div>
      </button>
    </RevealBlock>
  );

  return (
    <section
      ref={sectionRef}
      className="relative overflow-x-clip pt-20 md:pt-32 pb-20 md:pb-24 bg-slate-50 dark:bg-blue-900 min-h-screen transition-colors duration-300"
    >
      <PageScrollRail chapters={scrollChapters} ariaLabel="Visual archive section navigation" />

      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="topographic"
        testId="gallery-page-parallax-backdrop"
      />
      <div className="mb-10 sm:mb-14">
        <GalleryLightTableStage />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div id="gallery-console" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
            <SectionHeader
              index="03"
              category="Cartographic Light-Table & Field Plates"
              title="Project Visual"
              highlight="Archive"
              description="Inspect orthomosaics, corridor alignments, hydrographic charts, and 3D city models directly on the calibration light-table. Switch spectral visualization modes live across plates or launch the optical zoom inspector."
            />

            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 shrink-0 self-start md:self-auto">
              {SECTIONS.map((tab) => {
                const isSelected = section === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSection(tab)}
                    className={`relative px-2.5 py-1.5 sm:px-3 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      isSelected
                        ? "text-white"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="gallery-cat-tab"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-blue-600"
                      />
                    )}
                    <span className="relative z-10">{tab}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Darkroom Light-Table Calibration Control Strip */}
          <div className="rounded-xl border border-slate-800 bg-blue-900 text-white p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-mono text-cyan-400">
                Light-Table Band Composite:
              </span>
              <div className="inline-flex flex-wrap items-center rounded-lg border border-slate-800 bg-blue-800 p-0.5 text-xs font-mono">
                {GALLERY_BAND_MODES.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setBandMode(mode.id)}
                    className={`px-2.5 py-1 rounded transition-colors ${
                      bandMode === mode.id
                        ? "bg-blue-600 text-white"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
              <span className="text-xs font-mono text-slate-400 hidden sm:inline">
                · {activeBand.note}
              </span>
            </div>

            <div className="flex items-center justify-between lg:justify-end gap-4">
              <button
                type="button"
                onClick={() => setLoupeGridEnabled((v) => !v)}
                aria-pressed={loupeGridEnabled}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-colors ${
                  loupeGridEnabled
                    ? "border-cyan-500/60 bg-cyan-950/50 text-cyan-300"
                    : "border-slate-700 bg-blue-800 text-slate-400 hover:text-white"
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Scale Reticle: {loupeGridEnabled ? "ON" : "OFF"}</span>
              </button>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {items.length} Plates Loaded
              </span>
            </div>
          </div>
        </div>

        {/* Desktop Velocity-Parallax 3-Column Archive */}
        <div id="gallery-plates" className="scroll-mt-24 pt-2">
          <ScrollSectionStage hairline depth={false}>
            <div className="hidden lg:grid grid-cols-3 gap-5 items-start">
              <VelocityParallaxColumn shiftPx={-26} className="space-y-5">
                {columns[0].map((item, idx) => renderPlateCard(item, idx * 3))}
              </VelocityParallaxColumn>
              <VelocityParallaxColumn shiftPx={30} className="space-y-5 pt-6">
                {columns[1].map((item, idx) => renderPlateCard(item, idx * 3 + 1))}
              </VelocityParallaxColumn>
              <VelocityParallaxColumn shiftPx={-22} className="space-y-5 pt-2">
                {columns[2].map((item, idx) => renderPlateCard(item, idx * 3 + 2))}
              </VelocityParallaxColumn>
            </div>

            {/* Mobile/Tablet Responsive Clean Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:hidden gap-4">
              {items.map((item, idx) => renderPlateCard(item, idx))}
            </div>
          </ScrollSectionStage>
        </div>
      </div>

      <ModalPortal isOpen={Boolean(selected)} onClose={() => setSelected(null)}>
        {selected && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            initial={prefersReduced ? { opacity: 1 } : { scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[calc(100vh-3rem)] rounded-2xl bg-blue-800 border border-slate-800 overflow-hidden shadow-2xl flex flex-col"
          >
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-800">
              <div>
                <div className="text-xs font-mono text-blue-400">
                  Plate {selectedIndex >= 0 ? String(selectedIndex + 1).padStart(2, "0") : "01"} / {String(items.length).padStart(2, "0")} · {selected.entity} · {selected.coords}
                </div>
                <h3 className="font-display font-semibold text-white">{selected.title}</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center rounded-lg border border-slate-700 bg-blue-900 p-0.5 text-[11px] font-mono">
                  {GALLERY_BAND_MODES.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setBandMode(mode.id)}
                      className={`px-2 py-1 rounded transition-colors ${
                        bandMode === mode.id
                          ? "bg-cyan-600 text-white"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                <div className="inline-flex items-center rounded-lg border border-slate-700 bg-blue-900 p-0.5 text-xs font-mono">
                  <button
                    type="button"
                    onClick={() => setZoomScale(1)}
                    aria-label="Reset zoom"
                    className={`px-2 py-1 rounded ${zoomScale === 1 ? "bg-blue-600 text-white" : "text-slate-300"}`}
                  >
                    <ZoomOut className="w-3.5 h-3.5 inline mr-1" />1x
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomScale(1.5)}
                    className={`px-2 py-1 rounded ${zoomScale === 1.5 ? "bg-blue-600 text-white" : "text-slate-300"}`}
                  >
                    1.5x
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomScale(2)}
                    aria-label="Zoom in 2x"
                    className={`px-2 py-1 rounded ${zoomScale === 2 ? "bg-blue-600 text-white" : "text-slate-300"}`}
                  >
                    <ZoomIn className="w-3.5 h-3.5 inline mr-1" />2x
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close lightbox"
                  className="h-9 w-9 rounded-lg bg-slate-800 text-white hover:bg-blue-600 inline-flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="bg-black relative flex items-center justify-center flex-1 min-h-0 overflow-auto p-2">
              <motion.img
                src={selected.image}
                alt={selected.title}
                referrerPolicy="no-referrer"
                animate={{ scale: zoomScale }}
                transition={{ duration: 0.2 }}
                style={{ filter: activeBand.filterCss }}
                className="w-full h-full object-contain max-h-[54vh] origin-center will-change-transform transition-[filter] duration-200"
              />
              <div className="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded bg-blue-900/85 border border-slate-800 text-[11px] font-mono text-cyan-300">
                Band Mode: {activeBand.label} — {activeBand.note}
              </div>
            </div>

            <div className="shrink-0 px-5 py-4 space-y-3 border-t border-slate-800">
              <p className="text-sm text-slate-200 leading-[1.7] max-w-[65ch]">{selected.description}</p>
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
                  <div>
                    <span className="font-mono text-slate-400 block">Sensor / Acquisition</span>
                    <span className="text-white font-medium">{selected.sensor || "Aerial & Field GNSS"}</span>
                  </div>
                  <div>
                    <span className="font-mono text-slate-400 block">Datum &amp; Extent</span>
                    <span className="text-white font-medium">
                      {selected.epsg || "ETM / WGS84"} · {selected.extent || "Regional"}
                    </span>
                  </div>
                  <div>
                    <span className="font-mono text-slate-400 block">Verified Outcome</span>
                    <span className="text-blue-300 font-medium">{selected.outcome || "Commissioned Deliverable"}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => stepPlate(-1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 text-slate-200 hover:border-blue-500 transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stepPlate(1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 text-slate-200 hover:border-blue-500 transition-colors"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </ModalPortal>
    </section>
  );
}
