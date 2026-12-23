// Build script: book/*.md -> release/automation-testing-voi-playwright.pdf
// Không ghi vào dist/: bản PDF đã phát hành ở đó phải giữ nguyên. CI chỉ chạy script này khi có tag.
// Gộp bìa, mục lục và mọi chương thành MỘT trang HTML rồi dùng Puppeteer in ra PDF, chung cách
// dựng chương (render.js) và chung bộ mặt (book.css + print.css) với bản web.
"use strict";

const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const puppeteer = require("puppeteer");
const { ROOT, MANIFEST, chapters, esc, numberedTitle, renderChapter, opener, cover } = require("./render");

const OUT_DIR = path.join(ROOT, "release");
const PDF_PATH = path.join(OUT_DIR, "automation-testing-voi-playwright.pdf");
const VERSION = process.env.GITHUB_REF_TYPE === "tag" ? process.env.GITHUB_REF_NAME : `v${require("../package.json").version} (bản nháp)`;
const CDN = "https://cdnjs.cloudflare.com/ajax/libs";
const read = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");

function buildFullHtml() {
  const fonts = read("fonts.css").replace(/url\(fonts\//g, `url(${pathToFileURL(path.join(__dirname, "fonts")).href}/`);
  let toc = '<nav class="toc"><h1>Mục lục</h1>';
  let body = "";
  for (const ch of chapters) {
    if (ch === chapters.find((c) => c.part === ch.part)) toc += `<div class="toc-part">${esc(ch.part.title)}</div>`;
    toc += `<div class="toc-item"><a href="#${ch.slug}">${esc(numberedTitle(ch))}</a></div>`;
    const { html, title } = renderChapter(ch, { link: (to) => `#${to.slug}`, idPrefix: `${ch.slug}--` });
    // Trên giấy không bấm mở được, nên lời giải luôn mở sẵn.
    body += `<section class="chapter" id="${ch.slug}">${opener(ch, title)}<article class="prose">${html.replace(/<details>/g, "<details open>")}</article></section>`;
  }
  toc += "</nav>";
  return `<!doctype html><html lang="vi" data-theme="light"><head><meta charset="utf-8"><title>${esc(MANIFEST.title)}</title>
<style>${fonts}${read("book.css")}${read("print.css")}</style>
<script src="${CDN}/highlight.js/11.9.0/highlight.min.js"></script><script src="${CDN}/mermaid/10.9.1/mermaid.min.js"></script></head>
<body class="print">${cover()}<p class="cover-version">Phiên bản ${esc(VERSION)}</p>${toc}${body}</body></html>`;
}

async function main() {
  const tmpDir = path.join(ROOT, ".pdf-build-tmp");
  fs.mkdirSync(tmpDir, { recursive: true });
  const tmpHtml = path.join(tmpDir, "print.html");
  fs.writeFileSync(tmpHtml, buildFullHtml(), "utf8");

  const browser = await puppeteer.launch();
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(120000);
    await page.goto(pathToFileURL(tmpHtml).href, { waitUntil: "networkidle0", timeout: 120000 });
    await page.evaluate(async () => {
      // Bản in mà thiếu màu code hay sơ đồ là bản hỏng: báo lỗi thay vì phát hành.
      if (!window.hljs || !window.mermaid) throw new Error("Không tải được highlight.js hoặc mermaid từ CDN");
      document.querySelectorAll('.code code[class^="language-"]').forEach((c) => {
        if (window.hljs.getLanguage(c.className.replace("language-", ""))) window.hljs.highlightElement(c);
      });
      await document.fonts.load("500 16px 'Be Vietnam Pro'", "Kiểm thử");
      window.mermaid.initialize({ startOnLoad: false, theme: "neutral", securityLevel: "strict", fontFamily: "'Be Vietnam Pro', sans-serif" });
      await window.mermaid.run({ querySelector: ".mermaid" });
      document.querySelectorAll(".canvas").forEach((c) => { c.dataset.ready = ""; });
      await document.fonts.ready;
    });
    fs.mkdirSync(OUT_DIR, { recursive: true });
    await page.pdf({ path: PDF_PATH, preferCSSPageSize: true, printBackground: true, outline: true, timeout: 180000 });
  } finally {
    await browser.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  const sizeMb = (fs.statSync(PDF_PATH).size / (1024 * 1024)).toFixed(1);
  console.log(`Đã tạo PDF: ${path.relative(ROOT, PDF_PATH)} (${sizeMb} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
