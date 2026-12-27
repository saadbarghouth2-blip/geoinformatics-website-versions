import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  FileDown,
  GitBranch,
  Globe,
  Layers,
  LayoutGrid,
  Mail,
  MapPin,
  Maximize2,
  MessageCircle,
  Search,
  Table2,
  Wrench,
  X,
} from "lucide-react";
import {
  CAREER_PATH_PROFILES,
  CareerPathProfile,
  TRAINING_ABOUT_PDF,
  TRAINING_CATEGORY_TABS,
  TRAINING_CONTACT_INFO,
  TRAINING_COURSES_2026,
  TrainingCourse,
  filterTrainingCourses,
} from "../data/coursesData";
import { TRAINING_TIER_MODELS } from "../data/solutionsData";
import {
  InteractiveSpotlightCard,
  PageScrollRail,
  ScrollNadirScanFrame,
  ScrollParallaxImage,
  ScrollScrubBar,
  SectionHeader,
  SectionParallaxBackdrop,
} from "../components/ScrollPrimitives";
import ModalPortal from "../components/ModalPortal";
import {
  CareerRoleGlyph,
  CourseTrackGlyph,
  PhilosophyPillarGlyph,
} from "../components/AcademyIcons";
import {
  computeCareerPathSummary,
  getCourseProgressionLinks,
} from "../utils/trainingAcademyHelpers";
import TrainingScheduleCalendar from "../components/TrainingScheduleCalendar";
import { TrainingRadarStage } from "../components/scrollytelling/AcademyAndChronicleScrollyStages";

type AboutTabId = "approach" | "services" | "direction";
type InspectorTabId = "overview" | "modules" | "capstone";
type CatalogViewMode = "workbench" | "matrix";

const TRACK_STAGE_CONFIG: {
  track: TrainingCourse["category"];
  stage: string;
  headline: string;
  purpose: string;
}[] = [
  {
    track: "GIS",
    stage: "Stage 01",
    headline: "Foundations & Quality",
    purpose: "Coordinate systems, vector/raster models, QA/QC topology, and open-source QGIS hydrology.",
  },
  {
    track: "Remote Sensing",
    stage: "Stage 02",
    headline: "Earth Observation & SAR",
    purpose: "Multispectral imagery, active radar oil-spill monitoring, and cloud analysis in GEE.",
  },
  {
    track: "Web & Automation",
    stage: "Stage 03",
    headline: "Portals & Automation",
    purpose: "ArcGIS Online apps, ModelBuilder iterators, and reproducible Python geospatial science.",
  },
  {
    track: "Specialist Courses",
    stage: "Stage 04",
    headline: "Industry Verticals",
    purpose: "Electrical utility networks, CAD-to-GIS migration standards, and mapping UI/UX craft.",
  },
];

type HeroStageChannelId = "orbital" | "delta" | "radar";
type CoverSpectralMode = "natural" | "contrast" | "thermal";

const HERO_VIEWPORT_CHANNELS: {
  id: HeroStageChannelId;
  shortLabel: string;
  sensor: string;
  coords: string;
  src: string;
  alt: string;
}[] = [
  {
    id: "orbital",
    shortLabel: "01 Orbital EO",
    sensor: "ISS Optical Pass · Red Sea & Sinai",
    coords: "28.42° N · 33.64° E",
    src: TRAINING_CONTACT_INFO.heroEarthImage,
    alt: "Orbital horizon over Egypt, Sinai, and the Red Sea",
  },
  {
    id: "delta",
    shortLabel: "02 Nile Delta",
    sensor: "Nadir Corridor · Lower Egypt",
    coords: "30.78° N · 31.18° E",
    src: TRAINING_CONTACT_INFO.studioMentorshipImage,
    alt: "ISS orbital telemetry overlooking the Nile Delta corridor",
  },
  {
    id: "radar",
    shortLabel: "03 SWOT Radar",
    sensor: "Ka-Band Surface Elevation Scan",
    coords: "24.16° N · 89.94° E",
    src: "https://images-assets.nasa.gov/image/PIA26343/PIA26343~medium.jpg",
    alt: "NASA SWOT satellite water surface elevation radar scan",
  },
];

const SPECTRAL_FILTER_CLASS: Record<CoverSpectralMode, string> = {
  natural: "brightness-95 contrast-105",
  contrast: "contrast-125 saturate-125 brightness-95",
  thermal: "contrast-115 saturate-115 brightness-95",
};

function CourseMediaImage({
  course,
  className = "w-full h-full object-cover",
}: {
  course: TrainingCourse;
  className?: string;
}) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 text-blue-300 p-6">
        <CourseTrackGlyph courseId={course.id} className="w-10 h-10 opacity-90" />
        <span className="mt-2 text-xs font-mono text-slate-300">
          {course.trackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={course.image}
      alt={`${course.title} — ${course.subtitle}`}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

export default function TrainingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const heroBandRef = useRef<HTMLElement>(null);
  const tocBandRef = useRef<HTMLElement>(null);
  const careerBandRef = useRef<HTMLElement>(null);
  const workbenchRef = useRef<HTMLElement>(null);
  const modelsBandRef = useRef<HTMLElement>(null);

  const [activeAboutTab, setActiveAboutTab] = useState<AboutTabId>("approach");
  const [heroChannelId, setHeroChannelId] = useState<HeroStageChannelId>("orbital");
  const [coverSpectralMode, setCoverSpectralMode] = useState<CoverSpectralMode>("natural");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [catalogView, setCatalogView] = useState<CatalogViewMode>("workbench");
  const [inspectorTab, setInspectorTab] = useState<InspectorTabId>("overview");
  const [selectedCourseId, setSelectedCourseId] = useState<string>(() => {
    const paramId = searchParams.get("course");
    return TRAINING_COURSES_2026.some((c) => c.id === paramId)
      ? (paramId as string)
      : TRAINING_COURSES_2026[0].id;
  });
  const [expandedModuleCode, setExpandedModuleCode] = useState<string>("01");

  const [selectedCareerPathId, setSelectedCareerPathId] =
    useState<CareerPathProfile["id"]>("gis-specialist");

  const [activeModalCourseId, setActiveModalCourseId] = useState<string | null>(() => {
    const paramId = searchParams.get("course");
    return TRAINING_COURSES_2026.some((c) => c.id === paramId) ? paramId : null;
  });

  useEffect(() => {
    const paramId = searchParams.get("course");
    if (paramId && TRAINING_COURSES_2026.some((c) => c.id === paramId)) {
      setSelectedCourseId(paramId);
      setActiveModalCourseId(paramId);
    }
  }, [searchParams]);

  const visibleCourses = useMemo(
    () => filterTrainingCourses(TRAINING_COURSES_2026, activeCategory, searchQuery),
    [activeCategory, searchQuery]
  );

  // Ensure the currently inspected course stays within the active filtered list
  useEffect(() => {
    if (
      visibleCourses.length > 0 &&
      !visibleCourses.some((c) => c.id === selectedCourseId)
    ) {
      setSelectedCourseId(visibleCourses[0].id);
      setExpandedModuleCode(visibleCourses[0].modules[0]?.code || "01");
    }
  }, [visibleCourses, selectedCourseId]);

  const inspectedCourse: TrainingCourse = useMemo(
    () =>
      TRAINING_COURSES_2026.find((c) => c.id === selectedCourseId) ||
      TRAINING_COURSES_2026[0],
    [selectedCourseId]
  );

  const progressionLinks = useMemo(
    () => getCourseProgressionLinks(TRAINING_COURSES_2026, inspectedCourse.id),
    [inspectedCourse.id]
  );

  const coursesByStage = useMemo(
    () =>
      TRACK_STAGE_CONFIG.map((stageCfg) => ({
        ...stageCfg,
        items: TRAINING_COURSES_2026.filter((c) => c.category === stageCfg.track),
      })),
    []
  );

  const selectedCareerPath = useMemo(
    () =>
      CAREER_PATH_PROFILES.find((p) => p.id === selectedCareerPathId) ||
      CAREER_PATH_PROFILES[0],
    [selectedCareerPathId]
  );

  const careerPathSummary = useMemo(
    () => computeCareerPathSummary(TRAINING_COURSES_2026, selectedCareerPath.id),
    [selectedCareerPath.id]
  );

  const modalCourseIndex = useMemo(
    () => TRAINING_COURSES_2026.findIndex((c) => c.id === activeModalCourseId),
    [activeModalCourseId]
  );

  const modalCourse: TrainingCourse | null =
    modalCourseIndex >= 0 ? TRAINING_COURSES_2026[modalCourseIndex] : null;
  const prevModalCourse =
    modalCourseIndex > 0 ? TRAINING_COURSES_2026[modalCourseIndex - 1] : null;
  const nextModalCourse =
    modalCourseIndex >= 0 && modalCourseIndex < TRAINING_COURSES_2026.length - 1
      ? TRAINING_COURSES_2026[modalCourseIndex + 1]
      : null;

  const openCourseModal = (courseId: string) => {
    setActiveModalCourseId(courseId);
    setSearchParams({ course: courseId }, { replace: true });
  };

  const closeCourseModal = () => {
    setActiveModalCourseId(null);
    if (searchParams.has("course")) {
      const next = new URLSearchParams(searchParams);
      next.delete("course");
      setSearchParams(next, { replace: true });
    }
  };

  const inspectCourseInWorkbench = (
    courseId: string,
    tab: InspectorTabId = "overview",
    scrollToWorkbench = true
  ) => {
    const targetCourse = TRAINING_COURSES_2026.find((c) => c.id === courseId);
    if (!targetCourse) return;
    if (activeCategory !== "All" && targetCourse.category !== activeCategory) {
      setActiveCategory("All");
    }
    if (searchQuery) {
      setSearchQuery("");
    }
    setCatalogView("workbench");
    setSelectedCourseId(courseId);
    setInspectorTab(tab);
    setExpandedModuleCode(targetCourse.modules[0]?.code || "01");

    if (scrollToWorkbench && workbenchRef.current) {
      requestAnimationFrame(() => {
        workbenchRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  };

  const activeHeroChannel =
    HERO_VIEWPORT_CHANNELS.find((ch) => ch.id === heroChannelId) ||
    HERO_VIEWPORT_CHANNELS[0];

  const trainingChapters = useMemo(
    () => [
      { id: "catalogue-toc", index: "01", label: "4-Track Map" },
      { id: "career-paths", index: "02", label: "Career Planner" },
      { id: "training-competency-cinema", index: "03", label: "Skill Radar" },
      { id: "live-schedule", index: "04", label: "Live Schedule" },
      { id: "course-catalogue", index: "05", label: "Course Workbench" },
      { id: "training-tracks-grid", index: "06", label: "Track Directory" },
      { id: "training-delivery-models", index: "07", label: "Corporate Delivery" },
    ],
    []
  );

  return (
    <div className="bg-white dark:bg-blue-900 min-h-screen transition-colors duration-300">
      <PageScrollRail chapters={trainingChapters} ariaLabel="Training academy chapters" />
      {/* =====================================================================
          BAND 1: ACADEMY HERO OBSERVATORY & LEARN · APPLY · COMMUNICATE METHOD
         ===================================================================== */}
      <section
        ref={heroBandRef}
        className="relative overflow-hidden pt-20 md:pt-28 pb-14 md:pb-20"
      >
        <SectionParallaxBackdrop
          targetRef={heroBandRef}
          variant="topographic"
          testId="training-hero-parallax-backdrop"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 md:space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <SectionHeader
            index="06"
            category="GeoInformatics Training Academy · Official 2026 Curriculum"
            title="Geospatial"
            highlight="Training Academy"
            description="Understand how each GIS, Remote Sensing, SAR, Cloud GEE, and Python automation track connects into a clear, career-ready learning sequence."
          />

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="#live-schedule"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-blue-200 dark:border-blue-800/80 bg-blue-50/80 dark:bg-blue-950/50 hover:border-blue-500 text-blue-700 dark:text-blue-300 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <span>Live Schedule & Seats</span>
            </a>

            <a
              href={TRAINING_CONTACT_INFO.registrationFormUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors shadow-sm"
            >
              <span>Register for Cohort</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <a
              href={TRAINING_CONTACT_INFO.cataloguePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-blue-800 hover:border-blue-500 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors"
            >
              <FileDown className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span>2026 PDF Syllabus</span>
            </a>
          </div>
        </div>

        {/* Clean Split Feature Deck (Media Stage Left + Explanatory Method Right) */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-blue-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Interactive Telemetry Viewport Stage (Zero People · Real Earth Observation & Radar Systems) */}
          <div className="lg:col-span-5 bg-blue-900 flex flex-col gap-1 min-h-[370px] lg:max-h-[485px]">
            <ScrollNadirScanFrame
              label={activeHeroChannel.coords}
              className="relative flex-1 min-h-[225px] bg-blue-900 group"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeHeroChannel.id}
                  initial={{ opacity: 0.35, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.25, scale: 0.985 }}
                  transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full"
                >
                  <img
                    src={activeHeroChannel.src}
                    alt={activeHeroChannel.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                  />
                </motion.div>
              </AnimatePresence>

              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/25 to-slate-950/55 pointer-events-none" />

              {/* Top Interactive Sensor Switcher */}
              <div
                role="tablist"
                aria-label="Academy orbital telemetry preview"
                className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2"
              >
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-blue-900/80 backdrop-blur-md border border-slate-700/80">
                  {HERO_VIEWPORT_CHANNELS.map((ch) => {
                    const active = ch.id === activeHeroChannel.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setHeroChannelId(ch.id)}
                        className={`px-2 py-1 rounded text-[11px] font-mono whitespace-nowrap transition-colors ${
                          active
                            ? "bg-blue-600 text-white font-semibold shadow-sm"
                            : "text-slate-300 hover:text-white"
                        }`}
                      >
                        {ch.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="absolute bottom-3 left-4 right-4 z-10 flex items-center justify-between gap-2 text-xs font-mono">
                <span className="text-cyan-300 truncate">{activeHeroChannel.sensor}</span>
                <span className="text-slate-300 whitespace-nowrap shrink-0">2026 Syllabus</span>
              </div>
            </ScrollNadirScanFrame>

            {/* Bottom Dual Synchronized Geospatial Plates (Nile Orbit + Spaceborne Radar Bus) */}
            <div className="grid grid-cols-2 h-[142px] sm:h-[154px] gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setHeroChannelId("delta")}
                aria-label="Switch primary viewport to Nile Delta Earth Observation"
                className={`relative overflow-hidden group text-left border-t-2 transition-colors ${
                  heroChannelId === "delta"
                    ? "border-cyan-400"
                    : "border-transparent hover:border-blue-500/70"
                }`}
              >
                <ScrollParallaxImage
                  src={TRAINING_CONTACT_INFO.studioMentorshipImage}
                  alt="ISS Orbital Telemetry of Nile River Valley and Mediterranean Delta"
                  panPx={5}
                  className="group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-1.5">
                  <span className="text-xs font-mono text-slate-100 truncate">
                    Nile Valley EO
                  </span>
                  <span className="text-[10px] font-mono text-cyan-300 shrink-0">02</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setHeroChannelId("radar")}
                aria-label="Switch primary viewport to SWOT Ka-Band Radar Scan"
                className={`relative overflow-hidden group text-left border-t-2 transition-colors ${
                  heroChannelId === "radar"
                    ? "border-cyan-400"
                    : "border-transparent hover:border-blue-500/70"
                }`}
              >
                <ScrollParallaxImage
                  src="https://images-assets.nasa.gov/image/PIA25147/PIA25147~medium.jpg"
                  alt="Spaceborne SWOT radar satellite bus and solar telemetry array"
                  panPx={5}
                  className="group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-1.5">
                  <span className="text-xs font-mono text-slate-100 truncate">
                    SWOT SAR Array
                  </span>
                  <span className="text-[10px] font-mono text-cyan-300 shrink-0">03</span>
                </div>
              </button>
            </div>
          </div>

          {/* Right Explanatory Method & Institutional Brief (No Nested Card Boxes) */}
          <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-5 bg-white dark:bg-blue-800">
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                    Academy Standard · Catalogue Page 02
                  </div>
                  <h2 className="mt-1 font-display font-bold text-xl sm:text-2xl text-slate-950 dark:text-white">
                    {TRAINING_CONTACT_INFO.philosophyHeadline}
                  </h2>
                </div>

                {/* Clean Segmented Tab Control */}
                <div
                  role="tablist"
                  aria-label="About GeoInformatics academy sections"
                  className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 self-start shrink-0"
                >
                  {(
                    [
                      { id: "approach", label: "Method" },
                      { id: "services", label: "6 Domains" },
                      { id: "direction", label: "Direction" },
                    ] as const
                  ).map((tab) => {
                    const active = activeAboutTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveAboutTab(tab.id)}
                        className={`relative px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                          active
                            ? "text-white"
                            : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="about-tab-pill"
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                            className="absolute inset-0 rounded-md bg-blue-600 shadow-sm"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clean Typographic Tab Body */}
              <div className="min-h-[120px]">
                <AnimatePresence mode="wait">
                  {activeAboutTab === "approach" && (
                    <motion.div
                      key="about-approach"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.14 }}
                      className="space-y-3 text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                    >
                      <p>{TRAINING_ABOUT_PDF.intro}</p>
                      <p className="text-slate-600 dark:text-slate-300">
                        {TRAINING_ABOUT_PDF.ourTrainingApproach}
                      </p>
                    </motion.div>
                  )}

                  {activeAboutTab === "services" && (
                    <motion.div
                      key="about-services"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.14 }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5"
                    >
                      {TRAINING_ABOUT_PDF.ourServices.map((svc, i) => (
                        <div
                          key={svc.name}
                          className="flex items-start gap-2.5 py-1.5 border-b border-slate-100 dark:border-slate-800/80 text-xs leading-relaxed"
                        >
                          <span className="font-mono font-bold text-blue-600 dark:text-blue-400 shrink-0 tabular-nums">
                            0{i + 1}
                          </span>
                          <div>
                            <span className="font-semibold text-slate-950 dark:text-white">
                              {svc.name}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400"> · </span>
                            <span className="text-slate-600 dark:text-slate-300">
                              {svc.detail}
                            </span>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}

                  {activeAboutTab === "direction" && (
                    <motion.div
                      key="about-direction"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.14 }}
                      className="space-y-3"
                    >
                      <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {TRAINING_ABOUT_PDF.ourDirection}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-medium text-blue-700 dark:text-blue-300">
                          {TRAINING_ABOUT_PDF.learnApplyCommunicate}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono text-slate-500 dark:text-slate-400">
                          <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{TRAINING_CONTACT_INFO.website}</span>
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 3-Step Visual Teaching Cycle (Horizontal Connected Timeline — Zero Boxes) */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-5">
                {TRAINING_CONTACT_INFO.philosophyPillars.map((pillar, idx) => (
                  <div key={pillar.label} className="space-y-1.5">
                    <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                      <PhilosophyPillarGlyph pillarIndex={idx} className="w-4 h-4 shrink-0" />
                      <span className="font-mono text-xs font-bold tabular-nums">
                        0{idx + 1}. {pillar.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {pillar.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Single Clean Campus & Enrollment Reach Strip */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                <span>Dokki Campus · Charles de Gaulle St, Giza</span>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={TRAINING_CONTACT_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{TRAINING_CONTACT_INFO.phone}</span>
                </a>
                <a
                  href={`mailto:${TRAINING_CONTACT_INFO.emailPrimary}`}
                  className="inline-flex items-center gap-1.5 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Admissions Desk</span>
                </a>
              </div>
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 2: INTERACTIVE 4-STAGE CURRICULUM MAP (EXPLANATORY PROGRESSION)
         ===================================================================== */}
      <section
        ref={tocBandRef}
        id="catalogue-toc"
        className="relative overflow-hidden py-12 md:py-16 bg-slate-50 dark:bg-blue-800/40 border-y border-slate-200 dark:border-slate-800/80"
      >
        <SectionParallaxBackdrop
          targetRef={tocBandRef}
          variant="coordinate-wash"
          testId="training-toc-parallax-backdrop"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <SectionHeader
              index="06A"
              category="Curriculum Map · Catalogue Page 03"
              title="How Our 4 Specialized"
              highlight="Tracks Fit Together"
              description="Click any course below to inspect its exact modules, prerequisites, and capstone project in the Interactive Syllabus Explorer."
            />
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
              12 Courses · Pages 05–28 · Select a track step to inspect
            </div>
          </div>

          <ScrollScrubBar targetRef={tocBandRef} className="max-w-sm" />

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {coursesByStage.map((stageGroup) => (
              <div
                key={stageGroup.track}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-4 sm:p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-blue-600 dark:text-blue-400 font-semibold">
                      {stageGroup.stage}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {stageGroup.track}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-950 dark:text-white">
                    {stageGroup.headline}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {stageGroup.purpose}
                  </p>
                </div>

                <div className="space-y-1.5 flex-1">
                  {stageGroup.items.map((course) => {
                    const isSelected = selectedCourseId === course.id;
                    return (
                      <button
                        key={course.id}
                        type="button"
                        onClick={() => inspectCourseInWorkbench(course.id, "overview", true)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-start gap-2.5 group ${
                          isSelected
                            ? "bg-blue-600 text-white shadow-sm"
                            : "hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200"
                        }`}
                      >
                        <CourseTrackGlyph
                          courseId={course.id}
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isSelected ? "text-blue-100" : "text-blue-600 dark:text-blue-400"
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold leading-snug line-clamp-2">
                            {course.number}. {course.title}
                          </div>
                          <div
                            className={`mt-0.5 text-[11px] font-mono flex items-center justify-between gap-2 tabular-nums ${
                              isSelected ? "text-blue-100" : "text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            <span className="truncate">{course.durationLabel}</span>
                            <span className="whitespace-nowrap shrink-0">{course.pdfPage}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 3: DEEP-SLATE INTERACTIVE CAREER PATH ROADMAP (CONTRAST RHYTHM)
         ===================================================================== */}
      <section
        ref={careerBandRef}
        id="career-paths"
        className="relative overflow-hidden py-14 md:py-20 bg-blue-900 text-white border-b border-slate-800"
      >
        <SectionParallaxBackdrop
          targetRef={careerBandRef}
          variant="orbital-grid"
          intensity={0.9}
          testId="training-career-parallax-backdrop"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
            <div className="space-y-3 xl:max-w-xl">
              <SectionHeader
                index="06B"
                category="Career Progression Planner · Catalogue Page 04"
                title="Choose Your Target Role to See the"
                highlight="Exact Course Sequence"
                description="Pick a career destination below to calculate total hours, key tools unlocked, and the step-by-step course order recommended by our senior faculty."
                tone="light"
              />
              <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400">
                <CareerRoleGlyph roleId={selectedCareerPath.id} className="w-4 h-4" />
                <span>Active Track Role · {selectedCareerPath.title}</span>
              </div>
            </div>

            {/* Interactive Career Role Switcher */}
            <div
              role="tablist"
              aria-label="Geospatial career path selector"
              className="inline-flex flex-wrap xl:flex-nowrap items-center gap-1 p-1 rounded-xl bg-blue-800 border border-slate-800 self-start xl:shrink-0"
            >
              {CAREER_PATH_PROFILES.map((profile) => {
                const isSelected = profile.id === selectedCareerPath.id;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedCareerPathId(profile.id)}
                    className={`relative inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      isSelected
                        ? "text-white"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="career-path-indicator"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-blue-600 shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <CareerRoleGlyph roleId={profile.id} className="w-3.5 h-3.5 shrink-0" />
                      <span>{profile.title}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedCareerPath.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4 border-t border-slate-800/80"
            >
              {/* Left Summary & Quantitative Scope */}
              <div className="lg:col-span-4 space-y-5">
                <div className="space-y-2">
                  <div className="text-xs font-mono text-cyan-400">
                    {selectedCareerPath.roleTag}
                  </div>
                  <h3 className="font-display font-bold text-2xl text-white">
                    {selectedCareerPath.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {selectedCareerPath.description}
                  </p>
                </div>

                {/* Clean Tabular Totals (Zero Cards-Within-Cards) */}
                <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-800 font-mono">
                  <div>
                    <div className="text-[11px] text-slate-400">Courses</div>
                    <div className="text-lg font-bold text-white tabular-nums">
                      {careerPathSummary.courses.length} Tracks
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Schedule</div>
                    <div className="text-lg font-bold text-cyan-300 tabular-nums">
                      {careerPathSummary.totalDays > 0
                        ? `${careerPathSummary.totalDays} Days`
                        : "Track-Based"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Lab Hours</div>
                    <div className="text-lg font-bold text-white tabular-nums">
                      {careerPathSummary.totalHours > 0
                        ? `${careerPathSummary.totalHours} Hrs`
                        : "Modular"}
                    </div>
                  </div>
                </div>

                {/* Unboxed Software Stack Line */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono text-slate-400">
                    Core Stack Mastered
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {careerPathSummary.topTools.join(" · ")}
                  </p>
                </div>

                <a
                  href={TRAINING_CONTACT_INFO.registrationFormUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                >
                  <span>Enroll in {selectedCareerPath.title} Track</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>

              {/* Right: Visual Numbered Pipeline Steps */}
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {careerPathSummary.courses.map((course, idx) => (
                  <div
                    key={course.id}
                    className="rounded-xl border border-slate-800 bg-blue-800/90 hover:border-cyan-500/60 p-4 flex flex-col justify-between gap-3 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-cyan-400 font-semibold tabular-nums">
                          Step 0{idx + 1} · Course {course.number}
                        </span>
                        <span className="text-slate-400 tabular-nums">{course.pdfPage}</span>
                      </div>
                      <h4 className="font-display font-semibold text-sm text-white leading-snug">
                        {course.title}
                      </h4>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {course.subtitle}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-[11px] text-slate-300 tabular-nums">
                        {course.durationLabel}
                      </span>
                      <div className="flex items-center gap-2.5 shrink-0 ml-auto">
                        <button
                          type="button"
                          onClick={() =>
                            inspectCourseInWorkbench(course.id, "modules", true)
                          }
                          className="text-cyan-300 hover:underline font-medium whitespace-nowrap"
                        >
                          Modules
                        </button>
                        <button
                          type="button"
                          onClick={() => openCourseModal(course.id)}
                          aria-label={`Open full syllabus sheet for ${course.title}`}
                          className="text-slate-300 hover:text-white shrink-0"
                        >
                          <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* =====================================================================
          BAND 3A: PINNED 6-AXIS SPATIAL CAREER COMPETENCY RADAR SCROLL STAGE
         ===================================================================== */}
      <TrainingRadarStage />

      {/* =====================================================================
          BAND 3B: INTERACTIVE LIVE TRAINING SCHEDULE CALENDAR & SEAT COUNTERS
         ===================================================================== */}
      <TrainingScheduleCalendar
        onInspectCourse={(courseId) => inspectCourseInWorkbench(courseId, "overview", true)}
      />

      {/* =====================================================================
          BAND 4: INTERACTIVE MASTER-DETAIL SYLLABUS WORKBENCH & COMPARISON MATRIX
         ===================================================================== */}
      <section
        id="course-catalogue"
        ref={workbenchRef}
        className="scroll-mt-24 relative overflow-x-clip py-14 md:py-20"
      >
        <SectionParallaxBackdrop
          targetRef={workbenchRef}
          variant="topographic"
          intensity={0.7}
          testId="training-workbench-parallax-backdrop"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Filter Toolbar + View Mode Selector */}
        <div className="space-y-5 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <SectionHeader
              index="06D"
              category="Interactive Syllabus Workbench · Pages 05–28"
              title="Inspect Courses, Modules &"
              highlight="Prerequisites Side by Side"
            />
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
              Showing {visibleCourses.length} of {TRAINING_COURSES_2026.length} courses
            </div>
          </div>

          <ScrollScrubBar targetRef={workbenchRef} className="max-w-xs" />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              {/* Keyword Search */}
              <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ArcGIS, QGIS, Python..."
                aria-label="Search training courses"
                className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-800 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear course search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Category Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-800 border border-slate-200 dark:border-slate-800 max-w-full">
              {TRAINING_CATEGORY_TABS.map((tab) => {
                const isActive = activeCategory === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveCategory(tab)}
                    className={`relative px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="course-category-tab"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-blue-600"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{tab}</span>
                  </button>
                );
              })}
            </div>
            </div>

            {/* Explorer vs Side-by-Side Comparison Matrix Switcher */}
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-800 border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setCatalogView("workbench")}
                aria-pressed={catalogView === "workbench"}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  catalogView === "workbench"
                    ? "bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Syllabus Explorer</span>
              </button>
              <button
                type="button"
                onClick={() => setCatalogView("matrix")}
                aria-pressed={catalogView === "matrix"}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  catalogView === "matrix"
                    ? "bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                }`}
              >
                <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Compare All</span>
              </button>
            </div>
          </div>
        </div>

        {visibleCourses.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-800 p-10 text-center space-y-3">
            <div className="font-display font-semibold text-lg text-slate-950 dark:text-white">
              No matching courses found
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Clear your keyword filter or switch back to All curriculum tracks.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("All");
                setSearchQuery("");
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
            >
              Reset Catalogue Filters
            </button>
          </div>
        ) : catalogView === "matrix" ? (
          /* Clean Side-by-Side Comparison Matrix Table */
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <th className="py-3.5 px-4 font-semibold"># · Course</th>
                    <th className="py-3.5 px-4 font-semibold">Track</th>
                    <th className="py-3.5 px-4 font-semibold">Duration</th>
                    <th className="py-3.5 px-4 font-semibold">Primary Stack</th>
                    <th className="py-3.5 px-4 font-semibold">Prerequisites</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                  {visibleCourses.map((course) => (
                    <tr
                      key={course.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-semibold text-slate-950 dark:text-white">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-blue-600 dark:text-blue-400 tabular-nums">
                            {course.number}
                          </span>
                          <span>{course.title}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {course.category}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-slate-200 whitespace-nowrap tabular-nums">
                        {course.durationLabel}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-xs">
                        {course.tools.slice(0, 3).join(" · ")}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 max-w-xs">
                        {course.prerequisites[0]}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => inspectCourseInWorkbench(course.id, "modules", false)}
                          className="text-blue-600 dark:text-blue-400 font-semibold hover:underline mr-3"
                        >
                          Syllabus
                        </button>
                        <button
                          type="button"
                          onClick={() => openCourseModal(course.id)}
                          className="text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                        >
                          Sheet
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Master-Detail Interactive Syllabus Workbench */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
            {/* Compact Horizontal Switcher on Mobile/Tablet so Detail Workbench appears immediately */}
            <div
              role="region"
              aria-label="Course quick selector"
              className="lg:hidden flex items-stretch gap-2.5 overflow-x-auto pb-2 snap-x"
            >
              {visibleCourses.map((course) => {
                const isSelected = inspectedCourse.id === course.id;
                return (
                  <button
                    key={`mobile-${course.id}`}
                    type="button"
                    onClick={() => inspectCourseInWorkbench(course.id, inspectorTab, false)}
                    className={`snap-start shrink-0 w-56 text-left p-3 rounded-xl border transition-colors flex flex-col justify-between gap-1.5 ${
                      isSelected
                        ? "bg-blue-600 border-blue-600 text-white shadow-sm"
                        : "bg-slate-50 dark:bg-blue-800 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100"
                    }`}
                  >
                    <div
                      className={`text-[11px] font-mono flex items-center justify-between gap-2 ${
                        isSelected ? "text-blue-100" : "text-blue-600 dark:text-blue-400"
                      }`}
                    >
                      <span>{course.number} · {course.category}</span>
                      <span className="tabular-nums">{course.pdfPage}</span>
                    </div>
                    <div className="font-display font-semibold text-xs leading-snug line-clamp-2">
                      {course.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Left Sticky Selector Rail on Desktop */}
            <aside
              aria-label="Course selector list"
              className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-blue-800/60 divide-y divide-slate-200/80 dark:divide-slate-800 overflow-hidden"
            >
              {visibleCourses.map((course) => {
                const isSelected = inspectedCourse.id === course.id;
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => inspectCourseInWorkbench(course.id, inspectorTab, false)}
                    className={`w-full text-left p-3.5 flex items-start gap-3 transition-colors ${
                      isSelected
                        ? "bg-white dark:bg-blue-800 shadow-sm"
                        : "hover:bg-white/70 dark:hover:bg-blue-800/60"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                        isSelected
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "bg-white dark:bg-blue-900 border-slate-200 dark:border-slate-800 text-blue-600 dark:text-blue-400"
                      }`}
                    >
                      <CourseTrackGlyph courseId={course.id} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                        <span
                          className={
                            isSelected
                              ? "text-blue-600 dark:text-cyan-400 font-bold"
                              : "text-slate-500 dark:text-slate-400"
                          }
                        >
                          {course.number} · {course.category}
                        </span>
                        <span className="text-slate-400 tabular-nums">{course.pdfPage}</span>
                      </div>
                      <div className="font-display font-semibold text-sm text-slate-950 dark:text-white leading-snug mt-0.5">
                        {course.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-between gap-2">
                        <span className="truncate tabular-nums">{course.durationLabel}</span>
                        <span className="font-mono text-[10px]">
                          {course.modules.length} Modules
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </aside>

            {/* Right Interactive Course Explanation Dossier */}
            <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden shadow-sm">
              <AnimatePresence mode="wait">
                <motion.div
                  key={inspectedCourse.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                >
                  {/* Visual Cover Header with Optical Scan Line & Spectral Filter Inspector */}
                  <ScrollNadirScanFrame
                    label={`TRACK ${inspectedCourse.number} · ${coverSpectralMode.toUpperCase()}`}
                    className="relative min-h-[260px] sm:min-h-[280px] bg-blue-900 overflow-hidden flex flex-col justify-between"
                  >
                    <motion.div
                      initial={{ scale: 1.07, opacity: 0.7 }}
                      animate={{ scale: 1.01, opacity: 1 }}
                      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0"
                    >
                      <CourseMediaImage
                        course={inspectedCourse}
                        className={`w-full h-full object-cover transition-all duration-500 ${SPECTRAL_FILTER_CLASS[coverSpectralMode]}`}
                      />
                    </motion.div>
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/35 pointer-events-none" />

                    {/* Top Interactive Spectral Contrast Bar */}
                    <div className="relative z-10 px-5 sm:px-7 pt-4 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-cyan-300 bg-blue-900/75 px-2.5 py-1 rounded border border-cyan-500/30">
                        {inspectedCourse.number} · {inspectedCourse.category}
                      </span>

                      <div
                        role="group"
                        aria-label="Course plate spectral preview filter"
                        className="inline-flex items-center gap-1 p-1 rounded-lg bg-blue-900/75 backdrop-blur-md border border-slate-700/80"
                      >
                        {(
                          [
                            { id: "natural", label: "Natural EO" },
                            { id: "contrast", label: "Crisp Relief" },
                            { id: "thermal", label: "False Color" },
                          ] as const
                        ).map((mode) => {
                          const active = coverSpectralMode === mode.id;
                          return (
                            <button
                              key={mode.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setCoverSpectralMode(mode.id)}
                              className={`px-2 py-0.5 rounded text-[11px] font-mono whitespace-nowrap transition-colors ${
                                active
                                  ? "bg-blue-600 text-white"
                                  : "text-slate-300 hover:text-white"
                              }`}
                            >
                              {mode.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="relative z-10 pt-10 pb-5 px-5 sm:px-7 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-sky-300 drop-shadow-sm">
                          <span>{inspectedCourse.trackLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>PDF {inspectedCourse.pdfPage}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{inspectedCourse.durationLabel}</span>
                        </div>
                        <h3 className="font-display font-bold text-xl sm:text-2xl md:text-3xl text-white leading-tight [text-wrap:balance] drop-shadow-sm">
                          {inspectedCourse.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-200">
                          {inspectedCourse.subtitle}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openCourseModal(inspectedCourse.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-800/90 hover:bg-slate-800 border border-white/20 text-xs font-medium text-white whitespace-nowrap transition-colors"
                        >
                          <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Full Dossier</span>
                        </button>
                        <a
                          href={TRAINING_CONTACT_INFO.registrationFormUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap transition-colors"
                        >
                          <span>
                            {inspectedCourse.status === "Coming Soon"
                              ? "Notify Me"
                              : "Enroll Now"}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </ScrollNadirScanFrame>

                  {/* Explanatory Prerequisite -> Current -> Next Track Dependency Strip */}
                  <div className="px-5 sm:px-7 py-3.5 bg-slate-50 dark:bg-blue-900/70 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <GitBranch
                        className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        Path Context:
                      </span>
                      {progressionLinks.prerequisites.length > 0 ? (
                        <>
                          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            Requires:
                          </span>
                          {progressionLinks.prerequisites.map((pre, i) => (
                            <span key={pre.id} className="inline-flex items-center gap-1.5">
                              {i > 0 && <span className="text-slate-400">+</span>}
                              <button
                                type="button"
                                title={pre.title}
                                onClick={() =>
                                  inspectCourseInWorkbench(pre.id, "overview", false)
                                }
                                className="inline-flex items-center gap-1 max-w-[230px] font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 underline-offset-2 hover:underline"
                              >
                                <span className="font-mono text-blue-600 dark:text-cyan-400 shrink-0">
                                  #{pre.number}
                                </span>
                                <span className="truncate">{pre.title}</span>
                              </button>
                            </span>
                          ))}
                        </>
                      ) : (
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                          Entry-Friendly (No Course Prerequisite)
                        </span>
                      )}

                      {progressionLinks.unlocks.length > 0 && (
                        <>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            Unlocks:
                          </span>
                          {progressionLinks.unlocks.slice(0, 3).map((nxt, i) => (
                            <span key={nxt.id} className="inline-flex items-center gap-1.5">
                              {i > 0 && <span className="text-slate-400">/</span>}
                              <button
                                type="button"
                                title={nxt.title}
                                onClick={() =>
                                  inspectCourseInWorkbench(nxt.id, "overview", false)
                                }
                                className="inline-flex items-center gap-1 max-w-[230px] font-medium text-blue-600 dark:text-cyan-400 hover:underline"
                              >
                                <span className="font-mono shrink-0">#{nxt.number}</span>
                                <span className="truncate">{nxt.title}</span>
                              </button>
                            </span>
                          ))}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Interactive Dossier Section Tabs */}
                  <div className="px-5 sm:px-7 pt-5 pb-2 border-b border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                    <div
                      role="tablist"
                      aria-label="Course syllabus sections"
                      className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-900 border border-slate-200 dark:border-slate-800"
                    >
                      {(
                        [
                          { id: "overview", label: "01 · Overview & Outcomes" },
                          {
                            id: "modules",
                            label: `02 · Modules (${inspectedCourse.modules.length})`,
                          },
                          { id: "capstone", label: "03 · Capstone & Registration" },
                        ] as const
                      ).map((tab) => {
                        const active = inspectorTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setInspectorTab(tab.id)}
                            className={`relative px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                              active
                                ? "text-white"
                                : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="inspector-tab-indicator"
                                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                                className="absolute inset-0 rounded-md bg-blue-600 shadow-sm"
                                aria-hidden="true"
                              />
                            )}
                            <span className="relative z-10">{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <a
                      href={TRAINING_CONTACT_INFO.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ask Advisor About Track {inspectedCourse.number}</span>
                    </a>
                  </div>

                  {/* Clean Tab Content (Zero Cramped Nested Micro-Boxes) */}
                  <div className="p-5 sm:p-7 space-y-6">
                    <AnimatePresence mode="wait">
                      {inspectorTab === "overview" && (
                        <motion.div
                          key="tab-overview"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.14 }}
                          className="space-y-6"
                        >
                          <div className="space-y-2.5">
                            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                              {inspectedCourse.about}
                            </p>
                            {inspectedCourse.audienceNote && (
                              <p className="text-xs text-blue-700 dark:text-blue-300 font-medium pt-1">
                                {inspectedCourse.audienceNote}
                              </p>
                            )}
                          </div>

                          {/* Prerequisites & Tools Split */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4 border-y border-slate-200 dark:border-slate-800 text-xs">
                            <div className="space-y-1.5">
                              <div className="inline-flex items-center gap-1.5 font-mono text-slate-500 dark:text-slate-400 font-semibold">
                                <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                                <span>Prerequisites</span>
                              </div>
                              <ul className="space-y-1 text-slate-700 dark:text-slate-200 leading-relaxed">
                                {inspectedCourse.prerequisites.map((req) => (
                                  <li key={req} className="flex items-start gap-2">
                                    <span className="text-blue-600 dark:text-blue-400 font-bold">
                                      ·
                                    </span>
                                    <span>{req}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="space-y-1.5">
                              <div className="inline-flex items-center gap-1.5 font-mono text-slate-500 dark:text-slate-400 font-semibold">
                                <Wrench className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                                <span>Tools &amp; Software Stack</span>
                              </div>
                              <p className="text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                                {inspectedCourse.tools.join(" · ")}
                              </p>
                            </div>
                          </div>

                          {/* Clean Numbered Learning Outcomes */}
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
                                Practical Outcomes Unlocked
                              </span>
                              <button
                                type="button"
                                onClick={() => setInspectorTab("modules")}
                                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                              >
                                <span>Explore All {inspectedCourse.modules.length} Modules</span>
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
                              {inspectedCourse.learningOutcomes.map((outcome, i) => (
                                <li
                                  key={outcome}
                                  className="flex items-start gap-3 py-2 border-b border-slate-100 dark:border-slate-800/80"
                                >
                                  <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 shrink-0 mt-0.5 tabular-nums">
                                    0{i + 1}
                                  </span>
                                  <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                                    {outcome}
                                  </span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        </motion.div>
                      )}

                      {inspectorTab === "modules" && (
                        <motion.div
                          key="tab-modules"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.14 }}
                          className="space-y-3"
                        >
                          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                            <span>
                              Step-by-step syllabus breakdown for Track {inspectedCourse.number}
                            </span>
                            <span className="font-mono tabular-nums">
                              {inspectedCourse.modules.length} Modules
                            </span>
                          </div>

                          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                            {inspectedCourse.modules.map((mod) => {
                              const isExpanded =
                                expandedModuleCode === mod.code ||
                                !mod.subtopics ||
                                mod.subtopics.length === 0;
                              return (
                                <div key={`${mod.code}-${mod.title}`} className="py-3.5 space-y-2">
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-baseline gap-3">
                                      <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 shrink-0 tabular-nums">
                                        Module {mod.code}
                                      </span>
                                      <h4 className="font-display font-semibold text-sm text-slate-950 dark:text-white">
                                        {mod.title}
                                      </h4>
                                    </div>
                                    {mod.subtopics && mod.subtopics.length > 0 && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setExpandedModuleCode(
                                            expandedModuleCode === mod.code ? "" : mod.code
                                          )
                                        }
                                        className="text-xs font-mono text-blue-600 dark:text-blue-400 hover:underline shrink-0"
                                      >
                                        {expandedModuleCode === mod.code
                                          ? "Hide Topics"
                                          : `${mod.subtopics.length} Subtopics`}
                                      </button>
                                    )}
                                  </div>

                                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pl-0 sm:pl-20">
                                    {mod.details}
                                  </p>

                                  {mod.subtopics && mod.subtopics.length > 0 && isExpanded && (
                                    <ul className="pl-0 sm:pl-20 pt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                                      {mod.subtopics.map((topic) => (
                                        <li key={topic} className="flex items-start gap-1.5">
                                          <span className="text-blue-600 dark:text-blue-400 font-bold">
                                            ·
                                          </span>
                                          <span>{topic}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}

                      {inspectorTab === "capstone" && (
                        <motion.div
                          key="tab-capstone"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.14 }}
                          className="space-y-5"
                        >
                          <div className="rounded-xl bg-blue-900 text-slate-100 p-5 sm:p-6 space-y-2.5">
                            <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 font-semibold">
                              <Compass className="w-4 h-4" aria-hidden="true" />
                              <span>Applied Practical Capstone Brief</span>
                            </div>
                            <p className="text-sm text-slate-200 leading-relaxed">
                              {inspectedCourse.practicalProject ||
                                "Participants apply real spatial datasets and engineering QC benchmarks throughout each module to produce portfolio-ready technical deliverables."}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
                              <div className="font-semibold text-slate-950 dark:text-white">
                                Ready to reserve a seat in Track {inspectedCourse.number}?
                              </div>
                              <div>
                                Complete our official registration form or message Dokki Education Desk on WhatsApp ({TRAINING_CONTACT_INFO.phone}).
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                              <a
                                href={TRAINING_CONTACT_INFO.whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-300 dark:border-emerald-800 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:border-emerald-500"
                              >
                                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>WhatsApp Desk</span>
                              </a>
                              <a
                                href={TRAINING_CONTACT_INFO.registrationFormUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                              >
                                <span>Open Registration Form</span>
                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </a>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Scannable Visual Quick-Access Directory Grid */}
        {visibleCourses.length > 0 && catalogView === "workbench" && (
          <div id="training-tracks-grid" className="scroll-mt-24 pt-8 border-t border-slate-200 dark:border-slate-800 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white">
                All Filtered Tracks At a Glance
              </h3>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Click any card to inspect full syllabus or open sheet
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {visibleCourses.map((course, idx) => {
                const isSelected = inspectedCourse.id === course.id;
                return (
                  <InteractiveSpotlightCard
                    key={course.id}
                    as="article"
                    tilt
                    variant={idx % 3 === 0 ? "left" : idx % 3 === 1 ? "scale" : "right"}
                    delay={(idx % 3) * 0.055}
                    showBrackets={true}
                    className={`rounded-xl border overflow-hidden flex flex-col justify-between transition-colors ${
                      isSelected
                        ? "border-blue-600 ring-1 ring-blue-500/40 bg-blue-50/30 dark:bg-blue-950/20"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 hover:border-blue-500/60"
                    }`}
                  >
                    <div>
                      <div className="relative aspect-[16/9] bg-blue-900 overflow-hidden group/thumb">
                        <ScrollParallaxImage
                          src={course.image}
                          alt={`${course.title} — ${course.subtitle}`}
                          panPx={7}
                          className="group-hover/thumb:scale-[1.06] transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent pointer-events-none" />
                        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white pointer-events-none">
                          <div className="min-w-0">
                            <div className="text-[11px] font-mono text-cyan-300">
                              {course.number} · {course.category}
                            </div>
                            <h4 className="font-display font-bold text-sm sm:text-base leading-snug line-clamp-1">
                              {course.title}
                            </h4>
                          </div>
                          <span className="text-[11px] font-mono text-slate-200 whitespace-nowrap shrink-0 tabular-nums">
                            {course.pdfPage}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 space-y-2.5">
                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                          {course.about}
                        </p>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                          {course.durationLabel} · {course.modules.length} Modules
                        </div>
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => inspectCourseInWorkbench(course.id, "modules", true)}
                        className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        <span>Inspect Modules</span>
                        <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => openCourseModal(course.id)}
                        className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                      >
                        <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Full Sheet</span>
                      </button>
                    </div>
                  </InteractiveSpotlightCard>
                );
              })}
            </div>
          </div>
        )}
        </div>
      </section>

      {/* =====================================================================
          BAND 5: INSTITUTIONAL & CORPORATE TRAINING DELIVERY MODELS
         ===================================================================== */}
      <section
        id="training-delivery-models"
        ref={modelsBandRef}
        className="scroll-mt-24 relative overflow-hidden py-12 md:py-16 bg-slate-50 dark:bg-blue-800/40 border-t border-slate-200 dark:border-slate-800/80"
      >
        <SectionParallaxBackdrop
          targetRef={modelsBandRef}
          variant="meridian"
          testId="training-models-parallax-backdrop"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeader
              index="06E"
              category="Corporate & Government Cohorts"
              title="Structured"
              highlight="Delivery Models"
            />
            <Link
              to="/contact?service=Corporate+GIS+Training"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              <span>Request Institutional Proposal</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {TRAINING_TIER_MODELS.map((tier) => (
              <div
                key={tier.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                    <span className="font-semibold">{tier.code}</span>
                    <span className="text-slate-500 dark:text-slate-400 text-right truncate">
                      {tier.subtitle}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-slate-950 dark:text-white leading-snug">
                    {tier.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {tier.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                    Audience · {tier.audience}
                  </div>
                  <ul className="space-y-1.5">
                    {tier.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200"
                      >
                        <Check
                          className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          FULL SYLLABUS FOCUS DOSSIER MODAL (WITH PREV / NEXT TRACK NAVIGATION)
         ===================================================================== */}
      <ModalPortal isOpen={Boolean(modalCourse)} onClose={closeCourseModal}>
        {modalCourse && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-modal-title"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-xl bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl max-h-[calc(100vh-3rem)] flex flex-col"
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 shrink-0 bg-white dark:bg-blue-800">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                  <CourseTrackGlyph courseId={modalCourse.id} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                    {modalCourse.trackLabel} · {modalCourse.category} · {modalCourse.durationLabel} ·{" "}
                    {modalCourse.pdfPage}
                  </div>
                  <h3
                    id="course-modal-title"
                    className="font-display font-bold text-xl sm:text-2xl text-slate-950 dark:text-white mt-0.5"
                  >
                    {modalCourse.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {modalCourse.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={!prevModalCourse}
                  onClick={() => prevModalCourse && openCourseModal(prevModalCourse.id)}
                  aria-label="Previous course"
                  className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-800 inline-flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-35 hover:border-blue-500"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={!nextModalCourse}
                  onClick={() => nextModalCourse && openCourseModal(nextModalCourse.id)}
                  aria-label="Next course"
                  className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-800 inline-flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-35 hover:border-blue-500"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={closeCourseModal}
                  aria-label="Close syllabus"
                  className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-800 inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-blue-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 md:p-8 overflow-y-auto flex-1 min-h-0 space-y-7">
              <ScrollNadirScanFrame
                label={`TRACK ${modalCourse.number} · ${modalCourse.pdfPage}`}
                className="relative aspect-[21/8] rounded-xl overflow-hidden bg-blue-900 border border-slate-200 dark:border-slate-800"
              >
                <CourseMediaImage
                  course={modalCourse}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent pointer-events-none" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs font-mono text-cyan-300">
                  <span>{modalCourse.trackLabel}</span>
                  <span className="text-slate-200 tabular-nums">{modalCourse.durationLabel}</span>
                </div>
              </ScrollNadirScanFrame>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-slate-200 dark:border-slate-800 text-xs">
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      Duration
                    </div>
                    <div className="font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                      {modalCourse.durationLabel}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Wrench className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      Tools &amp; Stack
                    </div>
                    <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                      {modalCourse.tools.join(" · ")}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      Prerequisites
                    </div>
                    <div className="text-slate-700 dark:text-slate-200 mt-0.5">
                      {modalCourse.prerequisites.join(" · ")}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <h4 className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
                  About This Course
                </h4>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {modalCourse.about}
                </p>
                {modalCourse.audienceNote && (
                  <p className="text-xs text-blue-700 dark:text-blue-300 font-medium">
                    {modalCourse.audienceNote}
                  </p>
                )}
              </div>

              <div className="space-y-2.5">
                <h4 className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
                  Learning Outcomes
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5">
                  {modalCourse.learningOutcomes.map((outcome, i) => (
                    <div
                      key={outcome}
                      className="flex items-start gap-2.5 py-2 border-b border-slate-100 dark:border-slate-800/80"
                    >
                      <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 shrink-0 tabular-nums">
                        0{i + 1}
                      </span>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {outcome}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Course Content &amp; Modules</span>
                </h4>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                  {modalCourse.modules.map((mod) => (
                    <div key={`${mod.code}-${mod.title}`} className="py-3 space-y-1.5">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 shrink-0 tabular-nums">
                          {mod.code}
                        </span>
                        <h5 className="font-display font-semibold text-sm text-slate-950 dark:text-white">
                          {mod.title}
                        </h5>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6">
                        {mod.details}
                      </p>
                      {mod.subtopics && mod.subtopics.length > 0 && (
                        <ul className="pl-6 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                          {mod.subtopics.map((topic) => (
                            <li key={topic} className="flex items-start gap-1.5">
                              <span className="text-blue-600 dark:text-blue-400">·</span>
                              <span>{topic}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {modalCourse.practicalProject && (
                <div className="p-5 rounded-xl bg-blue-900 text-white space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400">
                    <CourseTrackGlyph courseId={modalCourse.id} className="w-4 h-4" />
                    <span>Suggested Practical Project</span>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {modalCourse.practicalProject}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-slate-50 dark:bg-blue-900">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={closeCourseModal}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Close
                </button>
                <a
                  href={TRAINING_CONTACT_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-blue-800 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:border-emerald-500"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>WhatsApp ({TRAINING_CONTACT_INFO.phone})</span>
                </a>
              </div>

              <a
                href={TRAINING_CONTACT_INFO.registrationFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm"
              >
                <span>
                  {modalCourse.status === "Coming Soon"
                    ? "Pre-Register Interest (Google Form)"
                    : "Register for This Course"}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        )}
      </ModalPortal>
    </div>
  );
}
