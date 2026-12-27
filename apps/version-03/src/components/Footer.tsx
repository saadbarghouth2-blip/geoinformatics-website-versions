import { Link } from "react-router-dom";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { COMPANY_INFO } from "../data/companyData";
import { MagneticAction, RevealBlock } from "./ScrollPrimitives";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-slate-50 dark:bg-blue-900 border-t border-slate-200 dark:border-slate-800/80 text-slate-600 dark:text-slate-400 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        {/* Top Conversion Banner */}
        <RevealBlock variant="clip" className="mb-8 md:mb-14">
          <div className="rounded-xl bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 p-5 md:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 md:gap-6">
            <div className="max-w-2xl">
              <h2 className="font-display font-bold text-xl md:text-3xl text-slate-900 dark:text-white tracking-tight leading-[1.2] [text-wrap:balance]">
                Ready to deploy spatial intelligence across your infrastructure?
              </h2>
              <p className="mt-2 sm:mt-2.5 text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-[60ch]">
                Speak with our geospatial architects in Giza, Riyadh, or Muscat to scope your Enterprise
                GIS, GeoAI, or Digital Twin program.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
              <MagneticAction strength={3.5}>
                <Link
                  to="/contact"
                  className="geo-btn-sweep group inline-flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>Schedule Discovery Call</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </Link>
              </MagneticAction>
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
              >
                <span>View Portfolio</span>
              </Link>
            </div>
          </div>
        </RevealBlock>

        {/* Structured Corporate Footer Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-6 md:gap-10 pb-8 md:pb-12 border-b border-slate-200 dark:border-slate-800/80">
          <div className="col-span-2 lg:col-span-4 space-y-3 sm:space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="h-9 w-9 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800">
                <img
                  src={COMPANY_INFO.logo}
                  alt="GeoInformatics"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </span>
              <span className="font-display font-bold text-lg text-slate-900 dark:text-white">
                Geo<span className="text-blue-600 dark:text-blue-400">Informatics</span>
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-[1.65] max-w-sm">
              {COMPANY_INFO.legalName} — delivering Spatial Data Infrastructures, remote sensing,
              hydrographic and UAV surveying, and GIS capacity building for over 30 years.
            </p>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {COMPANY_INFO.coords}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={COMPANY_INFO.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GeoInformatics on LinkedIn"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 hover:border-blue-500 dark:hover:border-blue-400 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 text-xs font-medium transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
                <span>LinkedIn</span>
              </a>
              <a
                href={COMPANY_INFO.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GeoInformatics on Facebook"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 hover:border-blue-500 dark:hover:border-blue-400 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 text-xs font-medium transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                </svg>
                <span>Facebook</span>
              </a>
            </div>
          </div>

          <div className="col-span-1 lg:col-span-2 space-y-2.5 sm:space-y-3">
            <h3 className="font-display text-[13px] font-semibold text-slate-950 dark:text-white">
              Capabilities
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link to="/services" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  GIS &amp; EO Services
                </Link>
              </li>
              <li>
                <Link to="/remote-sensing" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Remote Sensing Atlas
                </Link>
              </li>
              <li>
                <Link to="/globe" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  3D Orbital Globe
                </Link>
              </li>
              <li>
                <Link to="/insights" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Applied Spatial Insights
                </Link>
              </li>
              <li>
                <Link to="/industries" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Industry Solutions
                </Link>
              </li>
              <li>
                <Link to="/training" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Training Academy
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-1 lg:col-span-3 space-y-2.5 sm:space-y-3">
            <h3 className="font-display text-[13px] font-semibold text-slate-950 dark:text-white">
              Company &amp; Evidence
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs sm:text-sm">
              <li>
                <Link to="/projects" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Projects
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Gallery
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Engineering Blog
                </Link>
              </li>
              <li>
                <Link to="/timeline" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Milestones
                </Link>
              </li>
              <li>
                <Link to="/partners" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Partners
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  FAQ Hub
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-3 space-y-2.5 sm:space-y-3">
            <h3 className="font-display text-[13px] font-semibold text-slate-950 dark:text-white">
              Headquarters
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{COMPANY_INFO.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                <a href={`tel:${COMPANY_INFO.phone.replace(/\s+/g, "")}`} className="font-mono hover:text-blue-600 dark:hover:text-blue-400">
                  {COMPANY_INFO.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                <a href={`mailto:${COMPANY_INFO.email}`} className="break-all hover:text-blue-600 dark:hover:text-blue-400">
                  {COMPANY_INFO.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-xs text-slate-500 dark:text-slate-500">
          <p>© {year} {COMPANY_INFO.legalName}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="/assets/image-credits.html" className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors">Image credits</a>
            <Link to="/contact" className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
