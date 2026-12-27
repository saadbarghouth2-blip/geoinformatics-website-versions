import { MouseEvent, ReactNode, RefObject, useEffect, useRef } from "react";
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

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    mass: 0.25,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[60] h-[2px] origin-left bg-blue-600 dark:bg-blue-400 pointer-events-none"
      style={{ scaleX }}
    />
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
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{
        duration: prefersReduced ? 0 : 0.36,
        delay: prefersReduced ? 0 : delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function InteractiveSpotlightCard({
  children,
  className = "",
  delay = 0,
  spotlightColor = "rgba(37, 99, 235, 0.085)",
  as = "div",
  testId,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  spotlightColor?: string;
  as?: "div" | "article";
  testId?: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    mouseX.set(-300);
    mouseY.set(-300);
  };

  const spotlightBg = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 75%)`;

  const Component = as === "article" ? motion.article : motion.div;

  return (
    <Component
      data-testid={testId}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={prefersReduced ? undefined : { y: -3 }}
      whileTap={prefersReduced ? undefined : { scale: 0.988 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{
        duration: prefersReduced ? 0 : 0.28,
        delay: prefersReduced ? 0 : delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`group relative overflow-hidden ${className}`}
    >
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          style={{ background: spotlightBg }}
        />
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
}: {
  index: string;
  category: string;
  title: string;
  highlight?: string;
  description?: string;
  align?: "left" | "center";
}) {
  const centered = align === "center";
  return (
    <div className={centered ? "max-w-2xl mx-auto text-center" : "max-w-2xl"}>
      <div
        className={`flex items-center gap-2 text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 mb-2 sm:mb-3 ${
          centered ? "justify-center" : ""
        }`}
      >
        <span className="font-mono text-blue-600 dark:text-blue-400">{index}</span>
        <span aria-hidden="true">·</span>
        <span>{category}</span>
      </div>
      <h2 className="font-display font-bold text-2xl sm:text-3xl md:text-4xl text-slate-950 dark:text-white tracking-tight leading-tight [text-wrap:balance]">
        {title}{" "}
        {highlight ? (
          <span className="text-blue-600 dark:text-blue-400">{highlight}</span>
        ) : null}
      </h2>
      {description ? (
        <p className="mt-2 sm:mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function ParallaxLayer({
  children,
  targetRef,
  offset = 18,
  className = "",
  scale = 1,
}: {
  children?: ReactNode;
  targetRef?: RefObject<HTMLElement | null>;
  offset?: number;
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

  const rawY = useTransform(scrollYProgress, [0, 1], [from, to]);
  const smoothY = useSpring(rawY, {
    stiffness: 140,
    damping: 28,
    mass: 0.35,
  });

  return (
    <motion.div
      ref={targetRef ? undefined : localRef}
      style={{ y: smoothY, scale }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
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
  const smoothWashY = useSpring(
    useTransform(scrollYProgress, [0, 1], [config.washY.from, config.washY.to]),
    springConfig
  );
  const smoothScale = useSpring(
    useTransform(scrollYProgress, [0, 1], [config.scale.from, config.scale.to]),
    springConfig
  );

  return (
    <div
      aria-hidden="true"
      data-testid={testId}
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Plane 1: Soft calibrated radial atmospheric depth wash */}
      <motion.div
        data-parallax-plane="wash"
        style={{ y: smoothWashY }}
        className="absolute -inset-y-16 inset-x-0 will-change-transform bg-[radial-gradient(ellipse_62%_48%_at_80%_22%,rgba(37,99,235,0.065),transparent_72%),radial-gradient(ellipse_55%_44%_at_18%_82%,rgba(14,165,233,0.045),transparent_72%)] dark:bg-[radial-gradient(ellipse_62%_48%_at_80%_22%,rgba(59,130,246,0.11),transparent_72%),radial-gradient(ellipse_55%_44%_at_18%_82%,rgba(56,189,248,0.075),transparent_72%)]"
      />

      {/* Plane 2: Coordinate grid receding plane with feathered viewport mask */}
      <motion.div
        data-parallax-plane="grid"
        style={{ y: smoothGridY, scale: smoothScale }}
        className="absolute -inset-y-16 inset-x-0 topo-grid-bg opacity-65 dark:opacity-75 will-change-transform [mask-image:radial-gradient(ellipse_92%_82%_at_50%_50%,#000_48%,transparent_100%)]"
      />

      {/* Plane 3: Counter-drifting cartographic contour / meridian linework */}
      <motion.div
        data-parallax-plane="contour"
        style={{ y: smoothContourY, x: smoothContourX }}
        className="absolute -inset-y-16 -inset-x-6 will-change-transform"
      >
        {variant === "topographic" && (
          <svg
            viewBox="0 0 1440 720"
            preserveAspectRatio="none"
            className="w-full h-full text-blue-700/[0.08] dark:text-blue-400/[0.11]"
            fill="none"
          >
            <path
              d="M-80 180 C 260 95, 510 285, 860 190 C 1150 110, 1320 205, 1520 145"
              stroke="currentColor"
              strokeWidth="1.25"
            />
            <path
              d="M-80 265 C 290 175, 535 355, 895 260 C 1165 188, 1345 278, 1520 220"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
            <path
              d="M-80 510 C 310 420, 610 610, 960 495 C 1210 412, 1365 510, 1520 460"
              stroke="currentColor"
              strokeWidth="1.25"
            />
            <path
              d="M-80 585 C 330 500, 640 675, 995 570 C 1225 498, 1375 585, 1520 535"
              stroke="currentColor"
              strokeWidth="0.9"
            />
          </svg>
        )}

        {variant === "meridian" && (
          <svg
            viewBox="0 0 1440 760"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full text-slate-800/[0.065] dark:text-blue-300/[0.10]"
            fill="none"
          >
            <circle cx="1160" cy="360" r="240" stroke="currentColor" strokeWidth="1" />
            <circle
              cx="1160"
              cy="360"
              r="370"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="4 8"
            />
            <circle cx="1160" cy="360" r="510" stroke="currentColor" strokeWidth="0.85" />
            <line x1="1160" y1="0" x2="1160" y2="760" stroke="currentColor" strokeWidth="0.8" />
            <line x1="620" y1="360" x2="1440" y2="360" stroke="currentColor" strokeWidth="0.8" />
          </svg>
        )}

        {variant === "coordinate-wash" && (
          <svg
            viewBox="0 0 1440 720"
            preserveAspectRatio="none"
            className="w-full h-full text-blue-700/[0.065] dark:text-sky-400/[0.095]"
            fill="none"
          >
            <path
              d="M-60 610 L 1500 130"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="5 8"
            />
            <path
              d="M-60 470 C 420 400, 920 310, 1500 210"
              stroke="currentColor"
              strokeWidth="1.15"
            />
            <path
              d="M180 -40 L 540 760"
              stroke="currentColor"
              strokeWidth="0.85"
              strokeDasharray="3 9"
            />
          </svg>
        )}
      </motion.div>
    </div>
  );
}
