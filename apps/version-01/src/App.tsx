import { useEffect, useState } from "react";
import { HashRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { ScrollProgressBar, ScrollToTop } from "./components/ScrollPrimitives";
import SupportChatWidget from "./components/SupportChatWidget";
import Hero from "./components/Hero";
import ClientStrip from "./components/ClientStrip";
import ServicesShowcase from "./components/ServicesShowcase";
import SpatialSatelliteInspector from "./components/SpatialSatelliteInspector";
import RemoteSensingTimelineMap from "./components/RemoteSensingTimelineMap";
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

import ServicesPage from "./pages/ServicesPage";
import RemoteSensingPage from "./pages/RemoteSensingPage";
import PlatformsPage from "./pages/PlatformsPage";
import IndustriesPage from "./pages/IndustriesPage";
import ProjectsPage from "./pages/ProjectsPage";
import GalleryPage from "./pages/GalleryPage";
import AboutPage from "./pages/AboutPage";
import TrainingPage from "./pages/TrainingPage";
import BlogPage from "./pages/BlogPage";
import LocationsPage from "./pages/LocationsPage";
import TimelinePage from "./pages/TimelinePage";
import FAQPage from "./pages/FAQPage";
import ContactPage from "./pages/ContactPage";

function AppShell() {
  const location = useLocation();
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("geoinformatics-theme");
    return saved === "dark" ? "dark" : "light";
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
    localStorage.setItem("geoinformatics-theme", theme);
  }, [theme]);

  const homePageContent = (
    <>
      <Hero isDark={theme === "dark"} />
      <ClientStrip />
      <AboutSection />
      <AtAGlanceMetrics />
      <ServicesShowcase />
      <SpatialSatelliteInspector compact sectionIndex="03" />
      <RemoteSensingTimelineMap compact sectionIndex="03B" />
      <ArchitectureFlowSection sectionIndex="04" />
      <DeliveryMethodology />
      <GISInsights />
      <FeaturedProjects />
      <KnowledgeAndStackSection />
      <WhyChooseUs />
      <Partners />
      <ScopeConfigurator />
      <Newsletter />
    </>
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <ScrollProgressBar />
      <ScrollToTop />
      <Navbar theme={theme} setTheme={setTheme} />

      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <Routes location={location}>
            <Route path="/" element={homePageContent} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/remote-sensing" element={<RemoteSensingPage />} />
            <Route path="/platforms" element={<PlatformsPage />} />
            <Route path="/products" element={<PlatformsPage />} />
            <Route path="/industries" element={<IndustriesPage />} />
            <Route path="/solutions" element={<IndustriesPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/training" element={<TrainingPage />} />
            <Route path="/insights" element={<GISInsights standalone />} />
            <Route path="/GISInsights" element={<GISInsights standalone />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/locations" element={<LocationsPage />} />
            <Route path="/timeline" element={<TimelinePage />} />
            <Route path="/partners" element={<Partners standalone />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={homePageContent} />
          </Routes>
        </motion.main>
      </AnimatePresence>

      <Footer />
      <SupportChatWidget />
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
