---
name: viet-sach-playwright
description: Viết và rà sách Playwright tiếng Việt trong repo này; dựng HTML, kiểm ví dụ Playwright/QA, rà Node.js, locator, browser, CI và MCP.
---

# Viết và rà sách Playwright

1. Đọc chương trước/sau, `book/manifest.json`, README và test tương ứng. Giữ độc giả mới học QA dù đã biết JavaScript. Mở bằng một tình huống rõ: ai làm gì, điều gì phải xảy ra, và chúng ta quan sát nó thế nào.
2. Viết tiếng Việt tự nhiên, thuật ngữ Anh có giải thích khi xuất hiện. Thay danh sách tính năng dài bằng vòng thử ngắn: chạy một test, đọc thông báo lỗi, sửa một thứ, chạy lại. Phân biệt cấu hình rút gọn dùng để dạy và cấu hình thật của repo.
3. Lệnh phải ghi thư mục, dependencies/lockfile, browser cần cài và output mong đợi. Dùng tài liệu [Playwright](https://playwright.dev/docs/intro) và [lịch hỗ trợ Node.js](https://nodejs.org/en/about/previous-releases) cho thông tin theo thời gian; ghi ngày kiểm. Không đổi đại phiên bản Node/framework nếu chỉ sửa hướng dẫn.
4. Bài thực hành chạy trên demo cục bộ hoặc fixture nội tuyến. Không đưa tài khoản thật, cookie, token, endpoint production hoặc hướng dẫn vượt kiểm soát vào chương. Chỉ test hệ thống có quyền; dạy dùng web-first assertions và locator theo hướng người dùng, không đặt sleep cố định để che test không ổn định.
5. Chạy `npm run build && npm test` ở root và `npm run typecheck` trong `code/playwright-tests`. Chạy file đúng chương với browser đã cài. Phân biệt test không có browser, chromium hệ thống, browser chính thức khóa theo Playwright, cross-browser, và snapshot theo hệ điều hành. `--list`, typecheck hoặc skip không phải runtime pass.
6. Mỗi chương giữ đủ khuôn trong README mục 2 (câu chuyện, góc chuyên sâu, bài tập, lời giải). Lời giải bằng code phải chạy thật rồi mới chèn bằng `{{code:...}}`. Đổi CSS, `reader.js` hoặc `render.js` thì chạy thêm `npm run check:ui` và xem ảnh.
7. Tái tạo `dist/` HTML của các chương đổi vì workflow Pages đọc từ đó. Không đưa screenshot, báo cáo test, storage state hay PDF mới vào commit biên tập ngoài phạm vi. Ghi chính xác build nào thực chạy và thiếu gì.
