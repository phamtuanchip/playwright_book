# Playwright Book — Kế hoạch biên soạn sách
**Đọc online (GitHub Pages): https://phamtuanchip.github.io/playwright_book/**

Sách automation testing với Playwright bằng tiếng Việt, dành cho người đã biết lập trình JS cơ
bản, đi từ khái niệm QA nền tảng trong SDLC đến làm chủ Playwright toàn diện, và mở rộng sang
AI + MCP/Browser automation. Mỗi chương kèm ví dụ/code mẫu chạy được.


Kiểm tra nhanh sách: `npm ci`, `npm run build` và `npm test` tại root. Bộ này chỉ
kiểm tra nguồn và HTML. Kiểm giao diện bằng trình duyệt thật: `npm run check:ui` (cần mạng). Để chạy ví dụ Playwright, mở [hướng dẫn chạy bài đầu tiên](code/playwright-tests/README.md).
Giữ PDF phát hành hiện tại nếu chỉ cập nhật HTML.

## 1. Mục tiêu & đối tượng độc giả

- Dạy automation testing bằng Playwright từ cơ bản đến nâng cao.
- Mỗi chương có ví dụ code mẫu, và code đó được lưu trên repo (chạy được, không phải snippet rời rạc).
- Xuất bản dạng "release" — chất lượng đủ để công bố công khai kèm code kèm theo.
- Định dạng phát hành: **HTML** trước (ưu tiên, cập nhật liên tục), **PDF** và **EPUB** sau — chỉ
  build khi toàn bộ nội dung đã hoàn thiện & review.
- Đối tượng: đã biết lập trình JavaScript cơ bản, **chưa có** (hoặc rất ít) kiến thức về
  QA/kiểm thử phần mềm — không giả định biết trước Selenium/Cypress hay framework test nào khác.

## 2. Nguyên tắc biên soạn (mỗi chương)

1. `## Mục tiêu học`: đọc xong làm được gì.
2. `## Câu chuyện: ...`: tình huống ngắn với nhân vật hư cấu (Hà, Dũng, Phúc, chị Mai, chị Ngân).
3. Khái niệm/lý thuyết nền, giải thích ngắn gọn, có sơ đồ (Mermaid) nếu cần.
4. Ví dụ/code mẫu từng bước, giải thích tại sao — không chỉ liệt kê code. Ví dụ hoàn chỉnh nằm trong
   `code/`, chạy được trực tiếp.
5. `## Góc chuyên sâu: ...`: cơ chế bên dưới, giới hạn, bẫy hay gặp.
6. `## Bài tập`, rồi `## Lời giải tham khảo` (trên web được gập lại). Lời giải dài lấy từ file chạy được
   bằng `{{code:code/duong/dan.ts}}`, đặt riêng một dòng.
7. `## Lỗi thường gặp` + cách khắc phục.
8. `## Tóm tắt & tiếp theo`.

Khi nội dung cũ không còn đúng, thêm ghi chú `> **Đính chính.**` thay vì âm thầm sửa. `npm test` báo lỗi nếu
một chương thiếu câu chuyện, góc chuyên sâu, bài tập hoặc lời giải.

Ghi chú: các chương thuần khái niệm (Phần I–II, chưa động tới Playwright) dùng artifact QA thật
(test case, test plan...) làm "ví dụ mẫu" thay cho code lập trình — xem Chương 1 làm mẫu.

Code mẫu Playwright (từ Phần IV trở đi) dùng TypeScript (mặc định của Playwright Test), có ghi
chú tương đương JavaScript khi cần. Một demo app xuyên suốt sách (giới thiệu ở Chương 9) được
dùng làm đối tượng test cho toàn bộ code mẫu từ Phần III trở đi.

## 3. Cấu trúc thư mục

```
playwright_book/
├── book/                      # Nội dung sách (Markdown), 1 file/chương + manifest.json (mục lục)
│   ├── manifest.json
│   ├── part1-qa-fundamentals/    # Chương 1-3
│   ├── part2-qa-roles/           # Chương 4-6
│   ├── part3-setup/              # Chương 7-9
│   ├── part4-playwright-basics/  # Chương 10-19
│   ├── part5-playwright-advanced/# Chương 20-26
│   ├── part6-ai-mcp/             # Chương 27-30
│   └── part7-appendix/           # Phụ lục A-C
├── code/                      # Ví dụ/code mẫu
│   ├── ch01-sdlc/, ch02-.../ ... ch06-.../   # Phần I-II: mỗi chương 1 thư mục độc lập
│   ├── playwright-tests/      # Phần IV-VI: MỘT project Playwright chung, xây dần qua chương
│   │                           # (tests/chXX-*.spec.ts) — xem lý do trong README của nó
│   ├── demo-app/               # Web app mẫu (từ Chương 9), tests/ ở trên chạy nhằm vào đây
│   ├── component-testing/      # Chương 25: project React riêng biệt, minh hoạ component testing
│   ├── mcp-basics/              # Chương 27: MCP server/client tối giản, chạy được thật
│   └── playwright-mcp-demo/     # Chương 28: điều khiển demo-app qua @playwright/mcp thật
├── tools/                     # render.js (dùng chung), build.js (web), build-pdf.js (in), reader.js (trình đọc),
│                               # book.css + print.css + fonts/, book.test.js, check-ui.js
├── dist/                      # HTML đã build (`npm run build` để sinh lại) + PDF đã phát hành (giữ nguyên)
└── README.md                  # File kế hoạch này
```

Quy ước: mỗi chương gồm 1 file nội dung trong `book/<part>/chXX-slug.md` + (khi áp dụng) 1 thư
mục ví dụ/code trong `code/chXX-slug/`, có README riêng hướng dẫn dùng.

## 4. Mục lục sách

### Phần I — Nền tảng QA trong SDLC
1. ✅ SDLC là gì? Vị trí của kiểm thử (Testing) trong vòng đời phát triển phần mềm — [`book/part1-qa-fundamentals/ch01-sdlc.md`](book/part1-qa-fundamentals/ch01-sdlc.md) · ví dụ: [`code/ch01-sdlc/`](code/ch01-sdlc/)
2. ✅ Các loại kiểm thử: tầng, kỹ thuật, mục đích và bằng chứng nghiệm thu — [`book/part1-qa-fundamentals/ch02-loai-kiem-thu.md`](book/part1-qa-fundamentals/ch02-loai-kiem-thu.md) · ví dụ: [`code/ch02-loai-kiem-thu/`](code/ch02-loai-kiem-thu/)
3. ✅ Test case, test plan, bug report — những khái niệm cơ bản mọi QA cần biết — [`book/part1-qa-fundamentals/ch03-test-case-plan-bug.md`](book/part1-qa-fundamentals/ch03-test-case-plan-bug.md) · ví dụ: [`code/ch03-test-case-plan-bug/`](code/ch03-test-case-plan-bug/)

### Phần II — Vai trò QA & Automation QA
4. ✅ PQA (Product QA), FQA (Functional QA), TQA (Test/Technical QA) — phân biệt & trách nhiệm — [`book/part2-qa-roles/ch04-pqa-fqa-tqa.md`](book/part2-qa-roles/ch04-pqa-fqa-tqa.md) · ví dụ: [`code/ch04-pqa-fqa-tqa/`](code/ch04-pqa-fqa-tqa/)
5. ✅ Automation QA là gì? Khi nào nên tự động hoá, khi nào không — [`book/part2-qa-roles/ch05-automation-qa-la-gi.md`](book/part2-qa-roles/ch05-automation-qa-la-gi.md) · ví dụ: [`code/ch05-automation-qa-la-gi/`](code/ch05-automation-qa-la-gi/)
6. ✅ Kỹ năng & tư duy cần có của một Automation QA Engineer — [`book/part2-qa-roles/ch06-ky-nang-automation-qa.md`](book/part2-qa-roles/ch06-ky-nang-automation-qa.md) · ví dụ: [`code/ch06-ky-nang-automation-qa/`](code/ch06-ky-nang-automation-qa/)

### Phần III — Cài đặt môi trường
7. ✅ Cài đặt Node.js, quản lý package (npm/pnpm), VS Code & extension hữu ích — [`book/part3-setup/ch07-cai-dat-nodejs.md`](book/part3-setup/ch07-cai-dat-nodejs.md)
8. ✅ Khởi tạo project Playwright (`npm init playwright@latest`), cấu trúc thư mục project — [`book/part3-setup/ch08-khoi-tao-project-playwright.md`](book/part3-setup/ch08-khoi-tao-project-playwright.md) · project: [`code/playwright-tests/`](code/playwright-tests/)
9. ✅ Giới thiệu demo app dùng xuyên suốt sách — [`book/part3-setup/ch09-demo-app.md`](book/part3-setup/ch09-demo-app.md) · app: [`code/demo-app/`](code/demo-app/)

### Phần IV — Playwright cơ bản
10. ✅ Playwright là gì? Kiến trúc, so sánh nhanh với Selenium/Cypress — [`book/part4-playwright-basics/ch10-playwright-la-gi.md`](book/part4-playwright-basics/ch10-playwright-la-gi.md)
11. ✅ Test đầu tiên: Locators, Actions, Assertions — [`book/part4-playwright-basics/ch11-locators-actions-assertions.md`](book/part4-playwright-basics/ch11-locators-actions-assertions.md) · code: [`code/playwright-tests/tests/ch11-login-test-cases.spec.ts`](code/playwright-tests/tests/ch11-login-test-cases.spec.ts)
12. ✅ Cấu trúc test: `test`, `describe`, hooks (`beforeEach`/`afterEach`) — [`book/part4-playwright-basics/ch12-cau-truc-test.md`](book/part4-playwright-basics/ch12-cau-truc-test.md) · code: [`code/playwright-tests/tests/ch12-cau-truc-test.spec.ts`](code/playwright-tests/tests/ch12-cau-truc-test.spec.ts)
13. ✅ Làm việc với form, input, dropdown, upload file — [`book/part4-playwright-basics/ch13-form-input-upload.md`](book/part4-playwright-basics/ch13-form-input-upload.md) · code: [`code/playwright-tests/tests/ch13-form-input-upload.spec.ts`](code/playwright-tests/tests/ch13-form-input-upload.spec.ts)
14. ✅ Auto-waiting, xử lý bất đồng bộ, network — [`book/part4-playwright-basics/ch14-auto-waiting-network.md`](book/part4-playwright-basics/ch14-auto-waiting-network.md) · code: [`code/playwright-tests/tests/ch14-auto-waiting-network.spec.ts`](code/playwright-tests/tests/ch14-auto-waiting-network.spec.ts)
15. ✅ Page Object Model (POM) — tổ chức code test dễ bảo trì — [`book/part4-playwright-basics/ch15-page-object-model.md`](book/part4-playwright-basics/ch15-page-object-model.md) · code: [`code/playwright-tests/pages/`](code/playwright-tests/pages/)
16. ✅ Fixtures cơ bản, tái sử dụng logic test — [`book/part4-playwright-basics/ch16-fixtures-co-ban.md`](book/part4-playwright-basics/ch16-fixtures-co-ban.md) · code: [`code/playwright-tests/fixtures.ts`](code/playwright-tests/fixtures.ts)
17. ✅ Debug: Trace Viewer, UI Mode, `--debug`, codegen — [`book/part4-playwright-basics/ch17-debug-trace-viewer.md`](book/part4-playwright-basics/ch17-debug-trace-viewer.md)
18. ✅ Reporting: HTML reporter, tích hợp Allure — [`book/part4-playwright-basics/ch18-reporting.md`](book/part4-playwright-basics/ch18-reporting.md)
19. ✅ CI/CD: chạy Playwright trên GitHub Actions — [`book/part4-playwright-basics/ch19-cicd-github-actions.md`](book/part4-playwright-basics/ch19-cicd-github-actions.md) · workflow: [`.github/workflows/playwright.yml`](.github/workflows/playwright.yml)

### Phần V — Playwright nâng cao
20. ✅ API testing với `request` context (kết hợp UI + API test) — [`book/part5-playwright-advanced/ch20-api-testing.md`](book/part5-playwright-advanced/ch20-api-testing.md) · code: [`code/playwright-tests/tests/ch20-api-testing.spec.ts`](code/playwright-tests/tests/ch20-api-testing.spec.ts)
21. ✅ Visual testing / so sánh screenshot — [`book/part5-playwright-advanced/ch21-visual-testing.md`](book/part5-playwright-advanced/ch21-visual-testing.md) · code: [`code/playwright-tests/tests/ch21-visual-testing.spec.ts`](code/playwright-tests/tests/ch21-visual-testing.spec.ts)
22. ✅ Authentication & storage state (test app có đăng nhập) — [`book/part5-playwright-advanced/ch22-auth-storage-state.md`](book/part5-playwright-advanced/ch22-auth-storage-state.md) · code: [`code/playwright-tests/global-setup.ts`](code/playwright-tests/global-setup.ts)
23. ✅ Chạy song song, sharding, tối ưu tốc độ test suite — [`book/part5-playwright-advanced/ch23-song-song-sharding.md`](book/part5-playwright-advanced/ch23-song-song-sharding.md) · code: [`code/playwright-tests/tests/ch23-song-song-sharding.spec.ts`](code/playwright-tests/tests/ch23-song-song-sharding.spec.ts)
24. ✅ Cross-browser testing & mobile emulation — [`book/part5-playwright-advanced/ch24-cross-browser-mobile.md`](book/part5-playwright-advanced/ch24-cross-browser-mobile.md) · code: [`code/playwright-tests/tests/ch24-cross-browser-mobile.spec.ts`](code/playwright-tests/tests/ch24-cross-browser-mobile.spec.ts)
25. ✅ Component testing với Playwright — [`book/part5-playwright-advanced/ch25-component-testing.md`](book/part5-playwright-advanced/ch25-component-testing.md) · code: [`code/component-testing/`](code/component-testing/)
26. ✅ Custom fixtures nâng cao, viết plugin/reporter riêng — [`book/part5-playwright-advanced/ch26-custom-fixtures-nang-cao.md`](book/part5-playwright-advanced/ch26-custom-fixtures-nang-cao.md) · code: [`code/playwright-tests/tools/simple-reporter.js`](code/playwright-tests/tools/simple-reporter.js)

### Phần VI — Nâng cao: AI + MCP / Browser Automation
27. ✅ Model Context Protocol (MCP) là gì, vì sao liên quan đến automation test — [`book/part6-ai-mcp/ch27-mcp-la-gi.md`](book/part6-ai-mcp/ch27-mcp-la-gi.md) · code: [`code/mcp-basics/`](code/mcp-basics/)
28. ✅ Playwright MCP server — để AI agent điều khiển trình duyệt — [`book/part6-ai-mcp/ch28-playwright-mcp-server.md`](book/part6-ai-mcp/ch28-playwright-mcp-server.md) · code: [`code/playwright-mcp-demo/`](code/playwright-mcp-demo/)
29. ✅ Kết hợp AI sinh test case, self-healing test khi UI thay đổi — [`book/part6-ai-mcp/ch29-ai-sinh-test-case.md`](book/part6-ai-mcp/ch29-ai-sinh-test-case.md) · code: [`code/playwright-tests/utils/resilient-locate.ts`](code/playwright-tests/utils/resilient-locate.ts)
30. ✅ Case study thực tế: xây pipeline test bán tự động với AI + Playwright — [`book/part6-ai-mcp/ch30-case-study.md`](book/part6-ai-mcp/ch30-case-study.md) · code: [`code/playwright-tests/tests/ch30-case-study.spec.ts`](code/playwright-tests/tests/ch30-case-study.spec.ts)

### Phụ lục
- A. ✅ Best practices & checklist automation test — [`book/part7-appendix/appendix-a-best-practices.md`](book/part7-appendix/appendix-a-best-practices.md)
- B. ✅ Các lỗi thường gặp và cách xử lý (troubleshooting) — [`book/part7-appendix/appendix-b-loi-thuong-gap.md`](book/part7-appendix/appendix-b-loi-thuong-gap.md)
- C. ✅ Tài liệu tham khảo & cộng đồng — [`book/part7-appendix/appendix-c-tai-lieu-tham-khao.md`](book/part7-appendix/appendix-c-tai-lieu-tham-khao.md)

## 5. Pipeline xuất bản (HTML → PDF → EPUB)

**Đã chốt và hoạt động cho HTML**: script Node.js tự viết (`tools/build.js`, dùng `markdown-it`),
bố cục và trình đọc lấy từ sách Rust (`rust_book`) — thay vì Quarto/Honkit/Pandoc, để có toàn quyền
tuỳ biến hiển thị và tái sử dụng đúng pipeline đã kiểm chứng. Trang web có mục lục, tìm kiếm không cần gõ
dấu, ba màu nền, cỡ chữ, thanh tiến độ và "Đọc tiếp". Font nằm trong repo; highlight.js và Mermaid tải từ CDN.

- `npm run build` đọc `book/manifest.json` + từng file `book/<part>/chXX-*.md`, sinh HTML đầy đủ
  và `search.json` vào `dist/`. Đường dẫn chương (`partN-.../chNN-....html`) không được đổi. Thiếu file
  chương hoặc file code được chèn thì build dừng, bản `dist/` đang có vẫn còn.
- **Đã chốt và hoạt động cho PDF**: `npm run build:pdf` (`tools/build-pdf.js`, dùng chung
  `render.js` với bản web) gộp toàn bộ 33 chương thành một trang HTML dài (bìa + mục lục + phần chia phần +
  từng chương ngắt trang), dùng Puppeteer render Mermaid/highlight.js rồi in ra
  `release/automation-testing-voi-playwright.pdf` (không commit) — không cần Pandoc/LaTeX.
  `npm run build:all` chạy cả hai bước HTML + PDF. PDF đã phát hành trong `dist/` được giữ nguyên.
- **Phát hành tự động**: merge vào `main` thì `pages.yml` build, test rồi đưa HTML lên GitHub Pages.
  Chỉ khi đẩy tag phiên bản (`v1.1.0`...) thì `release-pdf.yml` mới dựng PDF và đính vào GitHub Release.
- **EPUB**: chưa làm — theo đúng thứ tự ưu tiên đã chốt (HTML → PDF → EPUB), để làm sau.

