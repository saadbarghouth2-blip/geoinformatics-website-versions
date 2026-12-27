import { Navigate, Routes, Route, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Services from "./components/Services";
import About from "./components/About";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import WhyChooseUs from "./components/WhyChooseUs";
import Stats from "./components/Stats";
import Technologies from "./components/Technologies";
import GISInsights from "./components/GISInsights";
import Training from "./components/training/Training";
import ScrollToTop from "./components/ScrollToTop";
import Testimonials from "./components/Testimonials";
import FAQ from "./components/FAQ";
import Partners from "./components/Partners";
import Newsletter from "./components/Newsletter";
import Timeline from "./components/Timeline";
import AnimatedStats from "./components/AnimatedStats";
import InteractiveMap from "./components/InteractiveMap";
import Blog from "./components/Blog";
import ServicesShowcase from "./components/ServicesShowcase";

export default function App() {
  const { i18n } = useTranslation();
  const location = useLocation();
  const { scrollYProgress } = useScroll();
  const scrollProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 34,
    mass: 0.25,
  });

  // Initialize theme: Defaulting to 'dark' for first-time visitors
  const [theme, setTheme] = useState(() => {
    // Check local storage; if no preference is found, default to "dark"
    return localStorage.getItem("theme") || "dark";
  });

  // Handle theme switching: Toggle 'dark' class on the HTML element and sync with local storage
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Handle document direction (RTL/LTR) and language attribute based on i18next state
  useEffect(() => {
    const currentLang = i18n.language || "en";
    document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = currentLang;
  }, [i18n.language]);

  // Subtle section reveal on scroll for a more polished corporate feel.
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll("section"));
    if (!sections.length) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const cleanupPointerHandlers = [];
    const animatedItems = [];
    const interactiveCards = [];

    if (reducedMotion) {
      sections.forEach((section) => {
        section.classList.add("section-reveal", "is-visible");
      });
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: "0px 0px -10% 0px",
        threshold: 0.12,
      }
    );

    sections.forEach((section) => {
      section.classList.add("section-reveal");

      // Staggered child reveal for headings, copy, and key blocks.
      const revealTargets = Array.from(
        section.querySelectorAll("h2, h3, p, li, article, .group")
      )
        .filter((element) => {
          if (!(element instanceof HTMLElement)) return false;
          if (!element.textContent?.trim() && element.tagName.toLowerCase() !== "article") return false;
          if (element.closest("nav")) return false;
          return true;
        })
        .slice(0, 18);

      revealTargets.forEach((element, index) => {
        element.classList.add("reveal-item");
        element.style.setProperty("--reveal-delay", `${Math.min(index * 45, 420)}ms`);
        animatedItems.push(element);
      });

      // Add a lightweight interactive surface on major cards.
      const cardCandidates = Array.from(
        section.querySelectorAll(".group, article, div[class*='shadow']")
      )
        .filter((element) => {
          if (!(element instanceof HTMLElement)) return false;
          if (["button", "a", "input", "textarea"].includes(element.tagName.toLowerCase())) return false;
          const className = typeof element.className === "string" ? element.className : "";
          if (className.includes("overflow-y-auto") || className.includes("fixed")) return false;

          const style = window.getComputedStyle(element);
          if (style.position === "fixed" || style.position === "absolute") return false;

          const rect = element.getBoundingClientRect();
          if (rect.width < 140 || rect.height < 90) return false;
          if (rect.width > window.innerWidth * 0.98 && rect.height > window.innerHeight * 0.65) return false;
          return true;
        })
        .slice(0, 16);

      cardCandidates.forEach((card) => {
        card.classList.add("interactive-surface");
        interactiveCards.push(card);

        if (!supportsHover) return;

        const handlePointerMove = (event) => {
          const rect = card.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width) * 100;
          const y = ((event.clientY - rect.top) / rect.height) * 100;
          card.style.setProperty("--pointer-x", `${Math.max(0, Math.min(100, x))}%`);
          card.style.setProperty("--pointer-y", `${Math.max(0, Math.min(100, y))}%`);
        };

        const handlePointerLeave = () => {
          card.style.removeProperty("--pointer-x");
          card.style.removeProperty("--pointer-y");
        };

        card.addEventListener("pointermove", handlePointerMove);
        card.addEventListener("pointerleave", handlePointerLeave);
        cleanupPointerHandlers.push(() => {
          card.removeEventListener("pointermove", handlePointerMove);
          card.removeEventListener("pointerleave", handlePointerLeave);
        });
      });

      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.85) {
        section.classList.add("is-visible");
      } else {
        observer.observe(section);
      }
    });

    return () => {
      observer.disconnect();
      cleanupPointerHandlers.forEach((dispose) => dispose());

      animatedItems.forEach((element) => {
        element.classList.remove("reveal-item");
        element.style.removeProperty("--reveal-delay");
      });

      interactiveCards.forEach((card) => {
        card.classList.remove("interactive-surface");
        card.style.removeProperty("--pointer-x");
        card.style.removeProperty("--pointer-y");
      });
    };
  }, [location.pathname]);

  return (
    <div className="light-mode-shell relative min-h-screen bg-white dark:bg-slate-950 text-black dark:text-white transition-colors duration-500">
      <div className="light-mode-aurora pointer-events-none fixed inset-0 dark:hidden" aria-hidden />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 right-0 z-[140] h-[2px] origin-left bg-gradient-to-r from-blue-500 via-sky-500 to-blue-600 dark:from-blue-400 dark:via-sky-400 dark:to-blue-500"
        style={{ scaleX: scrollProgress }}
      />

      <div className="relative z-10">
        {/* Global Navigation and Utilities */}
        <Navbar theme={theme} setTheme={setTheme} />
        <ScrollToTop />

        <AnimatePresence mode="wait">
          <motion.main
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <Routes location={location}>
              {/* Main Landing Page Route */}
              <Route
                path="/"
                element={
                  <>
                    <Hero />
                    <ServicesShowcase />
                    <GISInsights />
                    <WhyChooseUs />
                    <Stats />
                    <AnimatedStats />
                    <Testimonials />
                    <Partners />
                    <Newsletter />
                  </>
                }
              />

              {/* Inner Pages Routes */}
              <Route path="/services" element={<Services />} />
              <Route path="/about" element={<About />} />
              <Route path="/training" element={<Training />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/partners" element={<Partners />} />
              <Route path="/testimonials" element={<Testimonials />} />
              <Route path="/timeline" element={<Timeline />} />
              <Route path="/locations" element={<InteractiveMap />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/Technologies" element={<Technologies />} />
              <Route path="/GISInsights" element={<GISInsights />} />

              {/* Legacy Wix URLs kept live while Google and old bookmarks update. */}
              <Route path="/contact-us" element={<Navigate to="/contact" replace />} />
              <Route path="/about-us" element={<Navigate to="/about" replace />} />
              <Route path="/our-services" element={<Navigate to="/services" replace />} />
              <Route path="/service" element={<Navigate to="/services" replace />} />
              <Route path="/our-projects" element={<Navigate to="/" replace />} />
              <Route path="/projects" element={<Navigate to="/" replace />} />
              <Route path="/gallery" element={<Navigate to="/" replace />} />
              <Route path="/projects-gallery" element={<Navigate to="/" replace />} />
              <Route path="/training-courses" element={<Navigate to="/training" replace />} />
              <Route path="/team" element={<Navigate to="/about" replace />} />
              <Route path="/technologies" element={<Navigate to="/Technologies" replace />} />
              <Route path="/gis-insights" element={<Navigate to="/GISInsights" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.main>
        </AnimatePresence>

        {/* Global Footer */}
        <Footer />
      </div>
    </div>
  );
}
