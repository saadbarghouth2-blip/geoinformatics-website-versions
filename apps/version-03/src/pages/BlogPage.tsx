import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Bookmark, BookmarkCheck, Check, Code2, Copy, Layers, Search } from "lucide-react";
import { BLOG_CATEGORIES, BLOG_POSTS, BlogPost } from "../data/blogData";
import { LAYOUT_ARCHETYPE_META } from "../utils/blogMonograph";
import { computeBlogReadingStats } from "../utils/platformPageHelpers";
import {
  BLOG_ARCHITECTURE_SNIPPETS,
  toggleReadingBookmark,
} from "../utils/subpageInteractions";
import BlogMonographModal from "../components/BlogMonographModal";
import { BlogKnowledgeGraphStage } from "../components/scrollytelling/AcademyAndChronicleScrollyStages";
import {
  PageScrollRail,
  ParallaxLayer,
  ScrollParallaxImage,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
} from "../components/ScrollPrimitives";

export default function BlogPage() {
  const sectionRef = useRef<HTMLElement>(null);
  const [category, setCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activePost, setActivePost] = useState<BlogPost | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    BLOG_POSTS[0] ? [BLOG_POSTS[0].id] : []
  );
  const [savedOnly, setSavedOnly] = useState(false);
  const [activeSnippetId, setActiveSnippetId] = useState<
    (typeof BLOG_ARCHITECTURE_SNIPPETS)[number]["id"]
  >(BLOG_ARCHITECTURE_SNIPPETS[0].id);
  const [copiedCode, setCopiedCode] = useState(false);

  const blogChapters = useMemo(
    () => [
      { id: "blog-filters", index: "01", label: "Filters & Queue" },
      { id: "blog-featured", index: "02", label: "Featured Monograph" },
      { id: "blog-patterns", index: "03", label: "Code Patterns" },
      { id: "blog-library", index: "04", label: "Technical Guides" },
    ],
    []
  );

  const activeSnippet = useMemo(
    () =>
      BLOG_ARCHITECTURE_SNIPPETS.find((s) => s.id === activeSnippetId) ||
      BLOG_ARCHITECTURE_SNIPPETS[0],
    [activeSnippetId]
  );

  const visible = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BLOG_POSTS.filter((p) => {
      if (savedOnly && !savedIds.includes(p.id)) return false;
      const catMatch = category === "All" || p.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q)
      );
    });
  }, [category, searchQuery, savedOnly, savedIds]);

  const libraryStats = useMemo(() => computeBlogReadingStats(visible), [visible]);
  const QUICK_STACK_FILTERS = ["PostGIS", "LiDAR", "BIM", "GeoAI", "ArcPy"] as const;

  const openPost = (post: BlogPost) => {
    setActivePost(post);
  };

  const handleToggleBookmark = (id: string) => {
    setSavedIds((prev) => toggleReadingBookmark(prev, id));
  };

  const handleCopySnippet = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(activeSnippet.code).catch(() => {});
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <section
      ref={sectionRef}
      className="relative overflow-x-clip pt-20 md:pt-32 pb-16 md:pb-24 bg-slate-50 dark:bg-blue-900 min-h-screen transition-colors duration-300"
    >
      <PageScrollRail chapters={blogChapters} ariaLabel="Engineering blog chapters" />
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="topographic"
        testId="blog-page-parallax-backdrop"
      />
      <div className="mb-10 sm:mb-14">
        <BlogKnowledgeGraphStage />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div id="blog-filters" className="scroll-mt-24 flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-6 md:mb-10">
          <SectionHeader
            index="08"
            category="Engineering Intelligence Hub"
            title="Technical Notes &"
            highlight="Architecture Guides"
            description="Field-tested methodologies from our database architects, drone surveying leads, BIM specialists, and GeoAI engineers."
          />

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 shrink-0 self-start lg:self-auto w-full lg:w-auto">
            <div className="relative w-full sm:w-60">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="blog-search" className="sr-only">
                Search engineering articles
              </label>
              <input
                id="blog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by topic or stack..."
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800">
              {BLOG_CATEGORIES.map((cat) => {
                const isActive = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`relative px-2.5 py-1.5 sm:px-3 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="blog-cat-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-md bg-blue-600"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Library Summary, Reading Queue & Interactive Stack Filters */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3 py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
            <span>{libraryStats.count} Briefs</span>
            <span aria-hidden="true">·</span>
            <span>{libraryStats.totalMinutes} min Total Reading</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              aria-pressed={savedOnly}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-colors ${
                savedOnly
                  ? "bg-blue-600 border-blue-600 text-white"
                  : "bg-slate-50 dark:bg-blue-900 border-slate-200 dark:border-slate-800 text-blue-600 dark:text-cyan-400 hover:border-blue-500"
              }`}
            >
              <Bookmark className="w-3 h-3" aria-hidden="true" />
              <span>Reading Queue</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mr-1">
              Quick Stack:
            </span>
            {QUICK_STACK_FILTERS.map((tag) => {
              const activeTag = searchQuery.toLowerCase() === tag.toLowerCase();
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSearchQuery(activeTag ? "" : tag)}
                  className={`px-2.5 py-1 rounded-md border text-[11px] font-mono transition-colors ${
                    activeTag
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "bg-slate-50 dark:bg-blue-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured Technical Monograph */}
        {visible.length === 0 ? (
          <div id="blog-featured" className="scroll-mt-24 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-10 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No engineering briefs match your current filter criteria.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("All");
                setSearchQuery("");
                setSavedOnly(false);
              }}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium"
            >
              Show All Technical Notes
            </button>
          </div>
        ) : (
          <>
            <article id="blog-featured" className="scroll-mt-24 mb-6 sm:mb-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12 geo-card-surface">
              <div className="lg:col-span-6 relative aspect-[16/9] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[320px] bg-blue-800 overflow-hidden">
                <ScrollParallaxImage
                  src={visible[0].image}
                  alt={visible[0].title}
                  panPx={14}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 text-[11px] sm:text-xs font-mono text-blue-200 pointer-events-none">
                  Featured Monograph · {visible[0].category} · {visible[0].readTime} read
                </div>
              </div>
              <div className="lg:col-span-6 p-4 sm:p-6 md:p-8 flex flex-col justify-between gap-4 sm:gap-6">
                <div>
                  <div className="text-xs font-mono font-medium text-blue-600 dark:text-blue-400">
                    {visible[0].monograph.monographCode} · {visible[0].monograph.formatLabel}
                  </div>
                  <h2 className="mt-1.5 sm:mt-2 font-display font-bold text-lg sm:text-2xl md:text-3xl text-slate-950 dark:text-white leading-[1.18] [text-wrap:balance]">
                    {visible[0].title}
                  </h2>
                  <p className="mt-2 sm:mt-3 text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-300 leading-[1.68] max-w-[60ch] line-clamp-3 sm:line-clamp-none">
                    {visible[0].monograph.abstractLead}
                  </p>
                  <dl className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800 hidden sm:grid grid-cols-2 gap-3 text-xs">
                    {visible[0].monograph.specs.slice(0, 2).map((spec) => (
                      <div key={spec.label}>
                        <dt className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {spec.label}
                        </dt>
                        <dd className="font-medium text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div className="pt-3 sm:pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 sm:gap-4">
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <div className="hidden sm:inline-flex w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/60 text-blue-600 dark:text-blue-400 items-center justify-center shrink-0">
                      <Layers className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {visible[0].author}
                      </div>
                      <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                        {visible[0].role}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openPost(visible[0])}
                    className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0"
                  >
                    <span>Read Full Brief</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>

            {/* Production Spatial Architecture Snippets */}
            <div id="blog-patterns" className="scroll-mt-24 mb-8 sm:mb-12">
              <ScrollSectionStage hairline depth>
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-blue-900 text-white overflow-hidden">
                  <div className="px-5 sm:px-7 py-4 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                      <Code2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Production Architecture Snippets · Inspect Stack Pattern</span>
                    </div>
                    <div
                      role="tablist"
                      aria-label="Inspect production spatial code pattern"
                      className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-blue-800 border border-slate-800"
                    >
                      {BLOG_ARCHITECTURE_SNIPPETS.map((snippet) => {
                        const isSelected = snippet.id === activeSnippet.id;
                        return (
                          <button
                            key={snippet.id}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => setActiveSnippetId(snippet.id)}
                            className={`relative px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                              isSelected ? "text-white" : "text-slate-300 hover:text-white"
                            }`}
                          >
                            {isSelected && (
                              <motion.span
                                layoutId="blog-snippet-tab"
                                transition={{ type: "spring", stiffness: 360, damping: 30 }}
                                className="absolute inset-0 rounded-md bg-blue-600"
                                aria-hidden="true"
                              />
                            )}
                            <span className="relative z-10">{snippet.id}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeSnippet.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.16 }}
                      className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                    >
                      <div className="lg:col-span-5 space-y-3">
                        <div className="text-xs font-mono text-cyan-300">{activeSnippet.stackLabel}</div>
                        <h3 className="font-display font-bold text-xl text-white">
                          {activeSnippet.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                          {activeSnippet.summary}
                        </p>
                        <button
                          type="button"
                          onClick={handleCopySnippet}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-800 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 transition-colors"
                        >
                          {copiedCode ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                              <span>Copied Snippet</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                              <span>Copy Architecture Spec</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="lg:col-span-7 rounded-xl bg-blue-800/90 border border-slate-800 p-4 font-mono text-[11px] sm:text-xs text-cyan-200 overflow-x-auto leading-relaxed">
                        <code>{activeSnippet.code}</code>
                      </pre>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </ScrollSectionStage>
            </div>

            <div id="blog-library" className="scroll-mt-24 grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
              {visible.map((post, idx) => {
                const colOffset = idx % 3 === 1 ? -10 : idx % 3 === 2 ? 10 : 0;
                const isSaved = savedIds.includes(post.id);
                return (
                  <ParallaxLayer key={post.id} offset={colOffset}>
                    <motion.article
                      initial={{ opacity: 0.16, y: 22 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -3, transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] } }}
                      whileTap={{ scale: 0.985 }}
                      viewport={{ once: true, amount: "some", margin: "40px 0px -28px 0px" }}
                      transition={{ duration: 0.45, delay: Math.min((idx % 3) * 0.06, 0.2), ease: [0.22, 1, 0.36, 1] }}
                      className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden flex flex-col h-full geo-card-surface"
                    >
                      <div className="aspect-[16/9] bg-blue-800 overflow-hidden">
                        <ScrollParallaxImage
                          src={post.image}
                          alt={post.title}
                          panPx={10}
                          className="transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>

                      <div className="p-3 sm:p-6 flex-1 flex flex-col justify-between gap-2.5 sm:gap-4">
                        <div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 sm:mb-2 truncate">
                            <span>{post.category}</span>
                            <span aria-hidden="true" className="mx-1 sm:mx-1.5">·</span>
                            <span className="font-medium text-blue-700 dark:text-cyan-300">
                              {LAYOUT_ARCHETYPE_META[post.monograph.layout].badgeText}
                            </span>
                            <span aria-hidden="true" className="mx-1 sm:mx-1.5">·</span>
                            <span className="font-mono tabular-nums">{post.readTime}</span>
                          </div>
                          <h3 className="font-display font-bold text-[13px] sm:text-lg text-slate-950 dark:text-white leading-snug line-clamp-2 sm:line-clamp-none [text-wrap:balance]">
                            {post.title}
                          </h3>
                          <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2 sm:line-clamp-3 leading-[1.62]">
                            {post.excerpt}
                          </p>
                          <div className="hidden sm:block mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate tabular-nums">
                            {post.monograph.specs[0]?.label}:{" "}
                            <span className="text-slate-700 dark:text-slate-200">
                              {post.monograph.specs[0]?.value}
                            </span>
                          </div>
                        </div>

                        <div className="pt-2.5 sm:pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 sm:gap-3">
                          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                            <div className="hidden sm:inline-flex w-6 h-6 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/60 text-blue-600 dark:text-blue-400 items-center justify-center shrink-0">
                              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                            </div>
                            <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                              {post.author}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleToggleBookmark(post.id)}
                              aria-label={isSaved ? `Remove ${post.title} from reading queue` : `Save ${post.title} to reading queue`}
                              className={`p-1 rounded-md transition-colors ${
                                isSaved
                                  ? "text-blue-600 dark:text-cyan-400"
                                  : "text-slate-400 hover:text-blue-600 dark:hover:text-cyan-400"
                              }`}
                            >
                              {isSaved ? (
                                <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => openPost(post)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                            >
                              <span className="sm:hidden">Read</span>
                              <span className="hidden sm:inline">Read Guide</span>
                              <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  </ParallaxLayer>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Layout-Adaptive Engineering Monograph Reader */}
      <BlogMonographModal
        activePost={activePost}
        allPosts={BLOG_POSTS}
        savedIds={savedIds}
        onClose={() => setActivePost(null)}
        onSelectPost={openPost}
        onToggleBookmark={handleToggleBookmark}
      />
    </section>
  );
}
