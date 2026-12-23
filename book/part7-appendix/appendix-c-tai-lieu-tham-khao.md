# Phụ lục C: Tài liệu tham khảo & cộng đồng

## Câu chuyện: câu trả lời đúng của ba năm trước

Hà tìm được một câu trả lời có 200 lượt tán thành, chép vào, và test chạy. Hai tuần sau, Dũng review và hỏi vì sao cô dùng `page.$()`. Vì câu trả lời ấy viết từ mấy năm trước, khi locator còn chưa ra đời.

Từ đó cô có một thói quen: xem ngày của câu trả lời, rồi đối chiếu với tài liệu chính thức. Nguồn tham khảo tốt không phải nguồn trả lời nhanh nhất, mà là nguồn bạn kiểm chứng được. Phụ lục này xếp theo thứ tự ấy: tài liệu chính thức trước, cộng đồng sau.

## Tài liệu chính thức

| Công cụ | Tài liệu |
|---|---|
| Playwright | playwright.dev — tài liệu chính, luôn cập nhật theo phiên bản mới nhất |
| Playwright Test API reference | playwright.dev/docs/api/class-test — tra cứu mọi fixture, matcher |
| `@playwright/mcp` | github.com/microsoft/playwright-mcp — Playwright MCP server chính thức (Chương 28) |
| Model Context Protocol | modelcontextprotocol.io — đặc tả giao thức MCP, SDK chính thức (Chương 27) |
| Allure Report | allurereport.org — tài liệu Allure CLI, tích hợp với nhiều framework (Chương 18) |
| Express | expressjs.com — framework dùng cho `demo-app` trong sách |

## Từ cuốn sách này

Toàn bộ code mẫu trong sách nằm ở `code/` — mỗi thư mục có `README.md` riêng, giải thích cách chạy
và vai trò từng file:

- `code/ch01-sdlc/`, `ch02-.../` … `ch06-.../` — ví dụ Phần I-II (test case, ROI calculator, POM
  đối chiếu tốt/xấu).
- `code/demo-app/` — web app mẫu dùng xuyên suốt Phần IV-VI.
- `code/playwright-tests/` — project Playwright chính, 30 chương test tích lũy.
- `code/component-testing/` — ví dụ component testing (Chương 25).
- `code/mcp-basics/`, `code/playwright-mcp-demo/` — ví dụ MCP (Chương 27-29).

## Cộng đồng & nơi hỏi đáp

- **Playwright Discord** — cộng đồng chính thức, phản hồi nhanh cho câu hỏi kỹ thuật.
- **GitHub Discussions** của `microsoft/playwright` — tìm kiếm vấn đề đã có người gặp trước.
- **Stack Overflow**, tag `playwright` — lượng câu hỏi/đáp lớn, nhiều tình huống thực tế.

## Gợi ý học tiếp sau khi đọc xong sách

1. **Đọc changelog Playwright** mỗi khi có phiên bản mới — framework cập nhật khá nhanh, API mới
   (như `browser_snapshot`-style tooling ở Chương 28) xuất hiện đều đặn.
2. **Thử áp dụng lên một dự án thật** của bạn — chuyển toàn bộ demo-app trong sách thành nền tảng
   để thực hành trên ứng dụng thực tế bạn đang làm việc.
3. **Tìm hiểu sâu hơn về Docker cho visual testing** (đã nhắc ở Chương 21) — cần thiết khi triển
   khai visual testing thật trong CI đa hệ điều hành.
4. **Theo dõi sự phát triển của MCP** — giao thức còn mới, nhiều tool/agent hỗ trợ đang được thêm
   liên tục; kiến thức nền tảng ở Phần VI sẽ giúp bạn thích nghi nhanh với thay đổi.

## Góc chuyên sâu: đọc tài liệu theo phiên bản

Playwright ra bản mới khá đều, nên một trang tài liệu có thể nói về tính năng mà bản bạn đang cài chưa có.

- Xem bản đang cài: `npx playwright --version`.
- Trên playwright.dev có mục chọn phiên bản; trong trang API, mỗi hàm ghi "Added in: v1.xx".
- Trước khi nâng cấp, đọc trang Release notes, tìm phần thay đổi không tương thích.
- Nâng cấp ở một nhánh riêng: đổi phiên bản, cài lại trình duyệt, chạy cả bộ test, rồi mới merge. Test hình ảnh có thể đỏ vì trình duyệt mới vẽ chữ hơi khác.

Dấu hiệu một bài viết đã cũ: dùng `page.$()`, `page.waitForSelector()` ở khắp nơi, hoặc `waitForNavigation()` sau mỗi cú bấm. Cách hiện nay là locator và `expect` tự thử lại.

## Bài tập

1. Tìm trong tài liệu chính thức xem hàm `getByRole` có từ phiên bản nào.
2. Chọn một câu trả lời trên Stack Overflow về Playwright và đánh giá: còn dùng được không, vì sao?

## Lời giải tham khảo

**Bài 1.** Mở trang API của `Page` hoặc `Locator`, tìm `getByRole`: "Added in: v1.27". Nghĩa là mọi ví dụ viết trước bản đó đều không thể dùng cách tìm này, dù ngày nay nó là lựa chọn đầu tiên.

**Bài 2.** Ba câu để tự hỏi: ngày trả lời là khi nào; có dùng hàm mà tài liệu hiện ghi là không khuyến khích không; người trả lời có giải thích **vì sao** hay chỉ đưa code. Câu trả lời cũ vẫn có giá trị nếu phần giải thích còn đúng, bạn chỉ cần viết lại bằng API hiện tại.

## Lời kết

Cảm ơn bạn đã theo hết 30 chương. Cuốn sách này được viết với một nguyên tắc xuyên suốt: **mọi
ví dụ đều chạy được thật**, không có đoạn code minh hoạ nào chỉ tồn tại trên giấy. Hy vọng cách
tiếp cận đó giúp bạn tự tin áp dụng automation testing vào công việc thực tế — không chỉ hiểu lý
thuyết, mà biết chính xác nó hoạt động (và đôi khi thất bại) ra sao trong thực tế.
