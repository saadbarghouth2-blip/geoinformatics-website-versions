import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { SERVICES } from "../data/companyData";
import companyPhotos from "../data/companyPhotos.json";

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

test("all referenced local image files are present", () => {
  const missing: string[] = [];
  for (const file of walk(resolve("src"))) {
    if (!/\.(ts|tsx|css)$/.test(file) || file.endsWith(".test.ts")) continue;
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/["']([^"'`\n]+\.(?:jpe?g|png|webp|avif))["']/gi)) {
      const reference = match[1];
      if (/^(https?:|data:)/.test(reference) || reference.includes("${")) continue;
      const path = reference.startsWith("/assets/") ? resolve("public", reference.slice(1))
        : reference.startsWith("/src/") ? resolve(reference.slice(1))
        : reference.startsWith(".") ? resolve(dirname(file), reference) : null;
      if (path && !existsSync(path)) missing.push(`${file}: ${reference}`);
    }
  }
  assert.deepEqual(missing, []);
});

test("each service has both photographs in the deployment directory", () => {
  for (const service of SERVICES) {
    for (const suffix of ["", "-detail"]) {
      assert.ok(existsSync(resolve("public/assets/service-photos", `${service.id}${suffix}.jpg`)), `${service.id}${suffix}`);
    }
  }
});

test("embedded office photographs contain valid WebP headers", () => {
  for (const [name, image] of Object.entries(companyPhotos)) {
    assert.ok(image.startsWith("data:image/webp;base64,"), name);
    const bytes = Buffer.from(image.split(",")[1], "base64");
    assert.equal(bytes.subarray(0, 4).toString("ascii"), "RIFF", name);
    assert.equal(bytes.subarray(8, 12).toString("ascii"), "WEBP", name);
  }
});

import { ACADEMY_HERO_PHOTO, ACADEMY_HERO_PRESENTERS, ACADEMY_COURSE_PHOTOS, ACADEMY_ROLE_PHOTOS, type AcademyPhoto } from "../data/academyPhotography";
import { TRAINING_COURSES_2026, CAREER_PATH_PROFILES } from "../data/coursesData";

test("every academy course and career role has a local image with attribution and usage terms", () => {
  const verify = (id: string, photo: AcademyPhoto) => {
    assert.ok(photo, id);
    assert.ok(photo.src.startsWith("/assets/"), id);
    assert.ok(photo.alt.trim().length > 15, id);
    assert.ok(photo.credit.trim().length > 3, id);
    assert.ok(photo.source.startsWith("https://") || (photo.provenance === "user-provided" && photo.source.startsWith("/assets/")), id);
    assert.ok(photo.licenseUrl.startsWith("https://") || photo.licenseUrl.startsWith("/assets/"), id);
    if (photo.licenseUrl.startsWith("/assets/")) assert.ok(existsSync(resolve("public",photo.licenseUrl.slice(1))),id);
    const bytes = readFileSync(resolve("public", photo.src.slice(1)));
    const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const png = bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
    const webp = bytes.subarray(0,4).toString("ascii") === "RIFF" && bytes.subarray(8,12).toString("ascii") === "WEBP";
    assert.ok(jpeg || png || webp, `${id}: unsupported or corrupt image header`);
    assert.ok(bytes.length > 1000,id);
  };
  verify("academy-hero", ACADEMY_HERO_PHOTO);
  assert.equal(TRAINING_COURSES_2026.length,12);
  assert.equal(CAREER_PATH_PROFILES.length,4);
  for (const course of TRAINING_COURSES_2026) verify(course.id,ACADEMY_COURSE_PHOTOS[course.id]);
  for (const role of CAREER_PATH_PROFILES) verify(role.id,ACADEMY_ROLE_PHOTOS[role.id]);
  const published=JSON.parse(readFileSync(resolve("public/assets/academy-photography/credits.json"),"utf8"));
  assert.deepEqual(published.hero,ACADEMY_HERO_PHOTO);
  assert.deepEqual(published.courses,ACADEMY_COURSE_PHOTOS);
  assert.deepEqual(published.careerPaths,ACADEMY_ROLE_PHOTOS);
});


test("every academy course uses its own distinct subject image", () => {
  const sources = TRAINING_COURSES_2026.map(course => ACADEMY_COURSE_PHOTOS[course.id].src);
  assert.equal(new Set(sources).size, TRAINING_COURSES_2026.length, "Course photographs must not repeat across the catalogue");
});

test("academy hero uses four distinct owner-supplied original presenter images", () => {
  assert.equal(ACADEMY_HERO_PHOTO.provenance,"user-provided");
  assert.equal(ACADEMY_HERO_PRESENTERS.length,4);
  assert.equal(new Set(ACADEMY_HERO_PRESENTERS.map(photo=>photo.src)).size,4);
  for (const photo of ACADEMY_HERO_PRESENTERS) {
    const bytes=readFileSync(resolve("public",photo.src.slice(1)));
    assert.ok(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),photo.src);
    assert.equal(bytes.readUInt32BE(16),photo.width);
    assert.equal(bytes.readUInt32BE(20),photo.height);
    assert.equal(photo.provenance,"user-provided");
  }
  const published=JSON.parse(readFileSync(resolve("public/assets/academy-photography/credits.json"),"utf8"));
  assert.deepEqual(published.heroPresenters,ACADEMY_HERO_PRESENTERS);
});
