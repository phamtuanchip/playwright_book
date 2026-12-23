# Bàn giao: đồng bộ bố cục với sách Rust

Nhánh `docs/qa-taxonomy`, tiếp sau `548dd2d`. Chưa push, chưa merge, chưa gắn tag.

## Đã có

- 30 chương và 3 phụ lục theo khuôn sách Rust: câu chuyện, góc chuyên sâu, bài tập, lời giải.
  Nội dung cũ chỉ được thêm vào, không dòng nào bị xoá. Chỗ sai có ghi chú "Đính chính".
- Trình đọc của sách Rust: tìm kiếm không dấu, ba màu nền, cỡ chữ, tiến độ, đọc tiếp.
- Đường dẫn chương, PDF đã phát hành và ba workflow giữ nguyên.

## Còn thiếu

1. **`my_books` không có publisher dùng chung.** Repo đó hiện là ứng dụng FastAPI sinh truyện bằng AI. Phần dùng
   chung được chép từ `rust_book` (`tools/build.js`, `templates/`) và chỉnh cho repo này. Sửa bên Rust sẽ không
   tự sang đây. Muốn dùng chung thật thì cần tách một package riêng.
2. **`npm run typecheck` chưa chạy** cho `code/playwright-tests` vì lệnh cần được duyệt. Các file lời giải đã chạy
   được, nhưng Playwright không kiểm kiểu. CI sẽ chạy bước này.
3. **highlight.js và Mermaid vẫn tải từ CDN**, vì `npm install` cần được duyệt. Mất mạng thì chữ và code vẫn đọc
   được, sơ đồ hiện dạng văn bản. Sách Rust dựng sẵn cả hai.
4. **PDF mới chưa được xem bằng mắt.** `npm run build:pdf` chạy xong, 218 trang, nhưng máy thiếu công cụ hiển thị.
   PDF trong `dist/` vẫn là bản cũ, chưa có câu chuyện và lời giải; bản mới ra khi gắn tag.
5. **Chưa có so với sách Rust:** trang mở đầu từng phần và hình minh hoạ SVG vẽ riêng. Sách này dùng Mermaid.
6. Các đoạn YAML và Docker trong lời giải Chương 19 và 21 là gợi ý, chưa chạy trên CI.

## Kiểm lại

```bash
npm run build && npm test && npm run check:ui
cd code/playwright-tests && npm run typecheck && npm test   # 82 test
```
