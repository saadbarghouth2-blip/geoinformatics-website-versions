import { useEffect, useRef, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, Moon, Sun, X } from "lucide-react";
import { COMPANY_INFO, SERVICES } from "../data/companyData";
import { INDUSTRY_SOLUTIONS } from "../data/solutionsData";

interface NavbarProps {
  theme: "light" | "dark";
  setTheme: (theme: "light" | "dark") => void;
}

type DropdownKey = "services" | "industries" | "training" | "company";

export default function Navbar({ theme, setTheme }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<DropdownKey | null>("services");
  const navRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const hoverOpenedRef = useRef<{ key: DropdownKey | null; time: number }>({
    key: null,
    time: 0,
  });
  const location = useLocation();

  const gisServices = SERVICES.filter((s) => s.category === "GIS & Engineering");
  const rsServices = SERVICES.filter((s) => s.category === "Remote Sensing & EO");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleOutside);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleOutside);
    };
  }, []);

  const scheduleClose = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setOpenDropdown(null), 160);
  };

  const openMenu = (key: DropdownKey) => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    hoverOpenedRef.current = { key, time: Date.now() };
    setOpenDropdown(key);
  };

  const toggleMenu = (key: DropdownKey) => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    const elapsedSinceHover = Date.now() - hoverOpenedRef.current.time;
    if (hoverOpenedRef.current.key === key && elapsedSinceHover < 450) {
      hoverOpenedRef.current = { key: null, time: 0 };
      setOpenDropdown(key);
      return;
    }
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  const isRouteActive = (prefixes: string[]) =>
    prefixes.some((p) => location.pathname === p || location.pathname.startsWith(`${p}/`));

  const isOverDarkHero =
    location.pathname === "/" && !scrolled && !mobileOpen && !openDropdown;

  const navItemClass = (active: boolean) =>
    active
      ? isOverDarkHero
        ? "text-blue-400"
        : "text-blue-600 dark:text-blue-400"
      : isOverDarkHero
      ? "text-slate-200 hover:text-white"
      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white";

  return (
    <header
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        isOverDarkHero
          ? "bg-transparent border-b border-transparent"
          : "bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800/80 shadow-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md py-1"
        >
          <span
            className={`h-9 w-9 rounded-lg overflow-hidden border shrink-0 flex items-center justify-center ${
              isOverDarkHero
                ? "border-white/20 bg-slate-900/80"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
            }`}
          >
            <img
              src={COMPANY_INFO.logo}
              alt="GeoInformatics logo"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </span>
          <span
            className={`font-display font-bold text-lg md:text-xl tracking-tight whitespace-nowrap shrink-0 transition-colors ${
              isOverDarkHero ? "text-white" : "text-slate-900 dark:text-white"
            }`}
          >
            Geo
            <span className={isOverDarkHero ? "text-blue-400" : "text-blue-600 dark:text-blue-400"}>
              Informatics
            </span>
          </span>
        </Link>

        {/* Zone 2: Enterprise Dropdown Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-5 xl:gap-7">
          {/* Direct About Link (First on Left Before Services) */}
          <NavLink
            to="/about"
            className={({ isActive }) =>
              `relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${navItemClass(
                isActive
              )}`
            }
          >
            {({ isActive }) => (
              <>
                <span>About</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-blue-600 dark:bg-blue-400"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
              </>
            )}
          </NavLink>

          {/* Services Mega Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => openMenu("services")}
            onMouseLeave={scheduleClose}
          >
            <button
              type="button"
              aria-expanded={openDropdown === "services"}
              aria-haspopup="true"
              onClick={() => toggleMenu("services")}
              className={`inline-flex items-center gap-1 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${navItemClass(
                isRouteActive(["/services"]) || openDropdown === "services"
              )}`}
            >
              <span>Services</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openDropdown === "services" ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {openDropdown === "services" && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 top-full pt-2 w-[620px]"
                >
                  <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-5 grid grid-cols-2 gap-6">
                    <div>
                      <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                        GIS &amp; Engineering
                      </div>
                      <ul className="space-y-1">
                        {gisServices.map((s) => (
                          <li key={s.id}>
                            <Link
                              to={`/services?focus=${s.id}`}
                              onClick={() => setOpenDropdown(null)}
                              className="block px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            >
                              {s.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                        Remote Sensing &amp; EO
                      </div>
                      <ul className="space-y-1">
                        {rsServices.map((s) => (
                          <li key={s.id}>
                            <Link
                              to={`/services?focus=${s.id}`}
                              onClick={() => setOpenDropdown(null)}
                              className="block px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            >
                              {s.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="col-span-2 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                      <Link
                        to="/remote-sensing"
                        onClick={() => setOpenDropdown(null)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>Remote Sensing &amp; Spectral Atlas</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                      <Link
                        to="/services"
                        onClick={() => setOpenDropdown(null)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>All Services</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Industries Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => openMenu("industries")}
            onMouseLeave={scheduleClose}
          >
            <button
              type="button"
              aria-expanded={openDropdown === "industries"}
              aria-haspopup="true"
              onClick={() => toggleMenu("industries")}
              className={`inline-flex items-center gap-1 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${navItemClass(
                isRouteActive(["/industries", "/insights", "/GISInsights"]) ||
                  openDropdown === "industries"
              )}`}
            >
              <span>Industries</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openDropdown === "industries" ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {openDropdown === "industries" && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 top-full pt-2 w-72"
                >
                  <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-4 space-y-1">
                    <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 px-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                      Sector Solutions
                    </div>
                    {INDUSTRY_SOLUTIONS.map((ind) => (
                      <Link
                        key={ind.id}
                        to={`/industries?sector=${ind.id}`}
                        onClick={() => setOpenDropdown(null)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      >
                        <span>{ind.name}</span>
                        <span className="font-mono text-[10px] text-slate-400">{ind.index}</span>
                      </Link>
                    ))}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 px-2">
                      <Link
                        to="/insights"
                        onClick={() => setOpenDropdown(null)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
                      >
                        <span>Applied Spatial Insights</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Direct Projects Link */}
          <NavLink
            to="/projects"
            className={({ isActive }) =>
              `relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${navItemClass(
                isActive
              )}`
            }
          >
            {({ isActive }) => (
              <>
                <span>Projects</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-blue-600 dark:bg-blue-400"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
              </>
            )}
          </NavLink>

          {/* Training & Stack Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => openMenu("training")}
            onMouseLeave={scheduleClose}
          >
            <button
              type="button"
              aria-expanded={openDropdown === "training"}
              aria-haspopup="true"
              onClick={() => toggleMenu("training")}
              className={`inline-flex items-center gap-1 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${navItemClass(
                isRouteActive(["/training", "/blog", "/faq"]) ||
                  openDropdown === "training"
              )}`}
            >
              <span>Academy</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openDropdown === "training" ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {openDropdown === "training" && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 top-full pt-2 w-64"
                >
                  <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-3 space-y-1">
                    <Link
                      to="/training"
                      onClick={() => setOpenDropdown(null)}
                      className="block px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:text-blue-600"
                    >
                      GIS Training &amp; Courses
                    </Link>
                    <Link
                      to="/blog"
                      onClick={() => setOpenDropdown(null)}
                      className="block px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:text-blue-600"
                    >
                      Engineering Guides &amp; Blog
                    </Link>
                    <Link
                      to="/faq"
                      onClick={() => setOpenDropdown(null)}
                      className="block px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:text-blue-600"
                    >
                      FAQ &amp; Technical Standards
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Company Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => openMenu("company")}
            onMouseLeave={scheduleClose}
          >
            <button
              type="button"
              aria-expanded={openDropdown === "company"}
              aria-haspopup="true"
              onClick={() => toggleMenu("company")}
              className={`inline-flex items-center gap-1 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${navItemClass(
                isRouteActive(["/about", "/locations", "/timeline", "/gallery", "/partners"]) ||
                  openDropdown === "company"
              )}`}
            >
              <span>Company</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openDropdown === "company" ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {openDropdown === "company" && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 top-full pt-2 w-60"
                >
                  <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-3 space-y-1">
                    <Link
                      to="/about"
                      onClick={() => setOpenDropdown(null)}
                      className="block px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:text-blue-600"
                    >
                      About GeoInformatics
                    </Link>
                    <Link
                      to="/locations"
                      onClick={() => setOpenDropdown(null)}
                      className="block px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:text-blue-600"
                    >
                      Regional Offices
                    </Link>
                    <Link
                      to="/gallery"
                      onClick={() => setOpenDropdown(null)}
                      className="block px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:text-blue-600"
                    >
                      Project Gallery
                    </Link>
                    <Link
                      to="/timeline"
                      onClick={() => setOpenDropdown(null)}
                      className="block px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:text-blue-600"
                    >
                      Company Milestones
                    </Link>
                    <Link
                      to="/partners"
                      onClick={() => setOpenDropdown(null)}
                      className="block px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:text-blue-600"
                    >
                      Strategic Partners
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Zone 3: Theme Toggle + Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className={`h-10 w-10 inline-flex items-center justify-center rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isOverDarkHero
                ? "border-white/20 bg-white/10 text-white hover:bg-white/20 hover:border-blue-400"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-500/60 hover:text-blue-600 dark:hover:text-blue-400"
            }`}
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            to="/contact"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <span>Request Consultation</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className={`lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-lg border ${
              isOverDarkHero
                ? "border-white/20 bg-white/10 text-white"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-5 max-h-[82vh] overflow-y-auto space-y-2"
          >
            <Link
              to="/about"
              className="block px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm font-semibold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400"
            >
              About GeoInformatics
            </Link>

            {/* Mobile Services Accordion */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => setMobileExpanded(mobileExpanded === "services" ? null : "services")}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900"
              >
                <span>Services</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    mobileExpanded === "services" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {mobileExpanded === "services" && (
                <div className="p-2 grid grid-cols-1 gap-1">
                  <Link
                    to="/remote-sensing"
                    className="px-2.5 py-2 rounded text-xs font-semibold text-blue-600 dark:text-cyan-400 bg-blue-50/70 dark:bg-blue-950/30"
                  >
                    Remote Sensing &amp; Spectral Lab
                  </Link>
                  {SERVICES.map((s) => (
                    <Link
                      key={s.id}
                      to={`/services?focus=${s.id}`}
                      className="px-2.5 py-1.5 rounded text-xs text-slate-700 dark:text-slate-300 hover:text-blue-600"
                    >
                      {s.index}. {s.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Industries Accordion */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => setMobileExpanded(mobileExpanded === "industries" ? null : "industries")}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900"
              >
                <span>Industries</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    mobileExpanded === "industries" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {mobileExpanded === "industries" && (
                <div className="p-2 grid grid-cols-2 gap-1">
                  {INDUSTRY_SOLUTIONS.map((ind) => (
                    <Link
                      key={ind.id}
                      to={`/industries?sector=${ind.id}`}
                      className="px-2.5 py-1.5 rounded text-xs text-slate-700 dark:text-slate-300 hover:text-blue-600"
                    >
                      {ind.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2 grid grid-cols-2 gap-1.5">
              <Link to="/projects" className="px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900">
                Projects
              </Link>
              <Link to="/training" className="px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900">
                Training Academy
              </Link>
              <Link to="/faq" className="px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900">
                FAQ &amp; Standards
              </Link>
              <Link to="/about" className="px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900">
                About Us
              </Link>
              <Link to="/locations" className="px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900">
                Regional Offices
              </Link>
              <Link to="/blog" className="px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900">
                Engineering Blog
              </Link>
            </div>

            <Link
              to="/contact"
              className="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-blue-600 text-white text-sm font-medium"
            >
              <span>Request Consultation</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
