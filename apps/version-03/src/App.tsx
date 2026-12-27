import { lazy, Suspense, useEffect, useState } from "react";
import { HashRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import {
  ScrollChapterRail,
  ScrollProgressBar,
  ScrollToTop,
  ScrollToTopButton,
  SmoothScrollEngine,
} from "./components/ScrollPrimitives";
import TextScrollReveal from "./components/TextScrollReveal";
import Hero from "./components/Hero";
import OrbitalScrollShowcase from "./components/OrbitalScrollShowcase";
import { CorridorLidarStage } from "./components/scrollytelling/EngineeringFieldScrollyStages";
import ServicesShowcase from "./components/ServicesShowcase";
import IndustriesAccordionShowcase from "./components/IndustriesAccordionShowcase";
const NetworkGrid3DStage = lazy(() => import("./components/NetworkGrid3DStage"));
const SpatialGlobeViewer = lazy(() => import("./components/SpatialGlobeViewer"));
const SpatialSatelliteInspector = lazy(() => import("./components/SpatialSatelliteInspector"));
const RemoteSensingTimelineMap = lazy(() => import("./components/RemoteSensingTimelineMap"));
import AboutSection from "./components/AboutSection";
import AtAGlanceMetrics from "./components/AtAGlanceMetrics";
import ArchitectureFlowSection from "./components/ArchitectureFlowSection";
import DeliveryMethodology from "./components/DeliveryMethodology";
import GISInsights from "./components/GISInsights";
import FeaturedProjects from "./components/FeaturedProjects";
import KnowledgeAndStackSection from "./components/KnowledgeAndStackSection";
import WhyChooseUs from "./components/WhyChooseUs";
import Partners from "./components/Partners";
import ScopeConfigurator from "./components/ScopeConfigurator";
import Newsletter from "./components/Newsletter";
const ServicesPage = lazy(() => import("./pages/ServicesPage"));
const ServiceDetailPage = lazy(() => import("./pages/ServiceDetailPage"));
const RemoteSensingPage = lazy(() => import("./pages/RemoteSensingPage"));
const PlatformsPage = lazy(() => import("./pages/PlatformsPage"));
const IndustriesPage = lazy(() => import("./pages/IndustriesPage"));
const ProjectsPage = lazy(() => import("./pages/ProjectsPage"));
const GalleryPage = lazy(() => import("./pages/GalleryPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const TrainingPage = lazy(() => import("./pages/TrainingPage"));
const TrainingCoursePage = lazy(() => import("./pages/TrainingCoursePage"));
const BlogPage = lazy(() => import("./pages/BlogPage"));
const LocationsPage = lazy(() => import("./pages/LocationsPage"));
const TimelinePage = lazy(() => import("./pages/TimelinePage"));
const FAQPage = lazy(() => import("./pages/FAQPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));

function AppShell() {
  const location = useLocation();
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      return localStorage.getItem("geoinformatics-theme") === "dark" ? "dark" : "light";
    } catch {
      return document.documentElement.classList.contains("dark") ? "dark" : "light";
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    root.dir = "ltr";
    root.lang = "en";
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.style.colorScheme = theme;
    try { localStorage.setItem("geoinformatics-theme", theme); } catch { /* Theme still works when browser storage is unavailable. */ }
  }, [theme]);

  const homePageContent = (
    <>
      <Hero isDark={theme === "dark"} />
      <OrbitalScrollShowcase />
      <AboutSection />
      <AtAGlanceMetrics />
      <ServicesShowcase />
      <IndustriesAccordionShowcase />
      <Suspense fallback={<div className="min-h-screen" />}><NetworkGrid3DStage sectionIndex="02C" /></Suspense>
      <Suspense fallback={<div className="min-h-screen" />}><SpatialGlobeViewer compact sectionIndex="03" /></Suspense>
      <Suspense fallback={<div className="min-h-screen" />}><SpatialSatelliteInspector compact sectionIndex="03A" /></Suspense>
      <Suspense fallback={<div className="min-h-screen" />}><RemoteSensingTimelineMap compact sectionIndex="03B" /></Suspense>
      <ArchitectureFlowSection sectionIndex="04" />
      <DeliveryMethodology />
      <GISInsights />
      <CorridorLidarStage sectionIndex="05A" />
      <FeaturedProjects />
      <KnowledgeAndStackSection />
      <WhyChooseUs />
      <Partners />
      <ScopeConfigurator />
      <Newsletter />
    </>
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-white dark:bg-blue-900 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <SmoothScrollEngine />
      <ScrollProgressBar />
      <ScrollChapterRail />
      <ScrollToTop />
      <Navbar theme={theme} setTheme={setTheme} />
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0.2, y: 12, scale: 0.996 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.998 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
          <TextScrollReveal />
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0.95 }}
            animate={{ scaleX: 1, opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 left-0 right-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-blue-500 via-cyan-300 to-blue-600 pointer-events-none"
          />
          <Suspense fallback={<div className="min-h-[50vh]" aria-label="Loading page" />}><Routes location={location}>
            <Route path="/" element={homePageContent} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/:serviceId" element={<ServiceDetailPage />} />
            <Route path="/remote-sensing" element={<RemoteSensingPage />} />
            <Route path="/globe" element={<SpatialGlobeViewer standalone sectionIndex="01" />} />
            <Route path="/platforms" element={<PlatformsPage />} />
            <Route path="/products" element={<PlatformsPage />} />
            <Route path="/industries" element={<IndustriesPage />} />
            <Route path="/solutions" element={<IndustriesPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/training" element={<TrainingPage />} />
            <Route path="/training/:courseId" element={<TrainingCoursePage />} />
            <Route path="/insights" element={<GISInsights standalone />} />
            <Route path="/GISInsights" element={<GISInsights standalone />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/locations" element={<LocationsPage />} />
            <Route path="/timeline" element={<TimelinePage />} />
            <Route path="/partners" element={<Partners standalone />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={homePageContent} />
          </Routes></Suspense>
        </motion.main>
      </AnimatePresence>
      <Footer />
      <ScrollToTopButton />
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppShell />
    </HashRouter>
  );
}
