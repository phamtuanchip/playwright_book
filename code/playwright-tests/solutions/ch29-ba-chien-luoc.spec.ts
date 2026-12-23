import { test, expect } from "@playwright/test";
import { resilientLocate } from "../utils/resilient-locate";

// Lời giải bài 3, Chương 29: ba chiến lược, chiến lược thứ hai cũng hỏng.
test("rơi qua hai chiến lược hỏng rồi mới tới getByLabel", async ({ page }) => {
  await page.goto("/login");
  const { locator, strategyUsed } = await resilientLocate(
    page,
    [
      { name: "id cũ", locate: () => page.locator("#email-old") },
      { name: "test id", locate: () => page.getByTestId("login-email") }, // demo-app chưa có data-testid
      { name: "label", locate: () => page.getByLabel("Email") },
    ],
    300
  );

  expect(strategyUsed).toBe("label");
  await expect(locator).toHaveAttribute("type", "email"); // đúng ô email, không chỉ "có tìm thấy"
});
