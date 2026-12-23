import { test, expect } from "@playwright/test";

// Lời giải bài 4, Chương 12: ba test validation dùng chung đúng một tiền đề, "đang ở /login".
test.describe("Validation form đăng nhập", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
  });

  test("TC-04: bỏ trống email", async ({ page }) => {
    await page.getByLabel("Mật khẩu").fill("Password123!");
    await page.getByRole("button", { name: "Đăng nhập" }).click();
    await expect(page.locator("#email-error")).toHaveText("Email là bắt buộc");
  });

  test("TC-05: bỏ trống mật khẩu", async ({ page }) => {
    await page.getByLabel("Email").fill("demo@example.com");
    await page.getByRole("button", { name: "Đăng nhập" }).click();
    await expect(page.locator("#password-error")).toHaveText("Mật khẩu là bắt buộc");
  });

  test("TC-06: email sai định dạng", async ({ page }) => {
    await page.getByLabel("Email").fill("khong-phai-email");
    await page.getByLabel("Mật khẩu").fill("Password123!");
    await page.getByRole("button", { name: "Đăng nhập" }).click();
    await expect(page.locator("#email-error")).toHaveText("Email không đúng định dạng");
  });
});
