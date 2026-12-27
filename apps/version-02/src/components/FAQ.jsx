import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom"; 
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FaChevronDown, FaSearch, FaRobot, FaDatabase,
  FaLightbulb, FaTools, FaShieldAlt, FaInfoCircle, FaHeadset, FaRocket,
  FaNetworkWired, FaMicrochip, FaSatellite, FaCloudUploadAlt, FaCity, FaGlobeAmericas, FaPaperPlane, FaComments
} from "react-icons/fa";
import { EXTRA_FAQ_KNOWLEDGE } from "../data/faqKnowledge";
import { DEEP_FAQ_KNOWLEDGE } from "../data/faqKnowledgeDeep";

const QUESTION_BANK_PAGE_SIZE = 30;

// Icon Mapping: Linking data IDs to specific React Icons
const iconMapping = {
  1: <FaNetworkWired />, 2: <FaGlobeAmericas />, 3: <FaCity />,
  4: <FaDatabase />, 5: <FaMicrochip />, 6: <FaRobot />,
  7: <FaShieldAlt />, 8: <FaTools />, 9: <FaDatabase />,
  10: <FaSatellite />, 11: <FaSatellite />, 12: <FaGlobeAmericas />,
  13: <FaCloudUploadAlt />, 14: <FaShieldAlt />, 15: <FaHeadset />,
  16: <FaInfoCircle />, 17: <FaRocket />, 18: <FaLightbulb />
};

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(value) {
  return normalizeText(value)
    .split(" ")
    .filter((token) => token.length > 1);
}

function scoreSimilarity(userQuery, candidateText) {
  const query = normalizeText(userQuery);
  const candidate = normalizeText(candidateText);

  if (!query || !candidate) return 0;
  if (query === candidate) return 300;
  if (candidate.includes(query)) return 220 + query.length;
  if (query.includes(candidate)) return 170 + candidate.length;

  const queryTokens = tokenize(query);
  const candidateTokens = new Set(tokenize(candidate));
  if (!queryTokens.length || !candidateTokens.size) return 0;

  let overlap = 0;
  queryTokens.forEach((token) => {
    if (candidateTokens.has(token)) overlap += 1;
  });

  if (!overlap) return 0;

  const uniqueQueryTokens = new Set(queryTokens).size || 1;
  return overlap * 35 + (overlap / uniqueQueryTokens) * 100;
}

function getCategoryGuidance(category, isRtl) {
  const normalized = normalizeText(category);

  const categoryGuidance = isRtl
    ? [
        {
          keys: ["الأمان", "الدعم", "support", "security"],
          explain:
            "هذا النوع من الأسئلة مرتبط غالبًا باستمرارية الخدمة وإدارة المخاطر، لذلك نربط الحل دائمًا بسياسات صلاحيات واضحة وخطة مراقبة وتشغيل.",
          nextStep:
            "حدد مستوى الحساسية التشغيلية والامتثال المطلوب، ثم سنقترح إعداد أمان وSLA مناسبين.",
        },
        {
          keys: ["التكامل", "integration", "api", "erp", "crm"],
          explain:
            "جوهر النجاح هنا هو توحيد مصادر البيانات وتحديد نقاط الربط بين الأنظمة دون كسر العمليات الحالية داخل الجهة.",
          nextStep:
            "شارك قائمة الأنظمة الحالية وواجهات الربط المتاحة، وسنضع سيناريو تكامل تدريجي آمن.",
        },
        {
          keys: ["البيانات", "الجودة", "data", "quality", "qa"],
          explain:
            "القيمة الفعلية لأي منصة GIS تعتمد على جودة البيانات، لذلك نهتم بقواعد التدقيق والحوكمة قبل أي إطلاق.",
          nextStep:
            "ابدأ بعينة بيانات تمثل الواقع التشغيلي، وسننفذ عليها دورة QA/QC ونشاركك تقرير التحسين.",
        },
        {
          keys: ["التحليل", "analytics", "remote", "الاستشعار"],
          explain:
            "التحليل الجيد لا يكتفي بإظهار الخريطة، بل يربط المؤشرات الزمنية والمكانية للوصول لقرار قابل للتنفيذ.",
          nextStep:
            "حدد قرارًا واحدًا تريد تحسينه أولًا، وسنصمم مؤشرًا مكانيًا مباشرًا يخدم هذا القرار.",
        },
      ]
    : [
        {
          keys: ["support", "security", "sla"],
          explain:
            "This topic usually impacts service continuity and operational risk, so we tie technical setup to governance and monitoring from day one.",
          nextStep:
            "Share your criticality level and compliance constraints, and we can suggest a fitting security/SLA baseline.",
        },
        {
          keys: ["integration", "api", "erp", "crm"],
          explain:
            "The key here is connecting systems without disrupting existing operations, using explicit integration contracts and phased rollout.",
          nextStep:
            "Provide your current systems list and available interfaces so we can map a practical integration sequence.",
        },
        {
          keys: ["data", "quality", "qa"],
          explain:
            "Data quality is the foundation of GIS value. We prioritize validation workflows and governance before scaling workflows.",
          nextStep:
            "Start with a representative sample dataset so we can run QA/QC checks and return a clear remediation plan.",
        },
        {
          keys: ["analytics", "remote", "sensing"],
          explain:
            "Good analytics links spatial and temporal patterns to decisions, not just visual outputs.",
          nextStep:
            "Pick one decision you want to improve first and we will define a measurable spatial KPI around it.",
        },
      ];

  const match = categoryGuidance.find((entry) =>
    entry.keys.some((key) => normalized.includes(normalizeText(key)))
  );

  if (match) return match;

  return isRtl
    ? {
        explain:
          "الإجابة مبنية على أقرب تطابق في قاعدة المعرفة، مع الحفاظ على سياق الخدمات الفعلية التي نقدمها في مشاريع GIS المؤسسية.",
        nextStep:
          "يمكنك كتابة تفاصيل أكثر عن حالتك الفعلية لنقدم لك إجابة أدق وخطوات تنفيذ مباشرة.",
      }
    : {
        explain:
          "This answer is generated from the nearest match in our knowledge base while preserving real enterprise GIS delivery context.",
        nextStep:
          "Add more context about your use case and we can return a more targeted, implementation-ready response.",
      };
}

export default function FAQ() {
  const { t, i18n } = useTranslation();
  const [openId, setOpenId] = useState(null);
  const [filter, setFilter] = useState("all"); // Using programmatic key "all"
  const [searchTerm, setSearchTerm] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [questionBankSearch, setQuestionBankSearch] = useState("");
  const [questionBankCategory, setQuestionBankCategory] = useState("all");
  const [questionBankLimit, setQuestionBankLimit] = useState(QUESTION_BANK_PAGE_SIZE);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const chatContainerRef = useRef(null);
  const questionCategoryTabsRef = useRef(null);
  const activeQuestionCategoryRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const navigate = useNavigate();

  const currentLanguage = i18n.resolvedLanguage || i18n.language || "en";
  const isRtl = currentLanguage.startsWith("ar");
  const languageKey = isRtl ? "ar" : "en";

  // Fetching data from translation JSON
  const faqData = t("faq.questions", { returnObjects: true }) || [];
  const categoriesFromI18n = t("faq.categories", { returnObjects: true }) || {};

  // Convert categories object to keys array for easy mapping
  const categoryKeys = Object.keys(categoriesFromI18n);

  // Intelligent Filtering Logic
  const filteredFaqs = useMemo(() => {
    return faqData.map(faq => ({
      ...faq,
      icon: iconMapping[faq.id]
    })).filter(faq => {
      // Get the translated label of the currently selected filter
      const selectedCategoryLabel = categoriesFromI18n[filter];
      
      // Category Match: If filter is "all" or question category matches the translated filter label
      const matchesCategory = filter === "all" || faq.category === selectedCategoryLabel;
      
      // Search Match: Check if search term exists in question or answer
      const matchesSearch = 
        faq.question.toLowerCase().includes(searchTerm.toLowerCase()) || 
        faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
        
      return matchesCategory && matchesSearch;
    });
  }, [filter, searchTerm, faqData, categoriesFromI18n]);

  const knowledgeBase = useMemo(() => {
    const existingKnowledge = (faqData || [])
      .filter((item) => item?.question && item?.answer)
      .map((item, index) => ({
        id: `base-${item.id || index + 1}`,
        category: item.category || (isRtl ? "عام" : "General"),
        question: item.question,
        answer: item.answer,
      }));

    const rawExtraKnowledge = EXTRA_FAQ_KNOWLEDGE[languageKey] || [];
    const extraKnowledge = isRtl
      ? rawExtraKnowledge.filter((item) => {
          const combined = `${item?.category || ""} ${item?.question || ""} ${item?.answer || ""}`;
          return !/[ØÙÃ�]/.test(combined);
        })
      : rawExtraKnowledge;
    const deepKnowledge = DEEP_FAQ_KNOWLEDGE[languageKey] || [];

    const merged = [...existingKnowledge, ...extraKnowledge, ...deepKnowledge];
    const seen = new Set();

    return merged.filter((item, index) => {
      const key = `${normalizeText(item?.category || "")}::${normalizeText(item?.question || "")}`;
      if (!key) return false;
      if (seen.has(key)) return false;
      seen.add(key);

      return Boolean(item?.answer) && Boolean(item?.question) && Boolean(item?.id || index >= 0);
    });
  }, [faqData, languageKey, isRtl]);

  const questionBank = useMemo(() => {
    const normalizedSearch = normalizeText(questionBankSearch);
    if (!normalizedSearch) return knowledgeBase;

    return knowledgeBase.filter((item) => {
      const questionText = normalizeText(item.question);
      const categoryText = normalizeText(item.category);
      return questionText.includes(normalizedSearch) || categoryText.includes(normalizedSearch);
    });
  }, [knowledgeBase, questionBankSearch]);

  const questionBankCategories = useMemo(() => {
    const counts = new Map();
    questionBank.forEach((item) => {
      const label = item.category || (isRtl ? "عام" : "General");
      const key = normalizeText(label) || "general";
      if (counts.has(key)) {
        counts.get(key).count += 1;
      } else {
        counts.set(key, { key, label, count: 1 });
      }
    });

    return Array.from(counts.values()).sort((a, b) => b.count - a.count);
  }, [questionBank, isRtl]);

  const filteredQuestionBank = useMemo(() => {
    if (questionBankCategory === "all") return questionBank;

    return questionBank.filter((item) => {
      const itemKey = normalizeText(item.category || (isRtl ? "عام" : "General")) || "general";
      return itemKey === questionBankCategory;
    });
  }, [questionBank, questionBankCategory, isRtl]);

  const visibleQuestionBank = useMemo(
    () => filteredQuestionBank.slice(0, questionBankLimit),
    [filteredQuestionBank, questionBankLimit]
  );

  const welcomeText = isRtl
    ? `أنا مساعد GeoInformatics. أقدر أجاوبك تلقائيًا من قاعدة تحتوي ${knowledgeBase.length} سؤال وإجابة تشمل كل أسئلة القسم الحالية + أسئلة إضافية شاملة عن الشركة والخدمات والتدريب والدعم.`
    : `I am the GeoInformatics assistant. I can auto-answer from a knowledge base of ${knowledgeBase.length} Q&A items covering all current FAQ questions plus extended company, services, training, and support topics.`;

  useEffect(() => {
    setChatMessages([
      {
        id: `bot-welcome-${languageKey}`,
        role: "bot",
        text: welcomeText,
      },
    ]);
    setChatInput("");
    setQuestionBankSearch("");
    setQuestionBankCategory("all");
    setQuestionBankLimit(QUESTION_BANK_PAGE_SIZE);
  }, [languageKey, welcomeText]);

  useEffect(() => {
    if (
      questionBankCategory !== "all" &&
      !questionBankCategories.some((category) => category.key === questionBankCategory)
    ) {
      setQuestionBankCategory("all");
    }
  }, [questionBankCategories, questionBankCategory]);

  useEffect(() => {
    setQuestionBankLimit(QUESTION_BANK_PAGE_SIZE);
  }, [questionBankSearch, questionBankCategory]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return undefined;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rafId = requestAnimationFrame(() => {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });

    return () => cancelAnimationFrame(rafId);
  }, [chatMessages, isBotTyping]);

  useEffect(() => {
    const tabsContainer = questionCategoryTabsRef.current;
    const activeCategoryButton = activeQuestionCategoryRef.current;
    if (!tabsContainer || !activeCategoryButton) return undefined;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rafId = requestAnimationFrame(() => {
      activeCategoryButton.scrollIntoView({
        inline: "center",
        block: "nearest",
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });

    return () => cancelAnimationFrame(rafId);
  }, [questionBankCategory, questionBankCategories.length]);

  const handleQuestionCategoryWheel = useCallback((event) => {
    const tabsContainer = questionCategoryTabsRef.current;
    if (!tabsContainer) return;

    const hasHorizontalOverflow = tabsContainer.scrollWidth > tabsContainer.clientWidth + 8;
    if (!hasHorizontalOverflow) return;

    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    event.preventDefault();
    tabsContainer.scrollBy({ left: event.deltaY, behavior: "auto" });
  }, []);

  const findBestMatches = useCallback(
    (userQuestion) => {
      return knowledgeBase
        .map((item) => {
          const questionScore = scoreSimilarity(userQuestion, item.question);
          const answerScore = scoreSimilarity(userQuestion, item.answer) * 0.45;
          return { ...item, score: questionScore + answerScore };
        })
        .filter((item) => item.score >= 35)
        .sort((a, b) => b.score - a.score)
        .slice(0, 6);
    },
    [knowledgeBase]
  );

  const askBot = useCallback(
    (rawQuestion) => {
      const question = String(rawQuestion || "").trim();
      if (!question || isBotTyping) return;

      const matches = findBestMatches(question);
      const userMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        text: question,
      };

      let botMessage;
      if (matches.length > 0) {
        const best = matches[0];
        const guidance = getCategoryGuidance(best.category, isRtl);
        const confidence = Math.max(64, Math.min(98, Math.round(best.score * 0.42 + 42)));
        botMessage = {
          id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: "bot",
          text: best.answer,
          matchedQuestion: best.question,
          category: best.category,
          confidence,
          explanation: guidance.explain,
          nextStep: guidance.nextStep,
        };
      } else {
        botMessage = {
          id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: "bot",
          text: isRtl
            ? "لم أجد تطابقًا مباشرًا لسؤالك. اختر سؤالًا من بنك الأسئلة أو اكتب صياغة أقرب لما تريد."
            : "I could not find a direct match. Please choose a question from the question bank or rephrase your request.",
          explanation: isRtl
            ? "قد يكون السؤال عامًا جدًا أو يحتوي مصطلحات مختلفة عن بنك المعرفة الحالي."
            : "Your query may be too broad or use terms different from our current knowledge patterns.",
          nextStep: isRtl
            ? "اكتب الهدف المطلوب أو المجال (مثل: تكامل، أمان، تدريب، تحليل) وسأعطيك إجابة أدق."
            : "Add your target outcome or domain (integration, security, training, analytics) for a more precise answer.",
        };
      }

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      setChatMessages((prev) => [...prev, userMessage]);
      setChatInput("");
      setIsBotTyping(true);

      const typingDelay = Math.min(1150, Math.max(420, 320 + question.length * 10));
      typingTimeoutRef.current = setTimeout(() => {
        setChatMessages((prev) => [...prev, botMessage]);
        setIsBotTyping(false);
      }, typingDelay);
    },
    [findBestMatches, isRtl, isBotTyping]
  );

  const resetChat = useCallback(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    setChatMessages([
      {
        id: `bot-reset-${Date.now()}`,
        role: "bot",
        text: welcomeText,
      },
    ]);
    setChatInput("");
    setIsBotTyping(false);
  }, [welcomeText]);

  return (
    <section dir={isRtl ? "rtl" : "ltr"} className="relative py-16 md:py-28 bg-slate-50 dark:bg-slate-950 transition-colors duration-500 overflow-hidden font-sans">
      
      {/* Ambient Background Elements */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-blue-500/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-blue-500/10 blur-[150px] rounded-full" />
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-6 relative z-10">
        
        {/* Header Section */}
        <div className="text-center mb-12 md:mb-24">
          <motion.span 
            initial={{ opacity: 0, y: -10 }} whileInView={{ opacity: 1, y: 0 }}
            className="px-4 py-2 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-[0.4em] border border-blue-100 dark:border-blue-800"
          >
            {t("faq.ui.badge")}
          </motion.span>
          <h2 className="text-2xl sm:text-5xl md:text-8xl font-black text-slate-900 dark:text-white mt-4 md:mt-8 tracking-tighter uppercase italic leading-none">
            {t("faq.ui.title")} <span className="text-blue-600">{t("faq.ui.titleHighlight")}</span>
          </h2>
          
          {/* Search Bar Container */}
          <div className="relative max-w-3xl mx-auto mt-5 md:mt-12 group">
            <FaSearch className={`absolute ${isRtl ? 'right-6' : 'left-6'} top-1/2 -translate-y-1/2 text-blue-600 z-10`} />
            <input 
              type="text"
              placeholder={t("faq.ui.searchPlaceholder")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full ${isRtl ? "pr-14 pl-5 md:pl-8" : "pl-14 pr-5 md:pr-8"} py-3 md:py-6 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl md:rounded-[2.5rem] focus:ring-4 focus:ring-blue-600/10 focus:border-blue-600 outline-none transition-all text-sm md:text-lg font-bold shadow-xl dark:text-white`}
            />
          </div>
        </div>

        {/* Categories Navigation Bar */}
        <div className="mb-10 md:mb-20 overflow-x-auto no-scrollbar">
          <div className="flex w-max min-w-full justify-start md:justify-center gap-2 md:gap-3">
          {categoryKeys.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-4 md:px-8 py-2.5 md:py-4 rounded-xl md:rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                filter === key 
                ? "bg-blue-600 text-white shadow-xl scale-105" 
                : "bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800 hover:border-blue-500"
              }`}
            >
              {categoriesFromI18n[key]}
            </button>
          ))}
          </div>
        </div>

        {/* FAQ Accordion List with Framer Motion Layout animations */}
        <div className="grid grid-cols-1 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq) => (
                <motion.div
                  key={faq.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`group rounded-[1.5rem] md:rounded-[2.5rem] border-2 transition-all duration-500 overflow-hidden ${
                    openId === faq.id 
                    ? "bg-blue-50/20 dark:bg-blue-900/10 border-blue-600/40 shadow-lg" 
                    : "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800"
                  }`}
                >
                  {/* Accordion Trigger */}
                  <button
                    type="button"
                    onClick={() => setOpenId(openId === faq.id ? null : faq.id)}
                    className="w-full p-5 md:p-10 flex items-center justify-between gap-4"
                  >
                    <div className={`flex items-center gap-4 md:gap-8 ${isRtl ? "flex-row-reverse text-right" : "text-left"}`}>
                      <div className={`w-11 h-11 md:w-16 md:h-16 rounded-xl md:rounded-2xl flex items-center justify-center text-lg md:text-2xl transition-all duration-500 flex-shrink-0 ${
                        openId === faq.id ? "bg-blue-600 text-white shadow-lg rotate-[360deg]" : "bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:text-blue-600"
                      }`}>
                        {faq.icon}
                      </div>
                      <div>
                        <span className="text-[10px] font-black text-blue-600 tracking-[0.3em] uppercase block mb-2">{faq.category}</span>
                        <h3 className={`text-base sm:text-lg md:text-2xl font-black transition-colors ${openId === faq.id ? "text-blue-600" : "text-slate-900 dark:text-white"}`}>
                          {faq.question}
                        </h3>
                      </div>
                    </div>
                    <FaChevronDown className={`transition-transform duration-500 flex-shrink-0 ${openId === faq.id ? "rotate-180 text-blue-600" : "text-slate-400"}`} />
                  </button>

                  {/* Accordion Content */}
                  <AnimatePresence>
                    {openId === faq.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: "circOut" }}
                      >
                        <div className={`px-5 md:px-10 pb-8 md:pb-12 ${isRtl ? "md:mr-24" : "md:ml-24"} border-t border-blue-100 dark:border-blue-900/20 pt-6 md:pt-10`}>
                          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base md:text-xl leading-relaxed font-medium max-w-4xl">
                            {faq.answer}
                          </p>
                          <div className="mt-6 md:mt-8 flex flex-wrap gap-3 md:gap-4">
                            <button type="button" className="px-5 md:px-6 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase shadow-lg shadow-blue-600/20 hover:scale-105 transition-transform">{t("faq.ui.learnMore")}</button>
                            <button type="button" className="px-5 md:px-6 py-2 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-xl text-[10px] font-black uppercase italic">{t("faq.ui.techDocs")}</button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))
            ) : (
              /* No Results State */
              <div className="text-center py-14 md:py-20 bg-slate-100/80 dark:bg-slate-900 rounded-[2rem] md:rounded-[3rem] border-2 md:border-4 border-dashed border-slate-200 dark:border-slate-800">
                <FaSearch className="mx-auto text-4xl md:text-5xl text-slate-300 mb-5 md:mb-6" />
                <h3 className="text-lg md:text-2xl font-black text-slate-400 uppercase tracking-tighter">{t("faq.ui.noResults")}</h3>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Smart FAQ Chatbot */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-14 md:mt-24"
        >
          <div className="rounded-[2rem] md:rounded-[3rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-5">
              <aside className={`lg:col-span-2 p-5 md:p-8 border-b lg:border-b-0 ${isRtl ? "lg:border-l" : "lg:border-r"} border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/40`}>
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div className={`flex items-center gap-3 ${isRtl ? "flex-row-reverse" : ""}`}>
                    <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                      <FaComments />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">
                        {isRtl ? "اسأل GeoInformatics" : "Ask GeoInformatics"}
                      </h3>
                      <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">
                        {knowledgeBase.length} {isRtl ? "سؤال متاح" : "questions available"}
                      </p>
                    </div>
                  </div>
                </div>

                <p className={`text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-4 ${isRtl ? "text-right" : "text-left"}`}>
                  {isRtl
                    ? "اختر سؤالًا من بنك الأسئلة أو اكتب سؤالك وسيتم الرد تلقائيًا."
                    : "Choose from the question bank or type your own question for an instant answer."}
                </p>

                <div className="relative mb-4">
                  <FaSearch className={`absolute top-1/2 -translate-y-1/2 text-slate-400 ${isRtl ? "right-4" : "left-4"}`} />
                  <input
                    type="text"
                    value={questionBankSearch}
                    onChange={(e) => setQuestionBankSearch(e.target.value)}
                    placeholder={isRtl ? "ابحث داخل بنك الأسئلة..." : "Search question bank..."}
                    className={`w-full ${isRtl ? "pr-11 pl-4" : "pl-11 pr-4"} py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 outline-none focus:border-blue-600`}
                  />
                </div>

                <div
                  ref={questionCategoryTabsRef}
                  onWheel={handleQuestionCategoryWheel}
                  className="mb-4 overflow-x-auto question-bank-tabs-scroll pb-1.5"
                >
                  <div className="flex w-max gap-2 snap-x snap-mandatory">
                    <button
                      type="button"
                      ref={questionBankCategory === "all" ? activeQuestionCategoryRef : null}
                      onClick={() => setQuestionBankCategory("all")}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black tracking-wide border transition-colors whitespace-nowrap snap-start ${
                        questionBankCategory === "all"
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:border-blue-500"
                      }`}
                    >
                      {isRtl ? `الكل (${questionBank.length})` : `All (${questionBank.length})`}
                    </button>
                    {questionBankCategories.slice(0, 14).map((category) => (
                      <button
                        key={category.key}
                        type="button"
                        ref={questionBankCategory === category.key ? activeQuestionCategoryRef : null}
                        onClick={() => setQuestionBankCategory(category.key)}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black tracking-wide border transition-colors whitespace-nowrap snap-start ${
                          questionBankCategory === category.key
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:border-blue-500"
                        }`}
                      >
                        {category.label} ({category.count})
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`mb-3 flex items-center justify-between gap-3 ${isRtl ? "flex-row-reverse" : ""}`}>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    {isRtl
                      ? `عرض ${visibleQuestionBank.length} من ${filteredQuestionBank.length}`
                      : `Showing ${visibleQuestionBank.length} of ${filteredQuestionBank.length}`}
                  </p>
                  {filteredQuestionBank.length > questionBankLimit && (
                    <button
                      type="button"
                      onClick={() => setQuestionBankLimit((prev) => prev + QUESTION_BANK_PAGE_SIZE)}
                      className="text-[10px] font-black text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      {isRtl ? "تحميل المزيد" : "Load more"}
                    </button>
                  )}
                </div>

                <div className="max-h-[340px] md:max-h-[420px] overflow-y-auto question-bank-list-scroll space-y-2 pr-1">
                  {visibleQuestionBank.length > 0 ? (
                    visibleQuestionBank.map((item, index) => (
                      <button
                        key={item.id}
                        type="button"
                        disabled={isBotTyping}
                        onClick={() => askBot(item.question)}
                        className={`w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500 hover:bg-blue-50/60 dark:hover:bg-blue-900/20 transition-colors disabled:opacity-55 disabled:cursor-not-allowed ${isRtl ? "text-right" : "text-left"}`}
                      >
                        <div className={`flex items-start gap-2.5 ${isRtl ? "flex-row-reverse" : ""}`}>
                          <span className="mt-0.5 w-5 h-5 rounded-md bg-blue-100 dark:bg-blue-900/30 text-blue-600 text-[9px] font-black flex items-center justify-center shrink-0">
                            {index + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[11px] font-black text-slate-900 dark:text-slate-100 leading-snug">
                              {item.question}
                            </p>
                            <p className="text-[9px] font-bold text-blue-600 tracking-wide mt-1.5">
                              {item.category}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {isRtl
                        ? "لا توجد أسئلة مطابقة للبحث الحالي. جرّب كلمة أخرى."
                        : "No matching questions found. Try a different keyword."}
                    </div>
                  )}
                </div>
              </aside>

              <div className="lg:col-span-3 p-5 md:p-8">
                <div
                  ref={chatContainerRef}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900 p-4 md:p-5 h-[420px] md:h-[500px] overflow-y-auto space-y-4"
                >
                  <AnimatePresence initial={false}>
                    {chatMessages.map((message) => (
                      <motion.div
                        key={message.id}
                        layout
                        initial={{
                          opacity: 0,
                          y: message.role === "user" ? 18 : 24,
                          scale: 0.985,
                        }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.28, ease: "easeOut" }}
                      >
                        <div className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                          <motion.div
                            whileHover={{ y: -1 }}
                            className={`max-w-[92%] md:max-w-[82%] rounded-2xl px-4 py-3 ${
                              message.role === "user"
                                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                            } ${isRtl ? "text-right" : "text-left"}`}
                          >
                            {message.role === "bot" && message.matchedQuestion && (
                              <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2">
                                {isRtl ? `سؤال مطابق: ${message.matchedQuestion}` : `Matched: ${message.matchedQuestion}`}
                              </p>
                            )}
                            {message.role === "bot" && message.category && (
                              <div className="mb-2 flex items-center gap-2">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-900/30 text-[10px] font-bold text-blue-600">
                                  {isRtl ? `التصنيف: ${message.category}` : `Category: ${message.category}`}
                                </span>
                                {message.confidence && (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500 dark:text-slate-300">
                                    {isRtl ? `دقة ${message.confidence}%` : `${message.confidence}% match`}
                                  </span>
                                )}
                              </div>
                            )}

                            <p className="text-sm md:text-base leading-relaxed whitespace-pre-line">{message.text}</p>

                            {message.role === "bot" && (message.explanation || message.nextStep) && (
                              <div className="mt-3 space-y-2">
                                {message.explanation && (
                                  <div className="rounded-xl border border-blue-100 dark:border-blue-900/40 bg-blue-50/70 dark:bg-blue-900/15 px-3 py-2">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-blue-600 mb-1">
                                      {isRtl ? "تفسير" : "Explanation"}
                                    </p>
                                    <p className="text-xs md:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                                      {message.explanation}
                                    </p>
                                  </div>
                                )}
                                {message.nextStep && (
                                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 px-3 py-2">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-300 mb-1">
                                      {isRtl ? "الخطوة التالية" : "Next Step"}
                                    </p>
                                    <p className="text-xs md:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                                      {message.nextStep}
                                    </p>
                                  </div>
                                )}
                              </div>
                            )}
                          </motion.div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  <AnimatePresence>
                    {isBotTyping && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className={`flex ${isRtl ? "justify-end" : "justify-start"}`}
                      >
                        <div className="max-w-[86%] rounded-2xl px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                          <div className={`flex items-center gap-2 ${isRtl ? "flex-row-reverse" : ""}`}>
                            <FaRobot className="text-blue-600" />
                            <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                              {isRtl ? "جاري تجهيز إجابة دقيقة..." : "Preparing a focused answer..."}
                            </p>
                          </div>
                          <div className={`mt-2 flex items-center gap-1.5 ${isRtl ? "justify-end" : "justify-start"}`}>
                            {[0, 1, 2].map((dot) => (
                              <motion.span
                                key={dot}
                                className="w-1.5 h-1.5 rounded-full bg-blue-600"
                                animate={{ y: [0, -3, 0], opacity: [0.5, 1, 0.5] }}
                                transition={{ duration: 0.9, repeat: Infinity, delay: dot * 0.15 }}
                              />
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>

                <form
                  className="mt-4 md:mt-5 flex gap-2 md:gap-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    askBot(chatInput);
                  }}
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    disabled={isBotTyping}
                    placeholder={isRtl ? "اكتب سؤالك هنا..." : "Type your question..."}
                    className={`flex-1 ${isRtl ? "text-right" : "text-left"} px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold outline-none focus:border-blue-600 disabled:opacity-60 disabled:cursor-not-allowed`}
                  />
                  <button
                    type="submit"
                    disabled={isBotTyping}
                    className="px-4 md:px-6 py-3 rounded-xl bg-blue-600 text-white text-[10px] md:text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isBotTyping ? (isRtl ? "جاري الرد..." : "Replying...") : isRtl ? "إرسال" : "Ask"}
                  </button>
                </form>

                <div className={`mt-3 flex items-center justify-between gap-3 ${isRtl ? "flex-row-reverse" : ""}`}>
                  <p className="text-[10px] md:text-xs text-slate-500 dark:text-slate-400 font-bold">
                    {isRtl
                      ? "المساعد يجيب من أسئلة FAQ الحالية + بنك أسئلة إضافي شامل."
                      : "Assistant answers from existing FAQ items + expanded knowledge bank."}
                  </p>
                  <button
                    type="button"
                    onClick={resetChat}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[10px] font-black uppercase tracking-wide text-slate-600 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 transition-colors shrink-0"
                  >
                    {isRtl ? "إعادة المحادثة" : "Reset Chat"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* --- Custom Question Submission Form Section --- */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 md:mt-32 max-w-5xl mx-auto"
        >
          <div className="relative p-1 md:p-1.5 rounded-[2rem] md:rounded-[3.5rem] bg-gradient-to-br from-blue-600 via-blue-500 to-sky-500 shadow-2xl">
            <div className="bg-white dark:bg-slate-900 rounded-[1.8rem] md:rounded-[3.3rem] p-6 md:p-16">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-16 items-center">
                
                {/* Form Information */}
                <div className={isRtl ? 'text-right' : 'text-left'}>
                  <div className="w-20 h-20 bg-blue-600/10 rounded-[2rem] flex items-center justify-center text-blue-600 text-3xl mb-8">
                    <FaHeadset className="animate-pulse" />
                  </div>
                  <h3 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-5 md:mb-6 uppercase tracking-tighter leading-none">
                    {t("faq.form.title1")} <br /> <span className="text-blue-600 italic">{t("faq.form.title2")}</span>
                  </h3>
                  <p className="text-slate-500 dark:text-slate-400 font-medium text-sm md:text-lg mb-6 md:mb-8 leading-relaxed">
                    {t("faq.form.desc")}
                  </p>
                  
                  <div className={`flex items-center gap-4 text-xs font-black text-blue-600 uppercase tracking-[0.3em] ${isRtl ? 'flex-row-reverse' : ''}`}>
                    <span className="flex h-3 w-3 rounded-full bg-blue-600 animate-ping"></span>
                    {t("faq.form.status")}
                  </div>
                </div>

                {/* Form Input Fields */}
                <form className="space-y-4 md:space-y-5" onSubmit={(e) => { e.preventDefault(); alert("Sent!"); }}>
                  <input type="text" placeholder={t("faq.form.inputName")} className="w-full px-5 md:px-8 py-4 md:py-5 bg-slate-100 dark:bg-slate-800/50 border-2 border-transparent focus:border-blue-600 outline-none rounded-xl md:rounded-2xl text-slate-700 dark:text-white font-bold transition-all" required />
                  <input type="email" placeholder={t("faq.form.inputEmail")} className="w-full px-5 md:px-8 py-4 md:py-5 bg-slate-100 dark:bg-slate-800/50 border-2 border-transparent focus:border-blue-600 outline-none rounded-xl md:rounded-2xl text-slate-700 dark:text-white font-bold transition-all" required />
                  <textarea placeholder={t("faq.form.inputMsg")} rows="4" className="w-full px-5 md:px-8 py-4 md:py-5 bg-slate-100 dark:bg-slate-800/50 border-2 border-transparent focus:border-blue-600 outline-none rounded-xl md:rounded-2xl text-slate-700 dark:text-white font-bold transition-all resize-none" required></textarea>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" className="w-full py-6 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-[0.3em] shadow-2xl shadow-blue-600/30 flex items-center justify-center gap-4 hover:bg-blue-700 transition-all text-xs">
                    {t("faq.form.btn")} <FaPaperPlane className={isRtl ? 'rotate-180' : ''} />
                  </motion.button>
                </form>

              </div>
            </div>
          </div>
        </motion.div>

        {/* Final Enterprise Call to Action (CTA) */}
        <div className="mt-16 md:mt-20 bg-gradient-to-br from-blue-50 via-white to-sky-50 dark:from-slate-900 dark:via-blue-700 dark:to-blue-600 rounded-[2rem] md:rounded-[3rem] p-6 md:p-16 text-center text-slate-900 dark:text-white relative shadow-2xl overflow-hidden border border-blue-100/80 dark:border-white/10 transition-colors duration-500">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20 dark:opacity-10 pointer-events-none" />
          <div className="relative z-10">
            <FaRocket className="mx-auto text-4xl mb-6 text-blue-500 dark:text-blue-300" />
            <h2 className="text-3xl md:text-5xl font-black mb-6 uppercase leading-tight tracking-tighter">
              {t("faq.cta.title")} <br /> 
              <span className="italic underline decoration-blue-400">{t("faq.cta.highlight")}</span>
            </h2>
            <p className="text-slate-600 dark:text-blue-100/70 mb-10 max-w-xl mx-auto text-sm font-medium uppercase tracking-widest">
              {t("faq.cta.desc")}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button type="button" onClick={() => navigate('/contact')} className="px-8 py-4 bg-blue-600 dark:bg-white text-white dark:text-blue-700 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:scale-105 transition-all shadow-xl">
                {t("faq.cta.btnPrimary")}
              </button>
              <button type="button" className="px-8 py-4 bg-transparent border-2 border-slate-300 dark:border-white/20 text-slate-700 dark:text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-white dark:hover:bg-white/10 transition-colors">
                {t("faq.cta.btnSecondary")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

