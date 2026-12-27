import { useState } from "react";
import { useReducedMotion } from "motion/react";
import { CLIENT_SECTORS } from "../data/companyData";

export default function ClientStrip() {
  const prefersReduced = Boolean(useReducedMotion());
  const [paused, setPaused] = useState(false);

  return (
    <section
      aria-label="Organizations and sectors served"
      className="bg-white dark:bg-slate-950 border-y border-slate-200 dark:border-slate-800/80 py-5 sm:py-8 overflow-hidden transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-3 sm:mb-5 flex items-center justify-between gap-4">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Trusted by ministries, urban authorities, and energy leaders across the MENA region
        </p>
        <span className="hidden sm:inline text-xs font-mono text-slate-400 dark:text-slate-500">
          EGYPT · KSA · OMAN
        </span>
      </div>

      {/* Smooth feathered infinite horizontal marquee with hover pause */}
      <div
        className="relative flex overflow-x-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          className={`flex items-center gap-10 whitespace-nowrap py-1 will-change-transform ${
            prefersReduced ? "" : "animate-[geo-marquee_28s_linear_infinite]"
          }`}
          style={{ animationPlayState: paused ? "paused" : "running" }}
        >
          {[...CLIENT_SECTORS, ...CLIENT_SECTORS].map((name, idx) => (
            <div key={`${name}-${idx}`} className="flex items-center gap-10 group">
              <span className="font-display font-semibold text-sm md:text-base tracking-tight text-slate-700 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-150">
                {name}
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                /
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
