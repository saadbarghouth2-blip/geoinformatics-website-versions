import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { Check, CheckCircle2, Clock, Copy, ExternalLink, Mail, MapPin, Phone, ShieldCheck, Users, X } from "lucide-react";
import { COMPANY_INFO, SERVICES } from "../data/companyData";
import { GEO_PLATFORMS } from "../data/solutionsData";
import { ContactFormErrors, validateContactForm } from "../utils/spatialSearch";
import { computeConsultationReadiness } from "../utils/pageInteractiveHelpers";
import {
  buildKickoffRoadmap,
  computeIntakeCompletionScore,
} from "../utils/subpageInteractions";
import {
  PageScrollRail,
  ScrollParallaxImage,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
  SpringCountValue,
} from "../components/ScrollPrimitives";
import ModalPortal from "../components/ModalPortal";
import { ContactFlightPlanStage } from "../components/scrollytelling/AcademyAndChronicleScrollyStages";

const ALL_DISCIPLINE_OPTIONS = [
  ...SERVICES.map((s) => s.title),
  ...GEO_PLATFORMS.map((p) => p.name),
  "Corporate GIS Training",
];

const SCOPE_ADDONS = [
  "CORS / Field Control Survey",
  "Sovereign On-Premise Hosting",
  "SCADA / ERP API Integration",
  "Staff Academy Certification",
] as const;

export default function ContactPage() {
  const sectionRef = useRef<HTMLElement>(null);
  const [searchParams] = useSearchParams();
  const initialService = searchParams.get("service");
  const initialScope = searchParams.get("scope");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [service, setService] = useState(() => {
    return initialService && ALL_DISCIPLINE_OPTIONS.includes(initialService)
      ? initialService
      : SERVICES[0].title;
  });
  const [message, setMessage] = useState(() => initialScope || "");
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [copiedDossier, setCopiedDossier] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  const contactChapters = useMemo(
    () => [
      { id: "contact-scope", index: "01", label: "Scope Builder" },
      { id: "contact-blueprint", index: "02", label: "Kickoff Blueprint" },
      { id: "contact-hq", index: "03", label: "Dokki Studio" },
    ],
    []
  );

  const readiness = useMemo(
    () => computeConsultationReadiness(service, selectedAddons),
    [service, selectedAddons]
  );

  const intakeScore = useMemo(
    () =>
      computeIntakeCompletionScore({
        name: fullName,
        organization,
        email,
        service,
        message,
        addonsCount: selectedAddons.length,
      }),
    [fullName, organization, email, service, message, selectedAddons.length]
  );

  const kickoffRoadmap = useMemo(
    () => buildKickoffRoadmap(service, selectedAddons.length),
    [service, selectedAddons.length]
  );

  const referenceId = useMemo(() => {
    const cleanOrg = (organization || "CLIENT").replace(/[^a-z0-9]/gi, "").slice(0, 4).toUpperCase() || "GINF";
    return `GINF-2026-${cleanOrg}-${selectedAddons.length + 1}A`;
  }, [organization, selectedAddons.length]);

  const handleCopyDossier = () => {
    const summary = `${referenceId} | ${fullName} (${organization}) | ${service} | Add-ons: ${selectedAddons.join(", ") || "Standard"} | Lead: ${readiness.leadTeam}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(summary).catch(() => {});
    }
    setCopiedDossier(true);
    window.setTimeout(() => setCopiedDossier(false), 1800);
  };

  const toggleAddon = (addon: string) => {
    setSelectedAddons((prev) => {
      const exists = prev.includes(addon);
      const next = exists ? prev.filter((item) => item !== addon) : [...prev, addon];
      if (!exists && !message.includes(addon)) {
        setMessage((m) => (m.trim() ? `${m.trim()}\n• Include requirement: ${addon}` : `Include requirement: ${addon}`));
        if (errors.message) setErrors((err) => ({ ...err, message: undefined }));
      }
      return next;
    });
  };

  useEffect(() => {
    if (initialService && ALL_DISCIPLINE_OPTIONS.includes(initialService)) {
      setService(initialService);
    }
    if (initialScope) {
      setMessage(initialScope);
    }
  }, [initialService, initialScope]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm({
      fullName,
      email,
      organization,
      service,
      message,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  return (
    <section
      ref={sectionRef}
      className="relative overflow-x-clip pt-20 md:pt-32 pb-20 md:pb-24 bg-slate-50 dark:bg-blue-900 min-h-screen transition-colors duration-300"
    >
      <PageScrollRail chapters={contactChapters} ariaLabel="Contact page section navigation" />
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="coordinate-wash"
        testId="contact-page-parallax-backdrop"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div id="contact-scope" className="scroll-mt-24 mb-8 sm:mb-12">
          <SectionHeader
            index="12"
            category="Project Inquiry"
            title="Start a Spatial"
            highlight="Engineering Consultation"
            description="Share your GIS, surveying, GeoAI, or corporate training scope. Our architects respond within one business day."
          />
        </div>
      </div>

      {/* Pinned 3-Act Mobilization Flight-Plan Gantt Stage */}
      <div className="my-10 sm:my-12">
        <ContactFlightPlanStage />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Consultation Form with Live Intake Progress Meter */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-6 md:p-8 space-y-6">
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-blue-600 dark:text-blue-400">
                  Scope Intake Completion ({intakeScore.completedCount}/{intakeScore.totalCount} verified)
                </span>
                <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                  <SpringCountValue value={intakeScore.pct} suffix="%" />
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500"
                  initial={false}
                  animate={{ width: `${intakeScore.pct}%` }}
                  transition={{ type: "spring", stiffness: 250, damping: 28 }}
                />
              </div>
            </div>

            {submitted ? (
              <div className="py-6 space-y-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-9 h-9 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                      Dossier Logged · Reference {referenceId}
                    </div>
                    <h3 className="font-display font-bold text-2xl text-slate-950 dark:text-white mt-0.5">
                      Consultation Scope Registered
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                      Thank you, {fullName}. Confirmation dispatched to{" "}
                      <span className="font-mono text-slate-900 dark:text-white">{email}</span>.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400 font-mono">Organization</div>
                    <div className="font-semibold text-slate-950 dark:text-white mt-0.5">{organization}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400 font-mono">Primary Discipline</div>
                    <div className="font-semibold text-blue-600 dark:text-blue-400 mt-0.5">{service}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400 font-mono">Assigned Engineering Desk</div>
                    <div className="font-semibold text-slate-950 dark:text-white mt-0.5">{readiness.leadTeam}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400 font-mono">Selected Add-ons</div>
                    <div className="font-medium text-slate-700 dark:text-slate-200 mt-0.5">
                      {selectedAddons.length > 0 ? selectedAddons.join(" · ") : "Standard Deliverable Tier"}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopyDossier}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
                  >
                    {copiedDossier ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                        <span>Copied Dossier Summary</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Reference Dossier</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setFullName("");
                      setEmail("");
                      setOrganization("");
                      setMessage("");
                    }}
                    className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      placeholder="Dr. Ahmed Hassan"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                    {errors.fullName && (
                      <p role="alert" className="mt-1 text-xs text-rose-500">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Business Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="name@organization.com"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                    {errors.email && (
                      <p role="alert" className="mt-1 text-xs text-rose-500">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-org"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Organization / Authority
                    </label>
                    <input
                      id="contact-org"
                      type="text"
                      value={organization}
                      onChange={(e) => {
                        setOrganization(e.target.value);
                        if (errors.organization) setErrors((prev) => ({ ...prev, organization: undefined }));
                      }}
                      placeholder="Ministry, Municipality, or Enterprise"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                    {errors.organization && (
                      <p role="alert" className="mt-1 text-xs text-rose-500">
                        {errors.organization}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-service"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Primary Discipline
                    </label>
                    <select
                      id="contact-service"
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    >
                      <optgroup label="GIS & Remote Sensing Services">
                        {SERVICES.map((s) => (
                          <option key={s.id} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Enterprise Software Platforms">
                        {GEO_PLATFORMS.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name}
                          </option>
                        ))}
                      </optgroup>
                      <option value="Corporate GIS Training">Corporate GIS Training</option>
                    </select>
                  </div>
                </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Optional Engineering Scope Add-Ons
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {SCOPE_ADDONS.map((addon) => {
                        const checked = selectedAddons.includes(addon);
                        return (
                          <label
                            key={addon}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                              checked
                                ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300"
                                : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 text-slate-700 dark:text-slate-300 hover:border-blue-500/40"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleAddon(addon)}
                              className="rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500"
                            />
                            <span>{addon}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Technical Scope &amp; Objectives
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                      }}
                      placeholder="Outline your spatial data volume, corridor/city area, target platform (ArcGIS Enterprise, PostGIS, BIM), and timeline..."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                    {errors.message && (
                      <p role="alert" className="mt-1 text-xs text-rose-500">
                        {errors.message}
                      </p>
                    )}
                  </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
                >
                  Submit Consultation Request
                </button>
              </form>
            )}
          </div>

          {/* Giza HQ Info, Live Kickoff Blueprint & Office Gallery */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div
              id="contact-blueprint"
              className="scroll-mt-24 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-white dark:bg-blue-800 p-6 space-y-4 geo-card-surface"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-blue-600 dark:text-blue-400">
                  Live Engagement Readiness
                </span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60">
                  +{selectedAddons.length} Add-ons
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Assigned Lead Division</div>
                    <div className="font-display font-semibold text-slate-950 dark:text-white mt-0.5">
                      {readiness.leadTeam}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 flex items-start gap-2">
                    <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Kickoff Window</div>
                      <div className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
                        {readiness.kickoffWindow}
                      </div>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">QA Standard</div>
                      <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                        {readiness.qaStandard}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dynamic 4-Phase Projected Kickoff Roadmap */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Projected 4-Phase Delivery Roadmap
                </div>
                <div className="space-y-1.5">
                  {kickoffRoadmap.map((step) => (
                    <motion.div
                      key={`${step.phase}-${step.title}`}
                      initial={{ opacity: 0.75, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.18 }}
                      className="p-2.5 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-mono text-[10px] font-bold text-blue-600 dark:text-blue-400 mr-1.5">
                          {step.phase}
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-white">{step.title}</span>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{step.deliverable}</div>
                      </div>
                      <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                        {step.window}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-2">
                  Initial Discovery Deliverables
                </div>
                <ul className="space-y-1.5">
                  {readiness.deliverables.map((item) => (
                    <li
                      key={item}
                      className="text-xs text-slate-700 dark:text-slate-300 flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div id="contact-hq" className="scroll-mt-24 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-6 space-y-4">
              <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                Giza Headquarters · {COMPANY_INFO.coords}
              </div>
              <h3 className="font-display font-bold text-xl text-slate-950 dark:text-white">
                {COMPANY_INFO.legalName}
              </h3>

              <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-1 shrink-0" />
                  <span>{COMPANY_INFO.address}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  <a href={`tel:${COMPANY_INFO.phone.replace(/\s+/g, "")}`} className="font-mono hover:text-blue-600">
                    {COMPANY_INFO.phone}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-1 shrink-0" />
                  <a href={`mailto:${COMPANY_INFO.email}`} className="break-all hover:text-blue-600">
                    {COMPANY_INFO.email}
                  </a>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href={COMPANY_INFO.googleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>Open Headquarters in Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2.5">
                <a
                  href={COMPANY_INFO.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GeoInformatics Official LinkedIn"
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 hover:border-blue-500 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 text-xs font-medium transition-colors"
                >
                  <svg className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                  <span>LinkedIn</span>
                </a>
                <a
                  href={COMPANY_INFO.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GeoInformatics Official Facebook"
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 hover:border-blue-500 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 text-xs font-medium transition-colors"
                >
                  <svg className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                  </svg>
                  <span>Facebook</span>
                </a>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-6 space-y-3">
              <h4 className="font-display text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300">
                Dokki Engineering Facility
              </h4>
              <ScrollSectionStage hairline={false} depth>
                <div className="grid grid-cols-2 gap-3">
                  {COMPANY_INFO.hqImages.map((img, i) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setLightboxImg(img)}
                      aria-label={`View Giza office photo ${i + 1}`}
                      className="group rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 aspect-[4/3] bg-blue-800"
                    >
                      <ScrollParallaxImage
                        src={img}
                        alt={`GeoInformatics Dokki headquarters ${i + 1}`}
                        panPx={10}
                        className="group-hover:scale-105 transition-transform duration-300"
                      />
                    </button>
                  ))}
                </div>
              </ScrollSectionStage>
            </div>
          </div>
        </div>
      </div>

      <ModalPortal isOpen={Boolean(lightboxImg)} onClose={() => setLightboxImg(null)}>
        {lightboxImg && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="GeoInformatics Giza headquarters photo"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full max-h-[calc(100vh-3rem)] rounded-xl border border-slate-800 bg-black overflow-hidden shadow-2xl flex items-center justify-center"
          >
            <button
              type="button"
              onClick={() => setLightboxImg(null)}
              aria-label="Close office photo"
              className="absolute top-3 right-3 z-10 h-9 w-9 rounded-lg bg-blue-800/90 hover:bg-slate-800 border border-white/15 text-white inline-flex items-center justify-center shadow-lg"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={lightboxImg}
              alt="GeoInformatics Giza headquarters"
              referrerPolicy="no-referrer"
              className="w-full max-h-[calc(100vh-4rem)] object-contain"
            />
          </motion.div>
        )}
      </ModalPortal>
    </section>
  );
}
