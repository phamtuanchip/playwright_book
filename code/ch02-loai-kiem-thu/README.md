# Ví dụ Chương 2 — Unit test vs Integration test

Module nghiệp vụ nhỏ (`cart.js`: tính tiền giỏ hàng) minh hoạ sự khác biệt giữa unit test và
integration test, dùng thuần Node.js (`node:assert`), không cần cài framework nào — chạy được
ngay cả trước khi tới Chương 7 (cài đặt môi trường).

## Chạy thử

```bash
node unit-test.js
node integration-test.js
```

## Các file

- `cart.js` — 4 hàm: `calculateSubtotal`, `applyDiscount`, `formatCurrencyVND` (từng hàm độc
  lập), và `calculateTotal` (gọi phối hợp cả 3 hàm trên).
- `unit-test.js` — mỗi test chỉ gọi **một** hàm, cô lập hoàn toàn.
- `integration-test.js` — test `calculateTotal()`, xác minh 3 hàm **ăn khớp khi ghép lại**.

## Vì sao có cả hai vẫn cần thiết?

Thử tự tay gây lỗi ở chỗ ghép: trong hàm `calculateTotal()` của `cart.js`, đổi
`formatCurrencyVND(afterDiscount)` thành `formatCurrencyVND(subtotal)` (quên dùng giá đã giảm).

- `node unit-test.js` vẫn báo `5/5 passed`: từng hàm riêng lẻ không đổi.
- `node integration-test.js` báo `1/2 passed`: test có giảm giá nhận `400.000 đ` thay vì
  `360.000 đ`. Test không giảm giá vẫn pass vì hai giá trị bằng nhau.

Unit test nhanh và dễ chỉ ra lỗi, nhưng **không đảm bảo các phần được ghép đúng**. Nhớ hoàn tác
`cart.js` khi thử xong.
