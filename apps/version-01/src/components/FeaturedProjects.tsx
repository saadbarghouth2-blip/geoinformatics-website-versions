import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { PROJECTS } from "../data/companyData";
import {
  RevealBlock,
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
      className="relative overflow-hidden py-12 md:py-24 bg-white dark:bg-slate-950 border-t border-slate-200/70 dark:border-slate-800/70 transition-colors duration-300"
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="topographic"
        intensity={0.85}
        testId="projects-parallax-backdrop"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-6 md:mb-12">
          <SectionHeader
            index="05"
            category="Delivered Programs"
            title="Selected Infrastructure &"
            highlight="Spatial Case Studies"
            description="National transport corridors, smart city utility grids, coastal bathymetry, and satellite monitoring across Egypt and the Gulf."
          />
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Explore All Projects</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </RevealBlock>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-6">
          {featured.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileTap={{ scale: 0.985 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.32, delay: idx * 0.04 }}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 overflow-hidden flex flex-col geo-card-surface"
            >
              <div className="relative aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-slate-900">
                <img
                  src={project.image}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                <div className="absolute bottom-2 left-2.5 right-2.5 sm:bottom-3 sm:left-4 sm:right-4 flex items-center justify-between text-[10px] sm:text-xs font-mono text-slate-200">
                  <span className="truncate">{project.entity}</span>
                  <span className="hidden sm:inline shrink-0">{project.coords}</span>
                </div>
              </div>

              <div className="p-3 sm:p-6 flex-1 flex flex-col justify-between gap-2.5 sm:gap-4">
                <div>
                  <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mb-1 sm:mb-1.5 truncate">
                    <span>{project.category}</span>
                    <span aria-hidden="true" className="hidden sm:inline mx-2">·</span>
                    <span className="hidden sm:inline">{project.shortTitle}</span>
                  </div>
                  <h3 className="font-display font-bold text-xs sm:text-xl leading-snug text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 sm:line-clamp-none">
                    {project.title}
                  </h3>
                  <p className="mt-1 sm:mt-2 text-[11px] sm:text-sm text-slate-600 dark:text-slate-300 leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                    {project.description}
                  </p>
                </div>

                <div className="pt-2.5 sm:pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 sm:gap-4">
                  <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 truncate">
                    {project.highlights.slice(0, 2).join(" · ")}
                  </span>
                  <Link
                    to={`/projects?project=${project.id}`}
                    className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Case Study</span>
                    <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
