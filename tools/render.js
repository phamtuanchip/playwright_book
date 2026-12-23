// Phần dùng chung cho bản web (build.js) và bản in (build-pdf.js): đọc manifest, dựng một chương
// Markdown thành HTML theo khuôn của sách Rust (mục tiêu, câu chuyện, góc chuyên sâu, lời giải...).
"use strict";

const fs = require("fs");
const path = require("path");
const MarkdownIt = require("markdown-it");

const ROOT = path.resolve(__dirname, "..");
const BOOK_DIR = path.join(ROOT, "book");
const MANIFEST = JSON.parse(fs.readFileSync(path.join(BOOK_DIR, "manifest.json"), "utf8"));
const REPO = "https://github.com/phamtuanchip/playwright_book";

const chapters = MANIFEST.parts.flatMap((part) =>
  part.chapters.map((ch) => ({
    ...ch,
    part,
    file: path.join(BOOK_DIR, part.id, `${ch.slug}.md`),
    href: `${part.id}/${ch.slug}.html`,
    // Phụ lục có num 31-33 trong manifest để sắp thứ tự, nhưng hiển thị bằng "label".
    short: ch.label ? ch.label.replace("Phụ lục ", "") : String(ch.num),
  }))
);
const byNumber = new Map(chapters.filter((c) => !c.label).map((c) => [String(c.num), c]));

const md = new MarkdownIt({ html: true, linkify: true, typographer: false });
const esc = md.utils.escapeHtml;
const numberedTitle = (c) => (c.label ? `${c.label} — ${c.title}` : `${c.num}. ${c.title}`);
const stripTags = (html) => html.replace(/<[^>]+>/g, "");
const decode = (s) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

const LANG_NAME = {
  ts: "TypeScript", tsx: "TypeScript (React)", js: "JavaScript", bash: "Dòng lệnh", powershell: "PowerShell",
  yaml: "YAML", json: "JSON", ini: "INI", css: "CSS", html: "HTML",
};
const EXT_LANG = { ts: "ts", tsx: "tsx", js: "js", md: "markdown", yml: "yaml", json: "json" };

md.renderer.rules.fence = (tokens, i, options, env) => {
  const info = tokens[i].info.trim().split(/\s+/);
  const lang = info[0];
  const text = tokens[i].content;
  if (lang === "mermaid") {
    env.figures++;
    const label = `${env.number ? `Hình ${env.number}.${env.figures}` : `Hình ${env.figures}`}.`;
    const where = env.heading ? ` Sơ đồ cho mục “${esc(env.heading)}”.` : "";
    return `<figure class="figure"><div class="canvas"><pre class="mermaid">\n${esc(text)}</pre></div><figcaption><strong>${label}</strong>${where}</figcaption></figure>\n`;
  }
  const file = (info.find((x) => x.startsWith("file=")) || "").slice(5);
  const lines = text.replace(/\n$/, "").split("\n").length;
  const label = file ? `<a href="${REPO}/blob/main/${file}">${file}</a>` : LANG_NAME[lang] || "";
  const cls = lang ? ` class="language-${esc(lang)}"` : ' class="nohighlight"';
  return `<figure class="code${lines > 46 ? " code-long" : ""}" data-lines="${lines}"><figcaption><span>${label}</span></figcaption><pre tabindex="0"><code${cls}>${esc(text)}</code></pre></figure>\n`;
};

const insideLink = (tokens, i) => {
  let depth = 0;
  for (let j = 0; j < i; j++) depth += tokens[j].type === "link_open" ? 1 : tokens[j].type === "link_close" ? -1 : 0;
  return depth > 0;
};
// "Chương 15" trong thân bài tự thành liên kết tới chương đó.
md.renderer.rules.text = (tokens, i, options, env) => {
  const out = esc(tokens[i].content);
  if (!env.link || insideLink(tokens, i)) return out;
  return out.replace(/([Cc]hương) (\d{1,2})(?!\d|[.,]\d)/g, (m, word, n) => {
    const target = byNumber.get(n);
    return target && target.slug !== env.slug ? `<a class="xref" href="${env.link(target)}">${word} ${n}</a>` : m;
  });
};
// `code/...` trỏ tới file có thật trong repo thì mở được ngay trên GitHub.
md.renderer.rules.code_inline = (tokens, i, options, env) => {
  const text = tokens[i].content;
  const html = `<code>${esc(text)}</code>`;
  if (!env.link || insideLink(tokens, i) || !/^code\/[\w./-]+$/.test(text)) return html;
  const full = path.join(ROOT, text);
  if (!fs.existsSync(full)) return html;
  const kind = fs.statSync(full).isDirectory() ? "tree" : "blob";
  return `<a class="src" href="${REPO}/${kind}/main/${text.replace(/\/$/, "")}">${html}</a>`;
};
md.renderer.rules.table_open = () => '<div class="table-wrap" tabindex="0"><table>\n';
md.renderer.rules.table_close = () => "</table></div>\n";

// {{code:code/duong/dan.ts}} chèn nguyên file đã chạy được, để lời giải không lệch với code thật.
function inlineCode(src) {
  return src.replace(/^\{\{code:([^}]+)\}\}\s*$/gm, (_, rel) => {
    const file = path.join(ROOT, rel);
    if (!fs.existsSync(file)) throw new Error(`Thiếu file code: ${rel}`);
    const lang = EXT_LANG[path.extname(rel).slice(1)] || "";
    return "```" + `${lang} file=${rel}\n${fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n").trimEnd()}\n` + "```\n";
  });
}

const slugify = (label) =>
  label.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "muc";

const SECTION = [
  [/^Mục tiêu/, "muc-tieu"], [/^Câu chuyện/, "chuyen"], [/^Góc chuyên sâu/, "sau"], [/^Lỗi thường gặp/, "loi"],
  [/^Bài tập/, "bai-tap"], [/^Lời giải/, "loi-giai"], [/^Tóm tắt/, "tom-tat"],
];

/** Gom mỗi mục h2 thành <section> theo vai trò; lời giải nằm trong <details> để không lộ trước khi làm bài. */
function wrapSections(html) {
  return html.split(/(?=<h2 )/).map((part) => {
    const head = part.match(/^<h2 [^>]*>([\s\S]*?)<\/h2>/);
    const kind = head && (SECTION.find(([re]) => re.test(head[1])) || [])[1];
    if (!kind) return part;
    const rest = part.slice(head[0].length);
    if (kind === "loi-giai") return `<section class="sec sec-loi-giai"><details><summary>${head[0]}</summary>${rest}</details></section>`;
    const lead = stripTags((rest.match(/^\s*<p>([\s\S]*?)<\/p>/) || ["", ""])[1]);
    const cap = kind === "chuyen" && lead.length > 170 && /^\p{L}/u.test(lead) ? " dropcap" : "";
    return `<section class="sec sec-${kind}${cap}">${part}</section>`;
  }).join("");
}

/**
 * Dựng thân một chương.
 * @param link     hàm nhận chương đích, trả href (web: tương đối, PDF: #anchor)
 * @param idPrefix tiền tố id tiêu đề, cần cho PDF vì mọi chương nằm chung một trang
 */
function renderChapter(ch, { link, idPrefix = "" }) {
  const src = fs.readFileSync(ch.file, "utf8").replace(/\r\n/g, "\n");
  const env = { slug: ch.slug, link, figures: 0, number: ch.short, heading: "" };
  const tokens = md.parse(inlineCode(src), env);
  const ids = new Set();
  const sections = [];
  let title = numberedTitle(ch);

  const first = tokens.findIndex((t) => t.type === "heading_open" && t.tag === "h1");
  if (first >= 0) {
    title = tokens[first + 1].content.replace(/^(?:Chương \d+|Phụ lục [A-Z])\s*[:.]\s*/, "");
    tokens.splice(first, 3);
  }
  let html = "";
  // Dựng theo từng khối tiêu đề để chú thích hình biết nó nằm dưới mục nào.
  let start = 0;
  const flush = (end) => { html += md.renderer.render(tokens.slice(start, end), md.options, env); start = end; };
  tokens.forEach((t, i) => {
    if (t.type !== "heading_open" || (t.tag !== "h2" && t.tag !== "h3")) return;
    flush(i);
    const label = (tokens[i + 1].children || []).map((x) => (x.type === "text" || x.type === "code_inline" ? x.content : "")).join("");
    let id = slugify(label);
    for (let n = 2; ids.has(id); n++) id = `${slugify(label)}-${n}`;
    ids.add(id);
    id = idPrefix + id;
    t.attrSet("id", id);
    env.heading = label;
    sections.push({ level: Number(t.tag[1]), id, label });
  });
  flush(tokens.length);

  html = html
    .replace(/<h[2-4][^>]*>[\s\S]*?<\/h[2-4]>/g, (h) => h.replace(/<\/?a\b[^>]*>/g, ""))
    .replace(/<li>(\s*(?:<p>)?)\[ \] /g, '<li class="check">$1<span aria-hidden="true">☐</span> ');
  return { html: wrapSections(html), sections, title, figures: env.figures };
}

/** Hoa văn guilloche: mỗi chương một mẫu, sinh từ số chương (lấy từ tools/svg.js của sách Rust). */
function rosette(n, { size = 400, curves = 11 } = {}) {
  const petals = 5 + (n % 13), k = 2 + (n % 5), c = size / 2, N = 220, r1 = (x) => Math.round(x * 10) / 10;
  const ring = (radius) => {
    let d = "";
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * Math.PI * 2, r = radius(t);
      d += `${i ? "L" : "M"}${r1(c + r * Math.cos(t))} ${r1(c + r * Math.sin(t))}`;
    }
    return `<path d="${d}Z"/>`;
  };
  let out = "";
  for (let j = 0; j < curves; j++) {
    const R = c * (0.3 + 0.6 * (j / (curves - 1))), amp = c * (0.085 + 0.02 * Math.sin(n + j)), ph = (j * Math.PI * 2) / curves;
    out += ring((t) => R + amp * Math.sin(petals * t + ph) * Math.cos(k * t * (j % 2)));
    if (j % 2 === 0) out += ring((t) => R - amp * Math.sin(petals * t + ph));
  }
  return `<svg class="rosette" viewBox="0 0 ${size} ${size}" aria-hidden="true">${out}</svg>`;
}

function opener(ch, title, minutes) {
  const meta = minutes ? `<p class="opener-meta">Đọc khoảng ${minutes} phút</p>` : "";
  return `<header class="opener">${rosette(ch.num)}<div class="opener-in"><p class="opener-no">${ch.label || `Chương ${ch.num}`}</p><h1>${md.renderInline(title, {})}</h1>${ch.summary ? `<p class="opener-sum">${esc(ch.summary)}</p>` : ""}${meta}</div></header>`;
}

function cover() {
  return `<div class="cover">${rosette(32, { curves: 13 })}<div class="cover-in"><p class="cover-title">${esc(MANIFEST.title)}</p><p class="cover-sub">${esc(MANIFEST.subtitle)}</p><p class="cover-author">${esc(MANIFEST.author)}</p></div></div>`;
}

module.exports = { ROOT, REPO, MANIFEST, chapters, esc, stripTags, decode, numberedTitle, renderChapter, opener, cover };
