"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { cleanDist } = require("./build.js");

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

test("Liên kết và asset nội bộ trong HTML trỏ tới file có thật", () => {
  const site = "https://phamtuanchip.github.io/playwright_book/";
  const pages = ["index.html", ...entries.map(({ chapter, dir }) => `${dir}/${chapter.slug}.html`)];
  const broken = [];
  let checked = 0;
  for (const page of pages) {
    const file = path.join(dist, page);
    const html = fs.readFileSync(file, "utf8");
    for (const [, raw] of html.matchAll(/<(?:a|link|script|img)\b[^>]*?\s(?:href|src)="([^"]*)"/g)) {
      const own = raw.startsWith(site);
      if (!own && /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(raw)) continue;
      const [target, hash] = (own ? raw.slice(site.length) : raw).split("#");
      const base = own ? dist : path.dirname(file);
      let full = target || own ? path.resolve(base, decodeURIComponent(target)) : file;
      if (fs.existsSync(full) && fs.statSync(full).isDirectory()) full = path.join(full, "index.html");
      checked++;
      if (!fs.existsSync(full)) broken.push(`${page} -> ${raw}`);
      else if (hash && !fs.readFileSync(full, "utf8").includes(`id="${hash}"`)) {
        broken.push(`${page} -> ${raw} (thiếu anchor)`);
      }
    }
  }
  assert.ok(checked > entries.length, "Không tìm thấy liên kết nào để kiểm tra");
  assert.deepEqual(broken, []);
});

test("Mỗi chương đủ khuôn: câu chuyện, góc chuyên sâu, bài tập, lời giải", () => {
  const missing = [];
  for (const { chapter, dir } of entries) {
    const html = fs.readFileSync(path.join(dist, dir, `${chapter.slug}.html`), "utf8");
    for (const kind of ["chuyen", "sau", "bai-tap", "loi-giai"]) {
      const n = html.split(`<section class="sec sec-${kind}`).length - 1;
      if (n !== 1) missing.push(`${chapter.slug}: ${kind} xuất hiện ${n} lần`);
    }
    if (html.includes("{{code:")) missing.push(`${chapter.slug}: còn chỗ chưa điền`);
    if (!chapter.summary) missing.push(`${chapter.slug}: thiếu summary`);
  }
  assert.deepEqual(missing, []);
});

test("Chỉ mục tìm kiếm phủ mọi chương và trỏ tới mục có thật", () => {
  const { c, s } = JSON.parse(fs.readFileSync(path.join(dist, "search.json"), "utf8"));
  assert.equal(c.length, entries.length);
  assert.equal(new Set(s.map(([i]) => i)).size, entries.length);
  const pages = c.map(([href]) => fs.readFileSync(path.join(dist, href), "utf8"));
  assert.deepEqual(s.filter(([i, id]) => id && !pages[i].includes(`id="${id}"`)).map(([i, id]) => `${c[i][0]}#${id}`), []);
});

test("Dọn dist trước khi build không xóa PDF phát hành", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "playwright-book-"));
  try {
    fs.writeFileSync(path.join(dir, "book.pdf"), "ban-phat-hanh");
    fs.writeFileSync(path.join(dir, "cu.html"), "cũ");
    fs.mkdirSync(path.join(dir, "part-cu"));
    cleanDist(dir);
    assert.deepEqual(fs.readdirSync(dir), ["book.pdf"]);
    assert.equal(fs.readFileSync(path.join(dir, "book.pdf"), "utf8"), "ban-phat-hanh");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
