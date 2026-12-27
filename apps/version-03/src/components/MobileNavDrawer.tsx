import { useEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, ChevronDown, Moon, Sun, X } from "lucide-react";
import { COMPANY_INFO, SERVICES } from "../data/companyData";
import { INDUSTRY_SOLUTIONS } from "../data/solutionsData";
import "./mobile-navigation.css";

type SectionId = "overview" | "services" | "industries" | "academy";
type DrawerLink = { to: string; label: string; detail?: string };
interface MobileNavDrawerProps {
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  theme: "light" | "dark";
  setTheme: (theme: "light" | "dark") => void;
}

const OVERVIEW_LINKS: DrawerLink[] = [
  { to: "/about", label: "About GeoInformatics" },
  { to: "/gallery", label: "Project gallery" },
  { to: "/timeline", label: "Company milestones" },
  { to: "/partners", label: "Strategic partners" },
];
const ACADEMY_LINKS: DrawerLink[] = [
  { to: "/training", label: "Training academy", detail: "Courses and learning paths" },
  { to: "/blog", label: "Engineering guides & blog" },
  { to: "/faq", label: "FAQ & technical standards" },
];

export default function MobileNavDrawer({ onClose, triggerRef, theme, setTheme }: MobileNavDrawerProps) {
  const reduced = Boolean(useReducedMotion());
  const location = useLocation();
  const [expanded, setExpanded] = useState<SectionId | null>(null);
  const [portalRoot] = useState(() => document.createElement("div"));
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    portalRoot.className = "mobile-nav-portal";
    document.body.appendChild(portalRoot);
    const body = document.body;
    const root = document.documentElement;
    const original = { bodyOverflow: body.style.overflow, rootOverflow: root.style.overflow, overscroll: body.style.overscrollBehavior };
    const siblings = Array.from(body.children).filter((child): child is HTMLElement => child instanceof HTMLElement && child !== portalRoot);
    const inertStates = siblings.map(element => ({ element, inert: element.inert }));
    inertStates.forEach(({ element }) => { element.inert = true; });
    body.style.overflow = "hidden";
    root.style.overflow = "hidden";
    body.style.overscrollBehavior = "none";
    const focusFrame = requestAnimationFrame(() => closeRef.current?.focus());
    const focusable = () => Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]') || []).filter(element => element.getClientRects().length > 0);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      } else if (event.key === "Tab") {
        const elements = focusable();
        const first = elements[0];
        const last = elements[elements.length - 1];
        if (!first) { event.preventDefault(); dialogRef.current?.focus(); return; }
        if (event.shiftKey && (document.activeElement === first || !dialogRef.current?.contains(document.activeElement))) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current?.contains(document.activeElement))) {
          event.preventDefault(); first.focus();
        }
      }
    };
    const onFocusIn = (event: FocusEvent) => {
      if (!dialogRef.current?.contains(event.target as Node)) closeRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("focusin", onFocusIn);
      inertStates.forEach(({ element, inert }) => { element.inert = inert; });
      body.style.overflow = original.bodyOverflow;
      root.style.overflow = original.rootOverflow;
      body.style.overscrollBehavior = original.overscroll;
      portalRoot.remove();
      if (triggerRef.current?.getClientRects().length) triggerRef.current.focus({ preventScroll: true });
    };
  }, [onClose, portalRoot, triggerRef]);

  const isActive = (to: string, section = false) => {
    const [pathname, search = ""] = to.split("?");
    const pathMatches = location.pathname === pathname || (section && pathname !== "/" && location.pathname.startsWith(`${pathname}/`));
    return pathMatches && (section ? (!search || location.search === `?${search}`) : location.search === (search ? `?${search}` : ""));
  };
  const link = ({ to, label }: DrawerLink) => <Link key={to} to={to} onClick={onClose} aria-current={isActive(to) ? "page" : undefined} className="mobile-nav-link"><span>{label}</span><ArrowRight size={15} aria-hidden="true"/></Link>;
  const section = (id: SectionId, label: string, links: DrawerLink[], active: boolean) => <div className="mobile-nav-section" key={id}>
    <button type="button" id={`mobile-nav-${id}-heading`} className="mobile-nav-section-toggle" aria-expanded={expanded === id} aria-controls={`mobile-nav-${id}-links`} data-active={active || undefined} onClick={() => setExpanded(previous => previous === id ? null : id)}><span>{label}</span><ChevronDown size={17} aria-hidden="true"/></button>
    {expanded === id && <motion.div id={`mobile-nav-${id}-links`} role="region" aria-labelledby={`mobile-nav-${id}-heading`} className="mobile-nav-section-links" initial={reduced ? false : { opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .17 }}>{links.map(link)}</motion.div>}
  </div>;
  const serviceLinks: DrawerLink[] = [
    { to: "/services", label: "All services" },
    ...SERVICES.map(service => ({ to: `/services/${service.id}`, label: service.title, detail: service.subtitle })),
    { to: "/remote-sensing", label: "Remote sensing & spectral atlas" },
    { to: "/globe", label: "3D orbital globe" },
  ];
  const industryLinks: DrawerLink[] = [
    { to: "/industries", label: "All industries" },
    ...INDUSTRY_SOLUTIONS.map(industry => ({ to: `/industries?sector=${industry.id}`, label: industry.name })),
    { to: "/insights", label: "Applied spatial insights" },
  ];
  return createPortal(<motion.div className="mobile-nav-layer" data-custom-reveal="true" initial="closed" animate="open" exit="closed">
    <motion.div className="mobile-nav-backdrop" aria-hidden="true" onClick={onClose} variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }} transition={{ duration: reduced ? 0 : .2 }}/>
    <motion.aside ref={dialogRef} id="mobile-navigation-drawer" role="dialog" aria-modal="true" aria-labelledby="mobile-navigation-title" tabIndex={-1} className="mobile-nav-drawer" variants={{ closed: { x: reduced ? 0 : "100%", opacity: reduced ? 0 : 1 }, open: { x: 0, opacity: 1 } }} transition={{ duration: reduced ? 0 : .25, ease: [.22, 1, .36, 1] }}>
      <div className="mobile-nav-header"><Link to="/" onClick={onClose} className="mobile-nav-brand" aria-label="GeoInformatics home"><img src={COMPANY_INFO.logo} alt=""/><span>Geo<span>Informatics</span></span></Link><button ref={closeRef} type="button" className="mobile-nav-icon-button" aria-label="Close navigation menu" onClick={onClose}><X size={21} aria-hidden="true"/></button><p id="mobile-navigation-title">Explore GeoInformatics</p></div>
      <nav className="mobile-nav-content" aria-label="Mobile main navigation" data-native-scroll="true">
        {link({ to: "/", label: "Home" })}
        {section("overview", "Overview", OVERVIEW_LINKS, OVERVIEW_LINKS.some(item => isActive(item.to, true)))}
        {section("services", "Services", serviceLinks, serviceLinks.some(item => isActive(item.to, true)))}
        {section("industries", "Industries", industryLinks, industryLinks.some(item => isActive(item.to, true)))}
        {link({ to: "/projects", label: "Projects" })}
        {section("academy", "Academy", ACADEMY_LINKS, ACADEMY_LINKS.some(item => isActive(item.to, true)))}
        {link({ to: "/contact", label: "Contact" })}
      </nav>
      <div className="mobile-nav-footer"><button className="mobile-nav-theme" type="button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun size={17} aria-hidden="true"/> : <Moon size={17} aria-hidden="true"/>}<span>{theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}</span></button><Link to="/contact" onClick={onClose} className="mobile-nav-consultation">Request consultation <ArrowUpRight size={17} aria-hidden="true"/></Link></div>
    </motion.aside>
  </motion.div>, portalRoot);
}
