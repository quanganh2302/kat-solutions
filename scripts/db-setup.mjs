// Tạo bảng chat. Database trên máy: `npm run db:setup`. Database thật: `node scripts/db-setup.mjs` rồi dán chuỗi kết nối.
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { fileURLToPath } from "node:url";
import postgres from "postgres";

const ask = async () => {
  process.stdout.write("Dán chuỗi kết nối Neon rồi nhấn Enter (chữ sẽ không hiện ra): ");
  const hidden = new Writable({ write: (_chunk, _encoding, done) => done() });
  const input = createInterface({ input: process.stdin, output: hidden, terminal: true });
  const answer = await input.question("");
  input.close();
  console.log();
  return answer;
};

// Bỏ phần thừa nếu dán cả "DATABASE_URL=..." hoặc lệnh psql '...'.
const url = (process.env.DATABASE_URL ?? await ask()).match(/postgres(?:ql)?:\/\/[^\s'"]+/)?.[0];
if (!url) {
  console.error("Đây không phải chuỗi kết nối (phải có dạng postgresql://...). Chưa làm gì cả.");
  process.exit(1);
}

const sql = postgres(url, { max: 1, prepare: false, onnotice: () => {} });
try {
  const others = await sql`select tablename from pg_tables where schemaname = 'public' and tablename not like 'chat\\_%'`;
  if (others.length) throw new Error(`Database này đang có bảng của dự án khác (${others.slice(0, 3).map((t) => t.tablename).join(", ")}...). Hãy dùng database riêng cho KAT. Chưa làm gì cả.`);
  await sql.file(fileURLToPath(new URL("../db/schema.sql", import.meta.url)));
  const tables = await sql`select tablename from pg_tables where schemaname = 'public' order by 1`;
  console.log(`Xong. Các bảng: ${tables.map((t) => t.tablename).join(", ")}.`);
} catch (error) {
  console.error(`Không tạo được bảng: ${error.message}`);
  process.exitCode = 1;
} finally {
  await sql.end();
}
