import { useState } from "react";
import { motion } from "motion/react";
import { Maximize2, X } from "lucide-react";
import { PROJECTS, ProjectItem } from "../data/companyData";
import ModalPortal from "../components/ModalPortal";
import { SectionHeader } from "../components/ScrollPrimitives";

const SECTIONS = ["All", "Transport", "Environment", "Private", "NUCA"] as const;

export default function GalleryPage() {
  const [section, setSection] = useState<string>("All");
  const [selected, setSelected] = useState<ProjectItem | null>(null);

  const items = section === "All" ? PROJECTS : PROJECTS.filter((p) => p.category === section);

  return (
    <section className="pt-20 md:pt-32 pb-16 md:pb-24 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-6 md:mb-12">
          <SectionHeader
            index="03"
            category="Cartographic & Field Deliverables"
            title="Project Visual"
            highlight="Archive"
            description="Inspect orthomosaics, corridor alignments, hydrographic charts, and 3D city models produced across our engineering engagements."
          />

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0 self-start md:self-auto">
            {SECTIONS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setSection(tab)}
                className={`px-2.5 py-1.5 sm:px-3 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  section === tab
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              aria-label={`Inspect visual deliverable for ${item.title}`}
              className="group text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden geo-card-surface active:scale-[0.985] transition-transform"
            >
              <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
                <span className="hidden sm:inline-flex absolute top-3 right-3 h-8 w-8 rounded-lg bg-slate-950/70 text-white opacity-0 group-hover:opacity-100 transition-opacity items-center justify-center">
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <div className="absolute bottom-2 left-2.5 right-2.5 sm:bottom-3 sm:left-4 sm:right-4">
                  <div className="text-[10px] sm:text-[11px] font-mono text-blue-300 truncate">
                    {item.category} · {item.epsg || "WGS84"}
                    <span className="hidden sm:inline"> · {item.coords}</span>
                  </div>
                  <div className="font-display font-semibold text-xs sm:text-base text-white mt-0.5 truncate">
                    {item.shortTitle}
                  </div>
                </div>
              </div>
              <div className="px-2.5 py-2 sm:px-4 sm:py-3 flex items-center justify-between gap-2 sm:gap-3 text-[10px] sm:text-xs border-t border-slate-200 dark:border-slate-800">
                <span className="font-mono text-slate-600 dark:text-slate-300 truncate">
                  {item.sensor || "Multi-Sensor Geomatics"}
                </span>
                <span className="hidden sm:inline font-mono text-blue-600 dark:text-blue-400 whitespace-nowrap shrink-0">
                  {item.extent || item.year || "Production"}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <ModalPortal isOpen={Boolean(selected)} onClose={() => setSelected(null)}>
        {selected && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[calc(100vh-3rem)] rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-2xl flex flex-col"
          >
            <div className="shrink-0 flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
              <div>
                <div className="text-xs font-mono text-blue-400">
                  {selected.entity} · {selected.coords}
                </div>
                <h3 className="font-display font-semibold text-white">{selected.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close lightbox"
                className="h-9 w-9 rounded-lg bg-slate-800 text-white hover:bg-blue-600 inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center flex-1 min-h-0 overflow-hidden">
              <img
                src={selected.image}
                alt={selected.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain max-h-[58vh]"
              />
            </div>
            <div className="shrink-0 px-5 py-4 space-y-3 border-t border-slate-800">
              <p className="text-sm text-slate-300 leading-relaxed">{selected.description}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-800 text-xs">
                <div>
                  <span className="font-mono text-slate-400 block">Sensor / Acquisition</span>
                  <span className="text-white font-medium">{selected.sensor || "Aerial & Field GNSS"}</span>
                </div>
                <div>
                  <span className="font-mono text-slate-400 block">Datum &amp; Extent</span>
                  <span className="text-white font-medium">
                    {selected.epsg || "ETM / WGS84"} · {selected.extent || "Regional"}
                  </span>
                </div>
                <div>
                  <span className="font-mono text-slate-400 block">Verified Outcome</span>
                  <span className="text-blue-300 font-medium">{selected.outcome || "Commissioned Deliverable"}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </ModalPortal>
    </section>
  );
}
