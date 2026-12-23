import { test, expect, devices } from "@playwright/test";

// Lời giải bài 3 và 4, Chương 24: đọc thẳng bộ mô tả thiết bị thay vì đoán.
for (const name of ["Pixel 7", "iPhone 15", "iPad Pro 11"]) {
  // defaultBrowserType không đặt được trong describe, nên chỉ lấy phần còn lại.
  const { defaultBrowserType, ...device } = devices[name];

  test.describe(name, () => {
    test.use(device);

    test("form đăng nhập nằm gọn trong màn hình", async ({ page, isMobile }) => {
      test.info().annotations.push({
        type: "thiết bị",
        description: `${name}: ${defaultBrowserType}, rộng ${device.viewport.width}, isMobile=${isMobile}`,
      });
      await page.goto("/login");
      const box = await page.locator("#login-form").boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    });
  });
}

test("isMobile là true cho cả iPad, nên không dùng nó để phân biệt điện thoại với máy tính bảng", () => {
  expect(devices["iPad Pro 11"].isMobile).toBe(true);
  expect(devices["iPhone 15"].isMobile).toBe(true);
  expect(devices["iPad Pro 11"].viewport.width).toBeGreaterThan(600);
  expect(devices["iPhone 15"].viewport.width).toBeLessThan(600);
});
