import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { TRAINING_CONTACT_INFO } from "../data/coursesData";

const SECTIONS = [
  { id: "academy-courses", label: "Courses" },
  { id: "academy-paths", label: "Career paths" },
  { id: "academy-learning-process", label: "How you’ll learn" },
  { id: "academy-schedule", label: "Schedule" },
  { id: "academy-contact", label: "Contact" },
] as const;
type SectionId = typeof SECTIONS[number]["id"];

export default function AcademySectionNav() {
  const reduced = Boolean(useReducedMotion());
  const [active, setActive] = useState<SectionId>(SECTIONS[0].id);
  const activeRef = useRef<SectionId>(SECTIONS[0].id);
  const navRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    const nav = navRef.current;
    const page = nav?.closest<HTMLElement>(".academy-page");
    if (!nav || !page) return;
    const targets = SECTIONS.map(section => ({ id: section.id, element: document.getElementById(section.id) })).filter((section): section is { id: SectionId; element: HTMLElement } => Boolean(section.element));
    let observer: IntersectionObserver | undefined;
    let frame = 0;
    let updatePosition = () => {};
    const measure = () => {
      observer?.disconnect();
      const navHeight = nav.getBoundingClientRect().height;
      const headerHeight = window.matchMedia("(min-width: 768px)").matches ? 80 : 64;
      page.style.setProperty("--academy-nav-height", `${navHeight}px`);
      const marker = Math.min(window.innerHeight - 2, headerHeight + navHeight + 28);
      updatePosition = () => {
        let current: SectionId = SECTIONS[0].id;
        for (const target of targets) {
          if (target.element.getBoundingClientRect().top <= marker + 1) current = target.id;
        }
        if (current !== activeRef.current) {
          activeRef.current = current;
          setActive(current);
        }
      };
      observer = new IntersectionObserver(updatePosition, {
        rootMargin: `-${marker}px 0px -${Math.max(0, window.innerHeight - marker - 1)}px 0px`,
        threshold: 0,
      });
      targets.forEach(target => observer?.observe(target.element));
      updatePosition();
    };
    const scheduleMeasure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const resize = new ResizeObserver(scheduleMeasure);
    resize.observe(nav);
    // Recalculate after filter or role changes alter the sections above the reading position.
    targets.forEach(target => resize.observe(target.element));
    window.addEventListener("resize", scheduleMeasure, { passive: true });
    const onScrollEnd = () => updatePosition();
    window.addEventListener("scrollend", onScrollEnd);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer?.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
      window.removeEventListener("scrollend", onScrollEnd);
      page.style.removeProperty("--academy-nav-height");
    };
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    const button = buttons.current.get(active);
    if (!rail || !button) return;
    const gutter = 18;
    const start = button.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft;
    const end = start + button.offsetWidth;
    if (start < rail.scrollLeft + gutter) rail.scrollTo({ left: Math.max(0, start - gutter), behavior: reduced ? "instant" : "smooth" });
    else if (end > rail.scrollLeft + rail.clientWidth - gutter) rail.scrollTo({ left: end - rail.clientWidth + gutter, behavior: reduced ? "instant" : "smooth" });
  }, [active, reduced]);

  const jumpTo = (id: SectionId) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
  };
  return <nav className="academy-section-nav" ref={navRef} aria-label="Academy sections" data-custom-reveal="true">
    <div className="academy-wrap academy-section-nav-inner">
      <div className="academy-section-nav-viewport"><div className="academy-section-nav-rail" ref={railRef}>
        {SECTIONS.map(section => <button key={section.id} ref={node => { if (node) buttons.current.set(section.id, node); else buttons.current.delete(section.id); }} type="button" aria-current={active === section.id ? "location" : undefined} onClick={() => jumpTo(section.id)}><span>{section.label}</span><ArrowDown size={14} aria-hidden="true"/></button>)}
      </div></div>
      <a className="academy-section-nav-cta" href={TRAINING_CONTACT_INFO.registrationFormUrl} target="_blank" rel="noreferrer">Register your interest <ArrowUpRight size={16} aria-hidden="true"/></a>
    </div>
  </nav>;
}
