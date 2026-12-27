import { MouseEvent, ReactNode, RefObject, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ParallaxBackdropVariant,
  computeDepthPlaneConfig,
  computeParallaxRange,
} from "../utils/parallax";
import { ArrowUp } from "lucide-react";
import {
  EDITORIAL_EASE,
  HOME_SCROLL_CHAPTERS,
  RevealVariant,
  ScrollChapter,
  computeMagneticPull,
  computePointerTilt,
  computeSmoothScrollStep,
  getRevealMotionConfig,
  resolveActiveScrollChapter,
  shouldInterceptSmoothWheel,
} from "../utils/motionChoreography";

export const REVEAL_VIEWPORT = {
  once: true,
  amount: "some" as const,
  margin: "40px 0px -28px 0px" as const,
};

function isScrollableInDirection(node: EventTarget | null, deltaY: number): boolean {
  if (!(node instanceof Element)) return false;
  let el: Element | null = node;
  while (el && el !== document.documentElement && el !== document.body) {
    if (
      el.matches('textarea, select, pre, [data-native-scroll="true"], [role="dialog"]')
    ) {
      return true;
    }
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    if (
      (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") &&
      el.scrollHeight > el.clientHeight + 2
    ) {
      if (deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) {
        return true;
      }
      if (deltaY < 0 && el.scrollTop > 1) {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

/**
 * Calibrated desktop mouse-wheel inertia controller.
 * Enhances notched mouse-wheel scrolling down long pages without hijacking trackpads,
 * inner scroll panels, open modals, Playwright scrollIntoView calls, or anchor jumps.
 */
export function SmoothScrollEngine() {
  const { pathname } = useLocation();
  const prefersReduced = Boolean(useReducedMotion());
  const rafRef = useRef<number>(0);
  const currentYRef = useRef<number>(0);
  const targetYRef = useRef<number>(0);
  const activeRef = useRef<boolean>(false);
  const steppingRef = useRef<boolean>(false);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    activeRef.current = false;
    currentYRef.current = window.scrollY;
    targetYRef.current = window.scrollY;
  }, [pathname]);

  useEffect(() => {
    if (prefersReduced || typeof window === "undefined") return;

    const cancelInertia = () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      activeRef.current = false;
      currentYRef.current = window.scrollY;
      targetYRef.current = window.scrollY;
    };

    const tick = (now: number) => {
      const dt = lastTimeRef.current ? Math.min(48, Math.max(4, now - lastTimeRef.current)) : 16.67;
      lastTimeRef.current = now;

      const maxScrollY = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const step = computeSmoothScrollStep(
        currentYRef.current,
        targetYRef.current,
        maxScrollY,
        dt,
        9.6
      );

      currentYRef.current = step.nextY;
      steppingRef.current = true;
      window.scrollTo({ top: step.nextY, behavior: "instant" as ScrollBehavior });
      window.requestAnimationFrame(() => {
        steppingRef.current = false;
      });

      if (step.settled) {
        activeRef.current = false;
        rafRef.current = 0;
        lastTimeRef.current = 0;
        return;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    const handleWheel = (e: WheelEvent) => {
      if (document.body.style.overflow === "hidden") return;

      const hasScrollable = isScrollableInDirection(e.target, e.deltaY);
      if (
        !shouldInterceptSmoothWheel({
          deltaY: e.deltaY,
          deltaMode: e.deltaMode,
          ctrlKey: e.ctrlKey,
          metaKey: e.metaKey,
          hasScrollableAncestor: hasScrollable,
          reducedMotion: prefersReduced,
        })
      ) {
        return;
      }

      e.preventDefault();

      const maxScrollY = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      let deltaPx = e.deltaY;
      if (e.deltaMode === 1) deltaPx *= 40;
      else if (e.deltaMode === 2) deltaPx *= window.innerHeight * 0.85;

      // Bound individual impulse to keep rapid spins smooth and controlled
      const cappedDelta = Math.max(-360, Math.min(360, deltaPx));

      if (!activeRef.current) {
        currentYRef.current = window.scrollY;
        targetYRef.current = window.scrollY;
        activeRef.current = true;
      }

      targetYRef.current = Math.max(
        0,
        Math.min(maxScrollY, targetYRef.current + cappedDelta)
      );

      if (!rafRef.current) {
        lastTimeRef.current = 0;
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const handleNativeScroll = () => {
      if (steppingRef.current) return;
      if (activeRef.current && Math.abs(window.scrollY - currentYRef.current) > 4) {
        cancelInertia();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        activeRef.current &&
        ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)
      ) {
        cancelInertia();
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("scroll", handleNativeScroll, { passive: true });
    window.addEventListener("pointerdown", cancelInertia, { passive: true });
    window.addEventListener("resize", cancelInertia, { passive: true });
    window.addEventListener("keydown", handleKeyDown, { passive: true });

    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("scroll", handleNativeScroll);
      window.removeEventListener("pointerdown", cancelInertia);
      window.removeEventListener("resize", cancelInertia);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [prefersReduced]);

  return null;
}

/**
 * Quiet bottom-left return-to-top button once user scrolls deep down any page.
 * Positioned bottom-left so it never overlaps the bottom-right Technical Desk button.
 */
export function ScrollToTopButton() {
  const prefersReduced = Boolean(useReducedMotion());
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const sync = () => {
      rafId = 0;
      const next = window.scrollY > 520;
      setVisible((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (!visible) return null;

  return (
    <motion.button
      type="button"
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={prefersReduced ? undefined : { y: -2 }}
      whileTap={prefersReduced ? undefined : { scale: 0.95 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      onClick={() =>
        window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" })
      }
      aria-label="Scroll back to top"
      className="fixed left-4 bottom-4 sm:left-6 sm:bottom-6 z-40 h-9 px-3.5 rounded-full border border-slate-200/90 dark:border-slate-700/90 bg-white/95 dark:bg-blue-800/95 backdrop-blur-md text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-cyan-400 shadow-lg inline-flex items-center gap-1.5 text-xs font-mono font-medium whitespace-nowrap transition-colors"
    >
      <ArrowUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Top</span>
    </motion.button>
  );
}

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 165,
    damping: 32,
    mass: 0.28,
  });

  return (
    <div aria-hidden="true" className="fixed top-0 left-0 right-0 z-[60] pointer-events-none">
      <motion.div
        className="h-[2px] w-full origin-left bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-500 will-change-transform"
        style={{ scaleX }}
      />
    </div>
  );
}

/**
 * Scrubbed section entrance & surveyor hairline wipe synced directly to vertical scroll.
 * When `depth={false}`, renders a non-transformed container so nested `position: sticky` columns remain locked.
 */
export function ScrollSectionStage({
  children,
  className = "",
  hairline = true,
  depth = true,
}: {
  children: ReactNode;
  className?: string;
  hairline?: boolean;
  depth?: boolean;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReduced = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start 95%", "start 45%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 125,
    damping: 28,
    mass: 0.38,
  });

  const y = useTransform(smoothProgress, [0, 1], prefersReduced || !depth ? [0, 0] : [16, 0]);
  const opacity = useTransform(
    smoothProgress,
    [0, 1],
    prefersReduced || !depth ? [1, 1] : [0.88, 1]
  );
  const hairlineScaleX = useTransform(
    smoothProgress,
    [0, 1],
    prefersReduced ? [1, 1] : [0.12, 1]
  );

  return (
    <div ref={stageRef} className={`relative ${className}`}>
      {hairline && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 md:-top-10 left-4 right-4 sm:left-6 sm:right-6 lg:left-8 lg:right-8"
        >
          <motion.div
            style={{ scaleX: hairlineScaleX }}
            className="h-px w-full origin-left bg-gradient-to-r from-blue-600/45 via-cyan-500/35 to-transparent dark:from-blue-400/45 dark:via-cyan-400/30"
          />
        </div>
      )}
      {prefersReduced || !depth ? (
        <div>{children}</div>
      ) : (
        <motion.div
          style={{ y, opacity }}
          className="will-change-transform"
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}

/**
 * Quiet desktop surveyor chapter rail on the home page.
 * Tracks vertical scroll progress and offers one-click smooth scrolling between sections.
 */
export function ScrollChapterRail() {
  const { pathname } = useLocation();
  const prefersReduced = Boolean(useReducedMotion());
  const [activeId, setActiveId] = useState<string>(HOME_SCROLL_CHAPTERS[0].id);
  const [isHovered, setIsHovered] = useState(false);

  const { scrollYProgress } = useScroll();
  const railScaleY = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    mass: 0.25,
  });

  useEffect(() => {
    if (pathname !== "/") return;

    let rafId = 0;
    const syncChapter = () => {
      rafId = 0;
      const tops: Record<string, number> = {};
      for (const ch of HOME_SCROLL_CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (el) {
          tops[ch.id] = el.getBoundingClientRect().top + window.scrollY;
        }
      }
      const next = resolveActiveScrollChapter(
        window.scrollY,
        tops,
        window.innerHeight,
        HOME_SCROLL_CHAPTERS
      );
      setActiveId((prev) => (prev === next ? prev : next));
    };

    const scheduleSync = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(syncChapter);
    };

    syncChapter();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
    };
  }, [pathname]);

  if (pathname !== "/") return null;

  const isOnHero = activeId === "hero";

  const handleJump = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <nav
      aria-label="Page section navigation"
      data-testid="scroll-chapter-rail"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`hidden min-[1400px]:flex fixed right-2.5 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-2 px-1.5 py-2.5 rounded-xl transition-colors duration-200 ${
        isHovered
          ? isOnHero
            ? "bg-blue-900/85 backdrop-blur-md border border-slate-800/90 shadow-lg"
            : "bg-white/95 dark:bg-blue-900/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-800/90 shadow-lg"
          : "bg-transparent border border-transparent"
      }`}
    >
      {/* Subtle vertical continuous progress track along the outer right edge */}
      <div
        aria-hidden="true"
        className={`absolute right-1.5 top-3 bottom-3 w-px ${
          isOnHero ? "bg-slate-700/60" : "bg-slate-300/70 dark:bg-slate-800"
        }`}
      >
        <motion.div
          style={{ scaleY: railScaleY }}
          className="w-full h-full origin-top bg-gradient-to-b from-blue-500 via-cyan-400 to-blue-600"
        />
      </div>

      {HOME_SCROLL_CHAPTERS.map((chapter) => {
        const isActive = activeId === chapter.id;
        return (
          <button
            key={chapter.id}
            type="button"
            onClick={() => handleJump(chapter.id)}
            aria-label={`Jump to ${chapter.label}`}
            aria-current={isActive ? "location" : undefined}
            className="group relative flex items-center justify-end gap-2 pr-2.5 py-0.5 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
          >
            {/* Full chapter label slides cleanly into view only when rail is hovered */}
            <span
              className={`font-mono text-[10px] tracking-tight whitespace-nowrap transition-all duration-150 ${
                isHovered
                  ? "opacity-100 max-w-[140px] ml-1"
                  : "opacity-0 max-w-0 overflow-hidden pointer-events-none"
              } ${
                isActive
                  ? isOnHero
                    ? "text-cyan-300 font-semibold"
                    : "text-blue-600 dark:text-cyan-400 font-semibold"
                  : isOnHero
                  ? "text-slate-300/85 group-hover:text-white"
                  : "text-slate-600 dark:text-slate-300 group-hover:text-slate-950 dark:group-hover:text-white"
              }`}
            >
              {chapter.label}
            </span>

            <span className="relative flex items-center justify-end w-4 h-2">
              <span
                className={`block h-[1.5px] rounded-full transition-all duration-200 ${
                  isActive
                    ? isOnHero
                      ? "w-4 bg-cyan-300"
                      : "w-4 bg-blue-600 dark:bg-cyan-400"
                    : isOnHero
                    ? "w-1.5 bg-slate-500/70 group-hover:w-3 group-hover:bg-slate-200"
                    : "w-1.5 bg-slate-300 dark:bg-slate-700 group-hover:w-3 group-hover:bg-blue-500"
                }`}
              />
            </span>
          </button>
        );
      })}
    </nav>
  );
}

/**
 * Reusable desktop right-edge scroll chapter rail for multi-section deep pages.
 */
export function PageScrollRail({
  chapters,
  ariaLabel = "Page chapter navigation",
  onSelectChapter,
}: {
  chapters: readonly ScrollChapter[];
  ariaLabel?: string;
  onSelectChapter?: (id: string) => void;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeId, setActiveId] = useState<string>(chapters[0]?.id || "");
  const [isHovered, setIsHovered] = useState(false);

  const { scrollYProgress } = useScroll();
  const railScaleY = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    mass: 0.25,
  });

  useEffect(() => {
    if (chapters.length === 0) return;

    let rafId = 0;
    const syncChapter = () => {
      rafId = 0;
      const tops: Record<string, number> = {};
      for (const ch of chapters) {
        const el = document.getElementById(ch.id);
        if (el) {
          tops[ch.id] = el.getBoundingClientRect().top + window.scrollY;
        }
      }
      const next = resolveActiveScrollChapter(
        window.scrollY,
        tops,
        window.innerHeight,
        chapters
      );
      setActiveId((prev) => (prev === next ? prev : next));
    };

    const scheduleSync = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(syncChapter);
    };

    syncChapter();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
    };
  }, [chapters]);

  if (chapters.length === 0) return null;

  const handleJump = (id: string) => {
    onSelectChapter?.(id);
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <nav
      aria-label={ariaLabel}
      data-testid="page-scroll-rail"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`hidden min-[1360px]:flex fixed right-2.5 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-2 px-1.5 py-2.5 rounded-xl transition-colors duration-200 ${
        isHovered
          ? "bg-white/95 dark:bg-blue-900/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-800/90 shadow-lg"
          : "bg-transparent border border-transparent"
      }`}
    >
      <div
        aria-hidden="true"
        className="absolute right-1.5 top-3 bottom-3 w-px bg-slate-300/70 dark:bg-slate-800"
      >
        <motion.div
          style={{ scaleY: railScaleY }}
          className="w-full h-full origin-top bg-gradient-to-b from-blue-500 via-cyan-400 to-blue-600"
        />
      </div>

      {chapters.map((chapter) => {
        const isActive = activeId === chapter.id;
        return (
          <button
            key={chapter.id}
            type="button"
            onClick={() => handleJump(chapter.id)}
            aria-label={`Jump to ${chapter.label}`}
            aria-current={isActive ? "location" : undefined}
            className="group relative flex items-center justify-end gap-2 pr-2.5 py-0.5 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
          >
            <span
              className={`font-mono text-[10px] tracking-tight whitespace-nowrap transition-all duration-150 ${
                isHovered
                  ? "opacity-100 max-w-[170px] ml-1"
                  : "opacity-0 max-w-0 overflow-hidden pointer-events-none"
              } ${
                isActive
                  ? "text-blue-600 dark:text-cyan-400 font-semibold"
                  : "text-slate-600 dark:text-slate-300 group-hover:text-slate-950 dark:group-hover:text-white"
              }`}
            >
              {chapter.label}
            </span>

            <span className="relative flex items-center justify-end w-4 h-2">
              <span
                className={`block h-[1.5px] rounded-full transition-all duration-200 ${
                  isActive
                    ? "w-4 bg-blue-600 dark:bg-cyan-400"
                    : "w-1.5 bg-slate-300 dark:bg-slate-700 group-hover:w-3 group-hover:bg-blue-500"
                }`}
              />
            </span>
          </button>
        );
      })}
    </nav>
  );
}

export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

export function RevealBlock({
  children,
  className = "",
  delay = 0,
  variant = "up",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: RevealVariant;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const config = getRevealMotionConfig(variant, delay, prefersReduced);

  return (
    <motion.div
      initial={config.initial}
      whileInView={config.whileInView}
      viewport={REVEAL_VIEWPORT}
      transition={config.transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Orchestrates sequential staggered reveals for multi-card grids so columns cascade cleanly while scrolling down.
 */
export function ScrollStaggerGrid({
  children,
  className = "",
  stagger = 0.055,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  const prefersReduced = Boolean(useReducedMotion());

  return (
    <motion.div
      initial={prefersReduced ? "show" : "hidden"}
      whileInView="show"
      viewport={REVEAL_VIEWPORT}
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: prefersReduced ? 0 : stagger,
            delayChildren: prefersReduced ? 0 : 0.03,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollStaggerItem({
  children,
  className = "",
  variant = "up",
}: {
  children: ReactNode;
  className?: string;
  variant?: RevealVariant;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const config = getRevealMotionConfig(variant, 0, prefersReduced);

  return (
    <motion.div
      variants={{
        hidden: config.initial,
        show: {
          ...config.whileInView,
          transition: config.transition,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MagneticAction({
  children,
  className = "",
  strength = 4,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 24, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 320, damping: 24, mass: 0.4 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pull = computeMagneticPull(
      e.clientX - rect.left,
      e.clientY - rect.top,
      rect.width,
      rect.height,
      strength,
      prefersReduced
    );
    rawX.set(pull.x);
    rawY.set(pull.y);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileTap={prefersReduced ? undefined : { scale: 0.982 }}
      style={prefersReduced ? undefined : { x, y }}
      className={`inline-block will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function InteractiveSpotlightCard({
  children,
  className = "",
  delay = 0,
  spotlightColor = "rgba(37, 99, 235, 0.055)",
  as = "div",
  variant = "up",
  tilt = false,
  showBrackets = false,
  testId,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  spotlightColor?: string;
  as?: "div" | "article";
  variant?: RevealVariant;
  tilt?: boolean;
  showBrackets?: boolean;
  testId?: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const revealConfig = getRevealMotionConfig(variant, delay, prefersReduced);

  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const smoothRotateX = useSpring(rawRotateX, { stiffness: 260, damping: 28, mass: 0.45 });
  const smoothRotateY = useSpring(rawRotateY, { stiffness: 260, damping: 28, mass: 0.45 });

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    mouseX.set(localX);
    mouseY.set(localY);

    if (tilt) {
      const nextTilt = computePointerTilt(
        localX,
        localY,
        rect.width,
        rect.height,
        1.4,
        prefersReduced
      );
      rawRotateX.set(nextTilt.rotateX);
      rawRotateY.set(nextTilt.rotateY);
    }
  };

  const handleMouseLeave = () => {
    mouseX.set(-300);
    mouseY.set(-300);
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  const spotlightBg = useMotionTemplate`radial-gradient(400px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 74%)`;

  const Component = as === "article" ? motion.article : motion.div;

  return (
    <Component
      data-testid={testId}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={revealConfig.initial}
      whileInView={revealConfig.whileInView}
      whileHover={
        prefersReduced
          ? undefined
          : { y: -2, transition: { duration: 0.22, ease: EDITORIAL_EASE } }
      }
      viewport={REVEAL_VIEWPORT}
      transition={revealConfig.transition}
      style={
        prefersReduced || !tilt
          ? undefined
          : {
              transformPerspective: 960,
              rotateX: smoothRotateX,
              rotateY: smoothRotateY,
            }
      }
      className={`group relative overflow-hidden will-change-transform ${className}`}
    >
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          style={{ background: spotlightBg }}
        />
      )}

      {showBrackets && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20"
        >
          <span className="absolute top-0 left-0 w-2 h-2 border-t border-l border-blue-500/60 dark:border-cyan-400/60 transition-transform duration-200 -translate-x-1 -translate-y-1 group-hover:translate-x-0 group-hover:translate-y-0" />
          <span className="absolute top-0 right-0 w-2 h-2 border-t border-r border-blue-500/60 dark:border-cyan-400/60 transition-transform duration-200 translate-x-1 -translate-y-1 group-hover:translate-x-0 group-hover:translate-y-0" />
          <span className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-blue-500/60 dark:border-cyan-400/60 transition-transform duration-200 -translate-x-1 translate-y-1 group-hover:translate-x-0 group-hover:translate-y-0" />
          <span className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-blue-500/60 dark:border-cyan-400/60 transition-transform duration-200 translate-x-1 translate-y-1 group-hover:translate-x-0 group-hover:translate-y-0" />
        </div>
      )}

      {children}
    </Component>
  );
}

export function SpringCountValue({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  formatLocale = true,
  className = "",
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  formatLocale?: boolean;
  className?: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const mv = useMotionValue(value);

  const formatted = useTransform(mv, (latest) => {
    const num = decimals > 0 ? Number(latest.toFixed(decimals)) : Math.round(latest);
    const str = formatLocale
      ? num.toLocaleString("en-US", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : num.toFixed(decimals);
    return `${prefix}${str}${suffix}`;
  });

  useEffect(() => {
    if (prefersReduced) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1],
    });
    return () => controls.stop();
  }, [mv, prefersReduced, value]);

  return <motion.span className={className}>{formatted}</motion.span>;
}

export function SectionHeader({
  index,
  category,
  title,
  highlight,
  description,
  align = "left",
  tone = "default",
}: {
  index: string;
  category: string;
  title: string;
  highlight?: string;
  description?: string;
  align?: "left" | "center";
  tone?: "default" | "light";
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const centered = align === "center";
  const isLight = tone === "light";

  return (
    <div className={centered ? "max-w-2xl mx-auto text-center" : "max-w-2xl"}>
      {/* Stage 1: Surveyor vertical datum tick + extending hairline + index · category */}
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0.28, x: -14 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={REVEAL_VIEWPORT}
        transition={{
          duration: prefersReduced ? 0 : 0.42,
          delay: 0,
          ease: EDITORIAL_EASE,
        }}
        className={`flex items-center gap-2.5 text-xs font-medium mb-2.5 sm:mb-3 ${
          isLight ? "text-slate-300" : "text-slate-600 dark:text-slate-300"
        } ${centered ? "justify-center" : ""}`}
      >
        <motion.span
          aria-hidden="true"
          initial={{ scaleY: prefersReduced ? 1 : 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={REVEAL_VIEWPORT}
          transition={{
            duration: prefersReduced ? 0 : 0.36,
            ease: EDITORIAL_EASE,
          }}
          className={`h-3.5 w-[2px] origin-bottom shrink-0 ${
            isLight ? "bg-cyan-400" : "bg-blue-600 dark:bg-blue-400"
          }`}
        />
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: prefersReduced ? 1 : 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={REVEAL_VIEWPORT}
          transition={{
            duration: prefersReduced ? 0 : 0.48,
            ease: EDITORIAL_EASE,
          }}
          className={`h-px w-8 origin-left shrink-0 ${
            isLight ? "bg-cyan-400/85" : "bg-blue-600 dark:bg-blue-400"
          }`}
        />
        <span
          className={`font-mono font-semibold tabular-nums ${
            isLight ? "text-cyan-400" : "text-blue-600 dark:text-blue-400"
          }`}
        >
          {index}
        </span>
        <span
          aria-hidden="true"
          className={isLight ? "text-slate-500" : "text-slate-400 dark:text-slate-600"}
        >
          ·
        </span>
        <span className="tracking-tight">{category}</span>
      </motion.div>

      {/* Stage 2: Cohesive unified typographic reveal (natural editorial deceleration, zero fragmented word hopping) */}
      <motion.h2
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0.25, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={REVEAL_VIEWPORT}
        transition={{
          duration: prefersReduced ? 0 : 0.48,
          delay: prefersReduced ? 0 : 0.04,
          ease: EDITORIAL_EASE,
        }}
        className={`font-display font-bold text-2xl sm:text-3xl md:text-4xl tracking-tight leading-[1.14] [text-wrap:balance] ${
          isLight ? "text-white" : "text-slate-950 dark:text-white"
        }`}
      >
        <span>{title}</span>
        {highlight ? (
          <>
            {" "}
            <span className={isLight ? "text-cyan-400" : "text-blue-600 dark:text-blue-400"}>
              {highlight}
            </span>
          </>
        ) : null}
      </motion.h2>

      {/* Stage 3: Settling editorial description */}
      {description ? (
        <motion.p
          initial={
            prefersReduced
              ? { opacity: 1 }
              : {
                  opacity: 0.28,
                  y: 10,
                }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={{
            duration: prefersReduced ? 0 : 0.42,
            delay: prefersReduced ? 0 : 0.08,
            ease: EDITORIAL_EASE,
          }}
          className={`mt-2.5 sm:mt-3.5 text-[15px] sm:text-base leading-[1.68] max-w-[64ch] ${
            isLight ? "text-slate-300" : "text-slate-600 dark:text-slate-300"
          } ${centered ? "mx-auto" : ""}`}
        >
          {description}
        </motion.p>
      ) : null}
    </div>
  );
}

export function ParallaxLayer({
  children,
  targetRef,
  offset = 18,
  axis = "y",
  className = "",
  scale = 1,
}: {
  children?: ReactNode;
  targetRef?: RefObject<HTMLElement | null>;
  offset?: number;
  axis?: "y" | "x";
  className?: string;
  scale?: number;
}) {
  const localRef = useRef<HTMLDivElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const { from, to } = computeParallaxRange(offset, prefersReduced);

  const { scrollYProgress } = useScroll({
    target: targetRef ?? localRef,
    offset: ["start end", "end start"],
  });

  const rawShift = useTransform(scrollYProgress, [0, 1], [from, to]);
  const smoothShift = useSpring(rawShift, {
    stiffness: 140,
    damping: 28,
    mass: 0.35,
  });

  return (
    <motion.div
      ref={targetRef ? undefined : localRef}
      style={
        axis === "x"
          ? { x: smoothShift, scale }
          : { y: smoothShift, scale }
      }
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-scrubbed internal image pan & lens settle inside overflow-hidden photo frames.
 * Moves strictly on GPU compositor (translateY + scale) without layout reflow.
 */
export function ScrollParallaxImage({
  src,
  alt,
  className = "",
  panPx = 8,
}: {
  src: string;
  alt: string;
  className?: string;
  panPx?: number;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 28,
    mass: 0.4,
  });
  const y = useTransform(smooth, [0, 1], prefersReduced ? [0, 0] : [-panPx, panPx]);
  const scale = useTransform(smooth, [0, 0.5, 1], prefersReduced ? [1, 1, 1] : [1.04, 1.01, 1.04]);

  return (
    <div ref={frameRef} className="w-full h-full overflow-hidden">
      <motion.img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        style={{ y, scale }}
        className={`w-full h-full object-cover will-change-transform ${className}`}
      />
    </div>
  );
}

export function SectionParallaxBackdrop({
  targetRef,
  variant = "topographic",
  intensity = 1,
  className = "",
  testId = "section-parallax-backdrop",
}: {
  targetRef: RefObject<HTMLElement | null>;
  variant?: ParallaxBackdropVariant;
  intensity?: number;
  className?: string;
  testId?: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const config = computeDepthPlaneConfig(variant, intensity, prefersReduced);

  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start end", "end start"],
  });

  const springConfig = { stiffness: 120, damping: 28, mass: 0.35 };
  const smoothGridY = useSpring(
    useTransform(scrollYProgress, [0, 1], [config.gridY.from, config.gridY.to]),
    springConfig
  );
  const smoothContourY = useSpring(
    useTransform(scrollYProgress, [0, 1], [config.contourY.from, config.contourY.to]),
    springConfig
  );
  const smoothContourX = useSpring(
    useTransform(scrollYProgress, [0, 1], [config.contourX.from, config.contourX.to]),
    springConfig
  );
  const smoothContourRotate = useSpring(
    useTransform(scrollYProgress, [0, 1], [config.contourRotate.from, config.contourRotate.to]),
    springConfig
  );
  const smoothDatumY = useSpring(
    useTransform(scrollYProgress, [0, 1], [config.datumY.from, config.datumY.to]),
    springConfig
  );
  const smoothDatumX = useSpring(
    useTransform(scrollYProgress, [0, 1], [config.datumX.from, config.datumX.to]),
    springConfig
  );
  const smoothWashY = useSpring(
    useTransform(scrollYProgress, [0, 1], [config.washY.from, config.washY.to]),
    springConfig
  );
  const smoothWashScale = useSpring(
    useTransform(scrollYProgress, [0, 1], [config.washScale.from, config.washScale.to]),
    springConfig
  );
  const smoothScale = useSpring(
    useTransform(scrollYProgress, [0, 1], [config.scale.from, config.scale.to]),
    springConfig
  );
  const strokeDrawProgress = useSpring(
    useTransform(scrollYProgress, [0.06, 0.72], prefersReduced ? [1, 1] : [0.18, 1]),
    { stiffness: 95, damping: 24, mass: 0.4 }
  );

  return (
    <div
      aria-hidden="true"
      data-testid={testId}
      data-parallax-variant={variant}
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Plane 1: Soft calibrated radial atmospheric depth wash */}
      <motion.div
        data-parallax-plane="wash"
        style={{ y: smoothWashY, scale: smoothWashScale }}
        className="absolute -inset-y-16 inset-x-0 will-change-transform bg-[radial-gradient(ellipse_62%_48%_at_80%_22%,rgba(37,99,235,0.085),transparent_72%),radial-gradient(ellipse_55%_44%_at_18%_82%,rgba(14,165,233,0.055),transparent_72%)] dark:bg-[radial-gradient(ellipse_62%_48%_at_80%_22%,rgba(59,130,246,0.13),transparent_72%),radial-gradient(ellipse_55%_44%_at_18%_82%,rgba(56,189,248,0.09),transparent_72%)]"
      />

      {/* Plane 2: Coordinate grid receding plane with feathered viewport mask */}
      <motion.div
        data-parallax-plane="grid"
        style={{ y: smoothGridY, scale: smoothScale }}
        className="absolute -inset-y-16 inset-x-0 topo-grid-bg opacity-70 dark:opacity-80 will-change-transform [mask-image:radial-gradient(ellipse_92%_82%_at_50%_50%,#000_48%,transparent_100%)]"
      />

      {/* Plane 3: Counter-drifting & scroll-traced cartographic contour geometry */}
      <motion.div
        data-parallax-plane="contour"
        style={{ y: smoothContourY, x: smoothContourX, rotate: smoothContourRotate }}
        className="absolute -inset-y-16 -inset-x-8 will-change-transform"
      >
        {variant === "topographic" && (
          <svg
            viewBox="0 0 1440 720"
            preserveAspectRatio="none"
            className="w-full h-full text-blue-700/[0.105] dark:text-blue-400/[0.135]"
            fill="none"
          >
            <motion.path
              d="M-80 180 C 260 95, 510 285, 860 190 C 1150 110, 1320 205, 1520 145"
              stroke="currentColor"
              strokeWidth="1.35"
              style={{ pathLength: strokeDrawProgress }}
            />
            <motion.path
              d="M-80 265 C 290 175, 535 355, 895 260 C 1165 188, 1345 278, 1520 220"
              stroke="currentColor"
              strokeWidth="1.05"
              strokeDasharray="6 6"
              style={{ pathLength: strokeDrawProgress }}
            />
            <motion.path
              d="M-80 510 C 310 420, 610 610, 960 495 C 1210 412, 1365 510, 1520 460"
              stroke="currentColor"
              strokeWidth="1.35"
              style={{ pathLength: strokeDrawProgress }}
            />
            <motion.path
              d="M-80 585 C 330 500, 640 675, 995 570 C 1225 498, 1375 585, 1520 535"
              stroke="currentColor"
              strokeWidth="0.95"
              style={{ pathLength: strokeDrawProgress }}
            />
          </svg>
        )}

        {variant === "meridian" && (
          <svg
            viewBox="0 0 1440 760"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full text-slate-800/[0.085] dark:text-blue-300/[0.12]"
            fill="none"
          >
            <motion.circle
              cx="1160"
              cy="360"
              r="240"
              stroke="currentColor"
              strokeWidth="1.15"
              style={{ pathLength: strokeDrawProgress }}
            />
            <motion.circle
              cx="1160"
              cy="360"
              r="370"
              stroke="currentColor"
              strokeWidth="1.05"
              strokeDasharray="4 8"
              style={{ pathLength: strokeDrawProgress }}
            />
            <motion.circle
              cx="1160"
              cy="360"
              r="510"
              stroke="currentColor"
              strokeWidth="0.9"
              style={{ pathLength: strokeDrawProgress }}
            />
            <line x1="1160" y1="0" x2="1160" y2="760" stroke="currentColor" strokeWidth="0.8" />
            <line x1="620" y1="360" x2="1440" y2="360" stroke="currentColor" strokeWidth="0.8" />
          </svg>
        )}

        {variant === "coordinate-wash" && (
          <svg
            viewBox="0 0 1440 720"
            preserveAspectRatio="none"
            className="w-full h-full text-blue-700/[0.09] dark:text-sky-400/[0.12]"
            fill="none"
          >
            <motion.path
              d="M-60 610 L 1500 130"
              stroke="currentColor"
              strokeWidth="1.1"
              strokeDasharray="5 8"
              style={{ pathLength: strokeDrawProgress }}
            />
            <motion.path
              d="M-60 470 C 420 400, 920 310, 1500 210"
              stroke="currentColor"
              strokeWidth="1.25"
              style={{ pathLength: strokeDrawProgress }}
            />
            <motion.path
              d="M180 -40 L 540 760"
              stroke="currentColor"
              strokeWidth="0.9"
              strokeDasharray="3 9"
              style={{ pathLength: strokeDrawProgress }}
            />
          </svg>
        )}

        {variant === "orbital-grid" && (
          <svg
            viewBox="0 0 1440 760"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full text-blue-700/[0.095] dark:text-cyan-400/[0.125]"
            fill="none"
          >
            <motion.ellipse
              cx="720"
              cy="380"
              rx="640"
              ry="210"
              transform="rotate(-11 720 380)"
              stroke="currentColor"
              strokeWidth="1.2"
              style={{ pathLength: strokeDrawProgress }}
            />
            <motion.ellipse
              cx="720"
              cy="380"
              rx="490"
              ry="155"
              transform="rotate(-11 720 380)"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="5 7"
              style={{ pathLength: strokeDrawProgress }}
            />
            <motion.path
              d="M-60 640 Q 720 120, 1500 420"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeDasharray="3 6"
              style={{ pathLength: strokeDrawProgress }}
            />
            <line x1="220" y1="680" x2="1220" y2="80" stroke="currentColor" strokeWidth="0.75" />
          </svg>
        )}
      </motion.div>

      {/* Plane 4: Foreground-near cartographic datum crosshair reticles */}
      <motion.div
        data-parallax-plane="datum"
        style={{ y: smoothDatumY, x: smoothDatumX }}
        className="absolute -inset-y-12 -inset-x-6 will-change-transform"
      >
        <svg
          viewBox="0 0 1440 720"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full text-blue-700/[0.11] dark:text-cyan-300/[0.14]"
          fill="none"
        >
          <g stroke="currentColor" strokeWidth="1">
            {/* Upper right calibration reticle */}
            <line x1="1260" y1="112" x2="1284" y2="112" />
            <line x1="1272" y1="100" x2="1272" y2="124" />
            <circle cx="1272" cy="112" r="5" strokeWidth="0.85" />

            {/* Lower left calibration reticle */}
            <line x1="148" y1="590" x2="172" y2="590" />
            <line x1="160" y1="578" x2="160" y2="602" />
            <circle cx="160" cy="590" r="5" strokeWidth="0.85" />

            {/* Subtle mid-span ticks */}
            <line x1="712" y1="68" x2="728" y2="68" strokeOpacity="0.65" />
            <line x1="712" y1="652" x2="728" y2="652" strokeOpacity="0.65" />
          </g>
        </svg>
      </motion.div>
    </div>
  );
}

/**
 * Counter-drifting vertical masonry column driven strictly by vertical scroll (GPU translateY).
 */
export function VelocityParallaxColumn({
  children,
  shiftPx = 18,
  className = "",
}: {
  children: ReactNode;
  shiftPx?: number;
  className?: string;
}) {
  const colRef = useRef<HTMLDivElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({
    target: colRef,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.35 });
  const y = useTransform(
    smooth,
    [0, 1],
    prefersReduced ? [0, 0] : [-shiftPx, shiftPx]
  );

  return (
    <motion.div
      ref={colRef}
      style={prefersReduced ? undefined : { y }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-scrubbed horizontal progress bar synced directly to a target section container.
 */
export function ScrollScrubBar({
  targetRef,
  className = "",
}: {
  targetRef: RefObject<HTMLElement | null>;
  className?: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start 80%", "end 45%"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 130, damping: 26, mass: 0.35 });

  return (
    <div
      aria-hidden="true"
      className={`h-1 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden ${className}`}
    >
      <motion.div
        style={{ scaleX: prefersReduced ? 1 : smooth }}
        className="h-full w-full origin-left bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 will-change-transform"
      />
    </div>
  );
}

/**
 * Orbital nadir optical scan line sliding cleanly down across aerial/satellite imagery frames on scroll.
 */
export function ScrollNadirScanFrame({
  children,
  className = "",
  label = "NADIR PASS",
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ["start 90%", "end 25%"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.4 });
  const topPct = useTransform(smooth, [0, 1], ["12%", "88%"]);
  const lineOpacity = useTransform(smooth, [0, 0.1, 0.9, 1], [0, 0.9, 0.9, 0]);

  return (
    <div ref={frameRef} className={`relative overflow-hidden ${className}`}>
      {children}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{ top: topPct, opacity: lineOpacity }}
          className="pointer-events-none absolute left-0 right-0 z-20 flex items-center"
        >
          <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_8px_rgba(34,211,238,0.65)]" />
          <span className="absolute right-3 -top-4 font-mono text-[9px] tracking-wider text-cyan-300 bg-blue-900/80 px-1.5 py-0.5 rounded border border-cyan-500/40">
            {label}
          </span>
        </motion.div>
      )}
    </div>
  );
}

/**
 * Scroll-pinned narrative hook: tracks which vertical story step is currently in view and syncs the pinned panel.
 */
export function useScrollActiveStep(stepIds: readonly string[], defaultId: string): string {
  const [activeId, setActiveId] = useState<string>(defaultId);

  useEffect(() => {
    if (stepIds.length === 0) return;

    let rafId = 0;
    const sync = () => {
      rafId = 0;
      const viewportAnchor = window.scrollY + window.innerHeight * 0.42;
      let winner = stepIds[0];
      for (const id of stepIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const absTop = el.getBoundingClientRect().top + window.scrollY;
        if (absTop <= viewportAnchor) {
          winner = id;
        }
      }
      setActiveId((prev) => (prev === winner ? prev : winner));
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [stepIds]);

  return activeId;
}

