import { useCallback, useEffect, useRef, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, Moon, Sun, X } from "lucide-react";
import { COMPANY_INFO, SERVICES } from "../data/companyData";
import { INDUSTRY_SOLUTIONS } from "../data/solutionsData";
import MobileNavDrawer from "./MobileNavDrawer";

interface NavbarProps {
  theme: "light" | "dark";
  setTheme: (theme: "light" | "dark") => void;
}

type DropdownKey = "overview" | "services" | "industries" | "training";

export default function Navbar({ theme, setTheme }: NavbarProps) {
  const location = useLocation();
  const [scrollState, setScrollState] = useState<{ scrolled: boolean; inDarkHero: boolean }>(() => ({
    scrolled: false,
    inDarkHero: location.pathname === "/",
  }));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey | null>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const navRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const hoverOpenedRef = useRef<{ key: DropdownKey | null; time: number }>({
    key: null,
    time: 0,
  });

  const gisServices = SERVICES.filter((s) => s.category === "GIS & Engineering");
  const rsServices = SERVICES.filter((s) => s.category === "Remote Sensing & EO");

  useEffect(() => {
    const updateScroll = () => {
      const heroEl = document.getElementById("hero");
      const isHome = location.pathname === "/";
      const heroBottom = heroEl ? heroEl.getBoundingClientRect().bottom : 0;
      setScrollState({
        scrolled: window.scrollY > 8,
        inDarkHero: isHome && (!heroEl || heroBottom > 80),
      });
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [location.pathname]);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const handleBreakpoint = () => {
      if (desktop.matches) setMobileOpen(false);
    };
    handleBreakpoint();
    desktop.addEventListener("change", handleBreakpoint);
    return () => desktop.removeEventListener("change", handleBreakpoint);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpenDropdown(null); setMobileOpen(false); }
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

  const useDarkBar = scrollState.inDarkHero && !mobileOpen;
  const isTransparentTop = scrollState.inDarkHero && !scrollState.scrolled && !mobileOpen;

  const navItemClass = (active: boolean) =>
    active
      ? useDarkBar
        ? "text-blue-400"
        : "text-blue-600 dark:text-blue-400"
      : useDarkBar
      ? "text-slate-200 hover:text-white"
      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white";

  const dropdownSurfaceClass = isTransparentTop
    ? "bg-blue-900/60 backdrop-blur-xl border border-white/15 shadow-2xl shadow-black/50"
    : useDarkBar
    ? "bg-[#17334d]/92 backdrop-blur-xl border border-slate-800/90 shadow-2xl shadow-black/60"
    : "bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 shadow-2xl";

  const dropdownItemClass = useDarkBar
    ? "text-slate-100 hover:bg-white/10 hover:text-blue-300"
    : "text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:text-blue-600 dark:hover:text-blue-400";

  const dropdownHeadingClass = useDarkBar
    ? "text-blue-400 border-white/10"
    : "text-blue-600 dark:text-blue-400 border-slate-100 dark:border-slate-800";

  const dropdownDividerClass = useDarkBar
    ? "border-white/10"
    : "border-slate-100 dark:border-slate-800";

  return (
    <header
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        isTransparentTop
          ? "bg-transparent border-b border-transparent"
          : useDarkBar
          ? "bg-[#17334d]/80 backdrop-blur-md border-b border-slate-800/70 shadow-sm"
          : "bg-white/95 dark:bg-blue-900/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800/80 shadow-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          className="flex items-center gap-2 sm:gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md py-1"
        >
          <span
            className={`h-8 w-8 sm:h-9 sm:w-9 rounded-lg overflow-hidden border shrink-0 flex items-center justify-center ${
              useDarkBar
                ? "border-white/20 bg-blue-800/80"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800"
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
            className={`font-display font-bold text-base sm:text-lg md:text-xl tracking-tight whitespace-nowrap shrink-0 transition-colors ${
              useDarkBar ? "text-white" : "text-slate-900 dark:text-white"
            }`}
          >
            Geo
            <span className={useDarkBar ? "text-blue-400" : "text-blue-600 dark:text-blue-400"}>
              Informatics
            </span>
          </span>
        </Link>

        {/* Zone 2: Enterprise Dropdown Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-5 xl:gap-7">
          {/* Overview Dropdown (First Item) */}
          <div
            className="relative"
            onMouseEnter={() => openMenu("overview")}
            onMouseLeave={scheduleClose}
          >
            <button
              type="button"
              aria-expanded={openDropdown === "overview"}
              aria-haspopup="true"
              onClick={() => toggleMenu("overview")}
              className={`inline-flex items-center gap-1 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${navItemClass(
                isRouteActive(["/about", "/timeline", "/gallery", "/partners"]) ||
                  openDropdown === "overview"
              )}`}
            >
              <span>Overview</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openDropdown === "overview" ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {openDropdown === "overview" && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 top-full pt-2 w-60"
                >
                  <div className={`rounded-xl p-3 space-y-1 transition-colors duration-200 ${dropdownSurfaceClass}`}>
                    <Link
                      to="/about"
                      onClick={() => setOpenDropdown(null)}
                      className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${dropdownItemClass}`}
                    >
                      <span>About GeoInformatics</span><ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true"/>
                    </Link>
                    <Link
                      to="/gallery"
                      onClick={() => setOpenDropdown(null)}
                      className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${dropdownItemClass}`}
                    >
                      <span>Project Gallery</span><ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true"/>
                    </Link>
                    <Link
                      to="/timeline"
                      onClick={() => setOpenDropdown(null)}
                      className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${dropdownItemClass}`}
                    >
                      <span>Company Milestones</span><ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true"/>
                    </Link>
                    <Link
                      to="/partners"
                      onClick={() => setOpenDropdown(null)}
                      className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${dropdownItemClass}`}
                    >
                      <span>Strategic Partners</span><ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true"/>
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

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
                  <div className={`rounded-xl p-5 grid grid-cols-2 gap-6 transition-colors duration-200 ${dropdownSurfaceClass}`}>
                    <div>
                      <div className={`text-xs font-display font-semibold tracking-tight pb-2 mb-2 border-b ${dropdownHeadingClass}`}>
                        GIS &amp; Engineering
                      </div>
                      <ul className="space-y-0.5">
                        {gisServices.map((s) => (
                          <li key={s.id}>
                            <Link
                              to={`/services/${s.id}`}
                              onClick={() => setOpenDropdown(null)}
                              className={`flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg transition-colors ${dropdownItemClass}`}
                            >
                              <span className="block text-[13px] font-medium leading-snug">
                                {s.title}
                              </span>
                              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true"/>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className={`text-xs font-display font-semibold tracking-tight pb-2 mb-2 border-b ${dropdownHeadingClass}`}>
                        Remote Sensing &amp; EO
                      </div>
                      <ul className="space-y-0.5">
                        {rsServices.map((s) => (
                          <li key={s.id}>
                            <Link
                              to={`/services/${s.id}`}
                              onClick={() => setOpenDropdown(null)}
                              className={`flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg transition-colors ${dropdownItemClass}`}
                            >
                              <span className="block text-[13px] font-medium leading-snug">
                                {s.title}
                              </span>
                              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true"/>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className={`col-span-2 pt-3 border-t flex items-center justify-between gap-4 ${dropdownDividerClass}`}>
                      <div className="flex items-center gap-4">
                        <Link
                          to="/remote-sensing"
                          onClick={() => setOpenDropdown(null)}
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold hover:underline whitespace-nowrap shrink-0 ${
                            useDarkBar ? "text-cyan-300" : "text-blue-600 dark:text-cyan-400"
                          }`}
                        >
                          <span>Remote Sensing &amp; Spectral Atlas</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                        <Link
                          to="/globe"
                          onClick={() => setOpenDropdown(null)}
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold hover:underline whitespace-nowrap shrink-0 ${
                            useDarkBar ? "text-cyan-200" : "text-cyan-700 dark:text-cyan-300"
                          }`}
                        >
                          <span>3D Orbital Globe</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                      <Link
                        to="/services"
                        onClick={() => setOpenDropdown(null)}
                        className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline whitespace-nowrap shrink-0 ${
                          useDarkBar
                            ? "text-slate-200 hover:text-blue-300"
                            : "text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400"
                        }`}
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
                  <div className={`rounded-xl p-4 space-y-1 transition-colors duration-200 ${dropdownSurfaceClass}`}>
                    <div className={`text-xs font-display font-semibold tracking-tight px-2 pb-2 border-b ${dropdownHeadingClass}`}>
                      Sector Solutions
                    </div>
                    {INDUSTRY_SOLUTIONS.map((ind) => (
                      <Link
                        key={ind.id}
                        to={`/industries?sector=${ind.id}`}
                        onClick={() => setOpenDropdown(null)}
                        className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors ${dropdownItemClass}`}
                      >
                        <span>{ind.name}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true"/>
                      </Link>
                    ))}
                    <div className={`pt-2 border-t px-2 ${dropdownDividerClass}`}>
                      <Link
                        to="/insights"
                        onClick={() => setOpenDropdown(null)}
                        className={`inline-flex items-center gap-1 text-xs font-medium ${
                          useDarkBar
                            ? "text-slate-300 hover:text-blue-300"
                            : "text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
                        }`}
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
                    className={`absolute left-0 right-0 -bottom-0.5 h-0.5 ${
                      useDarkBar ? "bg-blue-400" : "bg-blue-600 dark:bg-blue-400"
                    }`}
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
                  <div className={`rounded-xl p-3 space-y-1 transition-colors duration-200 ${dropdownSurfaceClass}`}>
                    <Link
                      to="/training"
                      onClick={() => setOpenDropdown(null)}
                      className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${dropdownItemClass}`}
                    >
                      <span>GIS Training &amp; Courses</span><ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true"/>
                    </Link>
                    <Link
                      to="/blog"
                      onClick={() => setOpenDropdown(null)}
                      className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${dropdownItemClass}`}
                    >
                      <span>Engineering Guides &amp; Blog</span><ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true"/>
                    </Link>
                    <Link
                      to="/faq"
                      onClick={() => setOpenDropdown(null)}
                      className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${dropdownItemClass}`}
                    >
                      <span>FAQ &amp; Technical Standards</span><ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true"/>
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </nav>

        {/* Zone 3: Theme Toggle + Single Primary Action */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className={`h-11 w-11 lg:h-10 lg:w-10 inline-flex items-center justify-center rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              useDarkBar
                ? "border-white/20 bg-white/10 text-white hover:bg-white/20 hover:border-blue-400"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 text-slate-700 dark:text-slate-200 hover:border-blue-500/60 hover:text-blue-600 dark:hover:text-blue-400"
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
            ref={mobileTriggerRef}
            onClick={() => { setOpenDropdown(null); setMobileOpen((prev) => !prev); }}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-haspopup="dialog"
            className={`lg:hidden h-11 w-11 lg:h-10 lg:w-10 inline-flex items-center justify-center rounded-lg border ${
              useDarkBar
                ? "border-white/20 bg-white/10 text-white"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 text-slate-800 dark:text-slate-100"
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && <MobileNavDrawer key="mobile-navigation" onClose={closeMobile} triggerRef={mobileTriggerRef} theme={theme} setTheme={setTheme}/>}
      </AnimatePresence>
    </header>
  );
}
