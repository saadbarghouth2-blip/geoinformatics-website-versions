import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, BookOpen, FileText } from "lucide-react";
import { BLOG_POSTS } from "../data/blogData";
import { TRAINING_CONTACT_INFO, TRAINING_COURSES_2026 } from "../data/coursesData";
import {
  REVEAL_VIEWPORT,
  RevealBlock,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
} from "./ScrollPrimitives";
import { CourseTrackGlyph } from "./AcademyIcons";

type DirectoryTab = "academy" | "briefings";

const FEATURED_ACADEMY_IDS = [
  "gis-core-techniques",
  "applied-qgis-spatial-management",
  "sar-oil-spill-detection",
  "cloud-gis-google-earth-engine",
  "python-gis-data-science-automation",
  "gis-electricity-fundamentals",
];

export default function KnowledgeAndStackSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const [activeTab, setActiveTab] = useState<DirectoryTab>("academy");
  const featuredCourses = FEATURED_ACADEMY_IDS.map((id) =>
    TRAINING_COURSES_2026.find((c) => c.id === id)
  ).filter((c): c is (typeof TRAINING_COURSES_2026)[number] => Boolean(c));
  const featuredBriefings = [BLOG_POSTS[0], BLOG_POSTS[4], BLOG_POSTS[8], BLOG_POSTS[12], BLOG_POSTS[16]].filter(Boolean);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-x-clip py-12 md:py-24 bg-slate-50 dark:bg-blue-800/40 transition-colors duration-300"
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="coordinate-wash"
        testId="knowledge-parallax-backdrop"
      />
      <ScrollSectionStage className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 lg:gap-6 mb-6 md:mb-10">
          <SectionHeader
            index="06"
            category="Ecosystem & Knowledge"
            title="Training Academy &"
            highlight="Engineering Publications"
            description="Inspect our 2026 practitioner academy curriculum and technical whitepapers authored by our principal geospatial engineers."
          />

          <div
            role="tablist"
            aria-label="Engineering ecosystem sections"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 shrink-0 self-start lg:self-auto"
          >
            {(
              [
                { id: "academy", label: "Academy Tracks", Icon: BookOpen },
                { id: "briefings", label: "Engineering Notes", Icon: FileText },
              ] as const
            ).map(({ id, label, Icon }) => {
              const selected = activeTab === id;
              return (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveTab(id)}
                  className={`relative inline-flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? "text-white"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="knowledge-tab-pill"
                      aria-hidden="true"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 440, damping: 34 }
                      }
                      className="absolute inset-0 rounded-md bg-blue-600 shadow-sm"
                    />
                  )}
                  <Icon className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        </RevealBlock>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden">
          <AnimatePresence mode="wait">
            {activeTab === "academy" && (
              <motion.div
                key="tab-academy"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="p-4 md:p-8"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4 pb-4 md:pb-5 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                      2026 Training Catalogue · Dokki HQ &amp; Corporate On-Site
                    </div>
                    <h3 className="font-display font-bold text-base sm:text-lg text-slate-950 dark:text-white mt-0.5">
                      GIS, Remote Sensing, Cloud GEE, Automation &amp; Utility Tracks
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 shrink-0">
                    <a
                      href={TRAINING_CONTACT_INFO.registrationFormUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap transition-colors"
                    >
                      <span>Register via Form</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <Link
                      to="/training"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>Explore Catalogue</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className="pt-3 md:pt-0 grid grid-cols-2 md:grid-cols-1 gap-2.5 md:gap-0 md:divide-y md:divide-slate-200 dark:md:divide-slate-800">
                  {featuredCourses.map((course, idx) => (
                    <motion.div
                      key={course.id}
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -8 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={REVEAL_VIEWPORT}
                      transition={{
                        duration: prefersReduced ? 0 : 0.28,
                        delay: prefersReduced ? 0 : idx * 0.04,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <Link
                        to={`/training?course=${course.id}`}
                        className="p-2.5 md:py-4 md:px-3 md:-mx-2 rounded-lg border md:border-0 border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 md:bg-transparent dark:bg-blue-900/40 md:dark:bg-transparent grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-start md:items-center group hover:bg-slate-50/90 dark:hover:bg-blue-900/60 md:hover:translate-x-1 transition-all duration-150"
                      >
                        <div className="md:col-span-5 flex items-start md:items-center gap-2 sm:gap-3 min-w-0">
                          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200/70 dark:border-blue-800/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105">
                            <CourseTrackGlyph courseId={course.id} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          </span>
                          <span className="hidden sm:inline font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 shrink-0">
                            {course.number}
                          </span>
                          <div className="min-w-0">
                            <div className="font-display font-semibold text-xs sm:text-sm md:text-base leading-snug text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 md:line-clamp-none">
                              {course.title}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                              {course.category} · <span className="font-mono tabular-nums">{course.durationLabel}</span>
                            </div>
                          </div>
                        </div>

                        <div className="hidden md:block md:col-span-5 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                          {course.about}
                        </div>

                        <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                          <span className="truncate">{course.tools[0]}</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-1 transition-all shrink-0"
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === "briefings" && (
              <motion.div
                key="tab-briefings"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="p-4 md:p-8"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-5 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                      Technical Library · Principal Architects
                    </div>
                    <h3 className="font-display font-bold text-base sm:text-lg text-slate-950 dark:text-white mt-0.5">
                      Selected Spatial Architecture &amp; Field Research Notes
                    </h3>
                  </div>
                  <Link
                    to="/blog"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Read All Guides</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {featuredBriefings.map((post, idx) => (
                    <motion.div
                      key={post.id}
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: prefersReduced ? 0 : 0.24,
                        delay: prefersReduced ? 0 : idx * 0.04,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <Link
                        to={`/blog?post=${post.id}`}
                        className="py-3 md:py-4 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-3 items-center group hover:bg-slate-50/70 dark:hover:bg-blue-900/50 md:hover:translate-x-1 transition-all px-2 -mx-2 rounded-lg"
                      >
                        <div className="md:col-span-7 space-y-1">
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-mono text-blue-600 dark:text-blue-400">{post.category}</span>
                            <span aria-hidden="true" className="mx-2">·</span>
                            <span className="font-mono tabular-nums">{post.readTime} read</span>
                          </div>
                          <div className="font-display font-semibold text-sm sm:text-base text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {post.title}
                          </div>
                        </div>
                        <div className="md:col-span-4 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-1 sm:line-clamp-2">
                          {post.excerpt}
                        </div>
                        <div className="hidden md:flex md:col-span-1 md:justify-end">
                          <ArrowRight
                            className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-1 transition-all"
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ScrollSectionStage>
    </section>
  );
}
