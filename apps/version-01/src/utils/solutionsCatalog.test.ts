import test from "node:test";
import assert from "node:assert/strict";
import { COMPANY_INFO, KEY_METRICS, SERVICES, PROJECTS } from "../data/companyData";
import { BLOG_POSTS } from "../data/blogData";
import {
  GEO_PLATFORMS,
  INDUSTRY_SOLUTIONS,
  TRAINING_TIER_MODELS,
  filterServicesByCategory,
} from "../data/solutionsData";

test("SERVICES contains 12 distinct disciplines split evenly across GIS & Engineering and Remote Sensing & EO", () => {
  assert.equal(SERVICES.length, 12);
  const ids = new Set(SERVICES.map((s) => s.id));
  assert.equal(ids.size, 12);

  const gis = filterServicesByCategory(SERVICES, "GIS & Engineering");
  const rs = filterServicesByCategory(SERVICES, "Remote Sensing & EO");
  assert.equal(gis.length, 6);
  assert.equal(rs.length, 6);
  assert.equal(filterServicesByCategory(SERVICES, "All").length, 12);
});

test("GEO_PLATFORMS exposes all 6 enterprise COTS platforms with unique identifiers", () => {
  assert.equal(GEO_PLATFORMS.length, 6);
  const ids = new Set(GEO_PLATFORMS.map((p) => p.id));
  assert.equal(ids.size, 6);
  for (const platform of GEO_PLATFORMS) {
    assert.ok(platform.capabilities.length >= 4);
    assert.ok(platform.deploymentModes.length >= 2);
  }
});

test("INDUSTRY_SOLUTIONS covers all 6 vertical sectors and links only to valid project IDs", () => {
  assert.equal(INDUSTRY_SOLUTIONS.length, 6);
  const validProjectIds = new Set(PROJECTS.map((p) => p.id));
  for (const industry of INDUSTRY_SOLUTIONS) {
    assert.ok(industry.challenges.length >= 3);
    assert.ok(industry.solutions.length >= 3);
    assert.ok(industry.relatedProjectIds.length >= 1);
    for (const pid of industry.relatedProjectIds) {
      assert.ok(validProjectIds.has(pid), `Invalid project ref ${pid} in ${industry.id}`);
    }
  }
});

test("TRAINING_TIER_MODELS provides all 3 training delivery tiers", () => {
  assert.equal(TRAINING_TIER_MODELS.length, 3);
  assert.deepEqual(
    TRAINING_TIER_MODELS.map((t) => t.id),
    ["standard", "specialized", "tailored"]
  );
});

test("KEY_METRICS reflects over 30 years without Certified Specialists, social links are updated, and BLOG_POSTS use institutional desks", () => {
  const experienceMetric = KEY_METRICS.find((m) => m.label === "Years of Engineering");
  assert.ok(experienceMetric);
  assert.ok(experienceMetric.value >= 30);
  assert.equal(KEY_METRICS.length, 3);
  assert.equal(
    KEY_METRICS.some((m) => /Certified Specialists/i.test(m.label)),
    false,
    "Certified Specialists KPI should be removed"
  );

  assert.equal(
    COMPANY_INFO.facebook,
    "https://www.facebook.com/p/Geoinformatics-for-Information-Systems-61553895371998/"
  );
  assert.equal(
    COMPANY_INFO.linkedin,
    "https://www.linkedin.com/company/geoinformatics-gis"
  );

  for (const post of BLOG_POSTS) {
    assert.equal(post.avatar, "", `Blog post ${post.id} should not use a personal avatar portrait`);
    assert.doesNotMatch(post.author, /\b(Saad|Eng\.|Dr\.)\b/i, `Personal name found in blog ${post.id}`);
    assert.ok(post.author.endsWith("Desk"), `Expected institutional Desk attribution on ${post.id}`);
  }
});
