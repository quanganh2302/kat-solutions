import postgres from "postgres";

if (!process.env.DATABASE_URL) throw new Error("Thiếu DATABASE_URL trong .env.local");
const sql = postgres(process.env.DATABASE_URL, { max: 1, onnotice: () => {} });
await sql.file("db/schema.sql");
await sql.end();
console.log("Đã tạo bảng chat.");
