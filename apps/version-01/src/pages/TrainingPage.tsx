import { imageUrl } from "../utils/imageUrl";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  FileDown,
  Globe,
  Layers,
  Mail,
  MapPin,
  Maximize2,
  MessageCircle,
  Search,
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
  getCoursesForCareerPath,
} from "../data/coursesData";
import { TRAINING_TIER_MODELS } from "../data/solutionsData";
import { SectionHeader } from "../components/ScrollPrimitives";
import ModalPortal from "../components/ModalPortal";
import {
  CareerRoleGlyph,
  CourseTrackGlyph,
  PhilosophyPillarGlyph,
} from "../components/AcademyIcons";

type AboutTabId = "approach" | "services" | "direction";

const TOC_TRACK_ORDER: TrainingCourse["category"][] = [
  "GIS",
  "Remote Sensing",
  "Web & Automation",
  "Specialist Courses",
];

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
        <span className="mt-2 text-[11px] font-mono uppercase tracking-wider text-slate-300">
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
  const [activeAboutTab, setActiveAboutTab] = useState<AboutTabId>("approach");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandAllModules, setExpandAllModules] = useState<boolean>(true);
  const [collapsedCourseIds, setCollapsedCourseIds] = useState<Record<string, boolean>>({});
  const [highlightedCourseId, setHighlightedCourseId] = useState<string | null>(null);
  const [selectedCareerPathId, setSelectedCareerPathId] =
    useState<CareerPathProfile["id"]>("gis-specialist");
  const [activeCourseId, setActiveCourseId] = useState<string | null>(() => {
    const paramId = searchParams.get("course");
    return TRAINING_COURSES_2026.some((c) => c.id === paramId) ? paramId : null;
  });

  useEffect(() => {
    const paramId = searchParams.get("course");
    if (paramId && TRAINING_COURSES_2026.some((c) => c.id === paramId)) {
      setActiveCourseId(paramId);
    }
  }, [searchParams]);

  const openCourseModal = (courseId: string) => {
    setActiveCourseId(courseId);
    setSearchParams({ course: courseId }, { replace: true });
  };

  const closeCourseModal = () => {
    setActiveCourseId(null);
    if (searchParams.has("course")) {
      const next = new URLSearchParams(searchParams);
      next.delete("course");
      setSearchParams(next, { replace: true });
    }
  };

  const jumpToCourseCard = (courseId: string) => {
    setActiveCategory("All");
    setSearchQuery("");
    setCollapsedCourseIds((prev) => ({ ...prev, [courseId]: false }));
    setHighlightedCourseId(courseId);
    requestAnimationFrame(() => {
      const target = document.getElementById(`course-${courseId}`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
    window.setTimeout(() => {
      setHighlightedCourseId((current) => (current === courseId ? null : current));
    }, 2400);
  };

  const toggleCourseModules = (courseId: string) => {
    const currentlyExpanded = isCourseModulesExpanded(courseId);
    setCollapsedCourseIds((prev) => ({
      ...prev,
      [courseId]: currentlyExpanded,
    }));
  };

  const isCourseModulesExpanded = (courseId: string) => {
    if (courseId in collapsedCourseIds) {
      return !collapsedCourseIds[courseId];
    }
    return expandAllModules;
  };

  const handleGlobalExpandToggle = () => {
    const next = !expandAllModules;
    setExpandAllModules(next);
    setCollapsedCourseIds({});
  };

  const visibleCourses = useMemo(
    () => filterTrainingCourses(TRAINING_COURSES_2026, activeCategory, searchQuery),
    [activeCategory, searchQuery]
  );

  const coursesByTrack = useMemo(
    () =>
      TOC_TRACK_ORDER.map((track) => ({
        track,
        items: TRAINING_COURSES_2026.filter((c) => c.category === track),
      })),
    []
  );

  const selectedCareerPath = useMemo(
    () =>
      CAREER_PATH_PROFILES.find((p) => p.id === selectedCareerPathId) || CAREER_PATH_PROFILES[0],
    [selectedCareerPathId]
  );

  const careerPathCourses = useMemo(
    () => getCoursesForCareerPath(TRAINING_COURSES_2026, selectedCareerPath.id),
    [selectedCareerPath.id]
  );

  const activeCourseIndex = useMemo(
    () => TRAINING_COURSES_2026.findIndex((c) => c.id === activeCourseId),
    [activeCourseId]
  );

  const activeCourse: TrainingCourse | null =
    activeCourseIndex >= 0 ? TRAINING_COURSES_2026[activeCourseIndex] : null;

  const prevCourse =
    activeCourseIndex > 0 ? TRAINING_COURSES_2026[activeCourseIndex - 1] : null;
  const nextCourse =
    activeCourseIndex >= 0 && activeCourseIndex < TRAINING_COURSES_2026.length - 1
      ? TRAINING_COURSES_2026[activeCourseIndex + 1]
      : null;

  return (
    <section className="pt-20 md:pt-32 pb-16 md:pb-24 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 md:space-y-16">
        {/* 1. Academy Observatory Header + Full PDF Page 2 About Deck */}
        <div className="space-y-5 sm:space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
            <SectionHeader
              index="06"
              category="GeoInformatics Training Academy · Official 2026 Catalogue"
              title="Geospatial"
              highlight="Training Tracks"
              description="Knowledge grounded in practical experience. Explore the complete 2026 GeoInformatics curriculum — philosophy, career sequences, hands-on tooling, and every module directly from our official academy syllabus."
            />

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
              <a
                href={TRAINING_CONTACT_INFO.registrationFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-medium whitespace-nowrap transition-colors shadow-sm"
              >
                <CourseTrackGlyph courseId="gis-core-techniques" className="w-4 h-4" />
                <span>Register for a Course</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href={TRAINING_CONTACT_INFO.cataloguePdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors"
              >
                <FileDown className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>Download 2026 PDF</span>
              </a>
            </div>
          </div>

          {/* Observatory Asymmetric Visual Deck + Page 2 Interactive About GeoInformatics */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-sm">
            {/* Left Media Mosaic: Real ISS Earth Observation + Studio Mentorship + Classroom Lab */}
            <div className="lg:col-span-5 bg-slate-950 grid grid-cols-2 grid-rows-2 gap-1 min-h-[220px] sm:min-h-[300px] lg:min-h-[340px]">
              <div className="col-span-2 relative overflow-hidden group">
                <img
                  src={TRAINING_CONTACT_INFO.heroEarthImage}
                  alt="ISS orbital view over Egypt, the Nile Delta, and the Eastern Mediterranean coast"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="text-cyan-300 font-semibold">
                    Orbital Perspective · Earth Observation &amp; GIS
                  </span>
                  <span className="text-slate-300 whitespace-nowrap">2026 Track</span>
                </div>
              </div>

              <div className="relative overflow-hidden group">
                <img
                  src={TRAINING_CONTACT_INFO.studioMentorshipImage}
                  alt="GeoInformatics engineering instructors collaborating around an interactive satellite map table"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                <span className="absolute bottom-2.5 left-3 text-[11px] font-mono text-blue-200">
                  Practitioner Mentorship
                </span>
              </div>

              <div className="relative overflow-hidden group">
                <img
                  src={imageUrl("geo_training_lab_1796547608722.jpg")}
                  alt="GeoInformatics Dokki dual-monitor GIS training classroom"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                <span className="absolute bottom-2.5 left-3 text-[11px] font-mono text-blue-200">
                  Dokki Workstation Lab
                </span>
              </div>
            </div>

            {/* Right Column: Official PDF Page 2 Content + Interactive Pillar/Service Tabs + Contact */}
            <div className="lg:col-span-7 p-4 md:p-8 flex flex-col justify-between gap-4 sm:gap-6">
              <div className="space-y-4 sm:space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      About GeoInformatics · Catalogue Page 02
                    </div>
                    <h2 className="mt-1 font-display font-bold text-2xl text-slate-950 dark:text-white">
                      {TRAINING_CONTACT_INFO.philosophyHeadline}
                    </h2>
                  </div>

                  {/* Interactive 3-Tab Switcher for All PDF Page 2 Content */}
                  <div
                    role="tablist"
                    aria-label="About GeoInformatics academy sections"
                    className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 self-start shrink-0"
                  >
                    {(
                      [
                        { id: "approach", label: "01 · Approach" },
                        { id: "services", label: "02 · Services" },
                        { id: "direction", label: "03 · Direction" },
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

                {/* Animated PDF Page 2 Deck */}
                <div className="min-h-[178px]">
                  <AnimatePresence mode="wait">
                    {activeAboutTab === "approach" && (
                      <motion.div
                        key="about-approach"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.14 }}
                        className="space-y-4"
                      >
                        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                          {TRAINING_ABOUT_PDF.intro}
                        </p>
                        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 space-y-1.5">
                          <div className="text-[11px] font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-semibold">
                            Our Training Approach
                          </div>
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {TRAINING_ABOUT_PDF.ourTrainingApproach}
                          </p>
                        </div>
                      </motion.div>
                    )}

                    {activeAboutTab === "services" && (
                      <motion.div
                        key="about-services"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.14 }}
                        className="space-y-2.5"
                      >
                        <div className="text-[11px] font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-semibold">
                          Our Services · Core Engineering Domains
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {TRAINING_ABOUT_PDF.ourServices.map((svc, i) => (
                            <div
                              key={svc.name}
                              className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 flex items-start gap-2.5"
                            >
                              <span className="font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400 mt-0.5 shrink-0">
                                0{i + 1}
                              </span>
                              <div className="text-xs leading-relaxed">
                                <span className="font-semibold text-slate-950 dark:text-white">
                                  {svc.name}:
                                </span>{" "}
                                <span className="text-slate-600 dark:text-slate-300">
                                  {svc.detail}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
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
                        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 space-y-1.5">
                          <div className="text-[11px] font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-semibold">
                            Our Direction
                          </div>
                          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                            {TRAINING_ABOUT_PDF.ourDirection}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-lg border border-blue-200/70 dark:border-blue-900/50 bg-blue-50/60 dark:bg-blue-950/30 text-xs">
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            {TRAINING_ABOUT_PDF.learnApplyCommunicate}
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-mono text-blue-700 dark:text-blue-300">
                            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{TRAINING_CONTACT_INFO.website}</span>
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Learn · Apply · Communicate 3-Pillar Cards with Custom Vector Glyphs */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
                  {TRAINING_CONTACT_INFO.philosophyPillars.map((pillar, idx) => (
                    <div
                      key={pillar.label}
                      className={`p-3 sm:p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/75 flex flex-col gap-1.5 sm:gap-2 hover:border-blue-500/60 transition-colors ${
                        idx === TRAINING_CONTACT_INFO.philosophyPillars.length - 1
                          ? "col-span-2 sm:col-span-1"
                          : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-blue-600 dark:text-blue-400">
                        <span className="text-[11px] sm:text-xs font-mono font-semibold">
                          0{idx + 1} · {pillar.label}
                        </span>
                        <PhilosophyPillarGlyph pillarIndex={idx} className="w-4 h-4 shrink-0" />
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {pillar.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Official Enrollment Desk & Dokki Location Strip */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="font-mono font-semibold text-slate-900 dark:text-white">
                      Dokki Training Center
                    </div>
                    <div className="text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {TRAINING_CONTACT_INFO.address}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MessageCircle
                    className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="font-mono font-semibold text-slate-900 dark:text-white">
                      Academy WhatsApp &amp; Desk
                    </div>
                    <a
                      href={TRAINING_CONTACT_INFO.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-0.5 font-mono text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {TRAINING_CONTACT_INFO.phone}
                    </a>
                    <div className="text-slate-500 dark:text-slate-400">
                      Education Desk · {TRAINING_CONTACT_INFO.officeHours}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Mail
                    className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="font-mono font-semibold text-slate-900 dark:text-white">
                      Admissions &amp; Corporate Desk
                    </div>
                    <a
                      href={`mailto:${TRAINING_CONTACT_INFO.emailPrimary}`}
                      className="block mt-0.5 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 truncate"
                    >
                      {TRAINING_CONTACT_INFO.emailPrimary}
                    </a>
                    <a
                      href={`mailto:${TRAINING_CONTACT_INFO.emailHr}`}
                      className="block text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 truncate"
                    >
                      {TRAINING_CONTACT_INFO.emailHr}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Interactive PDF Page 3 Table of Contents Matrix ("Choose your next step.") */}
        <div
          id="catalogue-toc"
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-8 space-y-4 sm:space-y-6"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 pb-4 sm:pb-5 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Table of Contents · Catalogue Page 03
              </div>
              <h2 className="mt-1 font-display font-bold text-xl sm:text-2xl text-slate-950 dark:text-white">
                Choose Your Next Step
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl">
              Select any course from the structured 2026 index to jump directly to its full syllabus, module breakdown, and practical capstone brief below.
            </p>
          </div>

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-5">
            {coursesByTrack.map(({ track, items }) => (
              <div
                key={track}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/60 p-2.5 sm:p-4 flex flex-col gap-2 sm:gap-3"
              >
                <div className="pb-2 sm:pb-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-1.5 sm:gap-2">
                  <span className="font-display font-bold text-xs sm:text-sm text-slate-950 dark:text-white truncate">
                    {track}
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-mono text-blue-600 dark:text-blue-400 shrink-0">
                    {items[0]?.pdfPage}–{items[items.length - 1]?.pdfPage.replace("p. ", "")}
                  </span>
                </div>

                <div className="space-y-1.5 sm:space-y-2 flex-1">
                  {items.map((course) => (
                    <button
                      key={course.id}
                      type="button"
                      onClick={() => jumpToCourseCard(course.id)}
                      className="w-full text-left p-1.5 sm:p-2.5 rounded-lg border border-transparent hover:border-blue-500/50 hover:bg-white dark:hover:bg-slate-900 transition-all group flex items-start gap-2 sm:gap-2.5"
                    >
                      <div className="hidden sm:flex w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200/70 dark:border-blue-800/50 text-blue-600 dark:text-blue-400 items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        <CourseTrackGlyph courseId={course.id} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px] font-mono">
                          <span className="text-blue-600 dark:text-blue-400 font-semibold">
                            {course.number}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                            {course.pdfPage}
                          </span>
                        </div>
                        <div className="text-[11px] sm:text-xs font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug mt-0.5 line-clamp-2 sm:line-clamp-none">
                          {course.title}
                        </div>
                        <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center justify-between gap-1.5">
                          <span className="truncate">{course.durationLabel}</span>
                          <ArrowDown
                            className="w-3 h-3 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Animated Interactive "Find Your Career Path" Role Recommender (PDF Page 4) */}
        <div
          id="career-paths"
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-8"
        >
          <div className="flex flex-col gap-5 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  <CareerRoleGlyph roleId={selectedCareerPath.id} className="w-4 h-4" />
                  <span>Career Role Roadmap · Catalogue Page 04</span>
                </div>
                <h2 className="mt-1 font-display font-bold text-2xl text-slate-950 dark:text-white">
                  Find Your Career Path
                </h2>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl">
                Choose a target geospatial profession to reveal the exact ordered progression of Academy tracks built for that role.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Geospatial career path selector"
              className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 self-start"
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
                    className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                      isSelected
                        ? "text-white"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="career-path-indicator"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-blue-600 shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <CareerRoleGlyph roleId={profile.id} className="w-3.5 h-3.5" />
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
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.14 }}
              className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              <div className="lg:col-span-4 space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  <CareerRoleGlyph roleId={selectedCareerPath.id} className="w-4 h-4" />
                  <span>{selectedCareerPath.roleTag}</span>
                </div>
                <h3 className="font-display font-bold text-xl text-slate-950 dark:text-white">
                  {selectedCareerPath.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedCareerPath.description}
                </p>
                <div className="pt-2">
                  <a
                    href={TRAINING_CONTACT_INFO.registrationFormUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <span>Enroll in {selectedCareerPath.title} Track</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-8 grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
                {careerPathCourses.map((course, idx) => (
                  <div
                    key={course.id}
                    className="p-2.5 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/70 hover:border-blue-500/70 hover:bg-white dark:hover:bg-slate-900 transition-colors flex flex-col justify-between gap-2 sm:gap-3 group"
                  >
                    <div className="space-y-1.5 sm:space-y-2">
                      <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px] font-mono">
                        <span className="text-blue-600 dark:text-blue-400 font-semibold inline-flex items-center gap-1 sm:gap-1.5 truncate">
                          <CourseTrackGlyph courseId={course.id} className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                          <span className="truncate">Step 0{idx + 1} · {course.number}</span>
                        </span>
                        <span className="hidden sm:inline text-slate-500 dark:text-slate-400 truncate">
                          {course.pdfPage}
                        </span>
                      </div>
                      <div className="font-display font-semibold text-xs sm:text-sm text-slate-950 dark:text-white leading-snug line-clamp-2">
                        {course.title}
                      </div>
                      <div className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                        {course.status === "Coming Soon" ? "Coming Soon" : course.durationLabel}
                      </div>
                    </div>
                    <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-1.5 sm:gap-2">
                      <button
                        type="button"
                        onClick={() => jumpToCourseCard(course.id)}
                        className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                      >
                        <span className="sm:hidden">Syllabus</span>
                        <span className="hidden sm:inline">Go to Syllabus</span>
                        <ArrowDown className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openCourseModal(course.id)}
                        aria-label={`Open full screen focus view for ${course.title}`}
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
                      >
                        <Maximize2 className="w-3 h-3" aria-hidden="true" />
                        <span className="hidden sm:inline">Focus</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 4. Full Inline 2026 Course Directory (Every PDF Outcome, Module, Subtopic & Practical Project Visible Directly) */}
        <div id="course-catalogue" className="space-y-8">
          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Complete Course Directory · Pages 05–28
              </div>
              <h2 className="mt-1 font-display font-bold text-2xl md:text-3xl text-slate-950 dark:text-white">
                Complete Syllabi, Outcomes &amp; Practical Projects
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Search Box */}
              <div className="relative w-full sm:w-64">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ArcGIS Pro, QGIS, SAR..."
                  aria-label="Search training courses"
                  className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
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

              {/* Category Tabs (Zero Limiting Counts) */}
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-w-full">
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
                          : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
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

              {/* Master Syllabus Toggle */}
              <button
                type="button"
                onClick={handleGlobalExpandToggle}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500 text-xs font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap transition-colors"
              >
                {expandAllModules ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>Compact Cards</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>Expand All Syllabi</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {visibleCourses.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
              <div className="font-display font-semibold text-lg text-slate-950 dark:text-white">
                No matching courses found
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Try clearing your search keyword or switching back to all curriculum tracks.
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
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-7 items-start">
              {visibleCourses.map((course, idx) => {
                const isModulesExpanded = isCourseModulesExpanded(course.id);
                const isHighlighted = highlightedCourseId === course.id;

                return (
                  <motion.article
                    key={course.id}
                    id={`course-${course.id}`}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.05 }}
                    transition={{ duration: 0.28, delay: Math.min(idx * 0.03, 0.2) }}
                    className={`scroll-mt-24 sm:scroll-mt-28 rounded-2xl border bg-white dark:bg-slate-900 overflow-hidden flex flex-col geo-card-surface transition-all duration-300 group ${
                      isHighlighted
                        ? "border-blue-600 ring-2 ring-blue-500/40 shadow-lg"
                        : "border-slate-200 dark:border-slate-800 hover:border-blue-500/60 hover:shadow-md"
                    }`}
                  >
                    {/* Visual Media Band with Verified Imagery & Bespoke Vector Glyph */}
                    <div className="relative aspect-[16/9] bg-slate-900 overflow-hidden">
                      <CourseMediaImage
                        course={course}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/35 to-slate-950/15" />

                      {/* Top Overlay Telemetry Row */}
                      <div className="absolute top-3 left-3 right-3 sm:top-3.5 sm:left-4 sm:right-4 flex items-center justify-between gap-2">
                        <div className="min-w-0 inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/75 backdrop-blur-sm border border-white/15 text-blue-300">
                          <CourseTrackGlyph courseId={course.id} className="w-4 h-4 shrink-0" />
                          <span className="text-[11px] font-mono font-semibold truncate">
                            {course.trackLabel}
                          </span>
                        </div>
                        <span className="px-2.5 py-1 rounded-md bg-slate-950/75 backdrop-blur-sm border border-white/15 text-[11px] font-mono text-slate-200 whitespace-nowrap shrink-0">
                          PDF {course.pdfPage}
                        </span>
                      </div>

                      {/* Bottom Overlay Metadata Row */}
                      <div className="absolute bottom-3 left-3 right-3 sm:bottom-3.5 sm:left-4 sm:right-4 flex flex-wrap sm:flex-nowrap items-end justify-between gap-2 sm:gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-mono text-cyan-300 uppercase tracking-wider">
                            {course.category}
                          </div>
                          <h3 className="font-display font-bold text-base sm:text-xl text-white leading-snug mt-0.5">
                            {course.title}
                          </h3>
                        </div>
                        <span
                          className={`text-[11px] sm:text-xs font-mono whitespace-nowrap shrink-0 px-2.5 py-1 rounded-md bg-slate-950/80 border border-white/15 ${
                            course.status === "Coming Soon"
                              ? "text-amber-300 font-semibold"
                              : "text-slate-100"
                          }`}
                        >
                          {course.durationLabel}
                        </span>
                      </div>
                    </div>

                    {/* Full PDF Content Body */}
                    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6 flex-1 flex flex-col justify-between">
                      <div className="space-y-5">
                        {/* Subtitle & Complete About Paragraph */}
                        <div className="space-y-2">
                          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                            {course.subtitle}
                          </p>
                          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                            {course.about}
                          </p>
                          {course.audienceNote && (
                            <div className="p-3 rounded-lg border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/35 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                              {course.audienceNote}
                            </div>
                          )}
                        </div>

                        {/* Complete Prerequisites & Tools & Stack */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 text-xs">
                          <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 font-mono uppercase text-[10px] tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                              <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                              <span>Prerequisites</span>
                            </div>
                            <ul className="space-y-1 text-slate-700 dark:text-slate-200 leading-relaxed">
                              {course.prerequisites.map((req) => (
                                <li key={req} className="flex items-start gap-1.5">
                                  <span className="text-blue-600 dark:text-blue-400 font-bold">·</span>
                                  <span>{req}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 font-mono uppercase text-[10px] tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
                              <Wrench className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                              <span>Tools &amp; Stack</span>
                            </div>
                            <p className="text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                              {course.tools.join(" · ")}
                            </p>
                          </div>
                        </div>

                        {/* Complete Numbered Learning Outcomes */}
                        <div className="space-y-2.5">
                          <div className="text-[11px] font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-semibold">
                            Learning Outcomes
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {course.learningOutcomes.map((outcome, i) => (
                              <div
                                key={outcome}
                                className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-200/80 dark:border-slate-800/90 bg-slate-50/60 dark:bg-slate-950/40"
                              >
                                <span className="font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400 shrink-0 mt-0.5">
                                  0{i + 1}
                                </span>
                                <span className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                                  {outcome}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Interactive Course Content & Modules Accordion */}
                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                          <button
                            type="button"
                            onClick={() => toggleCourseModules(course.id)}
                            aria-expanded={isModulesExpanded}
                            className="w-full px-4 py-3 bg-slate-100/80 dark:bg-slate-950/80 hover:bg-slate-100 dark:hover:bg-slate-950 flex items-center justify-between gap-3 text-left transition-colors"
                          >
                            <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-blue-700 dark:text-blue-400 font-semibold">
                              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Course Content &amp; Modules</span>
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                              <span>{isModulesExpanded ? "Hide Modules" : "Show Modules"}</span>
                              {isModulesExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </span>
                          </button>

                          <AnimatePresence initial={false}>
                            {isModulesExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.24, ease: "easeOut" }}
                                className="overflow-hidden"
                              >
                                <div className="p-4 bg-white dark:bg-slate-900 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-200 dark:border-slate-800">
                                  {course.modules.map((mod) => (
                                    <div
                                      key={`${mod.code}-${mod.title}`}
                                      className="p-3 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/70 space-y-1.5"
                                    >
                                      <div className="flex items-baseline gap-2">
                                        <span className="font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400 shrink-0">
                                          {mod.code}
                                        </span>
                                        <h4 className="font-display font-semibold text-xs text-slate-950 dark:text-white leading-snug">
                                          {mod.title}
                                        </h4>
                                      </div>
                                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                                        {mod.details}
                                      </p>
                                      {mod.subtopics && mod.subtopics.length > 0 && (
                                        <ul className="pt-1.5 mt-1 border-t border-slate-200/80 dark:border-slate-800 space-y-1">
                                          {mod.subtopics.map((topic) => (
                                            <li
                                              key={topic}
                                              className="flex items-start gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 leading-snug"
                                            >
                                              <span className="text-blue-600 dark:text-blue-400 mt-0.5 shrink-0">
                                                ·
                                              </span>
                                              <span>{topic}</span>
                                            </li>
                                          ))}
                                        </ul>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        {/* Suggested Practical Project */}
                        {course.practicalProject && (
                          <div className="p-4 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 space-y-1.5">
                            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-cyan-400 font-semibold">
                              <CourseTrackGlyph courseId={course.id} className="w-3.5 h-3.5" />
                              <span>Suggested Practical Project</span>
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed">
                              {course.practicalProject}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Card Footer Actions */}
                      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            aria-label={`Inspect focus syllabus for ${course.title}`}
                            onClick={() => openCourseModal(course.id)}
                            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                          >
                            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Focus View</span>
                          </button>

                          <a
                            href={TRAINING_CONTACT_INFO.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                          >
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Ask on WhatsApp</span>
                          </a>
                        </div>

                        <a
                          href={TRAINING_CONTACT_INFO.registrationFormUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap transition-colors"
                        >
                          <span>
                            {course.status === "Coming Soon" ? "Notify Me" : "Enroll Now"}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>

        {/* 5. Corporate & Institutional Delivery Tiers */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Corporate &amp; Government Cohorts
              </div>
              <h2 className="mt-1 font-display font-bold text-2xl text-slate-950 dark:text-white">
                Structured Delivery Models
              </h2>
            </div>
            <Link
              to="/contact?service=Corporate+GIS+Training"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              <span>Request Institutional Proposal</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-5">
            {TRAINING_TIER_MODELS.map((tier, idx) => (
              <div
                key={tier.id}
                className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-6 flex flex-col justify-between gap-2.5 sm:gap-4 ${
                  idx === TRAINING_TIER_MODELS.length - 1 ? "col-span-2 md:col-span-1" : ""
                }`}
              >
                <div className="space-y-1.5 sm:space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[10px] sm:text-xs font-mono text-blue-600 dark:text-blue-400">
                    <span className="whitespace-nowrap shrink-0 font-semibold">{tier.code}</span>
                    <span className="text-slate-500 dark:text-slate-400 text-right truncate">
                      {tier.subtitle}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-xs sm:text-lg text-slate-950 dark:text-white leading-snug">
                    {tier.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 sm:line-clamp-none">
                    {tier.description}
                  </p>
                </div>
                <div className="pt-2.5 sm:pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5 sm:space-y-2">
                  <div className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                    Audience · {tier.audience}
                  </div>
                  <ul className="space-y-1">
                    {tier.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-start gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-slate-700 dark:text-slate-200"
                      >
                        <Check
                          className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5"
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
      </div>

      {/* Course Syllabus Focus Dossier Modal */}
      <ModalPortal isOpen={Boolean(activeCourse)} onClose={closeCourseModal}>
        {activeCourse && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-modal-title"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl max-h-[calc(100vh-3rem)] flex flex-col"
          >
            {/* Sticky Header */}
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 shrink-0 bg-white dark:bg-slate-900">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                  <CourseTrackGlyph courseId={activeCourse.id} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                    {activeCourse.trackLabel} · {activeCourse.category} · {activeCourse.durationLabel} ·{" "}
                    {activeCourse.pdfPage}
                  </div>
                  <h3
                    id="course-modal-title"
                    className="font-display font-bold text-xl sm:text-2xl text-slate-950 dark:text-white mt-0.5"
                  >
                    {activeCourse.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {activeCourse.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={!prevCourse}
                  onClick={() => prevCourse && openCourseModal(prevCourse.id)}
                  aria-label="Previous course"
                  className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-800 inline-flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-35 hover:border-blue-500"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={!nextCourse}
                  onClick={() => nextCourse && openCourseModal(nextCourse.id)}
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

            {/* Scrollable Syllabus Content */}
            <div className="p-6 md:p-8 overflow-y-auto flex-1 min-h-0 space-y-8">
              {/* Quick Fact Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 text-xs">
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="font-mono uppercase text-[10px] text-slate-500 dark:text-slate-400">
                      Duration
                    </div>
                    <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                      {activeCourse.durationLabel}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Wrench className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="font-mono uppercase text-[10px] text-slate-500 dark:text-slate-400">
                      Tools &amp; Stack
                    </div>
                    <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                      {activeCourse.tools.join(" · ")}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="font-mono uppercase text-[10px] text-slate-500 dark:text-slate-400">
                      Prerequisites
                    </div>
                    <div className="text-slate-700 dark:text-slate-200 mt-0.5">
                      {activeCourse.prerequisites.join(" · ")}
                    </div>
                  </div>
                </div>
              </div>

              {/* About the Course */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  About This Course
                </h4>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeCourse.about}
                </p>
                {activeCourse.audienceNote && (
                  <div className="p-3.5 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activeCourse.audienceNote}
                  </div>
                )}
              </div>

              {/* Numbered Learning Outcomes */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Learning Outcomes
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeCourse.learningOutcomes.map((outcome, i) => (
                    <div
                      key={outcome}
                      className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50"
                    >
                      <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 shrink-0 mt-0.5">
                        0{i + 1}
                      </span>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {outcome}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Complete Module-by-Module Curriculum */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Course Content &amp; Modules
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeCourse.modules.map((mod) => (
                    <div
                      key={`${mod.code}-${mod.title}`}
                      className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2"
                    >
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 shrink-0">
                          {mod.code}
                        </span>
                        <h5 className="font-display font-semibold text-sm text-slate-950 dark:text-white">
                          {mod.title}
                        </h5>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {mod.details}
                      </p>
                      {mod.subtopics && mod.subtopics.length > 0 && (
                        <ul className="pt-1.5 border-t border-slate-200/80 dark:border-slate-800/80 space-y-1">
                          {mod.subtopics.map((topic) => (
                            <li
                              key={topic}
                              className="flex items-start gap-1.5 text-xs text-slate-600 dark:text-slate-400"
                            >
                              <span className="text-blue-600 dark:text-blue-400 mt-0.5">·</span>
                              <span>{topic}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Practical Capstone Project */}
              {activeCourse.practicalProject && (
                <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-slate-950 text-white space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
                    <CourseTrackGlyph courseId={activeCourse.id} className="w-4 h-4" />
                    <span>Suggested Practical Project</span>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {activeCourse.practicalProject}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer Actions */}
            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-slate-50 dark:bg-slate-950">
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
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:border-emerald-500"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>WhatsApp ({TRAINING_CONTACT_INFO.phone})</span>
                </a>
              </div>

              <a
                href={TRAINING_CONTACT_INFO.registrationFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium shadow-sm"
              >
                <span>
                  {activeCourse.status === "Coming Soon"
                    ? "Pre-Register Interest (Google Form)"
                    : "Register for This Course"}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        )}
      </ModalPortal>
    </section>
  );
}
