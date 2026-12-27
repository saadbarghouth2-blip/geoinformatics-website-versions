import test from "node:test";
import assert from "node:assert/strict";
import {
  generateSupportReply,
  resolveRouteContext,
  validateQuickConsultation,
} from "./supportChatEngine.ts";

test("resolveRouteContext adapts context and entity title to active URL & query params", () => {
  const rsCtx = resolveRouteContext("/remote-sensing", "");
  assert.equal(rsCtx.id, "remote-sensing");
  assert.match(rsCtx.greeting, /Remote Sensing/i);
  assert.equal(rsCtx.supportPrompts.length, 3);

  const svcCtx = resolveRouteContext("/services", "?focus=geo-ai");
  assert.equal(svcCtx.id, "services");
  assert.equal(svcCtx.activeEntityTitle, "GeoAI & Deep Learning Extraction");
  assert.equal(svcCtx.recommendedServiceTitle, "GeoAI & Deep Learning Extraction");

  const projCtx = resolveRouteContext("/projects", "?project=1");
  assert.equal(projCtx.id, "projects");
  assert.equal(projCtx.activeEntityTitle, "El Dabaa Corridor");
});

test("generateSupportReply answers spectral index, project, and HQ contact queries accurately", () => {
  const rsCtx = resolveRouteContext("/remote-sensing");
  const ndviReply = generateSupportReply({
    query: "How does NDVI work?",
    mode: "support",
    routeContext: rsCtx,
  });
  assert.match(ndviReply.answer, /\(NIR − Red\) \/ \(NIR \+ Red\)/);
  assert.ok(ndviReply.references.some((r) => r.to === "/remote-sensing"));

  const homeCtx = resolveRouteContext("/");
  const contactReply = generateSupportReply({
    query: "Where is your Giza office and phone?",
    mode: "support",
    routeContext: homeCtx,
  });
  assert.match(contactReply.answer, /48 Giza St/);
  assert.match(contactReply.answer, /\+20 10 11789122/);

  const scopeReply = generateSupportReply({
    query: "Can we get a quote and timeline for a corridor?",
    mode: "consultation",
    routeContext: homeCtx,
  });
  assert.equal(scopeReply.suggestIntake, true);
  assert.ok(scopeReply.references.some((r) => r.to.startsWith("/contact")));

  const academyCtx = resolveRouteContext("/training");
  const trainingReply = generateSupportReply({
    query: "Tell me about QGIS and SAR training courses and registration",
    mode: "support",
    routeContext: academyCtx,
  });
  assert.match(trainingReply.answer, /\+20 10 33143345/);
  assert.match(trainingReply.answer, /Orman Building/);
  assert.ok(trainingReply.references.some((r) => r.to === "/training"));
});

test("validateQuickConsultation rejects invalid or empty inputs and accepts valid briefs", () => {
  const invalid = validateQuickConsultation({
    name: "A",
    email: "not-an-email",
    scope: "short",
    discipline: "Enterprise GIS & Web Mapping",
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.scope);

  const valid = validateQuickConsultation({
    name: "Dr. Ahmed Hassan",
    email: "ahmed@mot.gov.eg",
    scope: "120 km corridor UAV LiDAR + PostGIS SDI rollout",
    discipline: "Enterprise GIS & Web Mapping",
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});
