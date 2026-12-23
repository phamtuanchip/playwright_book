import { readFileSync } from "fs";
import { fileURLToPath } from "url";

// Lời giải bài 2, Chương 27. Trong server.js, thêm trước dòng `const transport = ...`:
//   import { registerListAllBugs } from "./solution-list-bugs.js";
//   registerListAllBugs(server);

const BUG_FILE = new URL("../ch03-test-case-plan-bug/bug-report-example.md", import.meta.url);

/** Lấy ID ở dòng "# Bug Report: ..." và tiêu đề ở bảng ngay bên dưới. */
export function parseBugs(markdown) {
  return markdown
    .split(/^# Bug Report: /m)
    .slice(1)
    .map((block) => ({
      id: block.match(/^\S+/)[0],
      title: block.match(/^\| \*\*Tiêu đề\*\* \| (.+?) \|\s*$/m)?.[1] ?? "(chưa có tiêu đề)",
    }));
}

export function registerListAllBugs(server) {
  server.registerTool(
    "list_all_bugs",
    {
      title: "Liệt kê bug",
      description:
        "Liệt kê ID và tiêu đề của mọi bug report mẫu ở Chương 3. Dùng khi cần biết có những bug nào; không trả về các bước tái hiện.",
      inputSchema: {},
    },
    async () => {
      const bugs = parseBugs(readFileSync(fileURLToPath(BUG_FILE), "utf8"));
      const text = bugs.map((b) => `${b.id}: ${b.title}`).join("\n") || "Không tìm thấy bug nào.";
      return { content: [{ type: "text", text }] };
    }
  );
}
