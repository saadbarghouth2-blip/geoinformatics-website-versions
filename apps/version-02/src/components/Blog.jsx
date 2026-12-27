import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaArrowRight,
  FaTimes,
  FaTerminal,
  FaImages,
  FaBookOpen,
  FaExternalLinkAlt,
} from "react-icons/fa";

import imgSaad from "/assets/images/1714372188644.jpg";
import imgBadawy from "/assets/images/1691794846858.jpg";
import imgAmr from "/assets/images/1649235665601.jpg";
import imgBadr from "/assets/images/1609580749773.jpg";

const imgKilolos = "/assets/images/1734470791454.jpg";

const techMapping = {
  p1: { cat: "Data", author: { name: "Saad Barghouth", avatar: imgSaad }, img: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200" },
  p2: { cat: "Data", author: { name: "Saad Barghouth", avatar: imgSaad }, img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200" },
  p3: { cat: "Data", author: { name: "Saad Barghouth", avatar: imgSaad }, img: "https://images.unsplash.com/photo-1535376472810-5d229c65da09?w=1200" },
  p4: { cat: "Data", author: { name: "Saad Barghouth", avatar: imgSaad }, img: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=1200" },
  p5: { cat: "Surveying", author: { name: "Kilolos Talaat", avatar: imgKilolos }, img: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=1200" },
  p6: { cat: "Surveying", author: { name: "Kilolos Talaat", avatar: imgKilolos }, img: "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=1200" },
  p7: { cat: "Surveying", author: { name: "Kilolos Talaat", avatar: imgKilolos }, img: "https://images.unsplash.com/photo-1551219059-b5f8e7acee56?w=1200" },
  p8: { cat: "Surveying", author: { name: "Kilolos Talaat", avatar: imgKilolos }, img: "https://images.unsplash.com/photo-1565120130276-dfbd9a7a3ad7?w=1200" },
  p9: { cat: "BIM", author: { name: "Mohamed Badawy", avatar: imgBadawy }, img: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200" },
  p10: { cat: "BIM", author: { name: "Mohamed Badawy", avatar: imgBadawy }, img: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200" },
  p11: { cat: "BIM", author: { name: "Mohamed Badawy", avatar: imgBadawy }, img: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?w=1200" },
  p12: { cat: "BIM", author: { name: "Mohamed Badawy", avatar: imgBadawy }, img: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200" },
  p13: { cat: "AI", author: { name: "Badr Barfan", avatar: imgBadr }, img: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200" },
  p14: { cat: "AI", author: { name: "Badr Barfan", avatar: imgBadr }, img: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200" },
  p15: { cat: "AI", author: { name: "Badr Barfan", avatar: imgBadr }, img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200" },
  p16: { cat: "AI", author: { name: "Badr Barfan", avatar: imgBadr }, img: "https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?w=1200" },
  p17: { cat: "Automation", author: { name: "Amr Elsager", avatar: imgAmr }, img: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1200" },
  p18: { cat: "Automation", author: { name: "Amr Elsager", avatar: imgAmr }, img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200" },
  p19: { cat: "Automation", author: { name: "Amr Elsager", avatar: imgAmr }, img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200" },
  p20: { cat: "Automation", author: { name: "Amr Elsager", avatar: imgAmr }, img: "https://images.unsplash.com/photo-1524666041070-9d87656c25bb?w=1200" },
};

const categoryMedia = {
  Data: {
    gallery: [
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=900",
      "https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=900",
      "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=900",
      "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=900",
      "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=900",
      "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=900",
    ],
    notes: [
      "Start every optimization cycle with baseline metrics (time, I/O, memory) before touching schema or indexes.",
      "Treat partitioning, indexing, and infrastructure tuning as one pipeline, not isolated tasks.",
      "Document query plans for every release so teams can detect regressions early.",
    ],
    resources: [
      { label: "PostGIS Documentation", href: "https://postgis.net/documentation/" },
      { label: "BigQuery GIS Guide", href: "https://cloud.google.com/bigquery/docs/geospatial-data" },
    ],
  },
  Surveying: {
    gallery: [
      "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=900",
      "https://images.unsplash.com/photo-1508614589041-895b88991e3e?w=900",
      "https://images.unsplash.com/photo-1508615039623-a25605d2b022?w=900",
      "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=900",
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900",
      "https://images.unsplash.com/photo-1526498460520-4c246339dccb?w=900",
    ],
    notes: [
      "Plan control points and GNSS corrections before fieldwork to reduce reprocessing time later.",
      "Use repeatable naming and metadata standards for every flight to keep QA traceable.",
      "Validate final surfaces against independent checkpoints, not only onboard telemetry.",
    ],
    resources: [
      { label: "Open Drone Standards", href: "https://www.dronecode.org/" },
      { label: "ASPRS Accuracy Standards", href: "https://www.asprs.org/divisions-committees/lidar-division/laser-las-file-format-exchange-activities" },
    ],
  },
  BIM: {
    gallery: [
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=900",
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=900",
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?w=900",
      "https://images.unsplash.com/photo-1429497419816-9ca5cfb4571a?w=900",
      "https://images.unsplash.com/photo-1531973576160-7125cd663d86?w=900",
      "https://images.unsplash.com/photo-1431540015161-0bf868a2d407?w=900",
    ],
    notes: [
      "Align coordinate systems early, otherwise every downstream dashboard inherits spatial offsets.",
      "Keep BIM attributes mapped to GIS fields through explicit schema contracts and versioning.",
      "Operate digital twins as living systems with periodic geometry and sensor refresh cycles.",
    ],
    resources: [
      { label: "ArcGIS GeoBIM", href: "https://www.esri.com/en-us/arcgis/products/arcgis-geobim/overview" },
      { label: "Autodesk Construction Management", href: "https://www.autodesk.com/solutions/construction-management-software" },
    ],
  },
  AI: {
    gallery: [
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=900",
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=900",
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=900",
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=900",
      "https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?w=900",
      "https://images.unsplash.com/photo-1517430816045-df4b7de11d1d?w=900",
    ],
    notes: [
      "Model accuracy must be paired with cartographic regularization to reach production quality outputs.",
      "Keep training labels continuously updated to avoid drift as landscapes and sensor inputs evolve.",
      "Pair inference outputs with domain rules so planners can trust decisions, not only confidence scores.",
    ],
    resources: [
      { label: "Google Earth Engine", href: "https://earthengine.google.com/" },
      { label: "PyTorch", href: "https://pytorch.org/" },
    ],
  },
  Automation: {
    gallery: [
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=900",
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900",
      "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=900",
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=900",
      "https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=900",
      "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=900",
    ],
    notes: [
      "Automate quality gates first, then automate publishing and deployment workflows.",
      "Treat scripts as production assets with logging, retries, and rollback strategies.",
      "Expose clear runbooks for non-developer GIS teams to operate pipelines safely.",
    ],
    resources: [
      { label: "ArcGIS API for Python", href: "https://developers.arcgis.com/python/" },
      { label: "FME Platform", href: "https://www.safe.com/" },
    ],
  },
};

const defaultMeta = {
  cat: "Data",
  author: { name: "GeoInformatics Editorial", avatar: imgSaad },
  img: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200",
};

const FALLBACK_IMAGE = "/assets/images/1.png";
const FALLBACK_AVATAR = imgSaad;

function parseArticleContent(rawContent) {
  const normalized = String(rawContent || "").replace(/\r/g, "").trim();

  if (!normalized) {
    return { intro: [], sections: [] };
  }

  const chunks = normalized.split(/\n###\s+/);
  const introChunk = chunks.shift() || "";

  const intro = introChunk
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const sections = chunks
    .map((chunk, index) => {
      const lines = chunk.split("\n");
      const heading = (lines.shift() || `Section ${index + 1}`).trim();
      const body = lines.join("\n").trim();
      const paragraphs = body
        .split(/\n{2,}/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);

      return { heading, paragraphs };
    })
    .filter((section) => section.paragraphs.length > 0);

  return { intro, sections };
}

function estimateReadMinutes(rawContent) {
  const words = String(rawContent || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(8, Math.round(words / 170));
}

function getPublishDate(index, locale) {
  const date = new Date(2025, (index * 2) % 12, 3 + ((index * 3) % 24));

  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

function buildPostPayload(id, post, meta, index, locale) {
  const media = categoryMedia[meta.cat] || categoryMedia.Data;
  const parsed = parseArticleContent(post.content);

  return {
    id,
    ...post,
    ...meta,
    media,
    parsed,
    readMinutes: estimateReadMinutes(post.content),
    publishedAt: getPublishDate(index, locale),
  };
}

export default function BlogSection() {
  const { t, i18n } = useTranslation();
  const [selectedPost, setSelectedPost] = useState(null);
  const [activeTab, setActiveTab] = useState("All");

  const isRtl = i18n.language === "ar";
  const locale = isRtl ? "ar-EG" : "en-US";
  const labels = isRtl
    ? {
        images: "صور",
        fieldInterpretation: "تحليل ميداني",
        references: "المراجع",
        internetGallery: "معرض من الإنترنت",
        articleStats: "إحصائيات المقال",
        statCategory: "التصنيف",
        statReadTime: "وقت القراءة",
        statSections: "الأقسام",
        statMediaAssets: "الوسائط",
        minutes: "دقيقة",
      }
    : {
        images: "images",
        fieldInterpretation: "Field Interpretation",
        references: "References",
        internetGallery: "Internet Gallery",
        articleStats: "Article Stats",
        statCategory: "Category",
        statReadTime: "Read Time",
        statSections: "Sections",
        statMediaAssets: "Media Assets",
        minutes: "minutes",
      };

  const postsFromI18n = t("blog.posts", { returnObjects: true }) || {};
  const categoriesFromI18n = t("blog.categories", { returnObjects: true }) || {};

  const allPosts = useMemo(
    () =>
      Object.keys(postsFromI18n).map((id, index) => {
        const post = postsFromI18n[id] || {};
        const meta = techMapping[id] || defaultMeta;
        return buildPostPayload(id, post, meta, index, locale);
      }),
    [postsFromI18n, locale]
  );

  const filteredPosts = useMemo(
    () => (activeTab === "All" ? allPosts : allPosts.filter((post) => post.cat === activeTab)),
    [activeTab, allPosts]
  );

  useEffect(() => {
    document.body.style.overflow = selectedPost ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [selectedPost]);

  return (
    <section dir={isRtl ? "rtl" : "ltr"} className="relative py-14 md:py-28 bg-slate-50 dark:bg-slate-950 transition-colors duration-500 overflow-hidden">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-5 md:px-10">
        <div className="mb-10 md:mb-20 flex flex-col xl:flex-row items-start xl:items-end justify-between gap-8 md:gap-10">
          <div className="flex-1">
            <div className="flex items-center gap-3 text-blue-600 font-black uppercase tracking-[0.3em] md:tracking-[0.6em] text-[10px] mb-6 md:mb-8">
              <FaTerminal /> {t("blog.hub")}
            </div>
            <h2 className="text-3xl sm:text-5xl md:text-7xl lg:text-[8rem] font-black text-slate-950 dark:text-white tracking-tighter leading-[1.1] md:leading-[0.8]">
              {t("blog.title_main")} <span className="text-blue-600 italic block md:inline">{t("blog.title_sub")}</span>
            </h2>
          </div>

          <div className="w-full xl:w-auto overflow-x-auto md:overflow-visible pb-4 md:pb-0 no-scrollbar">
            <div className={`flex flex-nowrap md:flex-wrap gap-2 ${isRtl ? "md:justify-start" : "md:justify-end"} min-w-max md:min-w-0`}>
              {Object.keys(categoriesFromI18n).map((catKey) => (
                <button
                  key={catKey}
                  onClick={() => setActiveTab(catKey)}
                  className={`px-5 py-2.5 rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                    activeTab === catKey
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                      : "bg-slate-100 dark:bg-white/5 text-slate-500 hover:bg-slate-200 dark:hover:bg-white/10"
                  }`}
                >
                  {categoriesFromI18n[catKey]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-8">
          {filteredPosts.map((post) => (
            <motion.div
              key={post.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              onClick={() => setSelectedPost(post)}
              className="group cursor-pointer bg-white dark:bg-white/[0.02] rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-200 dark:border-white/5 overflow-hidden flex flex-col hover:border-blue-600/40 transition-all duration-300"
            >
              <div className="h-52 md:h-64 overflow-hidden relative">
                <SafeImage
                  src={post.img}
                  fallbackSrc={FALLBACK_IMAGE}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  alt={post.title}
                  loading="lazy"
                />
                <div className={`absolute top-4 ${isRtl ? "right-4" : "left-4"} px-3 py-1 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm rounded-full text-[8px] font-black text-blue-600 uppercase shadow-sm`}>
                  {categoriesFromI18n[post.cat]}
                </div>
              </div>

              <div className="p-5 md:p-8 flex flex-col flex-1">
                <h3 className="text-base md:text-xl font-black text-slate-950 dark:text-white mb-3 md:mb-4 group-hover:text-blue-600 transition-colors line-clamp-2">
                  {post.title}
                </h3>

                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3 mb-4 md:mb-5">
                  {post.excerpt}
                </p>

                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-wide">
                    {post.readMinutes}m {t("blog.read_suffix")}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-black uppercase tracking-wide">
                    {post.media.gallery.length} {labels.images}
                  </span>
                </div>

                <div className="mt-auto pt-4 md:pt-5 border-t border-slate-200 dark:border-white/5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <SafeImage
                      src={post.author.avatar}
                      fallbackSrc={FALLBACK_AVATAR}
                      className="w-8 h-8 rounded-lg object-cover shrink-0"
                      alt={post.author.name}
                      loading="lazy"
                    />
                    <div className="min-w-0">
                      <p className="text-[9px] md:text-[10px] font-black text-slate-950 dark:text-white uppercase truncate">{post.author.name}</p>
                      <p className="text-[9px] text-slate-500 dark:text-slate-400 truncate">{post.publishedAt}</p>
                    </div>
                  </div>
                  <FaArrowRight className={`text-slate-400 group-hover:text-blue-600 transition-all shrink-0 ${isRtl ? "rotate-180" : ""}`} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mobile-safe-modal fixed inset-0 z-[100] bg-white dark:bg-slate-950 overflow-y-auto overscroll-contain"
          >
            <button
              onClick={() => setSelectedPost(null)}
              className={`fixed top-4 md:top-10 ${isRtl ? "left-4 md:left-10" : "right-4 md:right-10"} p-3 md:p-4 bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white rounded-full z-[120] hover:scale-110 active:scale-95 transition-all shadow-xl`}
            >
              <FaTimes />
            </button>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-28">
              <div className="mb-6 md:mb-8 flex items-center gap-3 md:gap-4">
                <SafeImage
                  src={selectedPost.author.avatar}
                  fallbackSrc={FALLBACK_AVATAR}
                  className="w-10 h-10 md:w-12 md:h-12 rounded-xl border border-slate-200 dark:border-white/10"
                  alt={selectedPost.author.name}
                  loading="lazy"
                />
                <div>
                  <p className="text-xs font-black text-blue-600 uppercase tracking-tighter">{selectedPost.author.name}</p>
                  <p className="text-[10px] text-slate-500 uppercase">
                    {categoriesFromI18n[selectedPost.cat]} | {selectedPost.publishedAt} | {selectedPost.readMinutes}m {t("blog.read_suffix")}
                  </p>
                </div>
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black mb-7 md:mb-10 text-slate-900 dark:text-white leading-tight">
                {selectedPost.title}
              </h2>

              <div className="grid lg:grid-cols-5 gap-7 md:gap-10">
                <article className="lg:col-span-3">
                  <div className="relative h-52 sm:h-80 md:h-[460px] w-full mb-7 md:mb-10 overflow-hidden rounded-[1.5rem] md:rounded-[3rem] shadow-2xl">
                    <SafeImage
                      src={selectedPost.img}
                      fallbackSrc={FALLBACK_IMAGE}
                      className="w-full h-full object-cover"
                      alt={selectedPost.title}
                      loading="lazy"
                    />
                  </div>

                  <p className={`text-base md:text-2xl italic text-blue-600 mb-7 md:mb-10 leading-relaxed font-medium ${isRtl ? "border-r-4 pr-5 border-blue-600 text-right" : "border-l-4 pl-5 border-blue-600 text-left"}`}>
                    {selectedPost.excerpt}
                  </p>

                  <div className="space-y-10">
                    {selectedPost.parsed.intro.map((paragraph, idx) => (
                      <p key={`intro-${idx}`} className="text-base md:text-lg leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
                        {paragraph}
                      </p>
                    ))}

                    {selectedPost.parsed.sections.map((section, idx) => (
                      <section key={`${section.heading}-${idx}`} className="space-y-4">
                        <h3 className="text-xl md:text-2xl font-black text-slate-950 dark:text-white">
                          {section.heading}
                        </h3>
                        {section.paragraphs.map((paragraph, pIndex) => (
                          <p key={`section-${idx}-paragraph-${pIndex}`} className="text-base md:text-lg leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
                            {paragraph}
                          </p>
                        ))}
                      </section>
                    ))}
                  </div>

                  <div className="mt-8 md:mt-10 rounded-[1.5rem] md:rounded-[2rem] border border-blue-200 dark:border-blue-900/40 bg-blue-50/60 dark:bg-blue-950/20 p-5 md:p-8">
                    <h4 className="text-sm md:text-base font-black text-blue-700 dark:text-blue-300 uppercase tracking-widest mb-5 flex items-center gap-3">
                      <FaBookOpen /> {labels.fieldInterpretation}
                    </h4>
                    <div className="space-y-3">
                      {selectedPost.media.notes.map((note, idx) => (
                        <p key={`note-${idx}`} className="text-sm md:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                          {idx + 1}. {note}
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 md:mt-10">
                    <h4 className="text-sm md:text-base font-black text-slate-900 dark:text-white uppercase tracking-widest mb-4">
                      {labels.references}
                    </h4>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {selectedPost.media.resources.map((resource) => (
                        <a
                          key={resource.href}
                          href={resource.href}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 transition-colors"
                        >
                          <span>{resource.label}</span>
                          <FaExternalLinkAlt className="text-xs shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                </article>

                <aside className="lg:col-span-2 space-y-6 md:space-y-8">
                  <div className="rounded-[1.5rem] md:rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 p-4 md:p-6">
                    <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest mb-4 flex items-center gap-2">
                      <FaImages className="text-blue-600" /> {labels.internetGallery}
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      {selectedPost.media.gallery.map((image, idx) => (
                        <div key={`${image}-${idx}`} className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 h-28 sm:h-32">
                          <SafeImage
                            src={image}
                            fallbackSrc={FALLBACK_IMAGE}
                            alt={`${selectedPost.title} visual ${idx + 1}`}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[1.5rem] md:rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 p-4 md:p-6">
                    <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest mb-4">
                      {labels.articleStats}
                    </h4>
                    <div className="space-y-3">
                      <StatRow label={labels.statCategory} value={categoriesFromI18n[selectedPost.cat] || selectedPost.cat} />
                      <StatRow label={labels.statReadTime} value={`${selectedPost.readMinutes} ${labels.minutes}`} />
                      <StatRow label={labels.statSections} value={String(selectedPost.parsed.sections.length)} />
                      <StatRow label={labels.statMediaAssets} value={`${selectedPost.media.gallery.length}`} />
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function StatRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
      <span className="text-xs uppercase tracking-widest font-black text-slate-500">{label}</span>
      <span className="text-sm font-black text-slate-900 dark:text-slate-100">{value}</span>
    </div>
  );
}

function SafeImage({ src, fallbackSrc, alt, className, loading = "lazy" }) {
  const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc);

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={className}
      loading={loading}
      onError={() => {
        if (currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        }
      }}
    />
  );
}
