import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Layers,
  X,
} from "lucide-react";
import ModalPortal from "./ModalPortal";
import {
  BlogPost,
  LAYOUT_ARCHETYPE_META,
  computeMonographWordCount,
  formatMonographPlainText,
  getAdjacentMonographs,
} from "../utils/blogMonograph";

interface BlogMonographModalProps {
  activePost: BlogPost | null;
  allPosts: BlogPost[];
  savedIds: string[];
  onClose: () => void;
  onSelectPost: (post: BlogPost) => void;
  onToggleBookmark: (id: string) => void;
}

function renderInlineCode(line: string) {
  return line.split(/(`[^`]+`)/g).map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 font-mono text-[0.86em] text-blue-700 dark:text-blue-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

export default function BlogMonographModal({
  activePost,
  allPosts,
  savedIds,
  onClose,
  onSelectPost,
  onToggleBookmark,
}: BlogMonographModalProps) {
  const modalBodyRef = useRef<HTMLDivElement>(null);
  const [readProgress, setReadProgress] = useState(0);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [activePipelineStage, setActivePipelineStage] = useState(0);
  const [activeDiagnosticIdx, setActiveDiagnosticIdx] = useState(0);

  useEffect(() => {
    setReadProgress(0);
    setCopiedSummary(false);
    setCopiedCode(false);
    setActivePipelineStage(0);
    setActiveDiagnosticIdx(0);
    if (modalBodyRef.current) {
      modalBodyRef.current.scrollTop = 0;
    }
  }, [activePost?.id]);

  const adjacent = useMemo(
    () => (activePost ? getAdjacentMonographs(allPosts, activePost.id) : null),
    [allPosts, activePost]
  );

  const wordCount = useMemo(
    () => (activePost ? computeMonographWordCount(activePost) : 0),
    [activePost]
  );

  const handleScroll = () => {
    const el = modalBodyRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setReadProgress(100);
      return;
    }
    setReadProgress(Math.min(100, Math.max(0, Math.round((el.scrollTop / maxScroll) * 100))));
  };

  const scrollToSection = (idx: number) => {
    const target = document.getElementById(`monograph-sec-${idx}`);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCopySummary = () => {
    if (!activePost) return;
    const text = formatMonographPlainText(activePost);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedSummary(true);
    window.setTimeout(() => setCopiedSummary(false), 2000);
  };

  const handleCopyCode = () => {
    if (!activePost?.monograph.codeArtifact) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(activePost.monograph.codeArtifact.content).catch(() => {});
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  if (!activePost) {
    return (
      <ModalPortal isOpen={false} onClose={onClose}>
        {null}
      </ModalPortal>
    );
  }

  const { monograph } = activePost;
  const layoutMeta = LAYOUT_ARCHETYPE_META[monograph.layout];
  const isSaved = savedIds.includes(activePost.id);

  const renderSectionCards = (variant: "standard" | "editorial" | "compact") => (
    <div className="space-y-7">
      {monograph.sections.map((sec, idx) => (
        <section
          key={sec.heading}
          id={`monograph-sec-${idx}`}
          className="scroll-mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 first:border-t-0 first:pt-0 space-y-3"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4
              className={`font-display font-bold text-slate-950 dark:text-white leading-snug [text-wrap:balance] ${
                variant === "editorial" ? "text-xl sm:text-2xl tracking-tight" : "text-lg sm:text-xl"
              }`}
            >
              {sec.heading}
            </h4>
            {sec.keyMetric && (
              <span className="font-mono text-xs text-blue-700 dark:text-cyan-300 tabular-nums whitespace-nowrap">
                {sec.keyMetric}
              </span>
            )}
          </div>

          <div className="space-y-3 max-w-[68ch]">
            {sec.paragraphs.map((para, pIdx) => (
              <p
                key={pIdx}
                className="text-[15px] sm:text-base text-slate-700 dark:text-slate-200 leading-[1.78]"
              >
                {renderInlineCode(para)}
              </p>
            ))}
          </div>

          {sec.bulletPoints && sec.bulletPoints.length > 0 && (
            <ul className="space-y-1.5 pt-1 max-w-[66ch]">
              {sec.bulletPoints.map((bp, bIdx) => (
                <li
                  key={bIdx}
                  className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                >
                  <span className="font-mono text-xs text-blue-600 dark:text-cyan-400 mt-1 shrink-0 tabular-nums">
                    0{bIdx + 1}.
                  </span>
                  <span>{renderInlineCode(bp)}</span>
                </li>
              ))}
            </ul>
          )}

          {sec.calloutTitle && sec.calloutBody && (
            <div className="mt-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900/70 space-y-1">
              <div className="text-xs font-mono font-semibold text-blue-700 dark:text-cyan-300">
                {sec.calloutTitle}
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {sec.calloutBody}
              </p>
            </div>
          )}
        </section>
      ))}
    </div>
  );

  const renderComparisonTable = () => (
    <div className="space-y-2.5">
      <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
        {monograph.comparisonTable.caption}
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-100/80 dark:bg-blue-900 border-b border-slate-200 dark:border-slate-800">
              {monograph.comparisonTable.columns.map((col) => (
                <th
                  key={col}
                  className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-blue-800">
            {monograph.comparisonTable.rows.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-3.5 py-2.5 tabular-nums ${
                      cIdx === 0
                        ? "font-medium text-slate-900 dark:text-white"
                        : "text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderCodeArtifact = () => {
    if (!monograph.codeArtifact) return null;
    return (
      <div className="rounded-xl border border-slate-800 bg-blue-900 text-slate-100 overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between gap-2">
          <span className="text-xs font-mono text-cyan-300 truncate">
            {monograph.codeArtifact.title}
          </span>
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-700 bg-blue-800 text-[11px] font-mono text-slate-200 hover:border-cyan-400 transition-colors whitespace-nowrap shrink-0"
          >
            {copiedCode ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 text-cyan-400" aria-hidden="true" />
                <span>Copy {monograph.codeArtifact.language.toUpperCase()}</span>
              </>
            )}
          </button>
        </div>
        <pre className="p-4 overflow-x-auto text-[11.5px] sm:text-xs font-mono text-cyan-200 leading-relaxed">
          <code>{monograph.codeArtifact.content}</code>
        </pre>
      </div>
    );
  };

  const renderTakeawaysAndStandards = () => (
    <div className="pt-5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-5">
      <div className="md:col-span-8 space-y-2.5">
        <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
          Engineering Takeaways &amp; Delivery Standards
        </div>
        <ul className="space-y-2">
          {monograph.takeaways.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-sm text-slate-800 dark:text-slate-200 leading-relaxed"
            >
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="md:col-span-4 space-y-2">
        <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
          Compliance Standards
        </div>
        <div className="space-y-1 text-xs font-mono text-slate-700 dark:text-slate-300">
          {monograph.standards.map((std, idx) => (
            <div
              key={std}
              className="py-1 border-b border-slate-200/80 dark:border-slate-800 last:border-b-0 tabular-nums"
            >
              {String(idx + 1).padStart(2, "0")}. {std}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSectionJumpButtons = () => (
    <nav aria-label="Article sections" className="flex flex-wrap items-center gap-1.5">
      {monograph.sections.map((sec, idx) => (
        <button
          key={sec.heading}
          type="button"
          onClick={() => scrollToSection(idx)}
          className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-cyan-300 transition-colors whitespace-nowrap"
        >
          {sec.heading}
        </button>
      ))}
    </nav>
  );

  return (
    <ModalPortal isOpen={Boolean(activePost)} onClose={onClose}>
      <motion.article
        role="dialog"
        aria-modal="true"
        aria-labelledby="blog-modal-title"
        data-testid="blog-monograph-modal"
        data-monograph-layout={monograph.layout}
        data-monograph-code={monograph.monographCode}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 14 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[calc(100vh-2.5rem)] rounded-2xl bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl flex flex-col"
      >
        {/* Top Modal Bar + Progress Strip */}
        <div className="px-4 sm:px-6 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 flex items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-slate-600 dark:text-slate-300 min-w-0">
            <span className="font-semibold text-blue-700 dark:text-cyan-300">
              {monograph.monographCode}
            </span>
            <span aria-hidden="true">·</span>
            <span>{layoutMeta.label}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">{activePost.category}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline tabular-nums">{wordCount} words</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {readProgress}% read
            </span>
            <button
              type="button"
              onClick={() => onToggleBookmark(activePost.id)}
              aria-pressed={isSaved}
              aria-label={isSaved ? "Remove from reading queue" : "Save to reading queue"}
              className={`h-8 px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                isSaved
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-300 dark:border-slate-700 bg-white dark:bg-blue-800 text-slate-700 dark:text-slate-200 hover:border-blue-500"
              }`}
            >
              {isSaved ? (
                <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{isSaved ? "Saved" : "Save"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close article"
              className="h-8 w-8 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-blue-800 text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white hover:border-blue-600 inline-flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Reading Progress Strip */}
        <div className="h-1 w-full bg-slate-200 dark:bg-slate-800 shrink-0" aria-hidden="true">
          <div
            className="h-full bg-blue-600 transition-all duration-150"
            style={{ width: `${readProgress}%` }}
          />
        </div>

        {/* Scrollable Layout-Adaptive Monograph Body */}
        <div
          ref={modalBodyRef}
          onScroll={handleScroll}
          className="overflow-y-auto flex-1 p-5 sm:p-8 space-y-7"
        >
          {/* LAYOUT 1: SYSTEM ARCHITECTURE BLUEPRINT */}
          {monograph.layout === "architecture-blueprint" && (
            <>
              <header className="rounded-xl border border-slate-800 bg-blue-900 text-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <div className="text-xs font-mono text-cyan-300">
                      {activePost.category} · {layoutMeta.readerSubtitle} · {activePost.readTime} read
                    </div>
                    <h3
                      id="blog-modal-title"
                      className="font-display font-bold text-2xl sm:text-3xl text-white leading-tight [text-wrap:balance]"
                    >
                      {activePost.title}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed max-w-[62ch]">
                      {monograph.abstractLead}
                    </p>
                  </div>

                  <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800">
                    {monograph.specs.map((sp) => (
                      <div key={sp.label}>
                        <dt className="text-[11px] font-mono text-slate-400">{sp.label}</dt>
                        <dd className="text-xs font-medium text-slate-100 mt-0.5 tabular-nums">
                          {sp.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="lg:col-span-5 relative min-h-[210px] bg-blue-800">
                  <img
                    src={activePost.image}
                    alt={activePost.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 text-[11px] font-mono text-slate-200">
                    {activePost.author} · {activePost.role}
                  </div>
                </div>
              </header>

              {monograph.pipelineSteps && (
                <div className="space-y-2.5">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    System Execution Pipeline
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {monograph.pipelineSteps.map((step) => (
                      <div
                        key={step.stage}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900/60 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <div className="text-xs font-mono font-semibold text-blue-600 dark:text-cyan-400 tabular-nums">
                            Stage {step.stage}
                          </div>
                          <h4 className="font-display font-bold text-sm text-slate-950 dark:text-white">
                            {step.title}
                          </h4>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {step.detail}
                          </p>
                        </div>
                        <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-[11px] font-mono text-slate-800 dark:text-cyan-300 tabular-nums">
                          {step.outputSpec}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                <aside className="lg:col-span-4 lg:sticky lg:top-0 space-y-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900/70">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Blueprint Sections
                  </div>
                  <nav aria-label="Blueprint sections" className="space-y-1.5">
                    {monograph.sections.map((sec, idx) => (
                      <button
                        key={sec.heading}
                        type="button"
                        onClick={() => scrollToSection(idx)}
                        className="w-full text-left px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 hover:border-blue-500 transition-colors flex items-center justify-between gap-2 text-xs font-medium text-slate-800 dark:text-slate-200"
                      >
                        <span className="truncate">{sec.heading}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0 text-blue-600 dark:text-cyan-300" aria-hidden="true"/>
                      </button>
                    ))}
                  </nav>
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                    <div className="font-semibold text-slate-900 dark:text-slate-200">
                      {activePost.author}
                    </div>
                    <div>{activePost.role}</div>
                  </div>
                </aside>

                <div className="lg:col-span-8 space-y-7">
                  {renderSectionCards("standard")}
                  {renderComparisonTable()}
                  {renderCodeArtifact()}
                </div>
              </div>

              {renderTakeawaysAndStandards()}
            </>
          )}

          {/* LAYOUT 2: FIELD SURVEY DOSSIER (Museum / Monument Accession Style) */}
          {monograph.layout === "field-dossier" && (
            <>
              <header className="space-y-5">
                <div className="pb-4 border-b border-stone-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {monograph.monographCode} · {layoutMeta.readerSubtitle} · {activePost.readTime} read
                  </div>
                  <h3
                    id="blog-modal-title"
                    className="font-display font-bold text-2xl sm:text-4xl text-slate-950 dark:text-white leading-[1.12] [text-wrap:balance]"
                  >
                    {activePost.title}
                  </h3>
                  <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    Prepared by {activePost.author} · {activePost.role}
                  </div>
                </div>

                <figure className="space-y-2">
                  <div className="rounded-xl overflow-hidden border border-stone-200 dark:border-slate-800 h-56 sm:h-64 bg-blue-800">
                    <img
                      src={activePost.image}
                      alt={activePost.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="text-xs font-serif italic text-slate-500 dark:text-slate-400">
                    Fig. 1 — {activePost.excerpt}
                  </figcaption>
                </figure>

                {/* Accession Specification Ledger */}
                <dl className="grid grid-cols-2 lg:grid-cols-4 border border-stone-200 dark:border-slate-800 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-stone-200 dark:divide-slate-800 bg-stone-50/70 dark:bg-blue-900/60">
                  {monograph.specs.map((sp) => (
                    <div key={sp.label} className="p-3.5">
                      <dt className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {sp.label}
                      </dt>
                      <dd className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {sp.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </header>

              {/* Drop-cap Abstract & Quick Index */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8">
                  <p className="text-base sm:text-[17px] text-slate-800 dark:text-slate-100 leading-[1.8] first-letter:text-5xl first-letter:font-display first-letter:font-bold first-letter:text-blue-700 dark:first-letter:text-cyan-400 first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none">
                    {monograph.abstractLead}
                  </p>
                </div>
                <div className="lg:col-span-4 p-4 rounded-xl border border-stone-200 dark:border-slate-800 space-y-2.5">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Dossier Chapters
                  </div>
                  <div className="space-y-1">
                    {monograph.sections.map((sec, idx) => (
                      <button
                        key={sec.heading}
                        type="button"
                        onClick={() => scrollToSection(idx)}
                        className="w-full text-left py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-300 transition-colors border-b border-stone-200/70 dark:border-slate-800/80 last:border-b-0"
                      >
                        {sec.heading}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {monograph.pipelineSteps && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Field Execution Sequence &amp; Calibration Tolerance
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {monograph.pipelineSteps.map((step) => (
                      <div
                        key={step.stage}
                        className="p-4 rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-blue-900/50 space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="text-slate-500 dark:text-slate-400">Phase {step.stage}</span>
                          <span className="text-blue-700 dark:text-cyan-300 tabular-nums">
                            {step.outputSpec}
                          </span>
                        </div>
                        <h4 className="font-display font-bold text-sm text-slate-950 dark:text-white">
                          {step.title}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {step.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {renderSectionCards("editorial")}

              {monograph.pullQuote && (
                <blockquote className="py-5 px-4 border-y border-stone-200 dark:border-slate-800 text-center max-w-3xl mx-auto space-y-2">
                  <p className="font-display italic text-lg sm:text-2xl text-slate-900 dark:text-slate-100 leading-relaxed">
                    “{monograph.pullQuote.quote}”
                  </p>
                  <footer className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    — {monograph.pullQuote.attribution}
                  </footer>
                </blockquote>
              )}

              {renderComparisonTable()}
              {renderTakeawaysAndStandards()}
            </>
          )}

          {/* LAYOUT 3: COMPARATIVE BENCHMARK REPORT */}
          {monograph.layout === "comparative-benchmark" && (
            <>
              <header className="space-y-5">
                <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[210px] bg-blue-900 flex items-end">
                  <img
                    src={activePost.image}
                    alt={activePost.title}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-55"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/30" />
                  <div className="relative z-10 p-6 sm:p-7 w-full flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="text-xs font-mono text-cyan-300">
                        {activePost.category} Benchmark · {activePost.readTime} read
                      </div>
                      <h3
                        id="blog-modal-title"
                        className="font-display font-bold text-2xl sm:text-3xl text-white [text-wrap:balance]"
                      >
                        {activePost.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300">
                        {activePost.author} · {activePost.role}
                      </p>
                    </div>

                    {monograph.verdictKpis && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 shrink-0">
                        {monograph.verdictKpis.map((kpi) => (
                          <div
                            key={kpi.label}
                            className="px-3 py-2 rounded-lg bg-blue-800/90 border border-slate-700/80 text-center"
                          >
                            <div className="font-mono font-bold text-base sm:text-lg text-cyan-300 tabular-nums">
                              {kpi.value}
                            </div>
                            <div className="text-[10px] font-mono text-slate-300 whitespace-nowrap">
                              {kpi.label}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {monograph.specs.map((sp) => (
                    <div
                      key={sp.label}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900/60"
                    >
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {sp.label}
                      </div>
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                        {sp.value}
                      </div>
                    </div>
                  ))}
                </div>
              </header>

              <p className="text-[15px] sm:text-base text-slate-700 dark:text-slate-200 leading-[1.75] max-w-[70ch]">
                {monograph.abstractLead}
              </p>

              {/* Lead immediately with the Comparative Trade-Off Matrix */}
              {renderComparisonTable()}

              {renderSectionJumpButtons()}
              {renderSectionCards("standard")}
              {renderCodeArtifact()}
              {renderTakeawaysAndStandards()}
            </>
          )}

          {/* LAYOUT 4: SPATIAL PIPELINE & DIAGNOSTICS PLAYBOOK */}
          {monograph.layout === "spatial-pipeline-handbook" && (
            <>
              <header className="p-5 sm:p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                  <div className="lg:col-span-8 space-y-2">
                    <div className="text-xs font-mono text-blue-700 dark:text-cyan-300">
                      {monograph.monographCode} · {layoutMeta.readerSubtitle} · {activePost.readTime} read
                    </div>
                    <h3
                      id="blog-modal-title"
                      className="font-display font-bold text-2xl sm:text-3xl text-slate-950 dark:text-white [text-wrap:balance]"
                    >
                      {activePost.title}
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-[65ch]">
                      {monograph.abstractLead}
                    </p>
                  </div>
                  <div className="lg:col-span-4 h-36 sm:h-40 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-blue-800">
                    <img
                      src={activePost.image}
                      alt={activePost.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                  {monograph.specs.map((sp) => (
                    <div key={sp.label}>
                      <dt className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {sp.label}
                      </dt>
                      <dd className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                        {sp.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </header>

              {/* Interactive Pipeline Stage Selector */}
              {monograph.pipelineSteps && monograph.pipelineSteps.length > 0 && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-100/80 dark:bg-blue-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
                      Interactive Operations Workflow · Select Stage
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {monograph.pipelineSteps.map((step, sIdx) => (
                        <button
                          key={step.stage}
                          type="button"
                          onClick={() => setActivePipelineStage(sIdx)}
                          className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors ${
                            activePipelineStage === sIdx
                              ? "bg-blue-600 text-white"
                              : "bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-500"
                          }`}
                        >
                          {step.stage}. {step.title.split(" ")[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="p-4 sm:p-5 bg-white dark:bg-blue-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 max-w-[65ch]">
                      <div className="text-xs font-mono text-blue-600 dark:text-cyan-300">
                        Stage {monograph.pipelineSteps[activePipelineStage].stage}
                      </div>
                      <h4 className="font-display font-bold text-base text-slate-950 dark:text-white">
                        {monograph.pipelineSteps[activePipelineStage].title}
                      </h4>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {monograph.pipelineSteps[activePipelineStage].detail}
                      </p>
                    </div>
                    <div className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 shrink-0">
                      <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        STAGE GATE OUTPUT
                      </div>
                      <div className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 mt-0.5 tabular-nums">
                        {monograph.pipelineSteps[activePipelineStage].outputSpec}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {renderSectionJumpButtons()}
              {renderSectionCards("compact")}
              {renderComparisonTable()}

              {/* Interactive Failure-Mode Diagnostics Matrix */}
              {monograph.diagnostics && monograph.diagnostics.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Field Diagnostics &amp; Troubleshooting Playbook (Click Symptom to Focus)
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
                    {monograph.diagnostics.map((diag, dIdx) => {
                      const focused = activeDiagnosticIdx === dIdx;
                      return (
                        <button
                          key={diag.symptom}
                          type="button"
                          onClick={() => setActiveDiagnosticIdx(dIdx)}
                          className={`w-full text-left p-4 transition-colors block ${
                            focused
                              ? "bg-blue-50/70 dark:bg-blue-900"
                              : "bg-white dark:bg-blue-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="font-semibold text-sm text-slate-950 dark:text-white">
                              Symptom {dIdx + 1}: {diag.symptom}
                            </div>
                            <span className="text-[11px] font-mono text-blue-600 dark:text-cyan-300 shrink-0">
                              {focused ? "Active" : "Inspect"}
                            </span>
                          </div>
                          {focused && (
                            <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                              <div>
                                <div className="font-mono text-[10px] text-amber-700 dark:text-amber-300">
                                  ROOT CAUSE
                                </div>
                                <div className="text-slate-700 dark:text-slate-300 mt-0.5">
                                  {diag.rootCause}
                                </div>
                              </div>
                              <div>
                                <div className="font-mono text-[10px] text-emerald-700 dark:text-emerald-300">
                                  ENGINEERING RESOLUTION
                                </div>
                                <div className="text-slate-900 dark:text-slate-100 mt-0.5 font-medium">
                                  {diag.resolution}
                                </div>
                              </div>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {renderTakeawaysAndStandards()}
            </>
          )}

          {/* LAYOUT 5: APPLIED RESEARCH MONOGRAPH */}
          {monograph.layout === "research-monograph" && (
            <>
              <header className="space-y-5 text-center max-w-3xl mx-auto">
                <div className="text-xs font-mono text-blue-700 dark:text-cyan-300">
                  {monograph.monographCode} · {layoutMeta.readerSubtitle} · {activePost.readTime} read
                </div>
                <h3
                  id="blog-modal-title"
                  className="font-display font-bold text-2xl sm:text-4xl text-slate-950 dark:text-white leading-tight [text-wrap:balance]"
                >
                  {activePost.title}
                </h3>
                <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  {activePost.author} — {activePost.role}
                </div>
              </header>

              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 h-52 sm:h-60 bg-blue-800">
                <img
                  src={activePost.image}
                  alt={activePost.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900/70 space-y-4">
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Abstract &amp; Experimental Parameters
                </div>
                <p className="text-sm sm:text-[15px] text-slate-800 dark:text-slate-200 leading-[1.78]">
                  {monograph.abstractLead}
                </p>
                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                  {monograph.specs.map((sp) => (
                    <div key={sp.label}>
                      <dt className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {sp.label}
                      </dt>
                      <dd className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                        {sp.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                <div className="lg:col-span-8 space-y-7">
                  {renderSectionJumpButtons()}
                  {renderSectionCards("standard")}
                  {renderComparisonTable()}
                </div>

                <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-0">
                  {renderCodeArtifact()}
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900/60 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-600 dark:text-slate-300">
                      <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" aria-hidden="true" />
                      <span>Applied Standards</span>
                    </div>
                    <div className="space-y-1 text-xs font-mono text-slate-700 dark:text-slate-300">
                      {monograph.standards.map((std) => (
                        <div
                          key={std}
                          className="py-1 border-b border-slate-200/70 dark:border-slate-800 last:border-b-0"
                        >
                          {std}
                        </div>
                      ))}
                    </div>
                  </div>
                </aside>
              </div>

              {renderTakeawaysAndStandards()}
            </>
          )}
        </div>

        {/* Bottom Monograph Action Bar with Previous / Next Switching */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-blue-900 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                  <span>Copied Full Monograph</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Summary</span>
                </>
              )}
            </button>

            {adjacent && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={!adjacent.prev}
                  onClick={() => adjacent.prev && onSelectPost(adjacent.prev)}
                  aria-label="Previous engineering guide"
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-blue-500 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Prev</span>
                </button>
                <span className="px-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {adjacent.index + 1}/{adjacent.total}
                </span>
                <button
                  type="button"
                  disabled={!adjacent.next}
                  onClick={() => adjacent.next && onSelectPost(adjacent.next)}
                  aria-label="Next engineering guide"
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-blue-500 transition-colors"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <Link
            to={`/contact?service=${encodeURIComponent(activePost.category)}`}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap"
          >
            <span>Consult With Engineering Team</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </motion.article>
    </ModalPortal>
  );
}
