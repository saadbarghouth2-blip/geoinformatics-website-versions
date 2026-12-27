import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PROJECTS } from "../data/companyData";
import {
  InteractiveSpotlightCard,
  ParallaxLayer,
  RevealBlock,
  ScrollParallaxImage,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
} from "./ScrollPrimitives";

const FEATURED_SLUGS = ["elDabaa", "newObour", "omanMarina", "rsKsa"];

export default function FeaturedProjects() {
  const sectionRef = useRef<HTMLElement>(null);
  const featured = PROJECTS.filter((p) => FEATURED_SLUGS.includes(p.slug));

  return (
    <section
      ref={sectionRef}
      id="featured-projects"
      className="scroll-mt-24 relative overflow-x-clip py-12 md:py-24 bg-white dark:bg-blue-900 border-t border-slate-200/70 dark:border-slate-800/70 transition-colors duration-300"
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="topographic"
        intensity={0.85}
        testId="projects-parallax-backdrop"
      />
      <ScrollSectionStage className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-12">
          <SectionHeader
            index="05"
            category="Delivered Programs"
            title="Selected Infrastructure &"
            highlight="Spatial Case Studies"
            description="National transport corridors, smart city utility grids, coastal bathymetry, and satellite monitoring across Egypt and the Gulf."
          />
          <RevealBlock variant="right" delay={0.1}>
            <Link
              to="/projects"
              className="group inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              <span>Explore All Projects</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </RevealBlock>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-6">
          {featured.map((project, idx) => (
            <ParallaxLayer
              key={project.id}
              targetRef={sectionRef}
              offset={idx % 2 === 0 ? -8 : 10}
              className="h-full"
            >
              <InteractiveSpotlightCard
                as="article"
                tilt
                variant={idx % 2 === 0 ? "left" : "right"}
                delay={idx * 0.07}
                className="h-full rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 dark:hover:border-blue-400/50 bg-slate-50/50 dark:bg-blue-800/60 overflow-hidden flex flex-col transition-colors"
              >
                <div className="relative z-10 aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-blue-800">
                  <ScrollParallaxImage
                    src={project.image}
                    alt={project.title}
                    panPx={10}
                    className="transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                  <div className="absolute bottom-2 left-2.5 right-2.5 sm:bottom-3 sm:left-4 sm:right-4 flex items-center justify-between text-[10px] sm:text-xs font-mono text-slate-200 transition-opacity duration-200 group-hover:opacity-0">
                    <span className="truncate">{project.entity}</span>
                    <span className="hidden sm:inline shrink-0">{project.coords}</span>
                  </div>

                  {/* Subtle hover-reveal spatial context scrim */}
                  <div className="pointer-events-none hidden sm:flex absolute inset-x-0 bottom-0 p-4 flex-col justify-end bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent opacity-0 translate-y-2 transition-all duration-200 ease-out group-hover:opacity-100 group-hover:translate-y-0">
                    <div className="text-[11px] font-mono text-cyan-300 truncate">
                      {project.coords} · {project.entity}
                    </div>
                    <div className="text-xs text-slate-100 leading-snug line-clamp-2 mt-1">
                      {project.highlights.slice(0, 2).join(" · ")}
                    </div>
                  </div>
                </div>

                <div className="relative z-10 p-3.5 sm:p-6 flex-1 flex flex-col justify-between gap-3 sm:gap-4">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mb-1.5 truncate">
                      <span>{project.category}</span>
                      <span aria-hidden="true" className="hidden sm:inline mx-2">·</span>
                      <span className="hidden sm:inline">{project.shortTitle}</span>
                    </div>
                    <h3 className="font-display font-bold text-[13px] sm:text-xl leading-snug text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 sm:line-clamp-none">
                      {project.title}
                    </h3>
                    <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-[1.6] line-clamp-3 sm:line-clamp-none max-w-[58ch]">
                      {project.description}
                    </p>
                  </div>

                  <div className="pt-2.5 sm:pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 sm:gap-4">
                    <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 truncate">
                      {project.highlights.slice(0, 2).join(" · ")}
                    </span>
                    <Link
                      to={`/projects?project=${project.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>Case Study</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </InteractiveSpotlightCard>
            </ParallaxLayer>
          ))}
        </div>
      </ScrollSectionStage>
    </section>
  );
}
