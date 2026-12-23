// Build script: book/*.md (Markdown, theo manifest.json) -> dist/ (HTML cho GitHub Pages).
// Bố cục lấy từ sách Rust. Đường dẫn từng chương (partN-.../chNN-....html) không được đổi: đã có người lưu link.
"use strict";

const fs = require("fs");
const path = require("path");
const { ROOT, REPO, MANIFEST, chapters, esc, stripTags, decode, numberedTitle, renderChapter, opener, cover } = require("./render");

const DIST_DIR = path.join(ROOT, "dist");
const PDF = "automation-testing-voi-playwright.pdf";
const CDN = "https://cdnjs.cloudflare.com/ajax/libs";
const THEME_BOOT = `(function(r){var t,z;try{t=localStorage.getItem('pw-theme');z=localStorage.getItem('pw-size')}catch(e){}r.dataset.theme=t||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');if(z)r.style.setProperty('--zoom',z)})(document.documentElement)`;
const ICON = `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='5' fill='%238c1526'/><path d='M6 0v32' stroke='%236d0f1d' stroke-width='4'/><text x='18' y='23' font-family='sans-serif' font-size='19' font-weight='700' text-anchor='middle' fill='%23f3d68b'>P</text></svg>`;

const minutes = (html) => Math.max(1, Math.round(stripTags(html).split(/\s+/).filter(Boolean).length / 210));

function sidebar(active, root) {
  let h = `<aside class="sidebar" id="muc-luc"><nav aria-label="Mục lục sách"><a class="side-title" href="${root}index.html">${esc(MANIFEST.title)}</a>`;
  MANIFEST.parts.forEach((part, i) => {
    const list = chapters.filter((c) => c.part === part);
    const open = list.includes(active) || (!active && i === 0);
    h += `<details class="side-part"${open ? " open" : ""}><summary>${esc(part.title)}</summary><ul>`;
    for (const c of list) {
      h += `<li><a${c === active ? ' class="active" aria-current="page"' : ""} href="${root}${c.href}"><span class="n">${c.short}</span><span>${esc(c.title)}</span></a></li>`;
    }
    h += "</ul></details>";
  });
  return `${h}<p class="side-links"><a href="${root}${PDF}">Tải bản PDF đã phát hành</a><a href="${REPO}/tree/main/code">Code mẫu trên GitHub</a></p></nav></aside>`;
}

function shell({ title, desc, cls, root, active, main }) {
  // Chỉ tải thư viện khi trang thật sự cần. Không có mạng: chữ, code và nguồn sơ đồ vẫn đọc được.
  const libs = [
    main.includes('class="language-') && `<script defer src="${CDN}/highlight.js/11.9.0/highlight.min.js"></script>`,
    main.includes('class="mermaid"') && `<script defer src="${CDN}/mermaid/10.9.1/mermaid.min.js"></script>`,
  ].filter(Boolean).join("");
  return `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="theme-color" content="#8c1526"><link rel="icon" href="${ICON}">
<link rel="stylesheet" href="${root}assets/fonts.css"><link rel="stylesheet" href="${root}assets/style.css"><script>${THEME_BOOT}</script>${libs}<script src="${root}assets/reader.js" defer></script></head>
<body class="${cls}" data-root="${root}"><a class="skip-link" href="#noi-dung">Đến nội dung</a>
<header class="bar"><button class="bar-btn" type="button" data-act="menu" aria-controls="muc-luc" aria-expanded="false">Mục lục</button><a class="bar-title" href="${root}index.html">${esc(MANIFEST.title)}</a><span class="bar-space"></span><button class="bar-btn" type="button" data-act="search">Tìm kiếm</button><button class="bar-btn" type="button" data-act="type" aria-expanded="false" aria-controls="tuy-chon">Cỡ chữ và màu</button><div class="type-panel" id="tuy-chon" hidden><div class="seg" role="group" aria-label="Cỡ chữ"><button type="button" data-zoom="-1">Nhỏ hơn</button><button type="button" data-zoom="1">Lớn hơn</button></div><div class="seg" role="group" aria-label="Màu nền"><button type="button" data-theme-set="light">Sáng</button><button type="button" data-theme-set="sepia">Giấy</button><button type="button" data-theme-set="dark">Tối</button></div></div><div class="progress" aria-hidden="true"><i></i></div></header>
<div class="layout">${sidebar(active, root)}<main id="noi-dung" tabindex="-1">${main}</main></div>
<dialog class="search" aria-label="Tìm trong sách"><form method="dialog"><input type="search" placeholder="Tìm trong sách, không cần gõ dấu" aria-label="Từ khóa" autocomplete="off"><button type="submit">Đóng</button></form><ol class="results"></ol></dialog></body></html>
`;
}

function turn(prev, next, root) {
  const link = (c, cls, rel, word) =>
    c ? `<a class="${cls}" rel="${rel}" href="${root}${c.href}"><span>${word}</span><strong>${esc(numberedTitle(c))}</strong></a>` : "<span></span>";
  return `<nav class="turn" aria-label="Chuyển chương">${link(prev, "turn-prev", "prev", "Chương trước")}${link(next, "turn-next", "next", "Đọc tiếp")}</nav>`;
}

function pageToc(sections) {
  // Giống sách Rust: mục cấp 3 trong lề chỉ hiện khi được đánh số.
  const items = sections.filter((x) => x.level === 2);
  if (items.length < 2) return "";
  return `<nav class="page-toc" aria-label="Trong chương này"><p>Trong chương này</p><ul>${items.map((x) => `<li class="l2"><a href="#${x.id}">${esc(x.label)}</a></li>`).join("")}</ul></nav>`;
}

/** Chỉ mục tìm kiếm: [vị trí chương, id mục, tên mục, chữ], cắt theo tiêu đề h2/h3. Bỏ sơ đồ và code. */
function indexChapter(i, html) {
  const text = (s) => decode(stripTags(s.replace(/<(p|li|td|th|h\d|summary|div)\b/g, " <$1"))).replace(/\s+/g, " ").trim();
  return html.replace(/<figure[\s\S]*?<\/figure>/g, " ").split(/(?=<h[23] )/).flatMap((seg) => {
    const head = seg.match(/^<h[23] id="([^"]+)"[^>]*>([\s\S]*?)<\/h[23]>/);
    const body = text(head ? seg.slice(head[0].length) : seg);
    return body ? [[i, head ? head[1] : "", head ? text(head[2]) : "", body]] : [];
  });
}

function home(times) {
  const total = Math.round([...times.values()].reduce((a, b) => a + b, 0) / 60);
  const toc = MANIFEST.parts.map((part) => {
    const items = chapters.filter((c) => c.part === part).map((c) =>
      `<li><a href="${c.href}"><span class="n">${c.short}</span><span class="t">${esc(c.title)}<small>${esc(c.summary)}</small></span><span class="m">${times.get(c)} phút</span></a></li>`);
    return `<section class="home-part"><h2>${esc(part.title)}</h2><p>${esc(part.summary)}</p><ol>${items.join("")}</ol></section>`;
  }).join("");
  const count = chapters.filter((c) => !c.label).length;
  return `<section class="hero">${cover()}<div class="hero-text"><h1>${esc(MANIFEST.title)}</h1><p class="lead">${esc(MANIFEST.subtitle)}</p><p class="hero-act"><a class="btn" data-continue href="${chapters[0].href}">Bắt đầu đọc</a><a class="btn btn-line" href="${PDF}">Tải bản PDF</a></p><p class="hero-note">${count} chương và ${chapters.length - count} phụ lục, khoảng ${total} giờ đọc. Trang web luôn là bản mới nhất; file PDF là bản đã phát hành gần nhất nên có thể thiếu phần vừa thêm.</p><p class="hero-note">Hà, Dũng, Phúc, chị Mai, chị Ngân trong các câu chuyện đầu chương là nhân vật hư cấu.</p></div></section><div class="home-toc">${toc}</div>`;
}

function copyAssets() {
  const out = path.join(DIST_DIR, "assets");
  fs.mkdirSync(out, { recursive: true });
  fs.copyFileSync(path.join(__dirname, "book.css"), path.join(out, "style.css"));
  for (const name of ["fonts.css", "reader.js"]) fs.copyFileSync(path.join(__dirname, name), path.join(out, name));
  fs.cpSync(path.join(__dirname, "fonts"), path.join(out, "fonts"), { recursive: true });
}

// Dọn HTML/asset cũ nhưng giữ PDF phát hành: PDF chỉ được dựng lại khi có tag phiên bản.
function cleanDist(dir = DIST_DIR) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    if (name.toLowerCase().endsWith(".pdf")) continue;
    fs.rmSync(path.join(dir, name), { recursive: true, force: true });
  }
}

function main() {
  // Dựng xong mọi chương trong bộ nhớ rồi mới dọn dist/, để lỗi nguồn không làm mất bản đang có.
  const root = "../";
  const pages = chapters.map((c) => renderChapter(c, { link: (to) => root + to.href }));
  const times = new Map(chapters.map((c, i) => [c, minutes(pages[i].html)]));
  cleanDist();
  copyAssets();
  chapters.forEach((c, i) => {
    const { html, sections, title } = pages[i];
    const file = path.join(DIST_DIR, c.href);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const main = `${opener(c, title, times.get(c))}<div class="page"><article class="prose">${html}</article>${pageToc(sections)}</div>${turn(chapters[i - 1], chapters[i + 1], root)}`;
    fs.writeFileSync(file, shell({ title: `${numberedTitle(c)} — ${MANIFEST.title}`, desc: c.summary, cls: "p-chapter", root, active: c, main }), "utf8");
  });
  fs.writeFileSync(path.join(DIST_DIR, "search.json"), JSON.stringify({
    c: chapters.map((c) => [c.href, numberedTitle(c)]),
    s: chapters.flatMap((c, i) => indexChapter(i, pages[i].html)),
  }), "utf8");
  fs.writeFileSync(path.join(DIST_DIR, "index.html"), shell({ title: MANIFEST.title, desc: MANIFEST.subtitle, cls: "p-home", root: "", active: null, main: home(times) }), "utf8");
  console.log(`Đã build ${chapters.length} chương vào ${path.relative(ROOT, DIST_DIR)}/`);
}

if (require.main === module) main();

module.exports = { cleanDist };
