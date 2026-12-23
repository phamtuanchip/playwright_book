import { test, expect } from "../fixtures";

// Lời giải bài 3, Chương 13: lưu hai lần, giá trị cuối cùng mới là giá trị phải còn lại.
test("đổi quốc gia hai lần, giữ đúng lựa chọn cuối", async ({ loggedInPage: page }) => {
  await expect(page).toHaveURL("/dashboard");
  await page.goto("/profile");

  for (const country of ["US", "VN"]) {
    await page.getByLabel("Quốc gia").selectOption(country);
    // Thông báo "Đã lưu hồ sơ." của lần trước có thể còn trên màn hình,
    // nên chờ đúng response của lần lưu này rồi mới đi tiếp.
    const saved = page.waitForResponse("**/api/profile");
    await page.getByRole("button", { name: "Lưu hồ sơ" }).click();
    expect((await (await saved).json()).profile.country).toBe(country);
  }

  await page.reload();
  await expect(page.getByLabel("Quốc gia")).toHaveValue("VN");
});
