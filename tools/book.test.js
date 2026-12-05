"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const book = path.join(root, "book");
const dist = path.join(root, "dist");
const manifest = JSON.parse(fs.readFileSync(path.join(book, "manifest.json"), "utf8"));
const entries = manifest.parts.flatMap(part =>
  part.chapters.map(chapter => ({ chapter, dir: part.id })));

test("Mỗi mục trong manifest trỏ tới đúng một chương Markdown", () => {
  const seen = new Set();
  const nums = [];
  for (const { chapter, dir } of entries) {
    const rel = `${dir}/${chapter.slug}`;
    assert.ok(!seen.has(rel), `Trùng chương: ${rel}`);
    seen.add(rel);
    assert.ok(chapter.title.trim(), `Thiếu tiêu đề: ${rel}`);
    const markdown = fs.readFileSync(path.join(book, rel + ".md"), "utf8");
    assert.match(markdown, /^#\s+\S/m, `Thiếu tiêu đề H1: ${rel}`);
    if (typeof chapter.num === "number") nums.push(chapter.num);
  }
  assert.ok(nums.length > 0, "Không có chương đánh số");
  assert.deepEqual(nums, Array.from({ length: nums.length }, (_, i) => i + 1));
});

test("Bản HTML có trang chủ và trang từng chương", () => {
  const pages = ["index.html", ...entries.map(({ chapter, dir }) => `${dir}/${chapter.slug}.html`)];
  for (const page of pages) {
    const html = fs.readFileSync(path.join(dist, page), "utf8");
    assert.match(html, /<html\s+lang="vi">/, `Thiếu ngôn ngữ tiếng Việt: ${page}`);
    assert.match(html, /<h1(?:\s+[^>]*)?>[^<]/i, `Thiếu tiêu đề HTML: ${page}`);
  }
});
