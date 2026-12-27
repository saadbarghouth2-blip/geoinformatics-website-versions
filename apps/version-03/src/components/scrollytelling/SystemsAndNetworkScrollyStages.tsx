import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Building2, Compass, GraduationCap, Landmark, Server, ShieldCheck } from "lucide-react";
import StickyScrollyShell from "../StickyScrollyShell";
import { SCROLLY_MEDIA } from "./scrollyMedia";
import {
  FAQ_COMPLIANCE_PROFILES,
  LOCATION_BASELINES,
  PLATFORM_TOPOLOGY_PRESETS,
  lerp,
  smoothstep,
} from "../../utils/scrollytellingEngines";

/* -------------------------------------------------------------------------- */
/*  1. /platforms: Real Enterprise Portal Interfaces & Microservice Tiers     */
/* -------------------------------------------------------------------------- */
const PLATFORM_SHOTS: Record<string, string> = {
  onprem: SCROLLY_MEDIA.enterpriseCommandWall,
  "national-cloud": SCROLLY_MEDIA.satelliteOpsBriefing,
  "hybrid-edge": SCROLLY_MEDIA.fieldGnssCorridor,
};

export function PlatformsClusterStage() {
  const [presetId, setPresetId] = useState<string>(PLATFORM_TOPOLOGY_PRESETS[0].id);
  const preset =
    PLATFORM_TOPOLOGY_PRESETS.find((p) => p.id === presetId) || PLATFORM_TOPOLOGY_PRESETS[0];
  const heroShot = PLATFORM_SHOTS[preset.id] || SCROLLY_MEDIA.enterpriseCommandWall;

  const architectureTiers = [
    { code: "TIER 01", name: "Edge Portal & MVT Vector Tiles", spec: preset.latencyMs },
    { code: "TIER 02", name: "BPMN Workflow & OGC API Gateway", spec: preset.securityPosture },
    { code: "TIER 03", name: "Partitioned PostGIS Spatial Cluster", spec: preset.uptime },
  ];

  return (
    <StickyScrollyShell
      id="platforms-cluster-cinema"
      sectionIndex="01A"
      theme="deep-space"
      title="Sovereign Platform Stack & UI Preview"
      subtitle="Scroll down to inspect how our production web GIS interfaces sit directly atop role-hardened OGC gateways and clustered PostGIS storage."
      ariaLabel="Interactive platform product UI and sovereign infrastructure stack"
      skipTargetId="platforms-suite"
      skipLabel="Skip to Platforms"
      acts={[
        { index: "01", title: "Live Interface", metric: "38 ms MVT", detail: "Responsive vector tile portal rendering million-feature datasets" },
        { index: "02", title: "3-Tier Stack Split", metric: "OGC Gateway", detail: "Edge portal, BPMN workflow API, and partitioned PostGIS tier" },
        { index: "03", title: "HA Security Verified", metric: "99.99% HA", detail: "Air-gapped PKI / HSM key vault compliance verification" },
      ]}
      bottomBar={() => (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Switch sovereign cluster topology"
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl border border-slate-700/80 bg-blue-900/85 backdrop-blur-md self-start w-full sm:w-auto max-w-full"
          >
            {PLATFORM_TOPOLOGY_PRESETS.map((p) => {
              const selected = p.id === preset.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setPresetId(p.id)}
                  className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected ? "bg-blue-600 text-white" : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="w-full sm:w-auto sm:max-w-[350px] rounded-xl border border-slate-700/80 bg-blue-900/85 backdrop-blur-md px-3.5 py-2 flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <div className="text-xs font-mono text-sky-300 truncate tabular-nums">
                {preset.latencyMs} · {preset.uptime} · {preset.concurrency}
              </div>
              <div className="text-[11px] text-slate-300 truncate">{preset.securityPosture}</div>
            </div>
            <Server className="w-5 h-5 text-sky-300 shrink-0" aria-hidden="true" />
          </div>
        </div>
      )}
    >
      {(state) => (
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
          <div className="lg:col-span-5 space-y-2 sm:space-y-3">
            <div className="font-mono text-xs text-sky-300">{preset.securityPosture}</div>
            <h2 className="font-display font-bold text-xl sm:text-3xl text-white tracking-tight [text-wrap:balance]">
              {preset.label} Stack
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
              {preset.summary}
            </p>
            <div className="space-y-1.5 pt-1">
              {architectureTiers.map((tier, idx) => {
                const reveal = smoothstep(state.progress, idx * 0.14, idx * 0.14 + 0.35);
                return (
                  <div
                    key={tier.code}
                    style={{
                      opacity: 0.4 + reveal * 0.6,
                      transform: `translateX(${Math.round(lerp(-8, 0, reveal))}px)`,
                    }}
                    className="p-2 sm:p-2.5 rounded-xl border border-slate-800 bg-blue-800/90 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-sky-300 mr-2">{tier.code}</span>
                      <span className="text-white font-medium truncate">{tier.name}</span>
                    </div>
                    <span className="font-mono text-[11px] text-emerald-400 shrink-0 tabular-nums">
                      {tier.spec}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-[155px] sm:h-[295px] lg:h-[330px] rounded-2xl border border-slate-700 bg-blue-800 overflow-hidden shadow-2xl">
              <img
                src={heroShot}
                alt={`${preset.label} spatial engineering operations console`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                style={{ transform: `scale(${lerp(1, 1.05, state.progress)})` }}
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent p-3 sm:p-4 flex items-center justify-between">
                <div className="text-xs font-mono text-white">
                  {preset.label} · {preset.concurrency}
                </div>
                <span className="text-[11px] font-mono text-emerald-400">{preset.uptime} SLA</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </StickyScrollyShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. /locations: Real Office & Regional Hub Showcase (Studio Light)         */
/* -------------------------------------------------------------------------- */
const HUB_MEDIA: Record<string, { img: string; caption: string }> = {
  giza: {
    img: SCROLLY_MEDIA.hqReception,
    caption: "Dokki, Giza Headquarters · Reception & Engineering Wing",
  },
  "new-cairo": {
    img: SCROLLY_MEDIA.hqOperations,
    caption: "GeoInformatics Production & Systems Operations Center",
  },
  riyadh: {
    img: SCROLLY_MEDIA.rsNatureReserve,
    caption: "Riyadh Operations · Coastal & Municipal RS/GIS Programs",
  },
  muscat: {
    img: SCROLLY_MEDIA.sarMaritimeCoast,
    caption: "Muscat Surveying Division · Basin & Terrain Infrastructure",
  },
};

export function LocationsBaselineRadarStage() {
  const [hubId, setHubId] = useState<string>(LOCATION_BASELINES[0].id);
  const hub = LOCATION_BASELINES.find((h) => h.id === hubId) || LOCATION_BASELINES[0];
  const hubPhoto = HUB_MEDIA[hub.id] || HUB_MEDIA.giza;

  return (
    <StickyScrollyShell
      id="locations-triangulation-cinema"
      sectionIndex="01A"
      theme="studio-light"
      title="Regional Engineering Hubs & Field Dispatch"
      subtitle="Scroll down to review our Giza headquarters and regional operations offices across Egypt, Saudi Arabia, and Oman."
      ariaLabel="Interactive regional engineering offices and mobilization network"
      skipTargetId="locations-grid"
      skipLabel="Skip to Offices"
      acts={[
        { index: "01", title: "Giza Headquarters", metric: "Dokki HQ", detail: "Central geodetic calibration and GeoAI engineering wing" },
        { index: "02", title: "MENA Operations", metric: "KSA · Oman", detail: "Dedicated regional hubs in New Cairo, Riyadh, and Muscat" },
        { index: "03", title: "Rapid Squad Dispatch", metric: "< 48h Dispatch", detail: "Immediate survey crew & drone equipment mobilization" },
      ]}
      bottomBar={() => (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Inspect regional engineering hub"
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm self-start w-full sm:w-auto max-w-full"
          >
            {LOCATION_BASELINES.map((h) => {
              const selected = h.id === hub.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setHubId(h.id)}
                  className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-blue-800"
                  }`}
                >
                  {h.label}
                </button>
              );
            })}
          </div>

          <div className="w-full sm:w-auto sm:max-w-[350px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm px-3.5 py-2 flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <div className="text-xs font-mono text-blue-700 dark:text-blue-200 font-medium truncate tabular-nums">
                {hub.distanceKm} km from HQ · {hub.azimuthDeg}° Bearing
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">{hub.dispatchWindow}</div>
            </div>
            <Compass className="w-5 h-5 text-blue-600 dark:text-blue-200 shrink-0" aria-hidden="true" />
          </div>
        </div>
      )}
    >
      {(state) => (
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
          <div className="lg:col-span-5 space-y-2 sm:space-y-3">
            <div className="font-mono text-xs text-blue-700 dark:text-blue-200 font-medium">{hub.datum}</div>
            <h2 className="font-display font-bold text-xl sm:text-3xl text-slate-950 dark:text-slate-50 tracking-tight [text-wrap:balance]">
              {hub.label}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
              Direct engineering operations bridging our Giza headquarters with field surveying and remote sensing teams across Egypt, KSA, and Oman.
            </p>

            {/* Clean Regional Baseline Directory */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {LOCATION_BASELINES.map((node, idx) => {
                const vis = smoothstep(state.progress, idx * 0.14, idx * 0.14 + 0.3);
                const active = node.id === hub.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setHubId(node.id)}
                    style={{ opacity: 0.55 + vis * 0.45 }}
                    className={`text-left p-2 sm:p-2.5 rounded-xl border transition-colors ${
                      active
                        ? "bg-white dark:bg-blue-800 border-blue-600 shadow-sm ring-1 ring-blue-600/20"
                        : "bg-white/80 border-slate-200 dark:border-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <div className="font-display font-semibold text-xs text-slate-950 dark:text-slate-50 truncate">
                      {node.label}
                    </div>
                    <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300 truncate tabular-nums">
                      {node.distanceKm} km · {node.dispatchWindow}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-[160px] sm:h-[300px] lg:h-[330px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 overflow-hidden shadow-lg">
              <img
                src={hubPhoto.img}
                alt={hubPhoto.caption}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                style={{ transform: `scale(${lerp(1, 1.05, state.progress)})` }}
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent p-3 sm:p-4">
                <div className="text-xs font-mono text-sky-300">{hub.datum}</div>
                <div className="text-xs sm:text-sm font-medium text-white truncate">
                  {hubPhoto.caption}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </StickyScrollyShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. /partners (Standalone): Real Institutional Program Bridges             */
/* -------------------------------------------------------------------------- */
export function PartnersAllianceStage() {
  const hubs = [
    {
      id: "gov",
      label: "Ministries & Urban Authorities",
      spec: "National SDI & Land Administration",
      detail: "Multi-agency geodatabases, automated permitting portals, and sovereign cloud portals.",
      count: "65+ Joint Programs",
      img: SCROLLY_MEDIA.fieldGnssCorridor,
      Icon: Landmark,
    },
    {
      id: "energy",
      label: "Energy & Utility Operators",
      spec: "Pipeline Integrity & SCADA Twins",
      detail: "Subsurface clash isolation, right-of-way LiDAR monitoring, and outage trace GIS.",
      count: "85+ Field Mandates",
      img: SCROLLY_MEDIA.corridorLidarContour,
      Icon: Building2,
    },
    {
      id: "edu",
      label: "Research & Engineering Faculties",
      spec: "SAR, GeoAI & Academy Training",
      detail: "Certified applied curriculum, lab datasets, and graduate capstone readiness.",
      count: "30+ Research Initiatives",
      img: SCROLLY_MEDIA.studioTeamReview,
      Icon: GraduationCap,
    },
  ];

  return (
    <StickyScrollyShell
      id="partners-alliance-cinema"
      sectionIndex="09A"
      theme="studio-light"
      title="Strategic Public & Enterprise Alliances"
      subtitle="Scroll down to explore how our engineering teams partner with ministries, utilities, and academic institutions."
      ariaLabel="Interactive institutional collaboration pillars stage"
      skipTargetId="partners-grid"
      skipLabel="Skip to Partners"
      acts={[
        { index: "01", title: "Government SDI", metric: "65+ Agencies", detail: "National land registries and urban authority SDI portals" },
        { index: "02", title: "Utility & Energy", metric: "85+ Mandates", detail: "Subsurface utility twins and pipeline corridor telemetry" },
        { index: "03", title: "Academy & Research", metric: "30+ Programs", detail: "Applied university curricula and R&D GeoAI capstones" },
      ]}
    >
      {(state) => (
        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-5">
          {hubs.map((h, i) => {
            const Icon = h.Icon;
            const active = state.activeAct === i + 1;
            const vis = smoothstep(state.progress, i * 0.16, i * 0.16 + 0.35);
            return (
              <div
                key={h.id}
                style={{
                  opacity: 0.55 + vis * 0.45,
                  transform: `translateY(${active ? -6 : 4}px)`,
                }}
                className={`rounded-2xl border bg-white dark:bg-blue-800 overflow-hidden shadow-sm transition-colors duration-200 will-change-transform ${
                  active ? "border-blue-600 ring-2 ring-blue-600/20 shadow-md" : "border-slate-200 dark:border-slate-700"
                }`}
              >
                <div className="h-[82px] sm:h-[165px] bg-slate-100 dark:bg-blue-950 overflow-hidden">
                  <img
                    src={h.img}
                    alt={h.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 sm:p-5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-blue-700 dark:text-blue-200 font-medium">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{h.count}</span>
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-sm sm:text-lg text-slate-950 dark:text-slate-50 leading-snug">
                    {h.label}
                  </h3>
                  <p className="hidden sm:block text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{h.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </StickyScrollyShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. /faq: Studio-Light Standards & Tender Conformance Audit Sheet          */
/* -------------------------------------------------------------------------- */
export function FaqComplianceStage() {
  const [presetId, setPresetId] = useState<string>(FAQ_COMPLIANCE_PROFILES[0].id);
  const preset =
    FAQ_COMPLIANCE_PROFILES.find((p) => p.id === presetId) || FAQ_COMPLIANCE_PROFILES[0];

  return (
    <StickyScrollyShell
      id="faq-compliance-cinema"
      sectionIndex="01A"
      theme="studio-light"
      title="ISO & OGC Tender Compliance Audit"
      subtitle="Scroll down to inspect verified engineering standards across metadata quality, OGC interoperability, and sovereign cloud security."
      ariaLabel="Interactive ISO and OGC tender compliance scorecard"
      skipTargetId="faq-docs"
      skipLabel="Skip to FAQ"
      acts={[
        { index: "01", title: "Audit Criteria", metric: "ISO 19115", detail: "Metadata completeness, topology rules, and CRS baselines" },
        { index: "02", title: "Standards Scoring", metric: "OGC API", detail: "Interoperable WMS/WFS/3D Tiles and security posture scoring" },
        { index: "03", title: "Tender Ready", metric: "100% Audit", detail: "Full tender compliance certificate ready for submission" },
      ]}
      bottomBar={() => (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Inspect tender compliance profile"
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 shadow-sm self-start w-full sm:w-auto max-w-full"
          >
            {FAQ_COMPLIANCE_PROFILES.map((p) => {
              const selected = p.id === preset.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setPresetId(p.id)}
                  className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-blue-800"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors self-start"
          >
            <span>Request Compliance Pack</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}
    >
      {(state) => (
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center">
          <div className="lg:col-span-5 space-y-2 sm:space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-700 font-semibold">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Audited Standards Scorecard</span>
            </div>
            <h2 className="font-display font-bold text-xl sm:text-3xl text-slate-950 dark:text-slate-50 tracking-tight [text-wrap:balance]">
              {preset.label}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none">
              {preset.note}
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              {preset.standards.map((std) => (
                <div
                  key={std}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 text-[11px] font-mono text-slate-800 dark:text-slate-100 font-medium truncate shadow-sm"
                >
                  {std}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-2.5 sm:space-y-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-blue-800 p-4 sm:p-6 shadow-sm">
            {preset.axes.map((axis, idx) => {
              const targetPct = preset.scores[idx];
              const fillPct = Math.round(targetPct * (0.35 + 0.65 * state.act2Progress));
              return (
                <div key={axis} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-800 dark:text-slate-100 font-medium">{axis}</span>
                    <span className="text-blue-700 dark:text-blue-200 font-semibold tabular-nums">{fillPct}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 dark:bg-blue-950 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </StickyScrollyShell>
  );
}
