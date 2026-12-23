import { test, expect, Page } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { ProfilePage } from "../pages/ProfilePage";

test.beforeEach(async ({ request }) => {
  await request.post("/api/test/reset");
});

// Lời giải bài 2, Chương 15.
test("TC-09 (POM): đăng nhập bằng phím Enter", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.loginWithEnter("demo@example.com", "Password123!");
  await expect(page).toHaveURL("/dashboard");
});

// Lời giải bài 3, Chương 15. Trong dự án của bạn, thêm thẳng getter vào ProfilePage;
// ở đây dùng lớp con để file gốc của chương giữ nguyên.
class ProfilePageWithBio extends ProfilePage {
  constructor(private readonly target: Page) {
    super(target);
  }

  get bioTextarea() {
    return this.target.getByLabel("Giới thiệu");
  }
}

test("phần giới thiệu nhận đúng nội dung nhiều dòng", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login("demo@example.com", "Password123!");
  await expect(page).toHaveURL("/dashboard");

  const profilePage = new ProfilePageWithBio(page);
  await profilePage.goto();
  await profilePage.fillBio("Dòng một\nDòng hai");
  await expect(profilePage.bioTextarea).toHaveValue("Dòng một\nDòng hai");
});
