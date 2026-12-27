import { useEffect, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { motion, useScroll, useTransform } from "framer-motion";
import { FaProjectDiagram, FaClock, FaMapMarkedAlt, FaSmile } from "react-icons/fa";

function Counter({ value, suffix, startCount }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!startCount) return;
    let start = 0;
    const duration = 2000; 
    const increment = value / (duration / 16);

    const timer = setInterval(() => {
      start += increment;
      if (start >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value, startCount]);

  return (
    <span className="text-3xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tighter">
      {count}{suffix}
    </span>
  );
}

export default function Stats() {
  const { t, i18n } = useTranslation();
  const ref = useRef(null);
  const [startCount, setStartCount] = useState(false);
  const isRtl = i18n.language === "ar";

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });
  const y = useTransform(scrollYProgress, [0, 1], [-50, 50]);

  const statsData = [
    { id: "exp", value: 10, label: t("stats.yearsExperience"), suffix: "+", icon: <FaClock /> },
    { id: "projects", value: 120, label: t("stats.projectsDelivered"), suffix: "+", icon: <FaProjectDiagram /> },
    { id: "tech", value: 15, label: t("stats.gisTechnologies"), suffix: "+", icon: <FaMapMarkedAlt /> },
    { id: "satisfaction", value: 95, label: t("stats.clientSatisfaction"), suffix: "%", icon: <FaSmile /> },
  ];

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setStartCount(true);
      },
      { threshold: 0.4 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className="relative py-24 md:py-32 overflow-hidden bg-gradient-to-b from-white via-slate-100 to-blue-50 dark:from-slate-950 dark:via-slate-950 dark:to-slate-950 transition-colors duration-500"
    >
      {/* Background Elements */}
      <motion.div style={{ y }} className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-400/30 dark:bg-blue-600 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-sky-500/20 dark:bg-blue-700 rounded-full blur-[150px]" />
      </motion.div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-8">
          {statsData.map((stat, i) => (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0, y: 40, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                delay: i * 0.12,
                type: "spring",
                stiffness: 120,
                damping: 14,
              }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.04 }}
              className="relative group"
            >
              {/* Card Container */}
              <div className="h-full bg-white/90 dark:bg-white/[0.02] backdrop-blur-md border border-slate-200 dark:border-white/10 p-4 md:p-10 rounded-2xl md:rounded-[2.5rem] flex flex-col items-center justify-center transition-all duration-500 shadow-lg dark:shadow-none hover:bg-white dark:hover:bg-white/[0.08] hover:border-blue-500/30 hover:shadow-[0_20px_50px_rgba(37,99,235,0.14)] dark:hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
                
                {/* Floating Icon */}
                <div className="mb-3 md:mb-6 text-blue-500 text-xl md:text-4xl transform transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
                  {stat.icon}
                </div>

                {/* Counter */}
                <div className="relative">
                  <Counter value={stat.value} suffix={stat.suffix} startCount={startCount} />
                  {/* Glowing line under number */}
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={startCount ? { width: "100%" } : {}}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-1 bg-gradient-to-r from-blue-600 to-transparent mt-2 rounded-full"
                  />
                </div>

                {/* Label */}
                <p className="text-xs md:text-base mt-3 md:mt-6 font-bold text-slate-500 dark:text-gray-500 uppercase tracking-[0.2em] leading-tight text-center group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                  {stat.label}
                </p>

                {/* Decorative element for corner */}
                <div className={`absolute top-6 ${isRtl ? 'left-6' : 'right-6'} opacity-0 group-hover:opacity-100 transition-opacity`}>
                   <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
