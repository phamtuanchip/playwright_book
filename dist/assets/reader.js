// Trình đọc sách online. Gốc: templates/reader.js của sách Rust, thêm phần sơ đồ Mermaid và đường dẫn theo thư mục.
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Trình duyệt có thể chặn localStorage: khi đó sách vẫn đọc bình thường, chỉ không nhớ lựa chọn.
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* bỏ qua */ } },
};
const root = document.documentElement, body = document.body;
// Chương nằm trong thư mục partN-.../ nên mọi đường dẫn chung phải đi qua base ("" ở trang chủ, "../" ở chương).
const base = body.dataset.root || '';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// ---- mục lục ----
const menu = $('[data-act=menu]'), narrow = matchMedia('(max-width: 960px)'), isHome = body.classList.contains('p-home');
const syncMenu = () => menu.setAttribute('aria-expanded', String(narrow.matches ? body.classList.contains('nav-open') : !body.classList.contains('nav-closed')));
const closeMenu = () => { body.classList.remove('nav-open'); syncMenu(); };
if (isHome || store.get('pw-nav') === '0') body.classList.add('nav-closed');
menu.addEventListener('click', () => {
  if (narrow.matches) body.classList.toggle('nav-open');
  else { const closed = body.classList.toggle('nav-closed'); if (!isHome) store.set('pw-nav', closed ? '0' : null); }
  syncMenu();
});
narrow.addEventListener('change', closeMenu);
document.addEventListener('click', (e) => { if (body.classList.contains('nav-open') && !e.target.closest('.sidebar, [data-act=menu]')) closeMenu(); });
syncMenu();
const active = $('.sidebar a.active');
if (active) { const side = $('.sidebar'); side.scrollTop = active.offsetTop - side.clientHeight / 2; }

// ---- cỡ chữ và màu ----
const typeBtn = $('[data-act=type]'), panel = $('.type-panel');
const showType = (on) => { panel.hidden = !on; typeBtn.setAttribute('aria-expanded', String(on)); };
typeBtn.addEventListener('click', () => showType(panel.hidden));
document.addEventListener('click', (e) => { if (!panel.hidden && !e.target.closest('.type-panel, [data-act=type]')) showType(false); });
const themes = $$('[data-theme-set]');
const markTheme = () => themes.forEach((b) => b.setAttribute('aria-pressed', String(root.dataset.theme === b.dataset.themeSet)));
themes.forEach((b) => b.addEventListener('click', () => { root.dataset.theme = b.dataset.themeSet; store.set('pw-theme', b.dataset.themeSet); markTheme(); drawDiagrams(); }));
markTheme();
$$('[data-zoom]').forEach((b) => b.addEventListener('click', () => {
  const z = Math.min(1.4, Math.max(0.84, (Number(store.get('pw-size')) || 1) + 0.08 * b.dataset.zoom)).toFixed(2);
  root.style.setProperty('--zoom', z);
  store.set('pw-size', z);
}));

// ---- tiến độ, mục đang đọc, đọc tiếp ----
const page = location.pathname.split('/').slice(base ? -2 : -1).join('/');
const links = $$('.page-toc a'), heads = links.map((a) => document.getElementById(a.hash.slice(1)));
let ticking = false;
const onScroll = () => {
  ticking = false;
  const max = root.scrollHeight - innerHeight;
  $('.progress').style.setProperty('--p', (max > 0 ? Math.min(1, scrollY / max) : 1).toFixed(4));
  let cur = -1;
  heads.forEach((h, i) => { if (h && h.getBoundingClientRect().top < 120) cur = i; });
  links.forEach((a, i) => a.classList.toggle('on', i === cur));
  if (!isHome && scrollY > 200) store.set('pw-last', JSON.stringify([page, Math.round(scrollY), $('.opener h1').textContent]));
};
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();
try {
  const last = JSON.parse(store.get('pw-last')), cont = $('[data-continue]');
  if (cont && last) { cont.href = `${base}${last[0]}#doc-tiep`; cont.textContent = `Đọc tiếp: ${last[2]}`; }
  if (last?.[0] === page && location.hash === '#doc-tiep') addEventListener('load', () => scrollTo({ top: last[1], behavior: 'instant' }));
} catch { /* dữ liệu cũ hỏng: đọc từ đầu */ }

// ---- code: sao chép, gập đoạn dài ----
for (const fig of $$('.code')) {
  const code = $('code', fig);
  if (navigator.clipboard?.writeText) {
    const b = el('button', { type: 'button', className: 'copy', textContent: 'Sao chép' });
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(code.textContent); b.textContent = 'Đã sao chép'; } catch { b.textContent = 'Chưa sao chép được'; }
      setTimeout(() => { b.textContent = 'Sao chép'; }, 1800);
    });
    $('figcaption', fig).append(b);
  }
  if (!fig.classList.contains('code-long')) continue;
  const b = el('button', { type: 'button', className: 'unfold' });
  const set = (folded) => {
    fig.classList.toggle('folded', folded);
    b.textContent = folded ? `Xem đủ ${fig.dataset.lines} dòng` : 'Thu gọn';
    b.setAttribute('aria-expanded', String(!folded));
  };
  b.addEventListener('click', () => { const folded = fig.classList.contains('folded'); set(!folded); if (!folded) fig.scrollIntoView({ block: 'start' }); });
  set(true);
  fig.append(b);
}

// ---- tô màu code ----
// Thư viện tải từ CDN; không tải được thì code vẫn hiện đủ, chỉ không có màu.
if (window.hljs) $$('.code code[class^="language-"]').forEach((c) => {
  if (hljs.getLanguage(c.className.replace('language-', ''))) hljs.highlightElement(c);
});

// ---- sơ đồ Mermaid: vẽ theo màu nền đang chọn, vẽ lại khi đổi màu ----
const diagrams = $$('.canvas > .mermaid').map((node) => ({ node, src: node.textContent }));
let drawing = Promise.resolve();
function drawDiagrams() {
  if (!window.mermaid || !diagrams.length) return;
  drawing = drawing.then(async () => {
    // Đo chữ khi font đã sẵn sàng, nếu không chữ sẽ tràn khỏi ô.
    await document.fonts.load("500 16px 'Be Vietnam Pro'", 'Kiểm thử').catch(() => {});
    const theme = root.dataset.theme === 'dark' ? 'dark' : 'neutral';
    mermaid.initialize({ startOnLoad: false, theme, securityLevel: 'strict', fontFamily: "'Be Vietnam Pro', 'Segoe UI', sans-serif" });
    for (const { node, src } of diagrams) {
      node.removeAttribute('data-processed');
      node.textContent = src;
      try { await mermaid.run({ nodes: [node] }); } catch { node.textContent = src; continue; }
      const svg = $('svg', node), width = svg.viewBox.baseVal.width;
      // Trên điện thoại: giữ chữ đọc được và cho cuộn ngang trong khung, không ép nhỏ.
      svg.style.minWidth = `${Math.round(Math.min(width, 640))}px`;
      node.parentElement.dataset.ready = '';
    }
  });
}
drawDiagrams();

// ---- phóng to hình ----
const zoom = el('dialog', { className: 'zoom' });
zoom.addEventListener('click', (e) => { if (e.target === zoom) zoom.close(); });
body.append(zoom);
for (const c of $$('.figure .canvas')) {
  const go = () => {
    if (!$('svg', c)) return;
    const x = el('button', { type: 'button', textContent: 'Đóng' });
    x.addEventListener('click', () => zoom.close());
    zoom.replaceChildren(x, $('svg', c).cloneNode(true));
    zoom.showModal();
  };
  c.classList.add('zoomable');
  c.tabIndex = 0;
  c.setAttribute('role', 'button');
  c.setAttribute('aria-label', `Phóng to: ${$('figcaption', c.parentElement).textContent}`);
  c.addEventListener('click', go);
  c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
}

// ---- tìm kiếm (không cần gõ dấu) ----
const dlg = $('dialog.search'), input = $('input', dlg), list = $('.results', dlg);
const fold = (s) => s.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/\p{M}/gu, '');
const say = (t) => list.replaceChildren(el('li', {}, el('p', { textContent: t })));
let data = null;
async function openSearch() {
  dlg.showModal();
  input.focus();
  if (data) return;
  say('Đang tải nội dung sách…');
  try {
    data = await (await fetch(`${base}search.json`)).json();
    data.f = data.s.map((s) => [fold(s[2]), fold(s[3])]);
    search();
  } catch { data = null; say('Không tải được chỉ mục tìm kiếm. Kiểm tra mạng rồi mở lại.'); }
}
function search() {
  if (!data) return;
  const q = fold(input.value.trim()), terms = q.split(/\s+/).filter(Boolean);
  if (!terms.length) { say('Gõ một từ, ví dụ: locator, kiem thu hoi quy, storage state.'); return; }
  const hits = [];
  data.f.forEach(([h, t], i) => {
    if (!terms.every((w) => h.includes(w) || t.includes(w))) return;
    hits.push([(h.includes(q) ? 60 : 0) + (t.includes(q) ? 20 : 0) + terms.filter((w) => h.includes(w)).length * 10 + Math.min(9, t.split(terms[0]).length), i]);
  });
  if (!hits.length) { say(`Không có mục nào chứa “${input.value.trim()}”. Thử từ ngắn hơn.`); return; }
  hits.sort((a, b) => b[0] - a[0]);
  list.replaceChildren(...hits.slice(0, 30).map(([, i]) => {
    const [c, id, h, text] = data.s[i], [href, title] = data.c[c], ft = data.f[i][1];
    let at = ft.indexOf(q);
    const exact = at >= 0 && ft.length === text.length;
    if (at < 0) at = Math.max(0, ft.indexOf(terms[0]));
    const from = Math.max(0, at - 60), end = exact ? at + q.length : at;
    const small = el('small', {}, (from ? '…' : '') + text.slice(from, at), el('mark', { textContent: text.slice(at, end) }), `${text.slice(end, at + 130)}…`);
    return el('li', {}, el('a', { href: base + href + (id ? `#${id}` : '') }, el('b', { textContent: h ? `${title}: ${h}` : title }), small));
  }));
}
$('[data-act=search]').addEventListener('click', openSearch);
input.addEventListener('input', search);
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('a', list)?.click(); } });
list.addEventListener('click', (e) => { if (e.target.closest('a')) dlg.close(); });

// ---- phím tắt: mũi tên trái/phải lật chương, / mở tìm kiếm ----
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!panel.hidden) { showType(false); typeBtn.focus(); }
    if (body.classList.contains('nav-open')) { closeMenu(); menu.focus(); }
  }
  if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || $('dialog[open]') || e.target.closest?.('input, pre, .canvas, .table-wrap')) return;
  if (e.key === '/') { e.preventDefault(); openSearch(); }
  const a = e.key === 'ArrowLeft' ? $('.turn-prev') : e.key === 'ArrowRight' ? $('.turn-next') : null;
  if (a) location.href = a.href;
});
