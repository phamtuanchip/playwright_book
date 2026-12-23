import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

// Lời giải bài 3 và 4, Chương 28. Cần demo-app đang chạy ở http://localhost:3000.
// Chạy: node solution-ch28.js

const transport = new StdioClientTransport({ command: "npx", args: ["@playwright/mcp", "--headless", "--isolated"] });
const client = new Client({ name: "book-solution-agent", version: "1.0.0" });
await client.connect(transport);

async function callTool(name, args) {
  const result = await client.callTool({ name, arguments: args });
  const text = result.content.map((c) => c.text).join("\n");
  // Tool hỏng thì dừng ngay, đừng để bước sau đọc nhầm một trang chưa sẵn sàng.
  if (result.isError) throw new Error(`${name}: ${text}`);
  return text;
}

let ok = true;
function check(label, passed) {
  console.log(`${passed ? "✓" : "✗"} ${label}`);
  ok &&= passed;
}

try {
  // Bài 4: chưa đăng nhập mà vào /orders. URL chứng minh có redirect, tiêu đề chứng minh đúng trang.
  await callTool("browser_navigate", { url: "http://localhost:3000/orders" });
  const redirected = await callTool("browser_snapshot", {});
  check("vào /orders bị đưa về /login kèm redirect", redirected.includes("/login?redirect=%2Forders"));
  check("snapshot thấy form Đăng nhập", /heading "Đăng nhập"/.test(redirected));

  // Bài 3: sai mật khẩu. Chờ đúng dòng chữ xuất hiện rồi mới chụp snapshot.
  const message = "Email hoặc mật khẩu không đúng";
  await callTool("browser_type", { target: "#email", text: "demo@example.com" });
  await callTool("browser_type", { target: "#password", text: "SaiRoi123" });
  await callTool("browser_click", { target: "#submit-btn" });
  await callTool("browser_wait_for", { text: message });
  const failed = await callTool("browser_snapshot", {});
  const line = failed.split("\n").find((l) => l.includes(message));
  check(`thông báo lỗi trong snapshot: ${line?.trim()}`, Boolean(line));
} finally {
  await client.close();
}
process.exit(ok ? 0 : 1);
