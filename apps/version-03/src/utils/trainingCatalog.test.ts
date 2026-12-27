import test from "node:test";
import assert from "node:assert/strict";
import {
  CAREER_PATH_PROFILES,
  TRAINING_ABOUT_PDF,
  TRAINING_CATEGORY_TABS,
  TRAINING_CONTACT_INFO,
  TRAINING_COURSES_2026,
  filterTrainingCourses,
  getCoursesForCareerPath,
} from "../data/coursesData.ts";

test("TRAINING_COURSES_2026 exposes all 12 official 2026 PDF courses across the 4 tracks", () => {
  assert.equal(TRAINING_COURSES_2026.length, 12);
  assert.deepEqual(TRAINING_CATEGORY_TABS, [
    "All",
    "GIS",
    "Remote Sensing",
    "Web & Automation",
    "Specialist Courses",
  ]);

  const ids = new Set(TRAINING_COURSES_2026.map((c) => c.id));
  const numbers = TRAINING_COURSES_2026.map((c) => c.number);
  assert.equal(ids.size, 12);
  assert.deepEqual(numbers, [
    "01",
    "02",
    "03",
    "04",
    "05",
    "06",
    "07",
    "08",
    "09",
    "10",
    "11",
    "12",
  ]);

  const available = TRAINING_COURSES_2026.filter((c) => c.status === "Available");
  const comingSoon = TRAINING_COURSES_2026.filter((c) => c.status === "Coming Soon");
  assert.equal(available.length, 11);
  assert.equal(comingSoon.length, 1);
  assert.equal(comingSoon[0].id, "ui-ux-gis-web-mapping");
});

test("Available courses include full prerequisites, learning outcomes, structured syllabus modules, pdfPage, and fresh imagery", () => {
  for (const course of TRAINING_COURSES_2026) {
    assert.ok(course.prerequisites.length >= 1, `${course.id} missing prerequisites`);
    assert.ok(course.learningOutcomes.length >= 2, `${course.id} missing learning outcomes`);
    assert.ok(course.modules.length >= 1, `${course.id} missing modules`);
    assert.match(course.pdfPage, /^p\.\s\d{2}$/, `${course.id} missing valid pdfPage reference`);
    assert.ok(
      course.image.startsWith("/assets/training/") || course.image.startsWith("https://"),
      `${course.id} must reference verified training or real photography asset`
    );
  }

  const electricity = TRAINING_COURSES_2026.find((c) => c.id === "gis-electricity-fundamentals");
  assert.ok(electricity);
  assert.equal(electricity.modules.length, 6);
  for (const mod of electricity.modules) {
    assert.ok(mod.subtopics && mod.subtopics.length >= 5, `Electricity module ${mod.code} missing subtopics`);
  }
});

test("TRAINING_ABOUT_PDF exposes all 6 core company services, approach, direction, and contact channels", () => {
  assert.ok(TRAINING_ABOUT_PDF.intro.length > 40);
  assert.ok(TRAINING_ABOUT_PDF.ourTrainingApproach.length > 40);
  assert.ok(TRAINING_ABOUT_PDF.ourDirection.length > 40);
  assert.equal(TRAINING_ABOUT_PDF.ourServices.length, 6);
  assert.deepEqual(
    TRAINING_ABOUT_PDF.ourServices.map((s) => s.name),
    [
      "Remote sensing",
      "GIS solutions",
      "Survey technology",
      "Software development",
      "VR & AR",
      "Consultancy",
    ]
  );
  assert.equal(TRAINING_CONTACT_INFO.heroEarthImage, "/assets/training/academy_hero_banner.jpg");
  assert.equal(
    TRAINING_CONTACT_INFO.studioMentorshipImage,
    "https://images-assets.nasa.gov/image/iss075e0155946/iss075e0155946~medium.jpg"
  );
});

test("CAREER_PATH_PROFILES resolves to valid recommended courses and official contact endpoints", () => {
  assert.equal(CAREER_PATH_PROFILES.length, 4);
  for (const profile of CAREER_PATH_PROFILES) {
    const resolved = getCoursesForCareerPath(TRAINING_COURSES_2026, profile.id);
    assert.equal(resolved.length, profile.recommendedCourseIds.length);
  }

  assert.match(TRAINING_CONTACT_INFO.registrationFormUrl, /^https:\/\/docs\.google\.com\/forms\/d\/e\//);
  assert.equal(TRAINING_CONTACT_INFO.phone, "+20 10 33143345");
  assert.equal(TRAINING_CONTACT_INFO.cataloguePdfUrl, "/assets/aistudio/GeoInformats_Courses_2026_99bd15c1.pdf");
});

test("filterTrainingCourses filters accurately by category tab and tool/topic keyword", () => {
  const rsCourses = filterTrainingCourses(TRAINING_COURSES_2026, "Remote Sensing", "");
  assert.equal(rsCourses.length, 4);

  const sarMatch = filterTrainingCourses(TRAINING_COURSES_2026, "All", "ESA SNAP");
  assert.equal(sarMatch.length, 1);
  assert.equal(sarMatch[0].id, "sar-oil-spill-detection");

  const pythonMatch = filterTrainingCourses(TRAINING_COURSES_2026, "Web & Automation", "GeoPandas");
  assert.equal(pythonMatch.length, 1);
  assert.equal(pythonMatch[0].id, "python-gis-data-science-automation");
});
