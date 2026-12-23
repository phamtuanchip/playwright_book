# Chương 2: Các loại kiểm thử — tầng, kỹ thuật, mục đích và bằng chứng nghiệm thu

## Mục tiêu học

- Phân loại một test theo ba câu hỏi: ở **tầng** nào, bằng **kỹ thuật** gì, nhằm **mục đích** gì.
- Phân biệt các cặp hay nhầm: E2E và UAT, API và integration, retest và regression, quét bảo mật
  và pentest.
- Với mỗi loại test, nêu được căn cứ, điều kiện chuẩn bị, cách làm, kết quả mong đợi, bằng chứng
  và người ký nhận.
- Chạy được unit test và integration test bằng code thật.
- Biết Playwright phù hợp với loại test nào, và loại nào cần công cụ khác.

> Code mẫu: `code/ch02-loai-kiem-thu/` — module tính tiền giỏ hàng, có unit test và integration
> test chạy bằng `node`, không cần cài thêm gì.

## Câu chuyện: "Test rồi" nghĩa là gì?

Chiều thứ năm, tổng tiền trên đơn hàng bị sai. Dũng nói phần của anh đã test rồi. Phúc, người viết giao diện, cũng nói đã test rồi. Hà mở kết quả của cả hai ra xem, và cả hai đều nói thật.

Dũng có unit test cho từng hàm: cộng tiền, giảm giá, định dạng số. Phúc đã bấm thử nút Đặt hàng và thấy đơn được tạo. Lỗi nằm ở đúng chỗ không ai nhìn: hàm ghép các bước lại truyền nhầm số tiền chưa giảm.

Chị Ngân, trưởng nhóm QA, viết lên bảng một câu: "Đừng hỏi đã test chưa. Hỏi: test ở tầng nào, để tìm loại lỗi nào, và bằng chứng đâu?" Chương này là câu trả lời đầy đủ cho câu hỏi đó, và bài tập 2 cho bạn tự tay tạo ra đúng lỗi trên.

## 2.1. Một tình huống, nhiều loại test

Một cửa hàng online giả lập có chức năng **đặt hàng**. Khách mua 2 áo giá 150.000 đ và 1 mũ giá
100.000 đ, nhập mã giảm 10%. Hệ thống phải tính ra **360.000 đ**, tạo một đơn và trừ tồn kho.

"Test chức năng này" có thể là gọi hàm tính tiền, gửi request tới API, bấm nút trên trình duyệt,
hoặc mời chủ cửa hàng dùng thử. Chúng không loại trừ nhau. Hãy hỏi ba câu:

1. **Tầng nào?** Một hàm, vài phần ghép lại, cả hệ thống, hay việc nghiệm thu?
2. **Kỹ thuật, bề mặt nào?** Qua API hay UI? Tay hay tự động? Có nhìn vào code không?
3. **Mục đích gì?** Kiểm chức năng, kiểm lại lỗi vừa sửa, đo tải, hay tìm lỗ hổng?

Một test có thể mang nhiều nhãn. Ví dụ: "test tự động, qua API, ở tầng integration, thuộc bộ
regression".

> Cửa hàng này chỉ là ví dụ trên giấy; mọi số liệu đều giả lập. Demo app của sách (Chương 9) không
> có chức năng đặt hàng.

### Sáu câu hỏi cho mọi loại test

| Câu hỏi | Ý nghĩa |
|---|---|
| **Căn cứ** (test basis) | Dựa vào đâu để biết phải kiểm gì: code, OpenAPI, tiêu chí nghiệm thu (AC), SLO... |
| **Chuẩn bị** (prerequisites) | Bản build, môi trường, dữ liệu, tài khoản, mock |
| **Cách làm** | Các bước hoặc kỹ thuật thực hiện |
| **Đúng khi** (test oracle) | Kết quả mong đợi, đủ rõ để hai người cùng kết luận giống nhau |
| **Bằng chứng** | Log, report, ảnh, số đo để người khác kiểm lại |
| **Đạt và ký nhận** (exit criteria) | Điều kiện dừng và người chịu trách nhiệm xác nhận |

Thiếu căn cứ thì không biết thế nào là đúng. Thiếu bằng chứng thì chữ "đã test" không kiểm lại được.
Người ký nhận trong các bảng dưới là gợi ý; mỗi đội cần ghi rõ trong test plan (Chương 3).

## 2.2. Bảng tra nhanh

| Loại | Kiểm cái gì | Ví dụ đặt hàng | Ai làm | Khi nào |
|---|---|---|---|---|
| Unit | Một hàm, một module | Giảm 10% của 400.000 đ | Dev | Mỗi commit, CI |
| Component (UI) | Một thành phần giao diện | Ô mã giảm giá báo lỗi | Dev frontend | Mỗi PR |
| Integration | Các phần ghép với nhau | API ghi đơn vào DB | Dev, QA | CI |
| Contract | Hai bên giữ đúng giao ước | Web và API cùng hiểu `total` là số | Dev hai bên | CI |
| System | Cả hệ thống theo yêu cầu | Đặt, hủy, hoàn kho | QA | Staging |
| E2E | Một luồng xuyên hệ thống | Từ giỏ hàng tới email xác nhận | QA, dev | CI, staging |
| UAT | Có dùng được cho nghiệp vụ không | Chủ cửa hàng xử lý một ngày bán giả lập | Người dùng nghiệp vụ | UAT, trước release |
| Smoke | Bản build có đáng test tiếp không | Mở trang, đặt được một đơn | Tự động hoặc QA | Sau mỗi lần deploy |
| Regression | Phần cũ có bị hỏng không | Đơn không mã vẫn tính đúng | Chủ yếu tự động | PR, hằng đêm |
| Performance | Tốc độ, sức chịu tải | Nhiều người đặt cùng lúc | Dev, QA hiệu năng, SRE | Staging đủ giống production |
| Security | Lỗ hổng, quyền truy cập | Khách A không xem được đơn của B | Dev, QA, chuyên gia bảo mật | CI và theo đợt |
| Accessibility | Người khuyết tật dùng được không | Đặt hàng chỉ bằng bàn phím | Dev, QA, người dùng | PR và trước release |
| Recovery | Khôi phục sau sự cố | Phục hồi bảng đơn từ backup | SRE, DBA | Diễn tập định kỳ |

## 2.3. Theo tầng: từ một hàm tới nghiệm thu

Đây là trục trả lời "phạm vi lớn tới đâu".

### Unit và component

**Unit test** kiểm phần nhỏ nhất có thể tách riêng, thường là một hàm. Nó không gọi database, mạng
hay trình duyệt thật.

```js
// cart.js — hàm cần test (rút gọn)
function applyDiscount(subtotal, discountPercent) {
  return subtotal - (subtotal * discountPercent) / 100;
}

// unit test: chỉ gọi MỘT hàm này
assert.strictEqual(applyDiscount(200000, 10), 180000);
```

| | Unit backend | Unit frontend | Component (UI) |
|---|---|---|---|
| **Căn cứ** | Quy tắc tính tiền, chữ ký hàm, code | Quy tắc định dạng, validate, state | Thiết kế UI, props, các trạng thái |
| **Chuẩn bị** | Hàm tách được; mock đồng hồ, DB | Hàm hoặc hook tách khỏi trang | Component build được; mock API |
| **Cách làm** | Giá trị thường, biên, lỗi: 0%, 100%, 150% | Truyền input, so output | Render riêng, thao tác, đổi props |
| **Đúng khi** | Giá trị trả về hoặc lỗi khớp quy tắc | Chuỗi, state khớp quy tắc | Nội dung, trạng thái và sự kiện đúng |
| **Bằng chứng** | Log CI, báo cáo coverage | Log CI, báo cáo coverage | Report, ảnh khi fail |
| **Đạt và ký nhận** | 100% test pass, nhánh rủi ro đã phủ; reviewer duyệt PR | Như unit backend | Đủ trạng thái đã thống nhất; reviewer frontend duyệt |

**Coi chừng thuật ngữ:** ISTQB dùng "component testing" gần như đồng nghĩa với unit testing. Trong
giới frontend, "component test" thường là render một thành phần giao diện, như ở
[Chương 25](https://phamtuanchip.github.io/playwright_book/part5-playwright-advanced/ch25-component-testing.html).
Khi họp, hãy hỏi lại người nói đang theo nghĩa nào.

### Integration, system và acceptance (UAT)

**Integration test** tìm lỗi ở chỗ ghép: gọi sai hàm, sai kiểu dữ liệu, sai câu truy vấn, quên
transaction.

```js
// calculateTotal() gọi calculateSubtotal + applyDiscount + formatCurrencyVND
// test này xác minh ba hàm nối với nhau đúng
assert.strictEqual(calculateTotal(items, 10), "360.000 đ");
```

Đây là integration ở phạm vi rất hẹp, ngay trong một tiến trình. Trong dự án thật, từ này thường chỉ
việc ghép API với database, hàng đợi hoặc dịch vụ khác.

| | Integration (API/DB) | System | Acceptance / UAT |
|---|---|---|---|
| **Căn cứ** | Thiết kế, schema, giao ước giữa các phần | PRD, AC, yêu cầu phi chức năng | AC nghiệp vụ, quy trình làm việc, vai trò |
| **Chuẩn bị** | DB test hoặc emulator, migration, seed; mock cổng thanh toán | Bản build đầy đủ trên staging, tài khoản từng vai trò | Bản đã qua system test, dữ liệu giống thật đã ẩn danh, người dùng nghiệp vụ |
| **Cách làm** | Gọi qua chỗ ghép, đọc lại DB, thử lỗi giữa chừng | Chạy test case theo yêu cầu, cả luồng lỗi | Người dùng tự làm công việc của họ theo kịch bản |
| **Đúng khi** | Dữ liệu nhất quán; lỗi thì rollback | Hành vi khớp yêu cầu | Hoàn thành được việc, đúng AC |
| **Bằng chứng** | Log CI, trạng thái DB trước và sau | Test report, bug report | Biên bản UAT, danh sách tồn đọng |
| **Đạt và ký nhận** | Các chỗ ghép rủi ro đều pass; dev lead | Không còn lỗi chặn; QA lead | Đạt AC, tồn đọng được chấp nhận; **chủ nghiệp vụ ký** |

"Full UAT" thường là quy ước nội bộ: nghiệm thu mọi nghiệp vụ với mọi vai trò. Dù "full", nó
**không thay** cho regression, security hay performance test. Có thể dùng automation để chuẩn bị dữ
liệu hoặc chạy lại kịch bản, nhưng script pass không thay được chữ ký của người chịu trách nhiệm
nghiệp vụ.

### E2E là phạm vi luồng, không phải "test qua UI"

**E2E (end-to-end)** đi hết một luồng qua các phần của hệ thống. Luồng thường bắt đầu từ trình duyệt,
nhưng cũng có thể bắt đầu từ API hoặc một tác vụ chạy nền. Ví dụ: gửi đơn qua API đối tác, rồi kiểm
kho và email xác nhận.

```ts
// Playwright E2E test — sẽ học chi tiết từ Chương 11.
await page.goto("/login");
await page.getByLabel("Email").fill("demo@example.com");
await page.getByLabel("Mật khẩu").fill("Password123!");
await page.getByRole("button", { name: "Đăng nhập" }).click();
await expect(page).toHaveURL("/dashboard");
```

Đoạn này hiện thực hoá TC-01 ở Chương 1, chạy trên demo app cục bộ.

- **Căn cứ:** user journey và AC của luồng.
- **Chuẩn bị:** hệ thống đã deploy, user test riêng, dữ liệu seed; dịch vụ ngoài dùng sandbox.
- **Cách làm:** đi từ điểm đầu tới điểm cuối, kiểm cả kết quả ở phía sau.
- **Đúng khi:** người dùng thấy kết quả đúng và dữ liệu cuối luồng đúng.
- **Bằng chứng:** HTML report, trace, ảnh khi fail.
- **Đạt và ký nhận:** các luồng quan trọng pass, test flaky đã có người xử lý; QA lead.

| Hay nhầm | Khác nhau ở đâu |
|---|---|
| E2E và UAT | E2E hỏi "luồng có chạy thông không?". UAT hỏi "nghiệp vụ có chấp nhận không?" |
| API và integration | API là **bề mặt** để gọi. Integration là **tầng**. API test có thể mock hết phía sau; integration test có thể không gọi API nào |
| UI và E2E | Test UI với API giả không đi hết hệ thống, nên chưa phải E2E đầy đủ |

## 2.4. Theo bề mặt và kỹ thuật

### API, UI và contract

| | API | UI | Contract |
|---|---|---|---|
| **Căn cứ** | OpenAPI, quy tắc quyền và mã lỗi | Thiết kế, user journey, AC | Giao ước giữa bên gọi và bên cung cấp |
| **Chuẩn bị** | URL test, token của user test, payload | Trình duyệt, user test, dữ liệu seed | File giao ước có phiên bản, hai bên cùng dùng |
| **Cách làm** | Gửi payload đúng, thiếu, sai quyền, gửi trùng | Thao tác như người dùng | Kiểm từng bên với giao ước, không cần chạy cả hai cùng lúc |
| **Đúng khi** | Mã trạng thái, body, quyền đúng đặc tả | Người dùng thấy đúng nội dung, trạng thái | Request, response hai bên đều hợp giao ước |
| **Bằng chứng** | Request/response đã che token | Report, trace, ảnh | Kết quả đối chiếu theo phiên bản |
| **Đạt và ký nhận** | Endpoint trong phạm vi pass; dev lead hoặc QA | Luồng ưu tiên pass; QA | Không có thay đổi phá vỡ; chủ API và bên gọi |

Contract test pass chỉ nói rằng hai bên "nói cùng ngôn ngữ". Nó không chứng minh tổng tiền tính đúng.

### Manual, automation và exploratory

| Tiêu chí | Manual | Automation |
|---|---|---|
| Chạy lại | Tốn công người mỗi lần | Tốn ít công hơn, nhưng vẫn có chi phí máy, bảo trì và đọc kết quả |
| Chi phí ban đầu | Thấp | Cao hơn: viết test, dựng dữ liệu, CI |
| Hợp với | Thăm dò, đánh giá UX, việc hiếm khi lặp lại | Kiểm tra ổn định, lặp nhiều lần |
| Độ ổn định | Phụ thuộc người làm | Lặp lại đúng các bước, nhưng có thể **flaky** (lúc pass lúc fail) do dữ liệu, thời gian, môi trường |
| Lỗi giao diện tinh tế | Người dễ nhận ra | Chỉ thấy điều đã được viết để kiểm; visual testing giúp thêm ([Chương 21](https://phamtuanchip.github.io/playwright_book/part5-playwright-advanced/ch21-visual-testing.html)) |

Hai cách bổ trợ nhau. Cách chọn việc để tự động hoá nằm ở Chương 5.

| | Manual theo kịch bản | Automation | Exploratory |
|---|---|---|---|
| **Căn cứ** | Test case, AC | Test case ổn định, có kết quả rõ | Mục tiêu phiên (charter), rủi ro, lỗi cũ |
| **Chuẩn bị** | Build, dữ liệu, người hiểu nghiệp vụ | Thêm: code test, CI, dữ liệu tự reset | Build, giới hạn thời gian, công cụ ghi chú |
| **Cách làm** | Làm từng bước, ghi kết quả | Máy chạy bước và assertion | Vừa học, vừa nghĩ test, vừa thử |
| **Đúng khi** | Khớp kết quả mong đợi | Assertion pass | So với yêu cầu, sản phẩm tương tự, kỳ vọng hợp lý |
| **Bằng chứng** | Bảng pass/fail, ảnh | Report, log, trace | Ghi chú phiên, bug, câu hỏi mở |
| **Đạt và ký nhận** | Chạy hết case đã chọn; QA | Pass, không giấu lỗi bằng retry; chủ bộ test | Hết thời gian, đã trả lời charter; QA lead |

Exploratory không phải "bấm lung tung". Một charter tốt: "Trong 45 phút, thử mã giảm giá khi giỏ
hàng thay đổi, tìm cách làm sai tổng tiền".

### Black-box và white-box

| | Black-box | White-box |
|---|---|---|
| **Căn cứ** | Yêu cầu, đặc tả bên ngoài | Code, nhánh, kiến trúc |
| **Chuẩn bị** | Bản chạy được, đặc tả | Quyền đọc code, công cụ coverage |
| **Cách làm** | Phân vùng tương đương, giá trị biên, bảng quyết định | Thiết kế test cho từng câu lệnh, từng nhánh |
| **Đúng khi** | Output khớp đặc tả | Output vẫn phải khớp đặc tả; coverage chỉ cho biết phần nào **đã chạy** |
| **Bằng chứng** | Bảng case và kết quả | Báo cáo coverage |
| **Đạt và ký nhận** | Phủ các nhóm và biên đã chọn; QA | Đạt mức đội đặt ra, đã xem nhánh bỏ sót; dev lead |

Ví dụ: đặc tả ghi "giảm từ 0 đến 100%". Black-box chọn -1, 0, 100, 101. White-box mở code và kiểm
nhánh `throw` đã được chạy.

## 2.5. Theo mục đích: chức năng và thay đổi

**Functional testing** hỏi "hệ thống làm đúng việc không?". Nó có mặt ở mọi tầng.

| | Functional | Smoke | Sanity |
|---|---|---|---|
| **Căn cứ** | Yêu cầu, AC, quy tắc | Vài luồng sống còn | Phần vừa thay đổi |
| **Chuẩn bị** | Theo tầng đang test | Build vừa deploy, một user test | Build mới, ghi chú thay đổi |
| **Cách làm** | Luồng đúng, luồng lỗi, biên, quyền | Kiểm nhanh, rộng, nông | Kiểm nhanh, hẹp, quanh chỗ sửa |
| **Đúng khi** | Kết quả khớp yêu cầu | App mở, đăng nhập và đặt được đơn thử | Phần sửa chạy hợp lý |
| **Bằng chứng** | Test report gắn mã yêu cầu | Log deploy, report ngắn | Ghi chú kèm mã build |
| **Đạt và ký nhận** | AC trong phạm vi pass; QA | Pass hết mới test tiếp; fail thì chặn hoặc rollback; người trực release | Đủ tin để test sâu; QA |

Nhiều nơi dùng "smoke" và "sanity" như nhau. Sách tách ra để dễ học; quan trọng là đội bạn thống nhất
một nghĩa.

| | Confirmation (retest) | Regression |
|---|---|---|
| **Câu hỏi** | Lỗi này đã hết chưa? | Việc sửa có làm hỏng chỗ khác không? |
| **Căn cứ** | Bug report và bước tái hiện | Bộ test đang có, phân tích ảnh hưởng |
| **Chuẩn bị** | Build có bản sửa, đúng dữ liệu gây lỗi | Build mới, dữ liệu reset |
| **Cách làm** | Lặp lại đúng bước đã fail | Chạy lại test cho phần **không định đổi** |
| **Đúng khi** | Kết quả đúng thay cho kết quả lỗi | Hành vi cũ giữ nguyên |
| **Bằng chứng** | Ảnh, log trước và sau, mã build | Report so với lần chạy trước |
| **Đạt và ký nhận** | Hết lỗi; người báo lỗi hoặc QA đóng bug | Không có lỗi mới chưa đánh giá; QA lead |

Regression là **mục đích sử dụng**, không phải một tầng: unit, API hay E2E test đều có thể nằm trong
**regression suite**. Vì phải chạy lại nhiều lần, đây là nơi automation có lợi rõ nhất (Chương 19).

## 2.6. Theo mục đích: chất lượng phi chức năng

**Non-functional testing** hỏi "hệ thống làm việc đó tốt tới mức nào?".

### Performance: load, stress, soak

| | Load | Stress | Soak |
|---|---|---|---|
| **Căn cứ** | SLO, tải mục tiêu, traffic profile | Giới hạn thiết kế, tải vượt đỉnh | SLO khi chạy dài, lỗi rò rỉ từng gặp |
| **Chuẩn bị** | Môi trường riêng gần giống production, dữ liệu đủ lớn, giám sát | Như load, thêm điều kiện dừng | Như load, giữ môi trường nhiều giờ |
| **Cách làm** | Tăng dần tới tải mục tiêu rồi giữ | Tăng quá mục tiêu tới khi suy giảm | Giữ tải vừa trong nhiều giờ |
| **Đúng khi** | Độ trễ p95, tỉ lệ lỗi trong SLO | Hỏng có kiểm soát, tự hồi phục, không mất đơn | Độ trễ, bộ nhớ, kết nối không xấu dần |
| **Bằng chứng** | Biểu đồ thời gian, lỗi, tài nguyên, cấu hình | Điểm gãy, thời gian hồi phục | Biểu đồ xu hướng |
| **Đạt và ký nhận** | Đạt SLO; chủ dịch vụ và SRE | Biết giới hạn, chấp nhận rủi ro; chủ dịch vụ | Không suy giảm đáng kể; SRE |

**SLO** (service level objective) là mục tiêu đo được, như "95% request đặt hàng dưới 800 ms". Không
có SLO thì chỉ có số đo, chưa thể kết luận đạt hay không. Chỉ bắn tải vào hệ thống bạn có quyền, đã
báo người vận hành.

### Security: quét không phải là pentest

| | Kiểm tra quyền | Quét bảo mật (scan) | Penetration testing |
|---|---|---|---|
| **Căn cứ** | Ma trận vai trò, threat model | Danh mục lỗ hổng đã biết, danh sách thư viện | **Phạm vi được cấp phép bằng văn bản**, threat model, OWASP WSTG |
| **Chuẩn bị** | User A, user B, admin giả lập | Code hoặc môi trường test được phép quét | Môi trường và tài khoản test, khung giờ, người liên hệ, điều kiện dừng, quy tắc xử lý dữ liệu |
| **Cách làm** | Gọi API bằng vai trò không đủ quyền | Công cụ quét tự động, người lọc báo động giả | Chuyên gia kiểm chứng lỗ hổng có khai thác được không, chỉ trong phạm vi |
| **Đúng khi** | Bị từ chối, không lộ dữ liệu | Không còn phát hiện vượt ngưỡng đã đặt | Biện pháp bảo vệ chịu được các mối đe dọa trong phạm vi |
| **Bằng chứng** | Request/response đã che token | Báo cáo quét, lý do bỏ qua từng mục | Báo cáo: mức độ, bằng chứng tối thiểu, cách khắc phục, kết quả **retest** |
| **Đạt và ký nhận** | Mọi ô trong ma trận đúng; QA và dev lead | Mục nghiêm trọng đã xử lý; phụ trách bảo mật | Lỗi nghiêm trọng đã sửa và retest, rủi ro còn lại được chấp nhận; phụ trách bảo mật và chủ hệ thống |

**Threat model** liệt kê thứ cần bảo vệ, ai có thể tấn công, bằng đường nào và cách phòng.

> **Chỉ pentest khi có phép bằng văn bản.** Không thử trên website, API hay tài khoản của người khác,
> kể cả "chỉ xem thôi". Phạm vi phải ghi rõ hệ thống nào được phép và không được phép. Gặp dữ liệu
> thật hoặc chạm hệ thống ngoài phạm vi: dừng và báo người liên hệ. Để luyện tập, dùng ứng dụng cố ý
> có lỗi chạy trên máy của bạn.

Quét sạch không có nghĩa là an toàn: công cụ khó hiểu lỗi nghiệp vụ như "sửa `orderId` để xem đơn của
người khác". Pentest cũng chỉ phản ánh phạm vi và thời điểm đã kiểm.

### Accessibility, usability, compatibility

| | Accessibility | Usability | Compatibility |
|---|---|---|---|
| **Căn cứ** | WCAG 2.2, mức đội cam kết (thường AA) | Mục tiêu người dùng, nhiệm vụ mẫu | Danh sách trình duyệt, thiết bị hỗ trợ |
| **Chuẩn bị** | Bàn phím, trình đọc màn hình, công cụ quét | Người tham gia đúng nhóm, bản dùng thử | Trình duyệt, máy thật hoặc giả lập |
| **Cách làm** | Quét tự động **và** thử tay | Quan sát người dùng làm nhiệm vụ, không mớm | Chạy luồng chính trên từng cấu hình |
| **Đúng khi** | Đạt tiêu chí, hoàn thành luồng bằng bàn phím | Tỉ lệ hoàn thành, thời gian đạt mục tiêu | Chức năng, bố cục đúng trên cấu hình hỗ trợ |
| **Bằng chứng** | Kết quả quét, ghi chú thử tay | Ghi chú phiên, chỗ vấp, số liệu | Ma trận pass/fail kèm phiên bản |
| **Đạt và ký nhận** | Không còn lỗi chặn; QA và design | Đạt mục tiêu; product và design | Mọi cấu hình bắt buộc pass; QA |

Quét tự động chỉ tìm được một phần lỗi accessibility. Giả lập mobile cũng không thay hết máy thật;
xem [Chương 24](https://phamtuanchip.github.io/playwright_book/part5-playwright-advanced/ch24-cross-browser-mobile.html).

### Recovery và reliability

| | Recovery, backup/restore | Reliability |
|---|---|---|
| **Căn cứ** | RTO (bao lâu phải chạy lại), RPO (được mất tối đa bao nhiêu dữ liệu) | SLO về uptime và tỉ lệ lỗi, các kiểu hỏng đã biết |
| **Chuẩn bị** | Bản backup, môi trường tách riêng, runbook | Môi trường được phép gây lỗi, giám sát |
| **Cách làm** | **Khôi phục thật** vào môi trường tách riêng, bấm giờ | Chạy lâu, ngắt một dịch vụ phụ, xem retry và timeout |
| **Đúng khi** | Số đơn và tổng tiền khớp, trong RTO/RPO | Dịch vụ giữ SLO, không tạo đơn trùng |
| **Bằng chứng** | Nhật ký thời gian, kết quả đối chiếu | Biểu đồ lỗi, dòng thời gian sự cố |
| **Đạt và ký nhận** | Đạt RTO/RPO; SRE hoặc DBA và chủ hệ thống | Đạt SLO; chủ dịch vụ |

"Có file backup" chưa phải bằng chứng. Bằng chứng là một lần khôi phục thành công.

## 2.7. Cùng chức năng đặt hàng, đầu vào và đầu ra khác nhau

Dùng lại đơn ở mục 2.1: tạm tính 400.000 đ, giảm 10%, còn 360.000 đ. Ngưỡng tải bên dưới là **số giả
định để minh hoạ**, không phải chuẩn chung.

| Test | Đầu vào | Kết quả mong đợi | Bằng chứng | Ký nhận |
|---|---|---|---|---|
| **Unit** | Quy tắc tính tiền; `applyDiscount(400000, 10)` | Trả về `360000`; 150% thì báo lỗi | Log CI | Reviewer PR |
| **Component** | Thiết kế ô mã giảm giá; mã hết hạn từ API giả | Hiện "Mã đã hết hạn", tổng không đổi | Report, ảnh | Reviewer frontend |
| **Integration** | Giao ước service–DB; DB test hoặc emulator, tồn kho 5 áo | Có 1 đơn, tồn còn 3; lỗi giữa chừng thì không có đơn, tồn vẫn 5 | Log, DB trước và sau | Dev lead |
| **Contract** | Giao ước web–API: `total` là số nguyên | API đổi `total` sang chuỗi thì build fail | Kết quả đối chiếu | Chủ API và web |
| **API** | OpenAPI; token user test; payload đúng, thiếu, sai quyền | 201 với `total: 360000`; 400 khi thiếu; 401 khi không có token | Request/response đã che token | Dev lead, QA |
| **UI/E2E** | User journey; user test, thanh toán sandbox | Thấy mã đơn và 360.000 đ; đơn có trong lịch sử | Trace, report | QA lead |
| **UAT** | AC nghiệp vụ; dữ liệu giống thật đã ẩn danh; vai trò bán hàng, kho, kế toán | Ba vai trò xử lý xong đơn, số tiền khớp đối soát | Biên bản UAT | **Chủ nghiệp vụ** |
| **Load** | Tải mục tiêu 50 đơn/phút trong 30 phút; 80% xem hàng, 20% đặt | p95 dưới 800 ms, lỗi dưới 1%, không trùng đơn | Biểu đồ, cấu hình | Chủ dịch vụ, SRE |
| **Pentest** | Văn bản cho phép trên staging; threat model: xem trộm đơn, sửa giá | User A không đọc được đơn của B; server tự tính lại giá | Mức độ, bằng chứng, cách sửa, retest | Phụ trách bảo mật, chủ hệ thống |

Unit test không biết gì về token, còn UAT không quan tâm tên hàm. Vì **căn cứ khác nhau**, test này
pass không thay được test kia.

## 2.8. Sắp xếp test: kim tự tháp và các cổng chất lượng

```mermaid
flowchart TD
    E2E["E2E: ít, chậm, bao quát"]
    INT["Integration / API / Component: vừa phải"]
    UNIT["Unit: nhiều, nhanh, dễ tìm lỗi"]
    E2E --> INT --> UNIT
```

**Testing Pyramid** gợi ý viết nhiều test nhỏ và nhanh, ít test lớn và chậm. Đây là gợi ý về tỉ lệ,
không phải luật. App chủ yếu ghép nhiều dịch vụ có thể cần nhiều integration test hơn unit test. Hãy
kiểm một rủi ro ở tầng thấp nhất còn phát hiện được nó.

**QA gate** là điểm dừng: đủ bằng chứng mới đi tiếp.

```mermaid
flowchart TD
    PR["1. Pull request<br/>unit, component, contract, quét code"] --> CI["2. CI sau merge<br/>integration, API, E2E chính"]
    CI --> ST["3. Staging<br/>smoke, system, regression,<br/>performance và security theo rủi ro"]
    ST --> UAT["4. UAT<br/>chủ nghiệp vụ ký"]
    UAT --> REL["5. Release<br/>smoke sau deploy, giám sát"]
    ST -->|fail| FIX["Sửa, retest, regression"]
    UAT -->|không đạt AC| FIX
    FIX --> PR
```

Không phải thay đổi nào cũng cần đủ mọi loại. Sửa lỗi chính tả không cần soak test; đổi cách tính tiền
thì cần regression kỹ. Ghi rõ loại nào bỏ qua và vì sao.

## 2.9. Playwright nằm ở đâu?

| Nhu cầu | Playwright | Ghi chú |
|---|---|---|
| E2E, UI | Rất hợp | Trọng tâm Phần IV |
| API | Có hỗ trợ | [Chương 20](https://phamtuanchip.github.io/playwright_book/part5-playwright-advanced/ch20-api-testing.html) |
| Visual | Có hỗ trợ | [Chương 21](https://phamtuanchip.github.io/playwright_book/part5-playwright-advanced/ch21-visual-testing.html) |
| Cross-browser, giả lập mobile | Có hỗ trợ | [Chương 24](https://phamtuanchip.github.io/playwright_book/part5-playwright-advanced/ch24-cross-browser-mobile.html) |
| Component UI | Có, qua gói `experimental-ct` | [Chương 25](https://phamtuanchip.github.io/playwright_book/part5-playwright-advanced/ch25-component-testing.html) |
| Accessibility | Một phần, kết hợp axe | Vẫn cần thử tay |
| Unit | Không phải lựa chọn chính | `node:test`, Vitest, Jest, JUnit... |
| Load, stress, soak | Không phù hợp để tạo tải lớn | k6, JMeter, Gatling... |
| Quét bảo mật, pentest | Không thay được | Công cụ riêng và chuyên gia được cấp phép |

Bạn có thể dùng Playwright kiểm vài quy tắc quyền, nhưng đó chưa phải pentest. Trước khi coi một bộ
test là xong, dùng
[checklist ở Phụ lục A](https://phamtuanchip.github.io/playwright_book/part7-appendix/appendix-a-best-practices.html).

## Góc chuyên sâu: test pass nhưng có bắt được lỗi không?

Độ phủ dòng code (coverage) cho biết dòng nào **đã chạy**, không cho biết kết quả của dòng đó **đã được kiểm**. Một test gọi hàm rồi không assert gì vẫn cho coverage 100%.

Bài tập 2 dạy một kỹ thuật tốt hơn mà không gọi tên: bạn cố ý làm hỏng code rồi xem test có báo đỏ không. Làm việc này có hệ thống gọi là **mutation testing**. Mỗi thay đổi nhỏ là một "đột biến"; test để đột biến sống sót nghĩa là có lỗ hổng.

| Đột biến trong `cart.js` | Unit test | Integration test |
|---|---|---|
| `calculateTotal` dùng `subtotal` thay cho `afterDiscount` | Vẫn pass | **Báo lỗi** |
| `applyDiscount` cộng thay vì trừ | **Báo lỗi** | **Báo lỗi** |
| Bỏ kiểm tra `discountPercent > 100` | **Báo lỗi** | Vẫn pass |

Không cột nào bắt được cả ba. Đó là lý do thật sự để có nhiều tầng test, chứ không phải vì hình kim tự tháp trông đẹp.

Có công cụ tự động cho việc này (với JavaScript là Stryker), nhưng làm tay cũng đủ dùng: trước khi tin một test mới, hãy phá code một lần và nhìn nó đỏ.

## Bài tập

1. Trong `code/ch02-loai-kiem-thu/`, chạy `node unit-test.js` rồi `node integration-test.js`. Kết quả
   cần thấy: `5/5 passed` và `2/2 passed`.
2. Trong `calculateTotal()` của `cart.js`, đổi `formatCurrencyVND(afterDiscount)` thành
   `formatCurrencyVND(subtotal)`. Chạy lại cả hai file. Vì sao unit test vẫn pass còn integration test
   báo lỗi? Hoàn tác khi xong.
3. Gắn nhãn tầng, kỹ thuật và mục đích cho ba test sau: (a) gửi `POST /orders` thiếu địa chỉ tới API
   nối DB test; (b) kế toán đối soát 20 đơn trước release; (c) chạy lại bước gây lỗi sau khi dev sửa.
4. Chọn chức năng ở bài tập Chương 1. Viết đủ sáu câu hỏi ở mục 2.1 cho một unit test, một E2E test và
   một UAT.
5. Bạn được giao "pentest trang đặt hàng", không có thông tin gì thêm. Liệt kê những điều phải có bằng
   văn bản trước khi bắt đầu.

**Gợi ý bài 3:** (a) integration, qua API, functional; (b) acceptance, thường làm tay, nghiệm thu nghiệp
vụ; (c) confirmation, ở tầng nào tuỳ bước tái hiện.

## Lời giải tham khảo

**Bài 1.** Dòng cuối của hai file lần lượt là `Unit test: 5/5 passed` và `Integration test: 2/2 passed`.

**Bài 2.** Unit test gọi riêng `calculateSubtotal`, `applyDiscount`, `formatCurrencyVND`; không hàm nào trong ba hàm đó bị sửa nên vẫn 5/5. Integration test gọi `calculateTotal`, nơi ba hàm được ghép lại: nó chờ `360.000 đ` nhưng nhận `400.000 đ`, nên còn 1/2. Test không giảm giá vẫn pass, vì khi giảm 0% thì hai biến bằng nhau. Đây cũng là bài học về dữ liệu test: chỉ có trường hợp 0% thì lỗi này lọt.

**Bài 3.** Xem gợi ý ngay dưới đề bài.

**Bài 4.** Ví dụ với giỏ hàng ở Chương 1. Hãy đối chiếu từng dòng với sáu câu hỏi ở mục 2.1:

| | Unit test | E2E test | UAT |
|---|---|---|---|
| Căn cứ | Quy tắc tính tiền trong yêu cầu | Tiêu chí nghiệm thu của luồng giỏ hàng | Quy trình bán hàng thật |
| Chuẩn bị | Node.js, dữ liệu viết thẳng trong test | App và DB test, hàng được seed | Staging, dữ liệu đã ẩn thông tin riêng |
| Cách làm | Gọi hàm với giỏ rỗng, 1 món, nhiều món | Playwright thêm món, đổi số lượng, thanh toán | Nhân viên cửa hàng tự làm 5 đơn |
| Đúng khi | Giá trị trả về bằng số tính tay | Tổng tiền đúng và đơn xuất hiện trong danh sách | Tổng tiền khớp sổ, không cần hướng dẫn thêm |
| Bằng chứng | Log assert | Report và trace | Biên bản kèm mã đơn |
| Đạt và ký nhận | Tất cả pass; dev | Không còn lỗi mức Cao; QA | 5/5 đơn đúng; chủ cửa hàng |

**Bài 5.** Trước khi chạm vào hệ thống, cần có bằng văn bản:

- Người có thẩm quyền cho phép, và họ thật sự sở hữu hệ thống đó.
- Phạm vi: tên miền, API, tài khoản nào được test, cái gì **cấm** đụng tới (ví dụ cổng thanh toán của bên thứ ba).
- Khung thời gian, môi trường, và kỹ thuật bị cấm (tấn công từ chối dịch vụ, lừa đảo nhân viên).
- Số liên hệ khẩn cấp và điều kiện phải dừng.
- Cách xử lý dữ liệu thật nếu lỡ nhìn thấy, cách gửi và xoá báo cáo.

Thiếu một trong các mục này thì chưa bắt đầu. Không có giấy phép, cùng một thao tác sẽ là xâm nhập trái phép.

## Lỗi thường gặp

- **Gọi mọi test qua trình duyệt là E2E**, dù API phía sau là giả. Hãy ghi rõ phần nào được mock.
- **Dùng E2E pass để bỏ UAT.** Máy xác nhận luồng chạy, không xác nhận nghiệp vụ chấp nhận.
- **Chỉ retest lỗi vừa sửa.** Bản sửa vẫn có thể làm hỏng chỗ khác, nên cần regression quanh phần bị
  ảnh hưởng.
- **Chỉ viết E2E test.** Bộ test chậm và khó biết lỗi nằm ở đâu.
- **Coi coverage 100% là hết lỗi.** Coverage cho biết code đã chạy, không cho biết kết quả đã đúng.
- **Báo "đã test tải" mà không có SLO, traffic profile và cấu hình môi trường.** Số đo đó không kết luận
  được gì.
- **Gọi một lần quét tự động là pentest**, hoặc thử trên hệ thống chưa được phép.
- **Bấm chạy lại tới khi pass.** Test flaky cần tìm nguyên nhân và có người chịu trách nhiệm.

## Tóm tắt & tiếp theo

- Phân loại theo ba trục: tầng, kỹ thuật/bề mặt, mục đích. Một test có thể mang nhiều nhãn.
- Mỗi loại test cần căn cứ, chuẩn bị, cách làm, kết quả mong đợi, bằng chứng và người ký nhận.
- E2E không phải UAT; API không phải integration; retest không phải regression; scan không phải pentest.
- Automation giảm công lặp lại nhưng vẫn tốn bảo trì và có thể flaky.
- Playwright mạnh ở E2E, có hỗ trợ API, visual, component và đa trình duyệt; không phải công cụ cho mọi
  loại test.

**Nguồn đọc thêm:**
[ISTQB Foundation Level](https://www.istqb.org/certifications/certified-tester-foundation-level) và
[ISTQB Glossary](https://glossary.istqb.org/) (thuật ngữ, tầng và loại test);
[OWASP WSTG](https://owasp.org/www-project-web-security-testing-guide/) và
[NIST SP 800-115](https://csrc.nist.gov/pubs/sp/800/115/final) (kiểm thử bảo mật);
[WCAG 2.2](https://www.w3.org/TR/WCAG22/) (accessibility);
[Google SRE: SLO](https://sre.google/sre-book/service-level-objectives/);
[OpenAPI](https://spec.openapis.org/oas/latest.html);
Playwright: [API](https://playwright.dev/docs/api-testing),
[visual](https://playwright.dev/docs/test-snapshots),
[component](https://playwright.dev/docs/test-components),
[accessibility](https://playwright.dev/docs/accessibility-testing).

Chương 3 đi vào ba tài liệu dùng để ghi lại những điều trên: test case, test plan và bug report.
