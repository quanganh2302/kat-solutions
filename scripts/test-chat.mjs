// Kiểm tra API chat trên máy: chạy `npm run build && npx next start -p 3377`, rồi `npm run test:chat`.
import assert from "node:assert/strict";
import postgres from "postgres";

const base = process.env.TEST_URL ?? "http://localhost:3377";
for (const url of [base, process.env.DATABASE_URL]) assert.match(new URL(url).hostname, /^(localhost|127\.0\.0\.1)$/, "Chỉ được chạy với server và database trên máy");
const sql = postgres(process.env.DATABASE_URL, { max: 1 });
const ip = `test-${Date.now()}`;
const call = async (method, path, body, headers = {}) => {
  const response = await fetch(base + path, { method, headers: { "Content-Type": "application/json", "x-forwarded-for": ip, ...headers }, body: body && JSON.stringify(body) });
  return { status: response.status, cookie: response.headers.get("set-cookie"), data: await response.json() };
};
const made = [];

try {
  // Chưa đăng nhập thì không đọc, trả lời, đổi trạng thái hay xoá được gì.
  for (const [method, body] of [["GET"], ["POST", { id: 1, text: "x" }], ["PATCH", { online: true }], ["DELETE", { id: 1 }]])
    assert.equal((await call(method, "/api/admin/chat", body)).status, 401, method);
  assert.equal((await call("GET", "/api/admin/chat", undefined, { cookie: "kat-admin=9999999999999.abc" })).status, 401, "cookie giả");
  assert.equal((await call("POST", "/api/admin/session", { password: "sai" })).status, 401);
  const login = await call("POST", "/api/admin/session", { password: process.env.ADMIN_PASSWORD });
  assert.equal(login.status, 200);
  assert.match(login.cookie, /HttpOnly/i);
  const admin = { cookie: login.cookie.split(";")[0] };
  const setOnline = (online) => call("PATCH", "/api/admin/chat", { online }, admin);

  // Vắng: tin đầu cần báo mail; chưa đánh dấu thì báo lại; đánh dấu rồi thì thôi.
  await setOnline(false);
  const first = await call("POST", "/api/chat", { text: "  Xin chào  ", locale: "vi" });
  const { key, notify } = first.data;
  made.push(notify.id);
  assert.deepEqual([first.data.online, notify.text, first.data.messages.length], [false, "Xin chào", 1]);
  assert.ok((await call("POST", "/api/chat", { key, text: "hai" })).data.notify, "gửi mail lỗi thì phải thử lại");
  await call("PATCH", "/api/chat", { key, notified: true });
  assert.equal((await call("POST", "/api/chat", { key, text: "ba" })).data.notify, undefined);

  // Email: sai thì từ chối, lần đầu lưu thì báo, sửa lại thì không báo nữa.
  assert.equal((await call("PATCH", "/api/chat", { key, email: "sai" })).status, 400);
  assert.equal((await call("PATCH", "/api/chat", { key, email: "khach@example.com" })).data.notify.email, "khach@example.com");
  assert.equal((await call("PATCH", "/api/chat", { key, email: "khac@example.com" })).data.notify, undefined);

  // Admin thấy 3 tin chưa đọc, mở ra thì hết, trả lời thì khách nhận được.
  const row = async (id) => (await call("GET", `/api/admin/chat${id ? `?c=${id}` : ""}`, undefined, admin)).data.conversations.find((c) => c.id === notify.id);
  assert.equal((await row()).unread, 3);
  assert.equal((await row(notify.id)).unread, 0);
  assert.equal((await call("POST", "/api/admin/chat", { id: notify.id, text: "Chào bạn" }, admin)).status, 200);
  const seen = await call("GET", "/api/chat", undefined, { "x-chat-key": key });
  assert.deepEqual(seen.data.messages.at(-1), { from: "admin", text: "Chào bạn" });
  assert.equal(JSON.stringify(seen.data).includes("example.com"), false, "không trả email ra ngoài");

  // Đang trực và đang xem trang: khách hỏi tiếp thì không cần mail. Quá 30 phút không mở trang: tự coi là vắng.
  await setOnline(true);
  const watched = await call("POST", "/api/chat", { key, text: "bốn" });
  assert.deepEqual([watched.data.online, watched.data.notify], [true, undefined]);
  await sql`update chat_settings set admin_seen_at = now() - interval '31 minutes'`;
  const away = await call("POST", "/api/chat", { key, text: "năm" });
  assert.equal(away.data.online, false);
  assert.ok(away.data.notify);

  // Dữ liệu sai và giới hạn số lượng.
  for (const text of ["", "   ", "x".repeat(1001), 5]) assert.equal((await call("POST", "/api/chat", { text })).status, 400);
  assert.equal((await call("GET", "/api/chat", undefined, { "x-chat-key": "' or 1=1" })).status, 404);
  const burst = [];
  for (let i = 0; i < 7; i++) burst.push((await call("POST", "/api/chat", { key, text: "nhanh" })).status);
  assert.ok(burst.includes(429), "quá 10 tin/phút");
  const opened = [];
  for (let i = 0; i < 5; i++) {
    const { status, data } = await call("POST", "/api/chat", { text: "mới" });
    if (data.notify) made.push(data.notify.id);
    opened.push(status);
  }
  assert.deepEqual(opened, [200, 200, 200, 200, 429], "tối đa 5 cuộc mới mỗi giờ");
  for (let i = 0; i < 4; i++) await call("POST", "/api/admin/session", { password: "sai" });
  assert.equal((await call("POST", "/api/admin/session", { password: process.env.ADMIN_PASSWORD })).status, 429, "sai 5 lần thì khoá 15 phút");

  assert.equal((await call("DELETE", "/api/admin/chat", { id: notify.id }, admin)).status, 200);
  assert.equal((await call("GET", "/api/chat", undefined, { "x-chat-key": key })).status, 404);
  assert.equal((await sql`select 1 from chat_messages where conversation_id = ${notify.id}`).length, 0);
  console.log("Chat API: đạt.");
} finally {
  if (made.length) await sql`delete from chat_conversations where id in ${sql(made)}`;
  await sql`update chat_settings set online = false, admin_seen_at = null`;
  await sql.end();
}
