// Kiểm giao diện bản web bằng trình duyệt thật: node tools/check-ui.js [thư-mục-ảnh]
// Cần đã build dist/ và có mạng (highlight.js, Mermaid tải từ CDN).
"use strict";

const fs = require("fs");
const http = require("http");
const path = require("path");
const puppeteer = require("puppeteer");
const { chapters } = require("./render");

const DIST = path.join(__dirname, "..", "dist");
const SHOTS = process.argv[2];
const PREFIX = "/playwright_book/"; // giống GitHub Pages, để lộ lỗi đường dẫn tuyệt đối
const TYPE = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".woff2": "font/woff2", ".pdf": "application/pdf" };
const errors = [];
const check = (ok, message) => { if (!ok) errors.push(message); };

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = path.join(DIST, rel.replace(PREFIX, "/").replace(/\/$/, "/index.html"));
  if (!rel.startsWith(PREFIX) || !file.startsWith(DIST) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": TYPE[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const base = `http://127.0.0.1:${server.address().port}${PREFIX}`;
  const browser = await puppeteer.launch();
  try {
    const page = await browser.newPage();
    page.on("pageerror", (e) => errors.push(`Lỗi JavaScript ở ${page.url()}: ${e.message}`));
    page.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(base)) errors.push(`${r.status()} ${r.url()}`); });
    const open = (href) => page.goto(base + href, { waitUntil: "load" });
    const shot = (name) => SHOTS && page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
    if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

    // 1. Mọi trang, ba bề ngang: không tràn, sơ đồ vẽ được, nút đủ to để chạm.
    let diagrams = 0;
    for (const width of [390, 768, 1366]) {
      await page.setViewport({ width, height: 844, isMobile: width < 768, hasTouch: width < 768 });
      for (const href of ["index.html", ...chapters.map((c) => c.href)]) {
        await open(href);
        await page.waitForFunction(() => [...document.querySelectorAll(".canvas")].every((c) => "ready" in c.dataset), { timeout: 20000 })
          .catch(() => errors.push(`Sơ đồ không vẽ được: ${href} @${width}`));
        const r = await page.evaluate(() => {
          document.querySelectorAll("details").forEach((d) => { d.open = true; });
          return {
            over: document.documentElement.scrollWidth - innerWidth,
            small: [...document.querySelectorAll(".bar button, .turn a")].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 44).length,
            svgs: document.querySelectorAll(".canvas svg").length,
          };
        });
        check(r.over <= 0, `Tràn ngang ${r.over}px: ${href} @${width}`);
        check(width > 390 || !r.small, `${r.small} nút thấp hơn 44px: ${href}`);
        diagrams += width === 390 ? r.svgs : 0;
      }
    }

    // 2. Tìm kiếm không dấu và có dấu cho cùng kết quả; bấm vào kết quả tới đúng mục.
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await open("index.html");
    await shot("home-390");
    await page.click("[data-act=search]");
    const find = async (q) => {
      await page.$eval("dialog.search input", (i) => { i.value = ""; });
      await page.type("dialog.search input", q);
      await page.waitForFunction(() => document.querySelector(".results a, .results p"));
      return page.$$eval(".results a", (a) => a.map((x) => x.getAttribute("href")));
    };
    await page.waitForFunction(() => /Gõ một từ/.test(document.querySelector(".results").textContent));
    const plain = await find("dang nhap sai");
    const marked = await find("Đăng nhập sai");
    check(plain.length > 0 && plain.join() === marked.join(), `Tìm không dấu (${plain.length}) khác có dấu (${marked.length})`);
    check((await find("zzkhongco")).length === 0, "Từ không có vẫn ra kết quả");
    await find("goc chuyen sau parallelindex");
    await shot("search-390");
    const target = (await find("parallelindex"))[0];
    await Promise.all([page.waitForNavigation(), page.click(".results a")]);
    check(page.url() === base + target, `Kết quả tìm kiếm dẫn sai: ${page.url()}`);

    // 3. Ba màu nền, nhớ sau khi tải lại, chữ đủ tương phản.
    for (const theme of ["light", "sepia", "dark"]) {
      await open(chapters[0].href);
      await page.click("[data-act=type]");
      await page.click(`[data-theme-set=${theme}]`);
      await page.reload({ waitUntil: "load" });
      const got = await page.evaluate(() => {
        const lum = (c) => { const [r, g, b] = c.match(/[\d.]+/g).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        const bg = (e) => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/, 0\)$|transparent/.test(c)) return c; } return "rgb(255,255,255)"; };
        const low = [".prose p", ".prose td", ".prose .sec-chuyen p", ".prose .sec-sau p", ".prose .sec-loi-giai summary h2", ".prose a", ".prose figcaption", ".prose :not(pre) > code"].flatMap((s) => {
          const e = document.querySelector(s);
          if (!e) return [];
          const [a, b] = [lum(getComputedStyle(e).color), lum(bg(e))].sort((x, y) => y - x);
          const ratio = (a + 0.05) / (b + 0.05);
          return ratio < 4.5 ? [`${s} ${ratio.toFixed(2)}`] : [];
        });
        return { theme: document.documentElement.dataset.theme, low };
      });
      check(got.theme === theme, `Không nhớ màu nền ${theme}`);
      check(!got.low.length, `Tương phản thấp ở nền ${theme}: ${got.low.join(", ")}`);
      await shot(`chapter-${theme}-390`);
    }

    // 4. Thanh tiến độ và "Đọc tiếp" trên trang chủ.
    await page.evaluate(() => scrollTo({ top: 3000, behavior: "instant" }));
    await page.waitForFunction(() => Number(getComputedStyle(document.querySelector(".progress")).getPropertyValue("--p")) > 0);
    await open("index.html");
    check(/^Đọc tiếp:/.test(await page.$eval("[data-continue]", (a) => a.textContent)), "Trang chủ không nhớ chỗ đang đọc");
    await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click("[data-continue]")]);
    await page.waitForFunction(() => scrollY > 1000, { timeout: 5000 }).catch(() => errors.push("Đọc tiếp không quay lại đúng vị trí"));

    // 5. Mục lục trên điện thoại; lời giải đóng sẵn và mở được bằng bàn phím.
    await open(chapters[13].href);
    await page.click("[data-act=menu]");
    check(await page.$eval("[data-act=menu]", (b) => b.getAttribute("aria-expanded") === "true"), "Nút Mục lục không mở");
    await shot("menu-390");
    await page.keyboard.press("Escape");
    check(await page.$eval(".sec-loi-giai details", (d) => !d.open), "Lời giải phải đóng sẵn");
    await page.focus(".sec-loi-giai summary");
    await page.keyboard.press("Enter");
    check(await page.$eval(".sec-loi-giai details", (d) => d.open), "Lời giải không mở được bằng bàn phím");
    await page.$eval(".sec-loi-giai", (e) => e.scrollIntoView({ behavior: "instant" }));
    await shot("solution-390");
    await page.setViewport({ width: 1366, height: 900 });
    await open(chapters[9].href);
    await page.waitForSelector(".canvas svg");
    await page.$eval(".figure", (e) => e.scrollIntoView({ behavior: "instant", block: "center" }));
    await shot("chapter-1366");
    await open("index.html");
    await shot("home-1366");

    console.log(`Đã kiểm ${chapters.length + 1} trang × 3 bề ngang, ${diagrams} sơ đồ, tìm kiếm, 3 màu nền, tiến độ, mục lục, lời giải.`);
  } finally {
    await browser.close();
    server.close();
  }
  if (errors.length) { console.error(`${errors.length} lỗi:\n- ${errors.join("\n- ")}`); process.exitCode = 1; }
})().catch((e) => { console.error(e); server.close(); process.exitCode = 1; });
