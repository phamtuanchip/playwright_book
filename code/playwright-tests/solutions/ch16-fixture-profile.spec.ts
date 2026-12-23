import { test as base, expect } from "../fixtures";
import { ProfilePage } from "../pages/ProfilePage";

// Lời giải bài 3, Chương 16: fixture này xin fixture kia bằng cách khai báo tên tham số.
const test = base.extend<{ profilePage: ProfilePage }>({
  profilePage: async ({ loggedInPage }, use) => {
    // loggedInPage chỉ mới bấm nút đăng nhập. Phải chờ đăng nhập xong rồi mới sang trang khác,
    // nếu không goto() có thể cắt ngang request và session chưa kịp được tạo.
    await expect(loggedInPage).toHaveURL("/dashboard");
    const profilePage = new ProfilePage(loggedInPage);
    await profilePage.goto();
    await use(profilePage);
  },
});

test("mở sẵn trang hồ sơ với tên mặc định", async ({ profilePage }) => {
  await expect(profilePage.displayNameInput).toHaveValue("demo");
});
