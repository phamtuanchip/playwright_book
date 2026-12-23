import { test, expect } from "@playwright/test";

const account = { email: "demo@example.com", password: "Password123!" };

test.beforeEach(async ({ request }) => {
  await request.post("/api/test/reset");
});

// Lời giải bài 2, Chương 20. Kiểm cả tác dụng của reset, không chỉ câu trả lời "ok".
test("reset trả ok và thật sự mở khoá tài khoản", async ({ request }) => {
  await request.post("/api/test/seed-failed-attempts", { data: { email: account.email, count: 4 } });
  const locked = await request.post("/api/login", { data: { ...account, password: "sai" } });
  expect((await locked.json()).locked).toBe(true);

  const reset = await request.post("/api/test/reset");
  expect(reset.status()).toBe(200);
  expect(await reset.json()).toEqual({ ok: true });

  const login = await request.post("/api/login", { data: account });
  expect((await login.json()).ok).toBe(true);
});

// Lời giải bài 3, Chương 20.
test("đăng nhập qua API rồi xem hồ sơ mặc định", async ({ page }) => {
  await page.request.post("/api/login", { data: account });
  await page.goto("/profile");
  await expect(page.getByLabel("Tên hiển thị")).toHaveValue("demo");
});

// Lời giải bài 4, Chương 20: cookie thuộc về context, nên mọi page trong context đều có.
test("context.request chia sẻ cookie cho cả hai page", async ({ context }) => {
  await context.request.post("/api/login", { data: account });

  for (const page of [await context.newPage(), await context.newPage()]) {
    await page.goto("/dashboard");
    await expect(page.locator("#username")).toHaveText(account.email);
  }
});
