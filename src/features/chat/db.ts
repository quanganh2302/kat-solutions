import postgres from "postgres";

// Không có DATABASE_URL thì chat trực tiếp coi như chưa bật; widget quay về thông báo mời sang trang Liên hệ.
const globalForDb = globalThis as unknown as { chatSql?: postgres.Sql };

export const db = () => {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  // prepare: false vì địa chỉ pooled của Neon đi qua pgbouncer.
  return (globalForDb.chatSql ??= postgres(process.env.DATABASE_URL, { max: 3, idle_timeout: 20, prepare: false }));
};

export const MAX_TEXT = 1000;

export const cleanText = (value: unknown) => {
  const text = typeof value === "string" ? value.trim() : "";
  return text && text.length <= MAX_TEXT ? text : null;
};

export const readJson = async (request: Request): Promise<Record<string, unknown>> => {
  const body = await request.json().catch(() => null);
  return body && typeof body === "object" ? body : {};
};

export const fail = (status: number, error: string) => Response.json({ error }, { status });
