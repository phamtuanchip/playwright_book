# Chương 8: Khởi tạo project Playwright, cấu trúc thư mục project

## Mục tiêu học

- Khởi tạo được một project Playwright mới từ đầu.
- Giải thích được vai trò của từng file mà quá trình khởi tạo sinh ra.
- Chạy được test đầu tiên và đọc hiểu output.

> Code mẫu: `code/playwright-tests/` — project Playwright **thật, chạy được ngay bây giờ**, sẽ
> được xây dần qua toàn bộ Phần IV–VI của sách (đọc `README.md` trong đó để hiểu vì sao đây là
> MỘT project chung, không tách riêng theo từng chương như Phần I–II).

## Câu chuyện: test đầu tiên nên nhàm chán

Hà háo hức muốn viết ngay test đăng nhập. Chị Ngân ngăn lại: "Viết một test chắc chắn pass trước đã."

Hà thấy phí thời gian, nhưng vẫn làm: mở một trang, kiểm tra tiêu đề. Test đỏ. Không phải vì test sai, mà vì cô chưa tải trình duyệt cho Playwright. Nếu bắt đầu bằng test đăng nhập 30 dòng, cô đã đi tìm lỗi trong 30 dòng đó.

Test đầu tiên không kiểm tra sản phẩm. Nó kiểm tra **đồ nghề**. Khi nó xanh, mọi lỗi sau này là lỗi của thứ bạn vừa viết thêm.

## 8.1. Khởi tạo project

Cách nhanh nhất để bắt đầu một project Playwright mới:

```bash
npm init playwright@latest
```

Lệnh này hỏi vài câu (TypeScript hay JavaScript, thư mục test tên gì, có thêm GitHub Actions
workflow không, có cài luôn browser không) rồi tự cài `@playwright/test` và sinh ra cấu trúc project.
`code/playwright-tests/` trong repo đã được dựng sẵn tương đương với lựa chọn: **TypeScript**, thư
mục test tên `tests/`, cài Chromium.

Nếu muốn tự làm từng bước (thay vì dùng wizard), tương đương với:

```bash
npm init -y
npm install -D @playwright/test
npx playwright install chromium
```

## 8.2. Giải phẫu cấu trúc project

```
playwright-tests/
├── package.json           # khai báo dependency (@playwright/test) + npm scripts
├── playwright.config.ts   # cấu hình trung tâm: thư mục test, browser nào, retry, reporter...
├── tests/                 # nơi chứa các file test (*.spec.ts)
│   └── ch08-smoke.spec.ts
├── tsconfig.json          # bật type-check TypeScript strict mode cho editor + `npm run typecheck`
├── .gitignore             # loại report/kết quả test tự sinh ra khỏi git
├── .editorconfig          # thống nhất style editor (đã học ở Chương 7)
└── .prettierrc            # cấu hình format code (đã học ở Chương 7)
```

**Ghi chú (bổ sung sau khi rà soát lại toàn sách):** `tsconfig.json` không bắt buộc để `npm test`
chạy được — Playwright Test tự biên dịch TypeScript nội bộ, không cần `tsc`. Nhưng thiếu nó, editor
(VS Code) sẽ không biết `process`, `__dirname`, `path`... thuộc Node.js, gây gạch đỏ giả (false
positive) khi mở file trong `playwright-tests/`. Thêm `tsconfig.json` (kèm `@types/node`) và script
`npm run typecheck` (dùng `tsc --noEmit`, chỉ kiểm tra type, không build ra file gì) giải quyết
đúng vấn đề này — đã xác nhận toàn bộ code trong `playwright-tests/` type-check sạch ở
**`strict: true`**, kể cả sau khi thêm tới Chương 30.

### `playwright.config.ts` — trung tâm điều khiển

Đây là cấu hình minh họa cho project mới do bạn tạo, **không phải** file cuối cùng trong repo sách. Bản repo chạy tuần tự cho các bài chia sẻ tài khoản demo, sau đó Chương 23 mới mô tả cách tách dữ liệu để chạy song song.

```ts
export default defineConfig({
  testDir: "./tests",          // Playwright tìm file test.spec.ts trong thư mục này
  fullyParallel: true,         // các file test chạy song song để nhanh hơn
  forbidOnly: !!process.env.CI,// chặn commit sót lại test.only() khi chạy trên CI
  retries: process.env.CI ? 2 : 0, // tự chạy lại test fail 2 lần trên CI (giảm ảnh hưởng flaky)
  reporter: "html",            // sinh báo cáo HTML sau khi chạy — xem Chương 18

  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
});
```

Mỗi dòng cấu hình ở trên sẽ được giải thích sâu hơn khi tới chương liên quan (retry và CI ở Chương
19, reporter ở Chương 18, nhiều `projects` cho cross-browser ở Chương 24). Ở Chương 8, chỉ cần
hiểu: **file này là nơi tập trung mọi cấu hình chạy test**, thay vì rải trong từng file test.

### `tests/` — nơi viết test

Playwright Test tự động tìm mọi file khớp pattern `*.spec.ts` (hoặc `.test.ts`) trong `testDir` và
chạy chúng — không cần khai báo thủ công file nào cần chạy.

## 8.3. Chạy test đầu tiên

Bạn chỉ cần trả lời một câu hỏi: **máy có mở được Chromium và nhìn thấy một tiêu đề không?** Dùng đúng một file để lỗi browser không bị lẫn với lỗi login hoặc visual snapshot.

**Nếu theo repo sách:** mở terminal tại root repo đã clone. Bộ cấu hình cuối có `webServer` và global setup dùng demo app của Chương 9, kể cả khi chỉ lọc bài smoke. Cài cả hai gói trước:

```bash
cd code/demo-app
npm ci
cd ../playwright-tests
npm ci
npx playwright install chromium
npx playwright test tests/ch08-smoke.spec.ts --project=chromium
```

Kết quả cần thấy là **1 passed**; thời gian phụ thuộc máy. Nếu cài trên Linux và gặp thông báo thiếu thư viện hệ thống, xem [hướng dẫn browser chính thức](https://playwright.dev/docs/browsers#install-system-dependencies). Để chạy **toàn bộ** bộ test sau Chương 24, cài thêm Firefox và WebKit: `npx playwright install chromium firefox webkit`.

**Nếu dùng project tự tạo ở mục 8.1:** lưu test bên dưới thành `tests/ch08-smoke.spec.ts` rồi chạy cùng lệnh lọc. Ví dụ này chỉ dùng HTML nội tuyến, không cần demo app hay website bên ngoài.

Nội dung `tests/ch08-smoke.spec.ts` — test đơn giản nhất có thể, chỉ để xác nhận cài đặt thành
công, chưa dùng tới demo app (sẽ có ở Chương 9):

```ts
import { test, expect } from "@playwright/test";

test("Playwright đã cài đặt và chạy được", async ({ page }) => {
  await page.setContent('<main><h1>Xin chào Playwright</h1></main>');
  await expect(page.getByRole("heading", { name: "Xin chào Playwright" })).toBeVisible();
});
```

Xem báo cáo HTML chi tiết (ảnh chụp, timeline...) bằng:

```bash
npm run report
```

## Góc chuyên sâu: Playwright tìm test như thế nào?

Khi bạn gõ `npx playwright test`, trước khi mở trình duyệt nào, Playwright đi qua mấy bước:

1. **Đọc config** ở thư mục hiện tại. Chạy lệnh sai thư mục thì không thấy config, và mọi thiết lập như `baseURL` đều mất.
2. **Tìm file** trong `testDir`, mặc định khớp tên `*.spec.ts` hoặc `*.test.ts` (và các đuôi JavaScript tương ứng). Đặt tên `login.ts` thì file không được chạy, cũng không có cảnh báo.
3. **Nạp file** để biết có những test nào. Code nằm *ngoài* `test(...)` chạy ngay ở bước này, vì vậy đừng gọi mạng hay tạo dữ liệu ở đầu file.
4. **Chia test cho worker.** Mỗi worker là một tiến trình Node riêng và nạp lại file, nên biến toàn cục không chia sẻ được giữa các worker.

`npx playwright test --list` dừng sau bước 3: in danh sách mà không chạy. Đây là cách nhanh nhất để trả lời "sao test của tôi không chạy?".

Tham số sau lệnh là **biểu thức chính quy so với đường dẫn**, không phải tên file chính xác. `npx playwright test ch1` sẽ chạy cả ch11, ch12, ch13.

## Bài tập

1. Chạy `npm test` trong `code/playwright-tests/`, xác nhận thấy `1 passed`.
2. Chạy `npm run test:headed` — quan sát trình duyệt Chromium mở lên thật và chạy test.
3. Chạy `npm run report`, mở báo cáo HTML, tìm phần hiển thị thời gian chạy của test.
4. Mở `playwright.config.ts`, thử đổi `testDir` thành `"./tests-khac"` (thư mục không tồn tại),
   chạy lại `npm test` — quan sát thông báo lỗi, rồi đổi lại như cũ.

## Lời giải tham khảo

> **Đính chính.** Repo hiện chứa test của cả sách, nên `npm test` chạy tất cả chứ không phải `1 passed`. Muốn thấy đúng một test, chạy riêng file của chương này như dưới đây. File đó giờ dựng trang nhỏ ngay trong test, không truy cập playwright.dev, nên chạy được cả khi mất mạng.

**Bài 1.**

```bash
npm test -- ch08
```

Một test pass. Từ Chương 26, repo dùng thêm reporter tự viết, nên dòng kết quả là `[SimpleReporter] Xong: passed` thay cho `1 passed`.

**Bài 2.** Cửa sổ Chromium mở lên rồi đóng rất nhanh. Muốn nhìn kịp, dùng `npm run test:ui` hoặc `npm run test:debug` (Chương 17), đừng thêm lệnh chờ vào test.

**Bài 3.** Thời gian nằm bên phải tên mỗi test ở trang danh sách. Bấm vào test để thấy thời gian của từng bước.

**Bài 4.** Playwright báo `No tests found` và kết thúc với mã lỗi 1. Mã lỗi đó quan trọng: nhờ nó, CI sẽ đỏ khi ai đó đổi nhầm đường dẫn, thay vì báo xanh cho một bộ test rỗng.

## Lỗi thường gặp

- **Chạy `npx playwright test` từ sai thư mục**: Playwright Test tìm `playwright.config.ts` ở thư
  mục hiện tại — phải `cd` vào đúng `code/playwright-tests/` trước khi chạy.
- **Quên chạy `npx playwright install`**: `npm install` chỉ cài package Node.js
  (`@playwright/test`), **không tự động cài browser** — thiếu bước này sẽ báo lỗi "Executable
  doesn't exist" khi chạy test.
- **Nhầm `test.only()` còn sót lại trong code**: khiến Playwright chỉ chạy đúng 1 test đó, bỏ qua
  toàn bộ test khác mà không có lỗi nào — đây là lý do `forbidOnly: !!process.env.CI` được đặt sẵn
  trong config để chặn việc này lọt lên CI.

## Tóm tắt & tiếp theo

- `npm init playwright@latest` (hoặc cài thủ công `@playwright/test` + browser) khởi tạo project.
- `playwright.config.ts` là trung tâm cấu hình; `tests/*.spec.ts` là nơi viết test.
- `code/playwright-tests/` trong repo là project **thật, sẽ dùng xuyên suốt** đến hết sách.

Chương 9 xây dựng demo app — mục tiêu để các test từ Chương 10 trở đi có một ứng dụng thật để
nhằm vào, thay vì phải test một trang web bên ngoài như `ch08-smoke.spec.ts` vừa làm.
