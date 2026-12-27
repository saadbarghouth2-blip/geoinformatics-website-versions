import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import {
  ArrowRight,
  Check,
  Copy,
  Cpu,
  Layers,
  Server,
  ShieldCheck,
  Terminal,
  X,
} from "lucide-react";
import { GEO_PLATFORMS, PlatformProduct } from "../data/solutionsData";
import {
  DeploymentTopologyMode,
  estimatePlatformTopology,
} from "../utils/pageInteractiveHelpers";
import { PLATFORM_STACK_TIERS } from "../utils/deepPageHelpers";
import {
  PLATFORM_API_SAMPLES,
  PlatformApiSample,
} from "../utils/platformPageHelpers";
import ArchitectureFlowSection from "../components/ArchitectureFlowSection";
import SpatialSatelliteInspector from "../components/SpatialSatelliteInspector";
import ModalPortal from "../components/ModalPortal";
import { PlatformsClusterStage } from "../components/scrollytelling/SystemsAndNetworkScrollyStages";
import {
  InteractiveSpotlightCard,
  PageScrollRail,
  RevealBlock,
  ScrollParallaxImage,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
  SpringCountValue,
} from "../components/ScrollPrimitives";

const PLATFORM_CATEGORIES = [
  "All",
  "Enterprise Portal",
  "Workflow & Permitting",
  "Command & Safety",
  "3D Digital Twin",
  "Field Mobility",
  "Earth Observation",
] as const;

type CardSpecTab = "capabilities" | "api" | "hosting";

export default function PlatformsPage() {
  const heroBandRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selected, setSelected] = useState<PlatformProduct | null>(null);
  const [activeTierCode, setActiveTierCode] = useState<string>(
    PLATFORM_STACK_TIERS[0].code
  );
  const [cardTabs, setCardTabs] = useState<Record<string, CardSpecTab>>({});
  const [topologyMode, setTopologyMode] =
    useState<DeploymentTopologyMode>("sovereign-onprem");
  const [concurrentUsers, setConcurrentUsers] = useState<number>(1200);
  const [activeApiId, setActiveApiId] =
    useState<PlatformApiSample["id"]>("ogc-features");
  const [copiedPayload, setCopiedPayload] = useState<boolean>(false);
  const prefersReduced = Boolean(useReducedMotion());

  const { scrollYProgress: stackProgress } = useScroll({
    target: stackRef,
    offset: ["start end", "end start"],
  });
  const smoothStack = useSpring(stackProgress, { stiffness: 120, damping: 28 });
  const layerSeparation = useTransform(
    smoothStack,
    [0, 0.5, 1],
    prefersReduced ? [0, 0, 0] : [14, 0, -10]
  );

  const activeTier =
    PLATFORM_STACK_TIERS.find((t) => t.code === activeTierCode) ||
    PLATFORM_STACK_TIERS[0];

  const scrollChapters = useMemo(
    () => [
      { id: "platforms-stack", index: "01", label: "3-Tier Stack" },
      { id: "platforms-suite", index: "02", label: "Software Suite" },
      { id: "platforms-sizer", index: "03", label: "Cluster Sizer" },
      { id: "platforms-api", index: "04", label: "OGC API Bus" },
      { id: "platforms-matrix", index: "05", label: "Security Matrix" },
      { id: "platforms-funnel", index: "06", label: "Data Funnel" },
    ],
    []
  );

  const topologySpec = useMemo(
    () => estimatePlatformTopology(topologyMode, concurrentUsers),
    [topologyMode, concurrentUsers]
  );
  const activeApiSample = useMemo(
    () =>
      PLATFORM_API_SAMPLES.find((s) => s.id === activeApiId) ||
      PLATFORM_API_SAMPLES[0],
    [activeApiId]
  );

  const handleCopyApiPayload = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(activeApiSample.payloadJson).catch(() => {});
    }
    setCopiedPayload(true);
    window.setTimeout(() => setCopiedPayload(false), 1800);
  };

  useEffect(() => {
    const focus = searchParams.get("focus");
    if (focus) {
      const match = GEO_PLATFORMS.find((p) => p.id === focus);
      if (match) setSelected(match);
    }
  }, [searchParams]);

  const closeModal = () => {
    setSelected(null);
    if (searchParams.has("focus")) {
      searchParams.delete("focus");
      setSearchParams(searchParams, { replace: true });
    }
  };

  const visiblePlatforms =
    activeCategory === "All"
      ? GEO_PLATFORMS
      : GEO_PLATFORMS.filter((p) => p.category === activeCategory);

  const setPlatformTab = (platformId: string, tab: CardSpecTab) => {
    setCardTabs((prev) => ({ ...prev, [platformId]: tab }));
  };

  return (
    <section className="relative bg-slate-50 dark:bg-blue-900 min-h-screen transition-colors duration-300">
      <PageScrollRail
        chapters={scrollChapters}
        ariaLabel="Platforms page section navigation"
      />

      <div
        ref={heroBandRef}
        className="relative overflow-x-clip pt-20 md:pt-32 pb-16 md:pb-24"
      >
        <SectionParallaxBackdrop
          targetRef={heroBandRef}
          variant="orbital-grid"
          testId="platforms-page-parallax-backdrop"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
            <SectionHeader
              index="02"
              category="Enterprise Software Suite"
              title="GeoInformatics"
              highlight="Spatial Platforms"
              description="Production-tested software platforms engineered for national spatial data infrastructures, automated permitting workflows, incident command centers, subsurface 3D digital twins, and SAR satellite intelligence."
            />
            <Link
              to="/industries"
              className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              <span>Explore Industry Deployments</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {/* 3-Tier Sovereign Spatial Architecture Stack */}
          <div id="platforms-stack" className="scroll-mt-24">
            <ScrollSectionStage hairline depth>
              <RevealBlock className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden shadow-sm">
                <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                      <Layers className="w-4 h-4" aria-hidden="true" />
                      <span>01 · Sovereign Three-Tier Software Stack</span>
                    </div>
                    <h2 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-0.5">
                      Inspect How GeoInformatics Layers Interconnect in Production
                    </h2>
                  </div>
                  <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {activeTier.sla}
                  </span>
                </div>

                <div ref={stackRef} className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                  <motion.div
                    style={prefersReduced ? undefined : { y: layerSeparation }}
                    className="lg:col-span-5 space-y-2.5 will-change-transform"
                  >
                    {PLATFORM_STACK_TIERS.map((tier, idx) => {
                      const isActive = tier.code === activeTier.code;
                      return (
                        <button
                          key={tier.code}
                          type="button"
                          onClick={() => setActiveTierCode(tier.code)}
                          className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                            isActive
                              ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/30 shadow-sm"
                              : "border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-blue-900/60 hover:border-blue-500/40"
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] font-mono">
                            <span className="text-blue-600 dark:text-blue-400 font-semibold">
                              0{idx + 1} · {tier.tier} · {tier.code}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400">
                              {tier.components.length} Modules
                            </span>
                          </div>
                          <div className="font-display font-bold text-sm text-slate-950 dark:text-white mt-1">
                            {tier.title}
                          </div>
                        </button>
                      );
                    })}
                  </motion.div>

                  <div className="lg:col-span-7">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeTier.code}
                        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="rounded-xl bg-blue-900 text-white border border-slate-800 p-5 sm:p-6 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                          <span className="text-cyan-400">
                            {activeTier.tier} · {activeTier.code}
                          </span>
                          <span className="text-emerald-400">{activeTier.sla}</span>
                        </div>
                        <h3 className="font-display font-bold text-xl text-white">
                          {activeTier.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                          {activeTier.summary}
                        </p>
                        <div className="pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {activeTier.components.map((comp) => (
                            <div
                              key={comp}
                              className="p-2.5 rounded-lg bg-blue-800 border border-slate-800 text-xs font-mono text-slate-100"
                            >
                              {comp}
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </RevealBlock>
            </ScrollSectionStage>
          </div>
        </div>

        {/* Pinned 3-Act Sovereign Microservices Stack & OGC Packet Bus */}
        <div className="my-12 sm:my-16">
          <PlatformsClusterStage />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
          {/* Software Suite Grid */}
          <div id="platforms-suite" className="scroll-mt-24 space-y-6">
            <div className="space-y-4">
              <div>
                <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                  02 · Core Software Portfolio
                </div>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-950 dark:text-white mt-0.5">
                  Interactive Platform Modules &amp; Live Specs
                </h2>
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800">
                {PLATFORM_CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`relative px-2.5 py-1.5 sm:px-3.5 sm:py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        isActive
                          ? "text-white"
                          : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="platform-cat-tab"
                          transition={{ type: "spring", stiffness: 360, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-blue-600"
                        />
                      )}
                      <span className="relative z-10">{cat === "All" ? "All Platforms" : cat}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {visiblePlatforms.map((platform, idx) => {
                const activeTab: CardSpecTab =
                  cardTabs[platform.id] || "capabilities";
                return (
                  <InteractiveSpotlightCard
                    key={platform.id}
                    as="article"
                    tilt
                    variant={idx % 3 === 0 ? "left" : idx % 3 === 1 ? "scale" : "right"}
                    delay={Math.min(idx * 0.05, 0.24)}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden flex flex-col geo-card-surface"
                  >
                    <div className="relative aspect-[16/10] bg-blue-800 overflow-hidden">
                      <ScrollParallaxImage
                        src={platform.image}
                        alt={platform.name}
                        panPx={12}
                        className="absolute inset-0"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent pointer-events-none" />
                      <div className="absolute bottom-2.5 left-4 right-4 flex items-center justify-between text-xs font-mono text-blue-300 pointer-events-none">
                        <span className="truncate">
                          {platform.code} · {platform.category}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <div>
                          <h3 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white leading-snug [text-wrap:balance]">
                            {platform.name}
                          </h3>
                          <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mt-0.5">
                            {platform.tagline}
                          </p>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-[1.65]">
                          {platform.summary}
                        </p>

                        {/* Inline 3-Tab Technical Spec Switcher */}
                        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900 p-3 space-y-2.5">
                          <div
                            role="tablist"
                            aria-label={`${platform.name} inline specs`}
                            className="grid grid-cols-3 gap-1 p-0.5 rounded-md bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 text-[11px] font-mono"
                          >
                            {(
                              [
                                { id: "capabilities", label: "Modules" },
                                { id: "api", label: "API / Sec" },
                                { id: "hosting", label: "Hosting" },
                              ] as const
                            ).map((t) => (
                              <button
                                key={t.id}
                                type="button"
                                role="tab"
                                aria-selected={activeTab === t.id}
                                onClick={() => setPlatformTab(platform.id, t.id)}
                                className={`py-1 px-1.5 rounded text-center transition-colors ${
                                  activeTab === t.id
                                    ? "bg-blue-600 text-white font-semibold"
                                    : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                                }`}
                              >
                                {t.label}
                              </button>
                            ))}
                          </div>

                          {activeTab === "capabilities" && (
                            <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200">
                              {platform.capabilities.slice(0, 3).map((cap) => (
                                <li key={cap} className="flex items-start gap-1.5">
                                  <Check
                                    className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span className="leading-snug">{cap}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {activeTab === "api" && (
                            <div className="space-y-1.5 text-xs font-mono">
                              <div className="text-blue-600 dark:text-blue-400">
                                {platform.apiProtocol || platform.architecture}
                              </div>
                              <div className="text-slate-600 dark:text-slate-300">
                                {platform.securitySpec ||
                                  "Role-Based Access Control · TLS 1.3"}
                              </div>
                            </div>
                          )}

                          {activeTab === "hosting" && (
                            <div className="space-y-1 text-xs font-mono text-slate-700 dark:text-slate-200">
                              {platform.deploymentModes.map((m) => (
                                <div key={m}>· {m}</div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                          {platform.metrics.map((m) => (
                            <div key={m.label}>
                              <div className="font-mono font-semibold text-xs text-slate-950 dark:text-white tabular-nums">
                                {m.value}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                                {m.label}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelected(platform);
                            setSearchParams(
                              { focus: platform.id },
                              { replace: true }
                            );
                          }}
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                        >
                          <span>Full Architecture Brief</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          {platform.deploymentModes[0]}
                        </span>
                      </div>
                    </div>
                  </InteractiveSpotlightCard>
                );
              })}
            </div>
          </div>

          {/* Interactive Deployment Topology & Cluster Sizing Workbench */}
          <div id="platforms-sizer" className="scroll-mt-24">
            <ScrollSectionStage hairline depth>
              <RevealBlock className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-5 sm:p-7 space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                      <Cpu className="w-4 h-4" aria-hidden="true" />
                      <span>03 · Interactive Infrastructure &amp; Sizing Sandbox</span>
                    </div>
                    <h2 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-0.5">
                      Simulate PostGIS &amp; GeoCore Cluster Capacity
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 self-start">
                    {(
                      [
                        { id: "sovereign-onprem", label: "Sovereign On-Prem" },
                        { id: "cloud-k8s", label: "Cloud Kubernetes" },
                        { id: "airgapped-command", label: "Air-Gapped Command" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setTopologyMode(m.id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                          topologyMode === m.id
                            ? "bg-blue-600 text-white"
                            : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <label
                        htmlFor="platform-users-slider"
                        className="text-slate-600 dark:text-slate-300"
                      >
                        Concurrent GIS Editors &amp; Viewers
                      </label>
                      <span className="font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                        {concurrentUsers.toLocaleString()} Users
                      </span>
                    </div>
                    <input
                      id="platform-users-slider"
                      type="range"
                      min={100}
                      max={5000}
                      step={100}
                      value={concurrentUsers}
                      onChange={(e) => setConcurrentUsers(Number(e.target.value))}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      Stack · {topologySpec.orchestrationStack}
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-3">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800">
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          HA Worker Nodes
                        </div>
                        <div className="font-mono font-bold text-lg text-slate-950 dark:text-white mt-0.5 tabular-nums">
                          <SpringCountValue value={topologySpec.clusterNodes} suffix=" Nodes" />
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800">
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          PostGIS Memory
                        </div>
                        <div className="font-mono font-bold text-lg text-blue-600 dark:text-blue-400 mt-0.5 tabular-nums">
                          <SpringCountValue value={topologySpec.postgisRamGb} suffix=" GB ECC" />
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800">
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          MVT Tile Throughput
                        </div>
                        <div className="font-mono font-bold text-lg text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">
                          <SpringCountValue value={topologySpec.tileThroughputRps} suffix=" req/s" />
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800">
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          Recovery RPO
                        </div>
                        <div className="font-mono font-semibold text-xs text-slate-950 dark:text-white mt-1.5">
                          {topologySpec.backupRpo}
                        </div>
                      </div>
                    </div>

                    {/* Visual Compute Allocation Bar */}
                    <div className="p-3.5 rounded-xl bg-blue-900 border border-slate-800 text-xs font-mono space-y-2">
                      <div className="flex items-center justify-between text-slate-300">
                        <span>Cluster Saturation Headroom ({topologySpec.modeLabel})</span>
                        <span className="text-cyan-400 tabular-nums">
                          {Math.min(96, Math.round((concurrentUsers / 5000) * 100))}% Load Allocation
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden flex gap-0.5">
                        <motion.div
                          animate={{ width: `${Math.max(12, Math.round((concurrentUsers / 5000) * 65))}%` }}
                          transition={{ duration: prefersReduced ? 0 : 0.35 }}
                          className="h-full bg-blue-500 rounded-l-full"
                        />
                        <motion.div
                          animate={{ width: `${Math.max(8, Math.round((concurrentUsers / 5000) * 28))}%` }}
                          transition={{ duration: prefersReduced ? 0 : 0.35 }}
                          className="h-full bg-cyan-400"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </RevealBlock>
            </ScrollSectionStage>
          </div>

          {/* Live OGC API & Spatial Webhook Payload Explorer */}
          <div id="platforms-api" className="scroll-mt-24">
            <ScrollSectionStage hairline depth>
              <RevealBlock className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-blue-900 text-white overflow-hidden">
                <div className="p-5 sm:p-6 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                      <Terminal className="w-4 h-4" aria-hidden="true" />
                      <span>04 · OGC API &amp; Telemetry Contract Previewer</span>
                    </div>
                    <h2 className="font-display font-bold text-lg text-white mt-0.5">
                      Inspect Live REST / GeoJSON &amp; Webhook Schemas
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-blue-800 border border-slate-800 self-start lg:self-auto">
                    {PLATFORM_API_SAMPLES.map((sample) => {
                      const isSelected = sample.id === activeApiSample.id;
                      return (
                        <button
                          key={sample.id}
                          type="button"
                          onClick={() => setActiveApiId(sample.id)}
                          className={`px-3 py-1.5 rounded-md text-xs font-mono whitespace-nowrap transition-colors ${
                            isSelected
                              ? "bg-blue-600 text-white"
                              : "text-slate-300 hover:text-white"
                          }`}
                        >
                          {sample.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-5 space-y-4">
                    <div className="space-y-1">
                      <div className="text-[11px] font-mono text-slate-400">
                        Endpoint Route
                      </div>
                      <div className="p-3 rounded-lg bg-blue-800 border border-slate-800 font-mono text-xs text-cyan-300 break-all">
                        {activeApiSample.endpoint}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-lg bg-blue-800 border border-slate-800">
                        <div className="text-slate-400 font-mono text-[11px]">
                          Transport / Spec
                        </div>
                        <div className="font-mono text-slate-100 mt-0.5">
                          {activeApiSample.protocol}
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-blue-800 border border-slate-800">
                        <div className="text-slate-400 font-mono text-[11px]">
                          Benchmarked SLA
                        </div>
                        <div className="font-mono text-emerald-400 mt-0.5">
                          {activeApiSample.latencySla}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyApiPayload}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-700 bg-blue-800 hover:border-cyan-500 text-xs font-mono text-slate-200 transition-colors"
                    >
                      {copiedPayload ? (
                        <>
                          <Check
                            className="w-3.5 h-3.5 text-emerald-400"
                            aria-hidden="true"
                          />
                          <span>Copied Sample Payload</span>
                        </>
                      ) : (
                        <>
                          <Copy
                            className="w-3.5 h-3.5 text-cyan-400"
                            aria-hidden="true"
                          />
                          <span>Copy JSON Schema</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="lg:col-span-7">
                    <AnimatePresence mode="wait">
                      <motion.pre
                        key={activeApiSample.id}
                        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        className="p-4 rounded-xl bg-blue-800/90 border border-slate-800 text-xs font-mono text-cyan-200 overflow-x-auto leading-relaxed"
                      >
                        <code>{activeApiSample.payloadJson}</code>
                      </motion.pre>
                    </AnimatePresence>
                  </div>
                </div>
              </RevealBlock>
            </ScrollSectionStage>
          </div>

          {/* Security, Sovereignty & API Interoperability Matrix */}
          <div id="platforms-matrix" className="scroll-mt-24">
            <ScrollSectionStage hairline depth>
              <RevealBlock className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden">
                <div className="p-4 sm:p-6 md:p-8 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>05 · Deployment Governance &amp; Interoperability</span>
                    </div>
                    <h2 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-1">
                      Platform Security, OGC APIs &amp; Hosting Topologies
                    </h2>
                  </div>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 self-start sm:self-auto"
                  >
                    <span>Request Security Dossier</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-900/70 text-xs font-mono text-slate-500 dark:text-slate-400">
                        <th className="py-3.5 px-6 font-medium">Platform</th>
                        <th className="py-3.5 px-6 font-medium">
                          API &amp; Telemetry Bus
                        </th>
                        <th className="py-3.5 px-6 font-medium">
                          Access &amp; Security Controls
                        </th>
                        <th className="py-3.5 px-6 font-medium">Hosting Modes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {GEO_PLATFORMS.map((p) => (
                        <tr
                          key={p.id}
                          className="hover:bg-slate-50/70 dark:hover:bg-blue-900/40"
                        >
                          <td className="py-4 px-6">
                            <div className="font-display font-semibold text-slate-950 dark:text-white">
                              {p.name}
                            </div>
                            <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                              {p.code}
                            </div>
                          </td>
                          <td className="py-4 px-6 font-mono text-xs text-slate-700 dark:text-slate-300">
                            {p.apiProtocol || p.architecture}
                          </td>
                          <td className="py-4 px-6 text-xs text-slate-600 dark:text-slate-300">
                            {p.securitySpec ||
                              "Role-Based Access Control + TLS 1.3"}
                          </td>
                          <td className="py-4 px-6 font-mono text-xs text-slate-500 dark:text-slate-400">
                            {p.deploymentModes.join(" · ")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </RevealBlock>
            </ScrollSectionStage>
          </div>
        </div>
      </div>

      {/* Connected 5-Stage Intelligence Funnel & Y1-Y7 Accuracy Simulator */}
      <div id="platforms-funnel" className="mt-10 sm:mt-16 scroll-mt-24">
        <ScrollSectionStage hairline depth>
          <ArchitectureFlowSection sectionIndex="06" />
        </ScrollSectionStage>
        <ScrollSectionStage hairline depth>
          <SpatialSatelliteInspector compact sectionIndex="07" />
        </ScrollSectionStage>
      </div>

      {/* Platform Detailed Architecture Modal */}
      <ModalPortal isOpen={Boolean(selected)} onClose={closeModal}>
        {selected && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="platform-modal-title"
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[calc(100vh-3rem)] rounded-2xl bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl flex flex-col"
          >
            <div className="relative h-52 sm:h-60 shrink-0 bg-blue-800">
              <img
                src={selected.image}
                alt={selected.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-transparent" />
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close platform specifications"
                className="absolute top-4 right-4 z-10 h-9 w-9 rounded-lg bg-blue-900/80 text-white hover:bg-blue-600 inline-flex items-center justify-center transition-colors border border-white/15"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-5 left-6 right-6">
                <div className="text-xs font-mono text-blue-300">
                  {selected.code} · {selected.category}
                </div>
                <h3
                  id="platform-modal-title"
                  className="font-display font-bold text-2xl text-white mt-1"
                >
                  {selected.name}
                </h3>
                <div className="text-xs text-slate-300 mt-0.5">
                  {selected.tagline}
                </div>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-6 md:p-7 space-y-6">
              <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-[1.7] max-w-[65ch]">
                {selected.summary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800">
                {selected.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {m.label}
                    </div>
                    <div className="font-mono font-bold text-base text-blue-600 dark:text-blue-400 mt-0.5 tabular-nums">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-7">
                  <h4 className="font-display text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300 mb-3">
                    Core Functional Modules
                  </h4>
                  <ul className="space-y-2.5">
                    {selected.capabilities.map((cap) => (
                      <li
                        key={cap}
                        className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                      >
                        <Check
                          className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="md:col-span-5 space-y-5">
                  <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-center gap-2 font-display text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300">
                      <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Reference Stack</span>
                    </div>
                    <p className="text-xs font-mono text-slate-800 dark:text-slate-200 leading-relaxed">
                      {selected.architecture}
                    </p>
                  </div>

                  <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-center gap-2 font-display text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-slate-300">
                      <Server className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Deployment Topologies</span>
                    </div>
                    <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      {selected.deploymentModes.map((mode) => (
                        <li key={mode}>· {mode}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="shrink-0 px-6 md:px-7 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-blue-900/60 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-blue-800 text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Close
              </button>
              <Link
                to={`/contact?service=${encodeURIComponent(
                  selected.name
                )}&scope=${encodeURIComponent(
                  `Platform evaluation & architecture briefing for ${selected.name} (${selected.architecture}).`
                )}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
              >
                <span>Request Platform Demo</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        )}
      </ModalPortal>
    </section>
  );
}
