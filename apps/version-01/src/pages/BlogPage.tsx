import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, Layers, X } from "lucide-react";
import { BLOG_CATEGORIES, BLOG_POSTS, BlogPost } from "../data/blogData";
import ModalPortal from "../components/ModalPortal";
import { SectionHeader } from "../components/ScrollPrimitives";

export default function BlogPage() {
  const [category, setCategory] = useState<string>("All");
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  const visible = category === "All" ? BLOG_POSTS : BLOG_POSTS.filter((p) => p.category === category);

  const renderContent = (text: string) =>
    text.split("\n\n").map((block, i) => {
      if (block.startsWith("### ")) {
        return (
          <h4 key={i} className="font-display font-bold text-lg text-slate-950 dark:text-white pt-3">
            {block.replace("### ", "")}
          </h4>
        );
      }
      return (
        <p key={i} className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {block}
        </p>
      );
    });

  return (
    <section className="pt-20 md:pt-32 pb-16 md:pb-24 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-6 md:mb-12">
          <SectionHeader
            index="08"
            category="Engineering Intelligence Hub"
            title="Technical Notes &"
            highlight="Architecture Guides"
            description="Field-tested methodologies from our database architects, drone surveying leads, BIM specialists, and GeoAI engineers."
          />

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0 self-start md:self-auto">
            {BLOG_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-2.5 py-1.5 sm:px-3 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  category === cat
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Technical Monograph */}
        {visible.length > 0 && (
          <article className="mb-6 sm:mb-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden grid grid-cols-1 lg:grid-cols-12 geo-card-surface">
            <div className="lg:col-span-6 relative aspect-[16/9] sm:aspect-[16/10] lg:aspect-auto bg-slate-900 overflow-hidden">
              <img
                src={visible[0].image}
                alt={visible[0].title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 text-[11px] sm:text-xs font-mono text-blue-200">
                Featured Monograph · {visible[0].category} · {visible[0].readTime} read
              </div>
            </div>
            <div className="lg:col-span-6 p-4 sm:p-6 md:p-8 flex flex-col justify-between gap-4 sm:gap-6">
              <div>
                <div className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Principal Engineering Brief · Published Guides
                </div>
                <h2 className="mt-1.5 sm:mt-2 font-display font-bold text-lg sm:text-2xl md:text-3xl text-slate-950 dark:text-white leading-snug">
                  {visible[0].title}
                </h2>
                <p className="mt-2 sm:mt-3 text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 sm:line-clamp-none">
                  {visible[0].excerpt}
                </p>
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
                  onClick={() => setActivePost(visible[0])}
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0"
                >
                  <span>Read Full Brief</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
          {visible.map((post, idx) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.2) }}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col geo-card-surface"
            >
              <div className="aspect-[16/9] bg-slate-900 overflow-hidden">
                <img
                  src={post.image}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>

              <div className="p-3 sm:p-6 flex-1 flex flex-col justify-between gap-2.5 sm:gap-4">
                <div>
                  <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mb-1 sm:mb-2 truncate">
                    <span>{post.category}</span>
                    <span aria-hidden="true" className="mx-1 sm:mx-2">·</span>
                    <span>{post.readTime} read</span>
                  </div>
                  <h3 className="font-display font-bold text-xs sm:text-lg text-slate-950 dark:text-white leading-snug line-clamp-2 sm:line-clamp-none">
                    {post.title}
                  </h3>
                  <p className="mt-1 sm:mt-2 text-[11px] sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2 sm:line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>

                <div className="pt-2.5 sm:pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 sm:gap-3">
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                    <div className="hidden sm:inline-flex w-6 h-6 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/60 text-blue-600 dark:text-blue-400 items-center justify-center shrink-0">
                      <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    </div>
                    <span className="text-[10px] sm:text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                      {post.author}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePost(post)}
                    className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    <span className="sm:hidden">Read</span>
                    <span className="hidden sm:inline">Read Guide</span>
                    <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Article Reader Modal */}
      <ModalPortal isOpen={Boolean(activePost)} onClose={() => setActivePost(null)}>
        {activePost && (
          <motion.article
            role="dialog"
            aria-modal="true"
            aria-labelledby="blog-modal-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[calc(100vh-3rem)] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl flex flex-col"
          >
              <div className="relative h-56 bg-slate-900 shrink-0">
                <img
                  src={activePost.image}
                  alt={activePost.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
                <button
                  type="button"
                  onClick={() => setActivePost(null)}
                  aria-label="Close article"
                  className="absolute top-4 right-4 h-9 w-9 rounded-lg bg-slate-950/75 text-white hover:bg-blue-600 inline-flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="absolute bottom-5 left-6 right-6">
                  <div className="text-xs font-mono text-blue-300">
                    {activePost.category} · {activePost.readTime} read
                  </div>
                  <h3 id="blog-modal-title" className="font-display font-bold text-2xl text-white mt-1">
                    {activePost.title}
                  </h3>
                </div>
              </div>

              <div className="p-6 md:p-8 overflow-y-auto flex-1 space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/60 text-blue-600 dark:text-blue-400 inline-flex items-center justify-center shrink-0">
                    <Layers className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-950 dark:text-white">
                      {activePost.author}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{activePost.role}</div>
                  </div>
                </div>
                {renderContent(activePost.content)}
              </div>

              <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950 shrink-0">
                <button
                  type="button"
                  onClick={() => setActivePost(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  Close
                </button>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
                >
                  <span>Consult With Engineering Team</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </motion.article>
        )}
      </ModalPortal>
    </section>
  );
}
