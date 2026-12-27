import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { FaMapMarkerAlt, FaPhone, FaEnvelope, FaDirections, FaTimes } from "react-icons/fa";

const locationSeed = [
  {
    id: 1,
    name: {
      en: "Cairo Headquarters",
      ar: "المقر الرئيسي - القاهرة"
    },
    address: {
      en: "Giza, Cairo, Egypt",
      ar: "الجيزة، القاهرة، مصر"
    },
    phone: "+20 2 1234 5678",
    email: "info@geoinformatics.com",
    coordinates: { x: 35, y: 55 },
    projects: 150,
    teamSize: 35
  },
  {
    id: 2,
    name: {
      en: "Regional Office - Riyadh",
      ar: "المكتب الإقليمي - الرياض"
    },
    address: {
      en: "Riyadh, Saudi Arabia",
      ar: "الرياض، المملكة العربية السعودية"
    },
    phone: "+966 11 234 5678",
    email: "ksa@geoinformatics.com",
    coordinates: { x: 65, y: 45 },
    projects: 80,
    teamSize: 15
  },
  {
    id: 3,
    name: {
      en: "Partner Office - Dubai",
      ar: "مكتب الشريك - دبي"
    },
    address: {
      en: "Dubai, UAE",
      ar: "دبي، الإمارات العربية المتحدة"
    },
    phone: "+971 4 234 5678",
    email: "uae@geoinformatics.com",
    coordinates: { x: 75, y: 40 },
    projects: 45,
    teamSize: 8
  }
];

export default function InteractiveMap() {
  const { i18n } = useTranslation();
  const isRtl = i18n.language === "ar";
  const [selectedLocationId, setSelectedLocationId] = useState(null);
  const [hoveredLocationId, setHoveredLocationId] = useState(null);

  const labels = isRtl
    ? {
        badge: "تواجدنا الإقليمي",
        titlePrimary: "مواقعنا",
        titleHighlight: "الجغرافية",
        description: "تواصل معنا عبر مكاتبنا المنتشرة في الشرق الأوسط",
        projects: "مشروع",
        experts: "خبير",
        phone: "الهاتف",
        email: "البريد الإلكتروني",
        contactOffice: "تواصل مع المكتب",
        directions: "الاتجاهات"
      }
    : {
        badge: "Global Presence",
        titlePrimary: "Our",
        titleHighlight: "Locations",
        description: "Connect with us at any of our offices across the Middle East",
        projects: "Projects",
        experts: "Experts",
        phone: "Phone",
        email: "Email",
        contactOffice: "Contact Office",
        directions: "Directions"
      };

  const locations = useMemo(() => {
    const locale = isRtl ? "ar" : "en";
    return locationSeed.map((location) => ({
      ...location,
      name: location.name[locale],
      address: location.address[locale]
    }));
  }, [isRtl]);

  const selectedLocation = useMemo(
    () => locations.find((location) => location.id === selectedLocationId) ?? null,
    [locations, selectedLocationId]
  );

  const formatProjects = (projects) =>
    isRtl ? `+${projects} ${labels.projects}` : `${projects}+ ${labels.projects}`;
  const formatExperts = (experts) => `${experts} ${labels.experts}`;

  return (
    <section
      dir={isRtl ? "rtl" : "ltr"}
      className="relative py-16 md:py-32 bg-gradient-to-br from-white via-blue-50/30 to-white dark:from-gray-900 dark:via-gray-800 dark:to-blue-950/20 overflow-hidden"
    >
      
      {/* Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-64 md:w-96 h-64 md:h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 md:w-96 h-64 md:h-96 bg-blue-500/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10 md:mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-[10px] md:text-xs font-black uppercase tracking-widest mb-4">
            <FaMapMarkerAlt /> {labels.badge}
          </div>
          <h2 className="text-2xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-2 md:mb-4">
            {labels.titlePrimary} <span className="text-blue-600">{labels.titleHighlight}</span>
          </h2>
          <p className="text-sm md:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto px-4">
            {labels.description}
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-start">
          
          {/* Interactive Map Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="order-2 lg:order-1 relative bg-gradient-to-br from-blue-100 to-sky-100 dark:from-blue-950 dark:to-blue-900 rounded-2xl md:rounded-3xl p-3 md:p-8 h-[280px] sm:h-[450px] md:h-[600px] overflow-hidden border-2 md:border-4 border-blue-200 dark:border-blue-900 shadow-xl"
          >
            <div className="absolute inset-0 opacity-20">
              <svg className="w-full h-full" viewBox="0 0 400 300" preserveAspectRatio="none">
                <defs>
                  <pattern id="grid-map" width="30" height="30" patternUnits="userSpaceOnUse">
                    <path d="M 30 0 L 0 0 0 30" fill="none" stroke="currentColor" strokeWidth="0.5" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid-map)" />
              </svg>
            </div>

            {/* Connection Lines (Visible only on Desktop for cleaner mobile view) */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none hidden md:block">
              {locations.slice(0, -1).map((loc, i) => {
                const nextLoc = locations[i + 1];
                return (
                  <motion.line
                    key={`line-${i}`}
                    x1={`${loc.coordinates.x}%`} y1={`${loc.coordinates.y}%`}
                    x2={`${nextLoc.coordinates.x}%`} y2={`${nextLoc.coordinates.y}%`}
                    stroke="currentColor" strokeWidth="1" strokeDasharray="4,4"
                    className="text-blue-400/40"
                    initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} transition={{ duration: 1 }}
                  />
                );
              })}
            </svg>

            {locations.map((location) => (
              <LocationMarker
                key={location.id}
                title={location.name}
                location={location}
                isSelected={selectedLocationId === location.id}
                isHovered={hoveredLocationId === location.id}
                onSelect={() => setSelectedLocationId(location.id)}
                onHover={() => setHoveredLocationId(location.id)}
                onLeave={() => setHoveredLocationId(null)}
              />
            ))}
          </motion.div>

          {/* Location List Details */}
          <div className="order-1 lg:order-2 space-y-4 md:space-y-6">
            {locations.map((location, index) => (
              <motion.div
                key={location.id}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setSelectedLocationId(location.id)}
                className={`relative bg-white dark:bg-gray-800 rounded-xl md:rounded-2xl p-4 md:p-6 cursor-pointer border-2 transition-all ${
                  selectedLocationId === location.id
                    ? "border-blue-600 shadow-xl lg:scale-[1.02]"
                    : "border-gray-100 dark:border-gray-700 hover:border-blue-300 shadow-md"
                }`}
              >
                <div className="flex items-center lg:items-start gap-4">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl bg-gradient-to-br from-blue-500 to-sky-500 flex items-center justify-center text-white flex-shrink-0 text-sm md:text-base">
                    <FaMapMarkerAlt />
                  </div>

                  <div className="flex-1">
                    <h3 className="text-lg md:text-xl font-black text-gray-900 dark:text-white leading-tight">
                      {location.name}
                    </h3>
                    <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">
                      {location.address}
                    </p>
                    
                    {/* Compact stats for Mobile */}
                    <div className="flex gap-3 mt-3">
                      <span className="text-[10px] font-bold uppercase py-1 px-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 rounded-md">
                        {formatProjects(location.projects)}
                      </span>
                      <span className="text-[10px] font-bold uppercase py-1 px-2 bg-sky-50 dark:bg-sky-900/30 text-sky-600 rounded-md">
                        {formatExperts(location.teamSize)}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Modal Window */}
        <AnimatePresence>
          {selectedLocation && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedLocationId(null)}
              className="mobile-safe-modal fixed inset-0 z-[200] bg-black/60 md:bg-black/80 backdrop-blur-sm md:backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-2xl overflow-y-auto max-h-[90vh]"
              >
                <button
                  onClick={() => setSelectedLocationId(null)}
                  className={`absolute top-4 ${isRtl ? "left-4" : "right-4"} w-8 h-8 md:w-10 md:h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-500 hover:bg-red-500 hover:text-white transition-colors`}
                >
                  <FaTimes />
                </button>

                <div className="mb-6">
                  <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-blue-600 flex items-center justify-center text-white text-xl mb-4">
                    <FaMapMarkerAlt />
                  </div>
                  <h3 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white">
                    {selectedLocation.name}
                  </h3>
                </div>

                <div className="space-y-3 mb-8">
                  <ContactInfoItem icon={<FaPhone />} label={labels.phone} value={selectedLocation.phone} />
                  <ContactInfoItem icon={<FaEnvelope />} label={labels.email} value={selectedLocation.email} />
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button className="flex-1 py-3 md:py-4 bg-blue-600 text-white rounded-xl font-bold text-xs md:text-sm uppercase tracking-widest hover:bg-blue-700 transition-colors">
                    {labels.contactOffice}
                  </button>
                  <button className="flex-1 py-3 md:py-4 bg-blue-600 dark:bg-white text-white dark:text-gray-900 rounded-xl font-bold text-xs md:text-sm uppercase tracking-widest flex items-center justify-center gap-2">
                    <FaDirections /> {labels.directions}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

// Sub-components for cleaner code
function ContactInfoItem({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
      <span className="text-blue-600">{icon}</span>
      <div>
        <div className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">{label}</div>
        <div className="text-sm font-bold text-gray-900 dark:text-white">{value}</div>
      </div>
    </div>
  );
}

function LocationMarker({ title, location, isSelected, isHovered, onSelect, onHover, onLeave }) {
  const showMobileTooltip = typeof window !== "undefined" && window.innerWidth < 768;

  return (
    <motion.button
      className="absolute z-20"
      style={{
        left: `${location.coordinates.x}%`,
        top: `${location.coordinates.y}%`,
        transform: "translate(-50%, -50%)"
      }}
      onClick={onSelect}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      initial={{ scale: 0 }}
      whileInView={{ scale: 1 }}
      viewport={{ once: true }}
    >
      {isSelected && (
        <motion.div
          className="absolute inset-0 rounded-full bg-blue-500/50"
          initial={{ scale: 1, opacity: 0.6 }}
          animate={{ scale: 3, opacity: 0 }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}

      <motion.div
        className={`w-5 h-5 md:w-7 md:h-7 rounded-full border-2 md:border-4 border-white dark:border-gray-900 shadow-lg ${
          isSelected || isHovered ? "bg-blue-600 scale-125" : "bg-blue-500"
        } transition-all duration-300`}
      />
      
      {/* Tooltip hidden on mobile unless selected for cleaner UI */}
      <AnimatePresence>
        {(isHovered || (isSelected && showMobileTooltip)) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: -35 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-[10px] font-bold rounded whitespace-nowrap pointer-events-none"
          >
            {title}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

