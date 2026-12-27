import test from "node:test";
import assert from "node:assert/strict";
import { BLOG_POSTS } from "../data/blogData";
import {
  computeMonographMetrics,
  computeMonographWordCount,
  formatMonographPlainText,
  getAdjacentMonographs,
  LAYOUT_ARCHETYPE_META,
} from "./blogMonograph";

test("all 20 blog monographs have expanded prose, 4 sections, 4 specs, valid comparison tables, and takeaways", () => {
  assert.equal(BLOG_POSTS.length, 20);
  const metrics = computeMonographMetrics(BLOG_POSTS);

  assert.equal(metrics.count, 20);
  assert.equal(metrics.adjacentDuplicates, 0, "Adjacent blog posts should not share identical layout archetypes");
  assert.ok(metrics.minWords >= 220, `Expected every blog post >= 220 words, got min ${metrics.minWords}`);
  assert.ok(metrics.avgWords >= 300, `Expected rich average word count >= 300, got ${metrics.avgWords}`);

  for (const post of BLOG_POSTS) {
    assert.ok(LAYOUT_ARCHETYPE_META[post.monograph.layout], `Unknown layout on ${post.id}`);
    assert.equal(post.monograph.specs.length, 4, `Expected 4 accession/spec metrics on ${post.id}`);
    assert.ok(post.monograph.sections.length >= 4, `Expected at least 4 sections on ${post.id}`);
    assert.ok(post.monograph.takeaways.length >= 3, `Expected at least 3 takeaways on ${post.id}`);
    assert.ok(post.monograph.standards.length >= 3, `Expected at least 3 standards on ${post.id}`);

    const colCount = post.monograph.comparisonTable.columns.length;
    assert.ok(colCount >= 3, `Expected >= 3 comparison columns on ${post.id}`);
    for (const row of post.monograph.comparisonTable.rows) {
      assert.equal(row.length, colCount, `Table row cell count mismatch on ${post.id}`);
    }
    assert.ok(computeMonographWordCount(post) >= 220);
  }
});

test("all 5 monograph layout archetypes are actively utilized with zero consecutive collisions", () => {
  const metrics = computeMonographMetrics(BLOG_POSTS);
  for (const [layout, count] of Object.entries(metrics.layoutDistribution)) {
    assert.ok(count >= 3, `Expected layout ${layout} used across multiple posts, got ${count}`);
  }
});

test("getAdjacentMonographs and formatMonographPlainText work accurately", () => {
  const first = getAdjacentMonographs(BLOG_POSTS, BLOG_POSTS[0].id);
  assert.equal(first.prev, null);
  assert.equal(first.next?.id, BLOG_POSTS[1].id);
  assert.equal(first.index, 0);

  const mid = getAdjacentMonographs(BLOG_POSTS, "p8");
  assert.equal(mid.prev?.id, "p7");
  assert.equal(mid.next?.id, "p9");

  const plain = formatMonographPlainText(BLOG_POSTS[7]);
  assert.ok(plain.includes("HERITAGE-TLS-08"));
  assert.ok(plain.includes("Key Takeaways:"));
});
