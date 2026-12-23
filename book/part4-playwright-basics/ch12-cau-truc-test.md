# Chương 12: Cấu trúc test — `test`, `describe`, hooks (`beforeEach`/`afterEach`)

## Mục tiêu học

- Nhóm các test liên quan bằng `test.describe`.
- Dùng đúng 4 loại hook: `beforeAll`, `afterAll`, `beforeEach`, `afterEach` — biết loại nào chạy
  khi nào.
- Chia nhỏ một test dài thành các bước có tên bằng `test.step`.

> Code mẫu: `code/playwright-tests/tests/ch12-cau-truc-test.spec.ts` — 3 test cho khu vực sau đăng
> nhập (Dashboard, Đơn hàng, Đăng xuất), tổ chức bằng `describe` + đủ 4 loại hook.

## Câu chuyện: sáu dòng chép đi chép lại

File test của Hà dài 180 dòng, trong đó sáu dòng đăng nhập xuất hiện mười lần. Khi Phúc đổi nhãn "Mật khẩu", Hà sửa chín chỗ và sót chỗ thứ mười.

Cô chuyển cả sáu dòng vào `beforeAll` cho gọn, chạy một lần cho mọi test. Test đầu xanh, các test sau đỏ hết: trang trống trơn, chưa đăng nhập.

"Mỗi test có một cửa sổ ẩn danh riêng," chị Ngân giải thích. "Em đăng nhập ở cửa sổ này thì cửa sổ kia không biết." Từ đó Hà thôi hỏi "đặt ở đâu cho ngắn", mà hỏi "đoạn này cần chạy **khi nào**". Chương này trả lời câu hỏi ấy cho bốn loại hook.

## 12.1. `test.describe` — nhóm các test liên quan

```ts
test.describe("Khu vực sau đăng nhập (Dashboard & Đơn hàng)", () => {
  test("hiển thị đúng tên người dùng trên Dashboard", async ({ page }) => { /* ... */ });
  test("điều hướng sang trang Đơn hàng", async ({ page }) => { /* ... */ });
});
```

`describe` không bắt buộc — Chương 11 vẫn viết được 10 test mà không cần nó. Nhưng khi nhiều test
**dùng chung một điều kiện tiền đề** (ở đây: "đã đăng nhập"), gom chúng vào một `describe` cho phép
dùng chung hook `beforeEach`, tránh lặp lại code đăng nhập ở từng test (đúng tinh thần "Sửa 4",
Chương 6: tách logic dùng chung).

## 12.2. Bốn loại hook — chạy khi nào?

```mermaid
flowchart TD
    BA["beforeAll<br/>(1 lần, trước describe)"] --> BE1
    subgraph T1[" "]
        BE1["beforeEach"] --> Test1["test 1"] --> AE1["afterEach"]
    end
    subgraph T2[" "]
        BE2["beforeEach"] --> Test2["test 2"] --> AE2["afterEach"]
    end
    AE1 --> BE2
    AE2 --> AA["afterAll<br/>(1 lần, sau describe)"]
```

| Hook | Chạy khi nào | Dùng để làm gì |
|---|---|---|
| `beforeAll` | Đúng 1 lần, trước test đầu tiên trong `describe` | Log, thiết lập tài nguyên dùng chung (hiếm dùng để chuẩn bị dữ liệu — xem cảnh báo dưới) |
| `beforeEach` | Trước **mỗi** test | Đưa mỗi test về cùng điều kiện xuất phát (ở đây: đăng nhập sẵn) |
| `afterEach` | Sau **mỗi** test | Dọn dẹp, log kết quả, chụp ảnh khi fail (Chương 17) |
| `afterAll` | Đúng 1 lần, sau test cuối cùng | Log tổng kết, đóng tài nguyên dùng chung |

**Cảnh báo quan trọng:** *không* dùng `beforeAll` để chuẩn bị dữ liệu mà từng test sẽ **thay đổi**.
Vì `beforeAll` chỉ chạy 1 lần, nếu test đầu tiên làm thay đổi dữ liệu đó (ví dụ đổi mật khẩu), các
test sau sẽ nhận dữ liệu đã bị thay đổi — vi phạm nguyên tắc "test độc lập" (Vấn đề 5, Chương 6).
Đây là lý do `code/playwright-tests/tests/ch12-cau-truc-test.spec.ts` dùng `beforeEach` (không phải
`beforeAll`) để đăng nhập lại **từ đầu, sạch sẽ** cho từng test — dù có hơi chậm hơn (đăng nhập lại
mỗi lần) nhưng an toàn hơn nhiều.

## 12.3. `afterEach` với `testInfo` — biết test vừa pass hay fail

```ts
test.afterEach(async ({}, testInfo) => {
  if (testInfo.status !== testInfo.expectedStatus) {
    console.log(`Test "${testInfo.title}" FAILED — xem trace để debug (Chương 17)`);
  }
});
```

`testInfo` là tham số thứ hai mọi hook/test đều nhận được, chứa thông tin về test đang chạy:
`title`, `status` (kết quả thực tế), `expectedStatus` (thường là `"passed"`, trừ khi dùng
`test.fail()`). So sánh hai giá trị này là cách chuẩn để biết "test này có đang fail không" bên
trong hook — nền tảng cho kỹ thuật tự động lưu ảnh chụp khi fail ở Chương 17.

## 12.4. `test.step` — chia nhỏ test dài thành các bước có tên

```ts
test("điều hướng sang trang Đơn hàng", async ({ page }) => {
  await test.step("Click vào link Đơn hàng", async () => {
    await page.getByRole("link", { name: "Đơn hàng" }).click();
  });
  await test.step("Xác nhận đã ở trang Đơn hàng", async () => {
    await expect(page).toHaveURL("/orders");
    await expect(page.locator("#orders-empty")).toBeVisible();
  });
});
```

`test.step` không thay đổi hành vi chạy test — nhưng khi xem báo cáo HTML hoặc Trace Viewer
(Chương 17-18), mỗi bước hiện ra như một dòng riêng, có tên rõ ràng, giúp xác định **chính xác
bước nào fail** trong một test dài, thay vì phải đọc lại toàn bộ code test để đoán.

## Góc chuyên sâu: thứ tự hook và điều xảy ra khi test đỏ

Với hook ở cả cấp file lẫn trong `describe`, thứ tự luôn là từ ngoài vào trong, rồi từ trong ra ngoài:

```
beforeAll (file) → beforeAll (describe)
  beforeEach (file) → beforeEach (describe) → TEST → afterEach (describe) → afterEach (file)
afterAll (describe) → afterAll (file)
```

Ba điều ít được nói tới:

**`beforeAll` không hẳn chỉ chạy một lần.** Nó chạy một lần **cho mỗi worker**. Khi một test đỏ, Playwright bỏ worker đó và mở worker mới cho các test còn lại, nên `beforeAll` chạy lại. Với `fullyParallel: true`, các test trong cùng nhóm có thể nằm ở nhiều worker. Vì vậy `beforeAll` phải chạy lại được mà không hỏng gì.

**`afterEach` vẫn chạy khi test đỏ**, kể cả khi hết giờ. Đó là chỗ an toàn để dọn dữ liệu. Tuy vậy, dọn ở `beforeEach` chắc chắn hơn: nếu máy tắt giữa chừng, lần chạy sau vẫn bắt đầu sạch. Demo app của sách reset ở `beforeEach` vì lý do này.

**`describe.serial` là lựa chọn cuối cùng.** Nó buộc các test chạy nối tiếp và bỏ qua phần còn lại khi một test đỏ. Nếu bạn cần nó, thường đó là một test dài bị cắt ra; hãy gộp lại và dùng `test.step`.

## Bài tập

1. Chạy `npm test` trong `code/playwright-tests/`, xác nhận cả 17 test (Chương 8, 9, 11, 12) pass,
   quan sát 2 dòng log `beforeAll`/`afterAll` xuất hiện đúng 1 lần mỗi dòng trong toàn bộ output.
2. Trong `ch12-cau-truc-test.spec.ts`, thử đổi `beforeEach` thành `beforeAll` (chỉ đăng nhập 1 lần
   cho cả 3 test), chạy lại `npm test` — quan sát điều gì xảy ra (gợi ý: mỗi test dùng `page` mới
   do Playwright tự tạo — session đăng nhập có được giữ qua các `page` khác nhau không?).
3. Thêm một `test.step` thứ ba vào test "đăng xuất quay lại trang đăng nhập" để tách rõ bước "click
   Đăng xuất" và bước "xác nhận URL" như ví dụ ở mục 12.4.
4. Viết một `describe` mới, gom 3 test TC-04/05/06 (validation) từ `ch11-login-test-cases.spec.ts`
   vào, dùng `beforeEach` chung để `page.goto("/login")` (vốn đang lặp lại ở từng test đó).

## Lời giải tham khảo

**Bài 1.** `npm test -- ch08 ch09 ch11 ch12` cho 17 test pass. Mỗi dòng "Bắt đầu nhóm test" và "Kết thúc nhóm test" xuất hiện một lần.

**Bài 2.** Chỉ đổi tên hook thì Playwright báo lỗi ngay, vì `page` là fixture theo từng test và không dùng được trong `beforeAll`:

```
Error: "context" and "page" fixtures are not supported in "beforeAll" since they are created on a per-test basis.
```

Nếu tự tạo page bằng `browser.newPage()` trong `beforeAll` thì đăng nhập được, nhưng `page` của từng test vẫn thuộc context khác, không có cookie, nên test đỏ. Muốn dùng lại phiên đăng nhập, hãy lưu storage state (Chương 22).

**Bài 3.** Tách thành hai bước có tên:

```ts
test("đăng xuất quay lại trang đăng nhập", async ({ page }) => {
  await test.step("Click Đăng xuất", async () => {
    await page.getByRole("link", { name: "Đăng xuất" }).click();
  });
  await test.step("Xác nhận đã về trang đăng nhập", async () => {
    await expect(page).toHaveURL("/login");
  });
});
```

**Bài 4.** File chạy được trong repo:

{{code:code/playwright-tests/solutions/ch12-describe-validation.spec.ts}}

Cả ba test dừng ở phía trình duyệt, không gửi request nào tới server, nên không cần reset dữ liệu.

## Lỗi thường gặp

- **Dùng `beforeAll` để chuẩn bị dữ liệu bị test sau đó thay đổi**: gây phụ thuộc thứ tự chạy giữa
  các test — xem cảnh báo ở mục 12.2.
- **Lồng quá nhiều `describe` không cần thiết**: làm code khó đọc hơn thay vì dễ hơn — chỉ nhóm khi
  các test thực sự dùng chung tiền đề/hook, không nhóm chỉ vì "cùng chủ đề" mà tiền đề khác nhau.
- **Quên rằng mỗi test có `page` (và toàn bộ browser context) riêng biệt**: trạng thái đăng nhập
  không tự động "giữ lại" giữa các test dù nằm cùng `describe`, trừ khi dùng kỹ thuật storage state
  (Chương 22) — đây chính là lý do bài tập 2 ở trên cho ra kết quả bất ngờ.

## Tóm tắt & tiếp theo

- `test.describe` nhóm các test dùng chung tiền đề, cho phép dùng chung hook.
- 4 loại hook: `beforeAll`/`afterAll` (1 lần), `beforeEach`/`afterEach` (mỗi test) — chọn đúng loại
  tuỳ dữ liệu có bị test làm thay đổi hay không.
- `test.step` chia nhỏ test dài thành các bước có tên, giúp đọc báo cáo/trace dễ hơn nhiều.

Chương 13 áp dụng toàn bộ kiến thức locators/actions/assertions/cấu trúc test vào một nhóm thao tác
UI phức tạp hơn: form với nhiều loại input, dropdown, và upload file.
