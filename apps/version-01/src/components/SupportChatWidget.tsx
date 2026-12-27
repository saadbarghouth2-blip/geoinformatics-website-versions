import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileText,
  MessageSquareText,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { SERVICES } from "../data/companyData";
import {
  ChatReferenceLink,
  QuickConsultationErrors,
  SupportChatMode,
  generateSupportReply,
  resolveRouteContext,
  validateQuickConsultation,
} from "../utils/supportChatEngine";

interface ChatMessage {
  id: string;
  role: "assistant" | "user" | "context-note";
  text: string;
  references?: ChatReferenceLink[];
  followUpPrompts?: string[];
  suggestIntake?: boolean;
  recommendedService?: string;
}

export default function SupportChatWidget() {
  const location = useLocation();
  const prefersReduced = Boolean(useReducedMotion());

  const routeContext = useMemo(
    () => resolveRouteContext(location.pathname, location.search),
    [location.pathname, location.search]
  );

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<SupportChatMode>("support");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "welcome-initial",
      role: "assistant",
      text: routeContext.greeting,
      recommendedService: routeContext.recommendedServiceTitle,
    },
  ]);

  // Inline Quick Consultation Intake state
  const [showIntake, setShowIntake] = useState(false);
  const [intakeName, setIntakeName] = useState("");
  const [intakeEmail, setIntakeEmail] = useState("");
  const [intakeDiscipline, setIntakeDiscipline] = useState(routeContext.recommendedServiceTitle);
  const [intakeScope, setIntakeScope] = useState("");
  const [intakeErrors, setIntakeErrors] = useState<QuickConsultationErrors>({});

  const lastContextKeyRef = useRef(`${location.pathname}${location.search}`);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Dynamically update context when user navigates across routes
  useEffect(() => {
    const nextKey = `${location.pathname}${location.search}`;
    if (nextKey === lastContextKeyRef.current) return;
    lastContextKeyRef.current = nextKey;

    setIntakeDiscipline(routeContext.recommendedServiceTitle);

    setMessages((prev) => {
      // If user hasn't started chatting yet, refresh the welcome message directly
      const hasUserMessages = prev.some((m) => m.role === "user");
      if (!hasUserMessages) {
        return [
          {
            id: `welcome-${routeContext.id}-${Date.now()}`,
            role: "assistant",
            text: routeContext.greeting,
            recommendedService: routeContext.recommendedServiceTitle,
          },
        ];
      }

      // Otherwise append a lightweight context switch note so thread stays coherent
      return [
        ...prev,
        {
          id: `ctx-${Date.now()}`,
          role: "context-note",
          text: `Context updated: ${routeContext.label}${
            routeContext.activeEntityTitle ? ` · ${routeContext.activeEntityTitle}` : ""
          }`,
        },
      ];
    });
  }, [location.pathname, location.search, routeContext]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
    }
  }, [messages, isOpen, showIntake, prefersReduced]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const sendPrompt = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const reply = generateSupportReply({
      query: trimmed,
      mode,
      routeContext,
    });

    const assistantMsg: ChatMessage = {
      id: `assistant-${Date.now() + 1}`,
      role: "assistant",
      text: reply.answer,
      references: reply.references,
      followUpPrompts: reply.followUpPrompts,
      suggestIntake: reply.suggestIntake,
      recommendedService: reply.recommendedService,
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput("");
    setShowIntake(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendPrompt(input);
  };

  const handleModeChange = (nextMode: SupportChatMode) => {
    setMode(nextMode);
    if (nextMode === "consultation") {
      setIntakeDiscipline(routeContext.recommendedServiceTitle);
    } else {
      setShowIntake(false);
    }
  };

  const handleReset = () => {
    setShowIntake(false);
    setIntakeErrors({});
    setInput("");
    setMessages([
      {
        id: `welcome-reset-${Date.now()}`,
        role: "assistant",
        text: routeContext.greeting,
        recommendedService: routeContext.recommendedServiceTitle,
      },
    ]);
  };

  const handleQuickIntakeSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateQuickConsultation({
      name: intakeName,
      email: intakeEmail,
      scope: intakeScope,
      discipline: intakeDiscipline,
    });

    if (!validation.valid) {
      setIntakeErrors(validation.errors);
      return;
    }

    setIntakeErrors({});
    const ticketRef = `GI-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const fullFormUrl = `/contact?service=${encodeURIComponent(
      intakeDiscipline
    )}&scope=${encodeURIComponent(intakeScope.trim())}`;

    setMessages((prev) => [
      ...prev,
      {
        id: `user-intake-${Date.now()}`,
        role: "user",
        text: `Consultation Brief (${intakeDiscipline}): ${intakeScope.trim()}`,
      },
      {
        id: `assistant-intake-${Date.now() + 1}`,
        role: "assistant",
        text: `Inquiry logged under reference ${ticketRef} for ${intakeName.trim()} (${intakeEmail.trim()}). Our ${intakeDiscipline} lead reviews scope briefs within one business day.`,
        references: [
          {
            label: "Review Full Contact Form",
            to: fullFormUrl,
            meta: `${ticketRef} · Pre-filled`,
          },
        ],
        recommendedService: intakeDiscipline,
      },
    ]);

    setIntakeName("");
    setIntakeEmail("");
    setIntakeScope("");
    setShowIntake(false);
  };

  const quickPrompts =
    mode === "support" ? routeContext.supportPrompts : routeContext.consultationPrompts;

  return (
    <>
      {/* Context-Aware Chat Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            id="geoinformatics-support-dialog"
            data-testid="support-chat-panel"
            role="dialog"
            aria-label="GeoInformatics Technical Support and Consultation Chat"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-16 inset-x-3 sm:inset-x-auto sm:bottom-20 sm:right-5 z-50 sm:w-[420px] h-[min(560px,calc(100dvh-5.5rem))] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header + Route Context Bar */}
            <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/90 space-y-3 shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <Compass className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display font-bold text-sm text-slate-950 dark:text-white leading-tight truncate">
                      GeoInformatics Engineering Desk
                    </h2>
                    <p
                      data-testid="support-chat-context"
                      className="text-[11px] font-mono text-blue-600 dark:text-blue-400 truncate mt-0.5"
                    >
                      Context · {routeContext.label}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Reset conversation"
                    title="Reset conversation"
                    className="h-8 w-8 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 inline-flex items-center justify-center transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label="Close engineering chat"
                    className="h-8 w-8 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 inline-flex items-center justify-center transition-colors"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Mode Switcher: Technical Support vs Consultation Inquiry */}
              <div className="flex items-center justify-between gap-2">
                <div
                  role="tablist"
                  aria-label="Inquiry mode"
                  className="flex-1 grid grid-cols-2 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                >
                  <button
                    role="tab"
                    type="button"
                    aria-selected={mode === "support"}
                    onClick={() => handleModeChange("support")}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                      mode === "support"
                        ? "bg-white dark:bg-blue-600 text-slate-950 dark:text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    Technical Support
                  </button>
                  <button
                    role="tab"
                    type="button"
                    aria-selected={mode === "consultation"}
                    onClick={() => handleModeChange("consultation")}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                      mode === "consultation"
                        ? "bg-white dark:bg-blue-600 text-slate-950 dark:text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    Consultation Inquiry
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowIntake((prev) => !prev)}
                  className={`px-2.5 py-2 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    showIntake
                      ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 border-slate-900 dark:border-slate-100"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-blue-500"
                  }`}
                >
                  {showIntake ? "Back to Chat" : "Quick Brief"}
                </button>
              </div>
            </div>

            {/* Active Page Focus Sub-Banner if present */}
            {routeContext.activeEntityTitle && (
              <div className="px-4 py-1.5 bg-blue-50/80 dark:bg-blue-950/35 border-b border-blue-100 dark:border-blue-900/50 text-[11px] font-mono text-blue-700 dark:text-blue-300 truncate shrink-0">
                Active Focus · {routeContext.activeEntityTitle}
              </div>
            )}

            {/* Main Scrollable Thread or Inline Consultation Intake */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-white dark:bg-slate-900">
              {showIntake ? (
                <form
                  onSubmit={handleQuickIntakeSubmit}
                  noValidate
                  data-testid="support-chat-intake-form"
                  className="space-y-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/60 p-4"
                >
                  <div className="space-y-1">
                    <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                      Consultation Ticket · Giza / GCC Desk
                    </div>
                    <h3 className="font-display font-bold text-sm text-slate-950 dark:text-white">
                      Request Technical Scoping Call
                    </h3>
                  </div>

                  <div>
                    <label
                      htmlFor="chat-intake-name"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                    >
                      Full Name
                    </label>
                    <input
                      id="chat-intake-name"
                      type="text"
                      value={intakeName}
                      onChange={(e) => {
                        setIntakeName(e.target.value);
                        if (intakeErrors.name) setIntakeErrors((p) => ({ ...p, name: undefined }));
                      }}
                      placeholder="Dr. Ahmed Hassan"
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                    {intakeErrors.name && (
                      <p role="alert" className="mt-1 text-[11px] text-rose-500">
                        {intakeErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="chat-intake-email"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                    >
                      Business Email
                    </label>
                    <input
                      id="chat-intake-email"
                      type="email"
                      value={intakeEmail}
                      onChange={(e) => {
                        setIntakeEmail(e.target.value);
                        if (intakeErrors.email) setIntakeErrors((p) => ({ ...p, email: undefined }));
                      }}
                      placeholder="name@organization.com"
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                    {intakeErrors.email && (
                      <p role="alert" className="mt-1 text-[11px] text-rose-500">
                        {intakeErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="chat-intake-discipline"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                    >
                      Discipline
                    </label>
                    <select
                      id="chat-intake-discipline"
                      value={intakeDiscipline}
                      onChange={(e) => setIntakeDiscipline(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    >
                      {SERVICES.map((svc) => (
                        <option key={svc.id} value={svc.title}>
                          {svc.title}
                        </option>
                      ))}
                      <option value="Corporate GIS Training">Corporate GIS Training</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="chat-intake-scope"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                    >
                      Project Scope or Question
                    </label>
                    <textarea
                      id="chat-intake-scope"
                      rows={3}
                      value={intakeScope}
                      onChange={(e) => {
                        setIntakeScope(e.target.value);
                        if (intakeErrors.scope) setIntakeErrors((p) => ({ ...p, scope: undefined }));
                      }}
                      placeholder="Area extent (km²), sensor or PostGIS/ArcGIS target, and schedule..."
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                    {intakeErrors.scope && (
                      <p role="alert" className="mt-1 text-[11px] text-rose-500">
                        {intakeErrors.scope}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors"
                    >
                      Log Consultation Brief
                    </button>
                    <Link
                      to={`/contact?service=${encodeURIComponent(intakeDiscipline)}`}
                      onClick={() => setIsOpen(false)}
                      className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 whitespace-nowrap"
                    >
                      Full Form
                    </Link>
                  </div>
                </form>
              ) : (
                <>
                  {messages.map((msg) => {
                    if (msg.role === "context-note") {
                      return (
                        <div
                          key={msg.id}
                          className="py-1 text-center text-[11px] font-mono text-slate-400 dark:text-slate-500"
                        >
                          {msg.text}
                        </div>
                      );
                    }

                    const isUser = msg.role === "user";
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isUser ? "items-end" : "items-start"} space-y-2`}
                      >
                        <div
                          className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs md:text-[13px] leading-relaxed ${
                            isUser
                              ? "bg-blue-600 text-white"
                              : "bg-slate-100 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700/70"
                          }`}
                        >
                          <p>{msg.text}</p>

                          {msg.references && msg.references.length > 0 && (
                            <div className="mt-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-700/80 space-y-1.5">
                              {msg.references.map((ref) => (
                                <Link
                                  key={`${msg.id}-${ref.to}-${ref.label}`}
                                  to={ref.to}
                                  onClick={() => setIsOpen(false)}
                                  className="flex flex-col gap-0.5 px-2.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-xs font-medium text-slate-800 dark:text-slate-100 transition-colors"
                                >
                                  <span className="leading-snug">{ref.label}</span>
                                  <span className="inline-flex items-center justify-between gap-2 font-mono text-[10px] text-blue-600 dark:text-blue-400">
                                    <span>{ref.meta}</span>
                                    <ArrowRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                                  </span>
                                </Link>
                              ))}
                            </div>
                          )}

                          {msg.suggestIntake && (
                            <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  if (msg.recommendedService) {
                                    setIntakeDiscipline(msg.recommendedService);
                                  }
                                  setShowIntake(true);
                                }}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                              >
                                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Open Quick Consultation Brief</span>
                              </button>
                            </div>
                          )}
                        </div>

                        {msg.followUpPrompts && msg.followUpPrompts.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 max-w-[92%]">
                            {msg.followUpPrompts.map((chip) => (
                              <button
                                key={chip}
                                type="button"
                                onClick={() =>
                                  chip.toLowerCase().includes("intake") ||
                                  chip.toLowerCase().includes("quick consultation")
                                    ? setShowIntake(true)
                                    : sendPrompt(chip)
                                }
                                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-blue-500 text-[11px] text-slate-700 dark:text-slate-200 text-left transition-colors"
                              >
                                {chip}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Context-Aware Suggested Prompts + Message Composer */}
            {!showIntake && (
              <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/80 p-3 space-y-2.5 shrink-0">
                <div className="flex flex-wrap gap-1.5">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendPrompt(prompt)}
                      className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 text-[11px] font-medium leading-snug text-left text-slate-700 dark:text-slate-300 transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                  <label htmlFor="support-chat-input" className="sr-only">
                    Ask a GeoInformatics technical support or consultation question
                  </label>
                  <input
                    ref={inputRef}
                    id="support-chat-input"
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={
                      mode === "support"
                        ? "Ask about EPSG, PostGIS, UAV LiDAR, SAR..."
                        : "Ask about scope, timeline, or EO tasking..."
                    }
                    className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    aria-label="Send message"
                    className="h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Send</span>
                  </button>
                </form>

                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-0.5">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <span>Dokki HQ · GCC Engineering Desk</span>
                  </span>
                  <Link
                    to={`/contact?service=${encodeURIComponent(routeContext.recommendedServiceTitle)}`}
                    onClick={() => setIsOpen(false)}
                    className="text-blue-600 dark:text-blue-400 font-medium hover:underline whitespace-nowrap"
                  >
                    Direct Consultation Form
                  </Link>
                </div>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Action Button (FAB) */}
      <motion.button
        type="button"
        data-testid="support-chat-fab"
        aria-expanded={isOpen}
        aria-controls="geoinformatics-support-dialog"
        aria-label={
          isOpen
            ? "Close GeoInformatics technical support and consultation chat"
            : "Open GeoInformatics technical support and consultation chat"
        }
        onClick={() => setIsOpen((prev) => !prev)}
        whileHover={prefersReduced ? undefined : { scale: 1.03 }}
        whileTap={prefersReduced ? undefined : { scale: 0.97 }}
        className="fixed bottom-3.5 right-3.5 sm:bottom-5 sm:right-5 z-50 h-10 sm:h-12 px-3 sm:px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/25 border border-blue-500/40 inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
      >
        {isOpen ? (
          <>
            <X className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Close Desk</span>
          </>
        ) : (
          <>
            <MessageSquareText className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Technical Desk</span>
          </>
        )}
      </motion.button>
    </>
  );
}
