# playwright-tests — Bộ test dùng xuyên suốt Phần IV–VI

Đây **không phải** code mẫu riêng của một chương — đây là **một project Playwright thật, duy
nhất**, được xây dần qua các chương (Chương 8 trở đi), chạy test nhằm vào `../demo-app/` (giới
thiệu ở Chương 9). Mỗi chương thêm file test mới vào `tests/`, đặt tên `chXX-*.spec.ts` để bạn biết
file nào tương ứng chương nào.

## Cài đặt (một lần)

Bắt đầu tại root repo đã clone, dùng Node.js 24 LTS để khớp CI:

```bash
cd code/demo-app
npm ci
cd ../playwright-tests
npm ci
npx playwright install chromium
npx playwright test tests/ch08-smoke.spec.ts --project=chromium
```

Bài smoke xác nhận một trình duyệt chạy được. Nó không truy cập website ngoài, nhưng cấu hình chung vẫn tự mở demo app cục bộ và chạy global setup. Muốn chạy toàn bộ project bên dưới, trước hết cài cả ba engine: `npx playwright install chromium firefox webkit`. Xem [cách cài phụ thuộc hệ thống](https://playwright.dev/docs/browsers#install-system-dependencies) nếu Linux báo thiếu thư viện.

## Chạy test

```bash
npm test              # chạy toàn bộ test, chế độ headless
npm run test:headed   # chạy có hiển thị trình duyệt
npm run test:ui       # mở Playwright UI Mode (Chương 17)
npm run report        # xem báo cáo HTML sau khi chạy
npm run typecheck     # kiểm tra type TypeScript toàn project, không build gì (đã xác nhận: strict mode, 0 lỗi)
```

## File nào ứng với chương nào

| File | Chương |
|---|---|
| `tests/ch08-smoke.spec.ts` | 8 — khởi tạo project, xác nhận cài đặt |
| `tests/ch09-demo-app-smoke.spec.ts` | 9 — giới thiệu demo app |
| `tests/ch11-login-test-cases.spec.ts` | 11 — tự động hoá đầy đủ TC-01→TC-10 (Chương 1) bằng locators/actions/assertions |
| `tests/ch12-cau-truc-test.spec.ts` | 12 — `test.describe`, 4 loại hook, `test.step` |
| `tests/ch13-form-input-upload.spec.ts` | 13 — text/textarea/select/checkbox/upload file (trang `/profile`) |
| `tests/ch14-auto-waiting-network.spec.ts` | 14 — auto-waiting với mạng chậm, `waitForResponse`, giả lập lỗi server bằng `page.route` |
| `pages/LoginPage.ts`, `pages/ProfilePage.ts` + `tests/ch15-page-object-model.spec.ts` | 15 — Page Object Model, viết lại TC-01/TC-02 qua POM |
| `fixtures.ts` + `tests/ch16-fixtures-co-ban.spec.ts` | 16 — custom fixture `loggedInPage` (setup + teardown quanh `use()`) |
| `tests/ch20-api-testing.spec.ts` | 20 — API test thuần qua `request`, và kỹ thuật `page.request` để đăng nhập nhanh trước khi test UI |
| `tests/ch21-visual-testing.spec.ts` | 21 — `toHaveScreenshot()`; bị `test.skip` trên CI vì baseline tạo trên Windows (xem README này, mục dưới) |
| `global-setup.ts` + `tests/ch22-auth-storage-state.spec.ts` | 22 — storage state (`storageState.json`) + endpoint seed `/api/test/seed-failed-attempts` cho TC-07 |
| `tests/ch23-song-song-sharding.spec.ts` | 23 — chạy song song AN TOÀN (mỗi worker 1 tài khoản riêng qua `/api/test/create-user`), kiểm chứng thật với `--workers=4` |
| `tests/ch24-cross-browser-mobile.spec.ts` | 24 — chạy trên 4 project (chromium/firefox/webkit/mobile-chrome), khai báo trong `playwright.config.ts` |
| `code/component-testing/` (project riêng) | 25 — component testing với `@playwright/experimental-ct-react` |
| `fixtures.ts` (fixture `workerAccount`, `isolatedLoggedInPage`) + `tests/ch26-custom-fixtures-nang-cao.spec.ts` + `tools/simple-reporter.js` | 26 — fixture worker-scoped + custom reporter |
| `utils/resilient-locate.ts` + `tests/ch29-self-healing.spec.ts` | 29 — self-healing locator (thử nhiều chiến lược theo thứ tự) |
| `pages/ForgotPasswordPage.ts` + `tests/ch30-case-study.spec.ts` | 30 — case study: tự động hoá đầy đủ tính năng "Quên mật khẩu" mới thêm vào demo-app |
| `solutions/*.spec.ts` | Lời giải bài tập Chương 12–16, 20, 23, 24, 29 (project `solutions`, 19 test) |

`npm test` chạy tổng cộng 82 test: 63 test của các chương và 19 test lời giải. Chỉ chạy lời giải:
`npx playwright test --project=solutions`.

## Vì sao một project chung, không phải mỗi chương một project riêng?

Từ Chương 9 trở đi, tất cả test đều nhằm vào **cùng một demo app**, và các kỹ thuật học được ở
chương trước (Page Object Model — Chương 15, fixtures — Chương 16...) được **tái sử dụng và mở
rộng** ở chương sau — đúng với cách một project Playwright thật vận hành trong công việc thực tế.
Tách mỗi chương thành một project riêng sẽ buộc phải copy lại `playwright.config.ts` và các page
object nhiều lần, không phản ánh đúng thực tế.

## Ghi chú: vì sao test visual (Chương 21) bị bỏ qua trên CI?

Ảnh baseline trong `tests/ch21-visual-testing.spec.ts-snapshots/` được tạo trên máy Windows viết
sách này — tên file có hậu tố `-win32`. CI (`.github/workflows/playwright.yml`, Chương 19) chạy
trên `ubuntu-latest` — ảnh chụp màn hình render khác nhau giữa hệ điều hành (font, anti-aliasing),
nên baseline Windows sẽ luôn không khớp trên Linux. `ch21-visual-testing.spec.ts` tự `test.skip`
khi `process.env.CI` được đặt, để không làm CI đỏ giả. Cách khắc phục đúng trong thực tế: tạo
baseline bằng Docker image chính thức của Playwright (cùng OS với CI), không tạo trên máy dev.

## Ghi chú: vì sao `workers: 1` (chạy tuần tự) từ Chương 11?

Nhiều test dùng chung một tài khoản (`demo@example.com`) trên một server demo app — chạy song song
gây đụng độ trạng thái (ví dụ TC-07 đang đếm số lần đăng nhập sai thì bị test khác reset xen vào).
Xem giải thích đầy đủ ở Chương 11, mục 11.5. Chương 23 sẽ giải quyết đúng cách để bật lại song song.
