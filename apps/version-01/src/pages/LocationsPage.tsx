import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, Building2, Compass, Mail, MapPin, Phone, Users } from "lucide-react";
import { COMPANY_INFO, REGIONAL_OFFICES } from "../data/companyData";
import { SectionHeader } from "../components/ScrollPrimitives";

export default function LocationsPage() {
  return (
    <section className="pt-20 md:pt-32 pb-16 md:pb-24 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 sm:mb-10">
          <SectionHeader
            index="09"
            category="Regional Footprint"
            title="Engineering Offices Across"
            highlight="Egypt & The Gulf"
            description="Connect with our regional engineering hubs in Giza, New Administrative Capital, Riyadh, and Muscat for localized project delivery and field operations."
          />
        </div>

        {/* Regional Geodetic Standards & Coverage Summary */}
        <div className="mb-6 sm:mb-8 grid grid-cols-2 md:grid-cols-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-x divide-y md:divide-y-0 divide-slate-200 dark:divide-slate-800 overflow-hidden">
          {[
            { region: "Egypt National Corridors", datum: "EPSG:22992 ETM · UTM 35/36N", count: "195+ Programs · Regional Hub" },
            { region: "Kingdom of Saudi Arabia", datum: "Ain el Abd / MTRF · UTM 37–39N", count: "80+ Programs · KSA Hub" },
            { region: "Sultanate of Oman", datum: "WGS 84 / PSD93 · UTM 40N · IHO S-44", count: "Coastal & Corridor Ops" },
          ].map((zone, idx) => (
            <div
              key={zone.region}
              className={`p-3 sm:p-5 ${idx === 2 ? "col-span-2 md:col-span-1" : ""}`}
            >
              <div className="text-[10px] sm:text-xs font-mono text-blue-600 dark:text-blue-400 truncate">
                {zone.datum}
              </div>
              <div className="font-display font-bold text-xs sm:text-base text-slate-950 dark:text-white mt-0.5 sm:mt-1">
                {zone.region}
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1">
                {zone.count}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-6">
          {REGIONAL_OFFICES.map((office, idx) => (
            <motion.article
              key={office.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-6 md:p-7 flex flex-col justify-between gap-3 sm:gap-6 geo-card-surface"
            >
              <div className="space-y-2.5 sm:space-y-4">
                <div className="flex items-start justify-between gap-2 sm:gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-mono text-blue-600 dark:text-blue-400">
                      <Compass className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{office.coordsLabel}</span>
                    </div>
                    <h2 className="font-display font-bold text-sm sm:text-xl md:text-2xl text-slate-950 dark:text-white mt-1 sm:mt-1.5 leading-snug">
                      {office.name}
                    </h2>
                    <div className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {office.city}
                    </div>
                  </div>
                  <span className="hidden sm:inline font-mono text-xs text-slate-400 dark:text-slate-500 shrink-0">
                    0{idx + 1}
                  </span>
                </div>

                <p className="text-[11px] sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
                  {office.focus}
                </p>

                <div className="hidden sm:grid grid-cols-2 gap-4 py-3.5 border-y border-slate-200 dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-2.5">
                    <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Delivered Programs</div>
                      <div className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                        {office.projects} Projects
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Users className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Operations Desk</div>
                      <div className="font-mono font-semibold text-slate-900 dark:text-white">
                        Full-Stack GIS &amp; Field
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 sm:space-y-2.5 text-[11px] sm:text-xs md:text-sm text-slate-600 dark:text-slate-300 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200 dark:border-slate-800">
                  <div className="flex items-start gap-1.5 sm:gap-2.5">
                    <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="line-clamp-2 sm:line-clamp-none">{office.address}</span>
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2.5">
                    <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                    <a
                      href={`tel:${office.phone.replace(/\s+/g, "")}`}
                      className="font-mono truncate hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      {office.phone}
                    </a>
                  </div>
                  <div className="hidden sm:flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                    <a
                      href={`mailto:${office.email}`}
                      className="font-mono break-all hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      {office.email}
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-1 sm:pt-2">
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 w-full sm:w-auto px-2.5 py-2 sm:px-4 sm:py-2.5 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700 text-white text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors"
                >
                  <span className="sm:hidden truncate">Consult · {office.city.split(",")[0]}</span>
                  <span className="hidden sm:inline">Schedule Consultation · {office.city.split(",")[0]}</span>
                  <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Dokki Engineering Facility Photo Strip */}
        <div className="mt-8 sm:mt-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                48 Giza St, Dokki · Command &amp; Training Campus
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-0.5">
                Inside Our Giza Operations Center
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {COMPANY_INFO.coords}
            </span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {COMPANY_INFO.hqImages.map((img, i) => (
              <div
                key={img}
                className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 aspect-[4/3] bg-slate-900"
              >
                <img
                  src={img}
                  alt={`GeoInformatics Giza engineering studio ${i + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
