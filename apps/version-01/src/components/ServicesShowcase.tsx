import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { SERVICES, ServiceCategory } from "../data/companyData";
import { buildServiceHoverPreview } from "../utils/serviceShowcaseHelpers";
import {
  ParallaxLayer,
  RevealBlock,
  SectionHeader,
  SectionParallaxBackdrop,
} from "./ScrollPrimitives";

const CATEGORIES: ServiceCategory[] = ["GIS & Engineering", "Remote Sensing & EO"];

const ANCHOR_POSITION_CLASSES = {
  top: "lg:top-1",
  middle: "lg:top-1/2 lg:-translate-y-1/2",
  bottom: "lg:bottom-1",
} as const;

export default function ServicesShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>("GIS & Engineering");
  const filteredServices = SERVICES.filter((s) => s.category === activeCategory);
  const [activeId, setActiveId] = useState(SERVICES[0].id);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [isDetailHovered, setIsDetailHovered] = useState(false);
  const [isDetailPinned, setIsDetailPinned] = useState(false);

  const activeService =
    filteredServices.find((s) => s.id === activeId) || filteredServices[0] || SERVICES[0];
  const isDetailOverlayVisible = isDetailHovered || isDetailPinned;

  const handleSelectService = (id: string) => {
    setActiveId(id);
    setIsDetailPinned(false);
  };

  const handleCategorySwitch = (cat: ServiceCategory) => {
    setActiveCategory(cat);
    setHoveredCardId(null);
    setIsDetailHovered(false);
    setIsDetailPinned(false);
    const firstInCat = SERVICES.find((s) => s.category === cat);
    if (firstInCat) setActiveId(firstInCat.id);
  };

  return (
    <section
      ref={sectionRef}
      id="capabilities"
      className="relative py-12 md:py-24 bg-white dark:bg-slate-950 transition-colors duration-300 overflow-hidden"
    >
      {/* Subtle Multi-Plane Parallax Cartographic Backdrop */}
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="coordinate-wash"
        testId="services-parallax-backdrop"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-10">
          <SectionHeader
            index="02"
            category="Core Capabilities"
            title="Spatial Systems &"
            highlight="Remote Sensing Intelligence"
            description="Switch between GIS Engineering and Earth Observation & Satellite Products to inspect deliverables, deployment pipelines, and operational ROI."
          />
          <div className="flex flex-col sm:flex-row lg:flex-col sm:items-center lg:items-end gap-3 shrink-0">
            <div
              role="tablist"
              aria-label="Service discipline track"
              className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0"
            >
              {CATEGORIES.map((cat) => {
                const selected = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    onClick={() => handleCategorySwitch(cat)}
                    className={`relative px-3.5 py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      selected
                        ? "text-slate-950 dark:text-white"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="showcase-category-tab"
                        aria-hidden="true"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 440, damping: 34 }
                        }
                        className="absolute inset-0 rounded-md bg-white dark:bg-blue-600 shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-5 shrink-0">
              <Link
                to="/remote-sensing"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:underline whitespace-nowrap shrink-0"
              >
                <span>Remote Sensing Lab</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
              >
                <span>All Services</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </RevealBlock>

        {/* Asymmetric Interactive Workbench with Dual-Plane Parallax */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
          {/* Left Selector List — compact 2x3 grid on mobile, vertical list with hover-reveal context on desktop */}
          <ParallaxLayer
            targetRef={sectionRef}
            offset={-14}
            className="lg:col-span-5 flex flex-col relative z-20"
          >
            <div className="flex-1 grid grid-cols-2 lg:flex lg:flex-col gap-1.5 p-1.5 lg:p-0 lg:gap-0 lg:divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/85 dark:bg-slate-900/75 overflow-hidden lg:overflow-visible">
              {filteredServices.map((service, idx) => {
                const selected = service.id === activeService.id;
                const isHovered = hoveredCardId === service.id;
                const preview = buildServiceHoverPreview(
                  service,
                  idx,
                  filteredServices.length
                );

                return (
                  <div
                    key={service.id}
                    className={`relative flex-1 flex flex-col ${
                      idx === 0 ? "lg:rounded-t-xl" : ""
                    } ${idx === filteredServices.length - 1 ? "lg:rounded-b-xl" : ""}`}
                  >
                    <motion.button
                      type="button"
                      data-testid={`showcase-card-${service.id}`}
                      onClick={() => handleSelectService(service.id)}
                      onHoverStart={() => setHoveredCardId(service.id)}
                      onHoverEnd={() =>
                        setHoveredCardId((curr) =>
                          curr === service.id ? null : curr
                        )
                      }
                      onFocus={() => setHoveredCardId(service.id)}
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                          setHoveredCardId((curr) =>
                            curr === service.id ? null : curr
                          );
                        }
                      }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.992 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.16,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`relative w-full flex-1 flex flex-col justify-center text-left px-2.5 py-2.5 sm:px-4 sm:py-3.5 lg:px-5 lg:py-4.5 rounded-lg lg:rounded-none ${
                        idx === 0 ? "lg:rounded-t-xl" : ""
                      } ${
                        idx === filteredServices.length - 1 ? "lg:rounded-b-xl" : ""
                      } transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                        selected
                          ? "text-slate-950 dark:text-white ring-1 ring-blue-500/30 lg:ring-0"
                          : isHovered
                          ? "bg-white/95 dark:bg-slate-900/95 text-slate-950 dark:text-white"
                          : "text-slate-600 dark:text-slate-400 hover:bg-white/80 dark:hover:bg-slate-900/80 hover:text-slate-900 dark:hover:text-slate-100"
                      }`}
                    >
                      {selected && (
                        <>
                          <motion.span
                            layoutId="showcase-active-row"
                            aria-hidden="true"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 400, damping: 34 }
                            }
                            className={`absolute inset-0 bg-white dark:bg-slate-900 shadow-sm lg:shadow-none rounded-lg lg:rounded-none ${
                              idx === 0 ? "lg:rounded-t-xl" : ""
                            } ${idx === filteredServices.length - 1 ? "lg:rounded-b-xl" : ""}`}
                          />
                          <motion.span
                            layoutId="showcase-active-bar"
                            aria-hidden="true"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 460, damping: 35 }
                            }
                            className="hidden lg:block absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r bg-blue-600 dark:bg-blue-400"
                          />
                        </>
                      )}
                      <div className="relative z-10 flex items-start justify-between gap-2 lg:gap-3">
                        <div className="flex items-baseline gap-1.5 sm:gap-3 min-w-0">
                          <span
                            className={`font-mono text-[10px] sm:text-xs font-semibold shrink-0 transition-colors duration-150 ${
                              selected || isHovered
                                ? "text-blue-600 dark:text-blue-400"
                                : "text-slate-400 dark:text-slate-600"
                            }`}
                          >
                            {service.index}.
                          </span>
                          <div className="min-w-0">
                            <div className="font-display font-semibold text-xs sm:text-sm lg:text-base leading-snug line-clamp-2 lg:line-clamp-none">
                              {service.title}
                            </div>
                            <div className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                              {service.subtitle}
                            </div>
                          </div>
                        </div>
                        <ArrowRight
                          className={`hidden sm:block w-4 h-4 mt-1 shrink-0 transition-transform duration-150 ${
                            selected || isHovered
                              ? "text-blue-600 dark:text-blue-400 translate-x-1 opacity-100"
                              : "text-slate-400 opacity-50"
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                    </motion.button>

                    {/* Subtle Floating Architectural Context Reveal on Desktop Hover / Focus */}
                    <AnimatePresence>
                      {isHovered && (
                        <motion.div
                          key={`reveal-${service.id}`}
                          data-testid={`showcase-card-reveal-${service.id}`}
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { opacity: 0, x: -8, scale: 0.985 }
                          }
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, x: -6, scale: 0.985 }
                          }
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.18,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className={`hidden lg:block pointer-events-none absolute left-[calc(100%+12px)] ${ANCHOR_POSITION_CLASSES[preview.anchorPosition]} w-[340px] xl:w-[368px] z-30 rounded-xl border border-slate-200 dark:border-slate-700/90 bg-white/98 dark:bg-slate-900/98 backdrop-blur-md shadow-xl p-4`}
                        >
                          <div className="flex items-center justify-between gap-3 text-[11px] font-mono text-blue-600 dark:text-cyan-400 mb-1.5">
                            <span className="truncate">{preview.kicker}</span>
                            <span className="shrink-0 text-slate-400 dark:text-slate-500">
                              {selected ? "Active" : "Preview"}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                            {preview.description}
                          </p>
                          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 leading-snug line-clamp-2">
                              Workflow · {preview.workflowSummary}
                            </div>
                            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="truncate">{preview.tagsLine}</span>
                              {!selected && (
                                <span className="shrink-0 font-medium text-blue-600 dark:text-blue-400">
                                  Click to open
                                </span>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </ParallaxLayer>

          {/* Right Detail Panel — counter-weighted parallax plane + interactive media reveal */}
          <ParallaxLayer
            targetRef={sectionRef}
            offset={16}
            className="lg:col-span-7 flex flex-col relative z-10"
          >
            <div className="flex-1 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden flex flex-col">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeService.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.22,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="flex flex-col h-full"
                >
                  <button
                    type="button"
                    data-testid="showcase-detail-media"
                    aria-pressed={isDetailOverlayVisible}
                    aria-label={`Inspect workflow and impact summary for ${activeService.title}`}
                    onMouseEnter={() => setIsDetailHovered(true)}
                    onMouseLeave={() => {
                      setIsDetailHovered(false);
                      setIsDetailPinned(false);
                    }}
                    onFocus={() => setIsDetailHovered(true)}
                    onBlur={() => {
                      setIsDetailHovered(false);
                      setIsDetailPinned(false);
                    }}
                    onClick={() => setIsDetailPinned((prev) => !prev)}
                    className="relative w-full h-44 sm:h-64 overflow-hidden bg-slate-900 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 cursor-pointer"
                  >
                    <ParallaxLayer
                      targetRef={sectionRef}
                      offset={22}
                      scale={1.1}
                      className="w-full h-full"
                    >
                      <motion.img
                        src={activeService.image}
                        alt={activeService.title}
                        referrerPolicy="no-referrer"
                        animate={{
                          scale: isDetailOverlayVisible && !prefersReducedMotion ? 1.05 : 1,
                        }}
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        className="w-full h-full object-cover will-change-transform"
                      />
                    </ParallaxLayer>
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-transparent pointer-events-none" />

                    <motion.div
                      animate={{ opacity: isDetailOverlayVisible ? 0 : 1 }}
                      transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
                      className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-6 sm:right-6 space-y-1 pointer-events-none"
                    >
                      <div className="text-[11px] sm:text-xs font-mono text-blue-300 truncate">
                        {activeService.index} · {activeService.category} · {activeService.subtitle}
                      </div>
                      <h3 className="font-display font-bold text-lg sm:text-2xl text-white">
                        {activeService.title}
                      </h3>
                      <div className="text-[11px] sm:text-xs font-mono text-slate-300 pt-0.5 truncate">
                        {activeService.tags.join(" · ")}
                      </div>
                    </motion.div>

                    <AnimatePresence>
                      {isDetailOverlayVisible && (
                        <motion.div
                          key="showcase-detail-overlay"
                          data-testid="showcase-detail-overlay"
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { opacity: 0, y: 12 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, y: 8 }
                          }
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.18,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="absolute inset-0 z-10 bg-slate-950/92 backdrop-blur-[2px] p-3.5 sm:p-6 flex flex-col justify-between text-white pointer-events-none"
                        >
                          <div className="space-y-1 sm:space-y-2">
                            <div className="text-[11px] font-mono text-cyan-300 truncate">
                              {activeService.index} · {activeService.subtitle}
                            </div>
                            <h3 className="font-display font-bold text-sm sm:text-xl text-white leading-tight">
                              {activeService.title}
                            </h3>
                            <p className="text-[11px] sm:text-sm text-slate-200 leading-relaxed line-clamp-2 sm:line-clamp-3">
                              {activeService.description}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-slate-700/80 space-y-1">
                            <div className="text-[11px] font-mono text-slate-300 leading-snug line-clamp-2">
                              Workflow · {activeService.process.join(" → ")}
                            </div>
                            <div className="text-[11px] sm:text-xs font-medium text-blue-300 leading-snug line-clamp-2">
                              Impact · {activeService.businessValue}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>

                  <div className="p-4 sm:p-6 md:p-8 flex-1 flex flex-col justify-between gap-4 sm:gap-6">
                    <div className="space-y-4 sm:space-y-5">
                      <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                        {activeService.extendedContent}
                      </p>

                      <div>
                        <h4 className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 sm:mb-3">
                          Key Engineering Deliverables
                        </h4>
                        <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                          {activeService.features.slice(0, 6).map((feat) => (
                            <div
                              key={feat}
                              className="flex items-start gap-1.5 sm:gap-2 text-[11px] sm:text-sm text-slate-700 dark:text-slate-200"
                            >
                              <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                              <span className="leading-snug">{feat}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        <span className="font-semibold text-slate-900 dark:text-slate-200">Impact: </span>
                        {activeService.businessValue}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {activeCategory === "Remote Sensing & EO" && (
                          <Link
                            to="/remote-sensing"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-slate-800 dark:text-slate-200 text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
                          >
                            <span>Remote Sensing Atlas</span>
                          </Link>
                        )}
                        <Link
                          to={`/services?focus=${activeService.id}`}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
                        >
                          <span>Technical Brief</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </ParallaxLayer>
        </div>
      </div>
    </section>
  );
}
