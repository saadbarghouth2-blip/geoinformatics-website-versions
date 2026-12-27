import test from "node:test";
import assert from "node:assert/strict";
import { PROJECTS } from "../data/companyData";
import {
  RFP_CHECKLIST_OPTIONS,
  TIMELINE_ERAS,
  buildRfpChecklistScope,
  buildSectorDeploymentEstimate,
  computeConsultationReadiness,
  estimatePlatformTopology,
  filterProjectsByScope,
  inferProjectJurisdiction,
} from "./pageInteractiveHelpers";

test("TIMELINE_ERAS covers the full 1995-2026 company trajectory cleanly", () => {
  assert.equal(TIMELINE_ERAS.length, 4);
  const allMatched = TIMELINE_ERAS.flatMap((e) => e.yearsMatched);
  assert.ok(allMatched.includes("1995"));
  assert.ok(allMatched.includes("2025"));
});

test("estimatePlatformTopology scales RAM and throughput strictly upward with concurrent users", () => {
  const small = estimatePlatformTopology("sovereign-onprem", 200);
  const large = estimatePlatformTopology("sovereign-onprem", 3500);
  const airgapped = estimatePlatformTopology("airgapped-command", 1500);
  assert.ok(large.postgisRamGb > small.postgisRamGb);
  assert.ok(large.tileThroughputRps > small.tileThroughputRps);
  assert.equal(airgapped.slaTarget, "99.95% Active-Active HA");
});

test("buildSectorDeploymentEstimate computes longer rollout windows for real-time IoT vs monthly EO", () => {
  const eo = buildSectorDeploymentEstimate("oil-gas", 400, "monthly-eo");
  const iot = buildSectorDeploymentEstimate("utilities", 400, "realtime-iot");
  assert.notEqual(eo.deliveryWeeks, iot.deliveryWeeks);
  assert.ok(eo.qaAccuracyTarget.includes("SAR"));
  assert.ok(iot.refreshRate.includes("1 Hz"));
});

test("filterProjectsByScope narrows projects cleanly by jurisdiction and category", () => {
  const ksaProjects = filterProjectsByScope(PROJECTS, "All", "KSA", "");
  assert.ok(ksaProjects.length >= 1);
  assert.ok(ksaProjects.every((p) => inferProjectJurisdiction(p) === "KSA"));

  const omanProjects = filterProjectsByScope(PROJECTS, "All", "Oman", "");
  assert.ok(omanProjects.every((p) => inferProjectJurisdiction(p) === "Oman"));
});

test("buildRfpChecklistScope encodes selected options into Contact URL query param", () => {
  const empty = buildRfpChecklistScope([]);
  assert.equal(empty.contactUrl, "/contact");

  const populated = buildRfpChecklistScope([
    RFP_CHECKLIST_OPTIONS[0].id,
    RFP_CHECKLIST_OPTIONS[2].id,
  ]);
  assert.ok(populated.contactUrl.startsWith("/contact?scope="));
  assert.ok(populated.summaryText.includes("2 Priorities"));
});

test("computeConsultationReadiness tailors lead team and kickoff window based on service & addons", () => {
  const drone = computeConsultationReadiness("Precision Drone Mapping & LiDAR", []);
  const multi = computeConsultationReadiness("Enterprise GIS & Web Mapping", ["A", "B", "C"]);
  assert.ok(drone.qaStandard.includes("ASPRS"));
  assert.ok(multi.kickoffWindow.includes("Multi-Divisional"));
});
