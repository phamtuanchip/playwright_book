import { test as base, expect, Page } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";

// Lời giải bài 2, Chương 23: giữ cách dùng `loggedInPage`, chỉ đổi tài khoản bên trong fixture.
const test = base.extend<{ account: { email: string; password: string }; loggedInPage: Page }>({
  account: async ({ request }, use, testInfo) => {
    const account = { email: `giai-ch23-${testInfo.parallelIndex}@example.com`, password: "Password123!" };
    // Tạo lại ở mỗi test nên số lần đăng nhập sai và trạng thái khoá luôn về 0.
    const res = await request.post("/api/test/create-user", { data: account });
    expect(res.ok()).toBe(true);
    await use(account);
  },
  loggedInPage: async ({ page, account }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(account.email, account.password);
    await expect(page).toHaveURL("/dashboard");
    await use(page);
  },
});

test.describe.configure({ mode: "parallel" });

test("Dashboard hiện đúng tài khoản của worker này", async ({ loggedInPage, account }) => {
  await expect(loggedInPage.locator("#username")).toHaveText(account.email);
});

test("sang được trang Đơn hàng", async ({ loggedInPage }) => {
  await loggedInPage.getByRole("link", { name: "Đơn hàng" }).click();
  await expect(loggedInPage).toHaveURL("/orders");
});
