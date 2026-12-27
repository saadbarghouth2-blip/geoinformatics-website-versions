import { ReactNode, useEffect, useRef, useState } from "react";
import { useReducedMotion, useScroll, useSpring } from "motion/react";
import { ArrowDown, CheckCircle2 } from "lucide-react";
import {
  ACT_SCROLL_PROGRESS,
  MultiActProgressState,
  computeMultiActTransforms,
} from "../utils/scrollytellingEngines";

export interface StickyActLabel {
  index: "01" | "02" | "03";
  title: string;
  metric?: string;
  detail?: string;
}

export type StickyScrollyTheme = "studio-light" | "slate-drafting" | "deep-space";

interface StickyScrollyShellProps {
  id: string;
  sectionIndex: string;
  ariaLabel: string;
  title: string;
  subtitle: string;
  acts: readonly [StickyActLabel, StickyActLabel, StickyActLabel];
  skipTargetId?: string;
  skipLabel?: string;
  theme?: StickyScrollyTheme;
  bgClassName?: string;
  accentClassName?: string;
  children: (state: MultiActProgressState, prefersReduced: boolean) => ReactNode;
  bottomBar?: (state: MultiActProgressState, isLight: boolean) => ReactNode;
  testId?: string;
}

const THEME_SURFACE_MAP: Record<StickyScrollyTheme, string> = {
  "studio-light": "bg-slate-50 dark:bg-blue-900 text-slate-950 dark:text-slate-50 border-y border-slate-200 dark:border-slate-700",
  "slate-drafting": "bg-blue-800 text-white border-y border-slate-800",
  "deep-space": "bg-blue-900 text-white border-y border-slate-800",
};

export default function StickyScrollyShell({
  id,
  sectionIndex,
  ariaLabel,
  title,
  subtitle,
  acts,
  skipTargetId,
  skipLabel = "Skip Section",
  theme = "slate-drafting",
  bgClassName,
  accentClassName,
  children,
  bottomBar,
  testId,
}: StickyScrollyShellProps) {
  const containerRef = useRef<HTMLElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const [state, setState] = useState<MultiActProgressState>(() =>
    computeMultiActTransforms(prefersReduced ? 1 : 0, prefersReduced)
  );

  const isLight = theme === "studio-light";

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.36,
  });

  useEffect(() => {
    const syncState = (latest: number) => {
      const clamped = Math.max(0, Math.min(1, Number.isFinite(latest) ? latest : 0));
      setState(computeMultiActTransforms(clamped, prefersReduced));
    };

    if (prefersReduced) {
      syncState(1);
      return;
    }

    syncState(smoothProgress.get());
    const unsubSmooth = smoothProgress.on("change", syncState);
    const unsubRaw = scrollYProgress.on("change", (raw) => {
      if (Math.abs(raw - smoothProgress.get()) > 0.04) {
        syncState(raw);
      }
    });
    return () => {
      unsubSmooth();
      unsubRaw();
    };
  }, [prefersReduced, scrollYProgress, smoothProgress]);

  const jumpToAct = (actIdx: 0 | 1 | 2) => {
    const el = containerRef.current;
    if (!el) return;
    const rectTop = el.getBoundingClientRect().top + window.scrollY;
    const scrollableDistance = Math.max(0, el.offsetHeight - window.innerHeight);
    const targetY = rectTop + scrollableDistance * ACT_SCROLL_PROGRESS[actIdx];
    window.scrollTo({
      top: Math.max(0, Math.round(targetY)),
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  const handleSkip = () => {
    if (skipTargetId) {
      const target = document.getElementById(skipTargetId);
      if (target) {
        target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
        return;
      }
    }
    const el = containerRef.current;
    if (!el) return;
    const endY = el.getBoundingClientRect().top + window.scrollY + el.offsetHeight;
    window.scrollTo({
      top: Math.max(0, Math.round(endY)),
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  const currentAct = acts[state.activeAct - 1] || acts[0];
  const resolvedSurface = bgClassName || THEME_SURFACE_MAP[theme];
  const resolvedAccent = accentClassName || (isLight ? "text-blue-700 dark:text-blue-200" : "text-sky-400");

  return (
    <section
      ref={containerRef}
      id={id}
      data-testid={testId || `scrolly-${id}`}
      aria-label={ariaLabel}
      className={`relative h-[185vh] md:h-[215vh] overflow-x-clip ${resolvedSurface}`}
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden flex flex-col justify-between">
        {/* Subtle Architectural Grid Texture */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 topo-grid-bg ${
            isLight ? "opacity-55" : "opacity-25"
          }`}
        />

        {/* Top Chrome: Clears fixed header cleanly */}
        <div className="relative z-30 pt-[68px] sm:pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto flex flex-col md:flex-row md:items-start justify-between gap-2 sm:gap-3 shrink-0">
          <div className="space-y-1 min-w-0">
            <div
              className={`flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-medium min-w-0 ${
                isLight ? "text-slate-600 dark:text-slate-300" : "text-slate-300"
              }`}
            >
              <span
                className={`h-3 w-[2px] shrink-0 ${isLight ? "bg-blue-600" : "bg-sky-400"}`}
                aria-hidden="true"
              />
              <span className={`font-mono font-semibold tabular-nums shrink-0 ${resolvedAccent}`}>
                {sectionIndex}
              </span>
              <span aria-hidden="true" className={isLight ? "text-slate-300 shrink-0" : "text-slate-600 dark:text-slate-300 shrink-0"}>
                /
              </span>
              <span className={`font-mono truncate ${isLight ? "text-slate-800 dark:text-slate-100" : "text-slate-100"}`}>
                {title}
              </span>
              <span aria-hidden="true" className={isLight ? "text-slate-300 shrink-0" : "text-slate-600 dark:text-slate-300 shrink-0"}>
                ·
              </span>
              <span
                className={`font-medium whitespace-nowrap shrink-0 ${
                  isLight ? "text-blue-700 dark:text-blue-200" : "text-sky-300"
                }`}
              >
                Step {currentAct.index}
                <span className="hidden sm:inline"> · {currentAct.title}</span>
              </span>
            </div>
            <p
              className={`hidden sm:block text-xs sm:text-sm max-w-xl leading-relaxed ${
                isLight ? "text-slate-600 dark:text-slate-300" : "text-slate-300"
              }`}
            >
              {subtitle}
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-stretch gap-1.5 sm:gap-2 self-start max-w-full">
            {/* Clickable 3-Step Enriched Engineering Sequence */}
            <div
              role="tablist"
              aria-label={`${title} step selector`}
              className={`inline-flex flex-wrap sm:flex-nowrap items-stretch gap-1 p-1 rounded-xl border max-w-full ${
                isLight
                  ? "border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm"
                  : "border-slate-700/80 bg-blue-900/90 backdrop-blur-md shadow-lg"
              }`}
            >
              {acts.map((act, idx) => {
                const active = state.activeAct === idx + 1;
                const done = state.activeAct > idx + 1;
                const stepFillPct = Math.round(
                  (idx === 0
                    ? state.act1Progress
                    : idx === 1
                    ? state.act2Progress
                    : state.act3Progress) * 100
                );
                return (
                  <button
                    key={act.index}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    title={act.detail || `${act.index} · ${act.title}`}
                    onClick={() => jumpToAct(idx as 0 | 1 | 2)}
                    className={`relative overflow-hidden text-left px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 min-w-[78px] md:min-w-[128px] lg:min-w-[144px] ${
                      active
                        ? isLight
                          ? "bg-blue-600 text-white shadow-sm"
                          : "bg-blue-600/90 text-white shadow-sm ring-1 ring-sky-400/60"
                        : done
                        ? isLight
                          ? "bg-slate-50 dark:bg-blue-900 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-blue-800"
                          : "bg-blue-800/90 text-slate-100 hover:bg-white/10"
                        : isLight
                        ? "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-blue-800"
                        : "text-slate-300 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 text-[10px] font-mono leading-none">
                      <span
                        className={
                          active
                            ? "text-sky-100 font-semibold"
                            : isLight
                            ? "text-blue-700 dark:text-blue-200 font-semibold"
                            : "text-sky-400 font-semibold"
                        }
                      >
                        Step {act.index}
                      </span>
                      {done ? (
                        <CheckCircle2
                          className={`w-3 h-3 shrink-0 ${
                            isLight ? "text-emerald-600 dark:text-emerald-300" : "text-emerald-400"
                          }`}
                          aria-hidden="true"
                        />
                      ) : act.metric ? (
                        <span
                          className={`hidden xl:inline text-[9px] truncate ${
                            active
                              ? "text-blue-100"
                              : isLight
                              ? "text-slate-500 dark:text-slate-400"
                              : "text-slate-400"
                          }`}
                        >
                          {act.metric}
                        </span>
                      ) : null}
                    </div>
                    <div className="hidden md:block mt-0.5 text-[11px] font-medium leading-tight truncate max-w-[145px]">
                      {act.title}
                    </div>
                    <div
                      aria-hidden="true"
                      className={`mt-1 h-[2px] w-full rounded-full overflow-hidden ${
                        active
                          ? "bg-white/25"
                          : isLight
                          ? "bg-slate-200/80"
                          : "bg-slate-800"
                      }`}
                    >
                      <div
                        className={`h-full w-full origin-left rounded-full ${
                          done
                            ? "bg-emerald-400"
                            : active
                            ? "bg-cyan-300"
                            : "bg-transparent"
                        }`}
                        style={{
                          transform: `scaleX(${(done ? 100 : active ? Math.max(12, stepFillPct) : 0) / 100})`,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleSkip}
              className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg border text-[11px] sm:text-xs font-mono whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isLight
                  ? "border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 hover:border-blue-500 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-200 shadow-sm"
                  : "border-slate-700/80 bg-blue-900/80 hover:border-sky-400 text-slate-300 hover:text-sky-300"
              }`}
            >
              <span>{skipLabel}</span>
              <ArrowDown className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Center Interactive Stage */}
        <div className="relative z-20 flex-1 min-h-0 flex items-center justify-center overflow-hidden w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1 sm:py-2">
          {children(state, prefersReduced)}
        </div>

        {/* Bottom Dock: Safe clearances for floating Top (bottom-left) & Technical Desk (bottom-right) */}
        <div className="relative z-30 pb-[82px] sm:pb-6 px-4 sm:pl-24 lg:pl-28 sm:pr-52 max-w-7xl w-full mx-auto shrink-0">
          {bottomBar && <div className="mb-1.5 sm:mb-2">{bottomBar(state, isLight)}</div>}

          {/* Clean Hairline Scrub Progress Track */}
          <div className="flex items-center gap-3">
            <div
              className={`flex-1 h-[2px] rounded-full overflow-hidden ${
                isLight ? "bg-slate-200 dark:bg-slate-700" : "bg-slate-800"
              }`}
            >
              <div
                className={`h-full w-full origin-left ${
                  isLight ? "bg-blue-600" : "bg-gradient-to-r from-blue-500 to-sky-400"
                }`}
                style={{ transform: `scaleX(${Math.max(0.04, state.progress)})` }}
              />
            </div>
            <span
              className={`font-mono text-[10px] tabular-nums shrink-0 ${
                isLight ? "text-slate-500 dark:text-slate-400" : "text-slate-400"
              }`}
            >
              {Math.round(state.progress * 100)}%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
