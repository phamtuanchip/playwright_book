import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";

test.beforeEach(async ({ request }) => {
  await request.post("/api/test/reset");
});

// Lời giải bài 3, Chương 14: mất kết nối, trình duyệt không nhận được response nào.
test("mất kết nối khi đăng nhập: báo lỗi và cho thử lại", async ({ page }) => {
  await page.route("**/api/login", (route) => route.abort("internetdisconnected"));
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login("demo@example.com", "Password123!");

  await expect(loginPage.serverError).toHaveText("Có lỗi xảy ra, vui lòng thử lại.");
  await expect(loginPage.submitButton).toBeEnabled(); // người dùng còn đường để thử lại

  await page.unroute("**/api/login"); // mạng có lại
  await loginPage.submitButton.click();
  await expect(page).toHaveURL("/dashboard");
});

// Lời giải bài 4, Chương 14: sai mật khẩu thì request vẫn phải mang đúng email.
test("sai mật khẩu: request gửi đúng email đã nhập", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();

  const responsePromise = page.waitForResponse("**/api/login");
  await loginPage.login("demo@example.com", "SaiRoi123");
  const response = await responsePromise;

  expect(response.request().postDataJSON()).toEqual({
    email: "demo@example.com",
    password: "SaiRoi123",
  });
  expect((await response.json()).ok).toBe(false);
});
