import test from "node:test";
import assert from "node:assert/strict";
import { SERVICES } from "../data/companyData";
import {
  buildServiceHoverPreview,
  resolveHoverCardAnchor,
} from "./serviceShowcaseHelpers";

test("resolveHoverCardAnchor keeps boundary cards aligned within container bounds", () => {
  assert.equal(resolveHoverCardAnchor(0, 6), "top");
  assert.equal(resolveHoverCardAnchor(1, 6), "middle");
  assert.equal(resolveHoverCardAnchor(4, 6), "middle");
  assert.equal(resolveHoverCardAnchor(5, 6), "bottom");
  assert.equal(resolveHoverCardAnchor(0, 1), "top");
});

test("buildServiceHoverPreview formats workflow, tags, and unboxed kicker cleanly", () => {
  const enterprise = SERVICES[0];
  const preview = buildServiceHoverPreview(enterprise, 0, 6);

  assert.equal(preview.anchorPosition, "top");
  assert.equal(
    preview.kicker,
    `${enterprise.index} · ${enterprise.subtitle}`
  );
  assert.equal(preview.description, enterprise.description);
  assert.equal(
    preview.workflowSummary,
    "Infrastructure Audit → Geodatabase & SDI Schema Design → Security & OGC Hardening"
  );
  assert.equal(preview.tagsLine, "ArcGIS Enterprise · PostGIS · GeoServer");
  assert.equal(preview.impact, enterprise.businessValue);
});

test("every service in SERVICES produces a non-empty hover preview", () => {
  for (let i = 0; i < SERVICES.length; i++) {
    const preview = buildServiceHoverPreview(SERVICES[i], i, SERVICES.length);
    assert.ok(preview.kicker.length > 0);
    assert.ok(preview.description.length > 15);
    assert.ok(preview.workflowSummary.length > 0);
    assert.ok(preview.impact.length > 10);
  }
});
