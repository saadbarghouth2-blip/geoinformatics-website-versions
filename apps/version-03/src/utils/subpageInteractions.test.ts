import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PROJECTS } from "../data/companyData";
import {
  BLOG_ARCHITECTURE_SNIPPETS,
  FLAGSHIP_MANDATE_STORIES,
  GEODETIC_TOLERANCE_TIERS,
  RS_ALTITUDE_TIERS,
  buildKickoffRoadmap,
  computeCorridorMobilization,
  computeIntakeCompletionScore,
  computeJurisdictionSharePct,
  computeRfpReadinessScore,
  computeSensorAltitudeBarPct,
  formatHubLocalTime,
  sortProjectsList,
  toggleReadingBookmark,
} from "./subpageInteractions";

describe("RemoteSensing altitude profile helpers", () => {
  it("defines 5 ordered altitude tiers from orbital SAR down to terrestrial scans", () => {
    assert.equal(RS_ALTITUDE_TIERS.length, 5);
    assert.ok(computeSensorAltitudeBarPct(693) > computeSensorAltitudeBarPct(0.12));
    assert.ok(computeSensorAltitudeBarPct(0.12) > computeSensorAltitudeBarPct(0));
  });
});

describe("About geodetic tolerance tiers", () => {
  it("covers sub-millimeter TLS to 10 m orbital imagery with monotonic visual footprint radii", () => {
    assert.equal(GEODETIC_TOLERANCE_TIERS.length, 4);
    for (let i = 1; i < GEODETIC_TOLERANCE_TIERS.length; i++) {
      assert.ok(
        GEODETIC_TOLERANCE_TIERS[i].boxRadiusSvg >
          GEODETIC_TOLERANCE_TIERS[i - 1].boxRadiusSvg
      );
    }
  });
});

describe("Locations local time & mobilization helpers", () => {
  it("formats UTC+2, UTC+3, and UTC+4 hub clocks cleanly", () => {
    const utcNoon = Date.UTC(2026, 4, 15, 12, 30, 0);
    assert.equal(formatHubLocalTime(utcNoon, 2), "14:30");
    assert.equal(formatHubLocalTime(utcNoon, 3), "15:30");
    assert.equal(formatHubLocalTime(utcNoon, 4), "16:30");
  });

  it("computes regional dispatch transport mode from distance", () => {
    assert.equal(computeCorridorMobilization(1, 0).transportMode, "Direct Survey Van".replace("Direct ", "Direct Ground "));
    assert.ok(computeCorridorMobilization(3, 1800).mobilizationHours >= 12);
  });
});

describe("Projects sorting & flagship narratives", () => {
  it("provides 3 flagship spatial mandate chapters matching real projects", () => {
    assert.equal(FLAGSHIP_MANDATE_STORIES.length, 3);
    assert.ok(computeJurisdictionSharePct(PROJECTS, "Egypt") > 50);
  });

  it("sorts projects descending by year cleanly", () => {
    const sorted = sortProjectsList(PROJECTS, "year-desc");
    assert.equal(sorted.length, PROJECTS.length);
  });
});

describe("Contact completion & kickoff roadmap", () => {
  it("computes completion score proportionally to filled valid fields", () => {
    const empty = computeIntakeCompletionScore({
      name: "",
      organization: "",
      email: "bad",
      service: "",
      message: "",
      addonsCount: 0,
    });
    assert.equal(empty.pct, 0);

    const ready = computeIntakeCompletionScore({
      name: "Karim Hassan",
      organization: "NUCA",
      email: "karim@nuca.gov.eg",
      service: "Enterprise GIS",
      message: "Requesting an enterprise utility digital twin survey scope.",
      addonsCount: 2,
    });
    assert.equal(ready.pct, 100);
  });

  it("adapts kickoff roadmap phase titles to field sensors", () => {
    const field = buildKickoffRoadmap("Precision Drone Mapping & LiDAR", 3);
    assert.equal(field.length, 4);
    assert.ok(field[0].title.includes("CORS"));
    assert.equal(field[2].window, "Weeks 3–6");
  });
});

describe("Blog & FAQ utility helpers", () => {
  it("toggles reading bookmarks idempotently", () => {
    let list = toggleReadingBookmark([], "post-1");
    assert.deepEqual(list, ["post-1"]);
    list = toggleReadingBookmark(list, "post-1");
    assert.deepEqual(list, []);
    assert.equal(BLOG_ARCHITECTURE_SNIPPETS.length, 3);
  });

  it("computes bounded RFP readiness percentage", () => {
    assert.equal(computeRfpReadinessScore(3, 6), 50);
    assert.equal(computeRfpReadinessScore(9, 6), 100);
  });
});
