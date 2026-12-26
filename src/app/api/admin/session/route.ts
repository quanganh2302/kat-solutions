import { adminEnabled, endSession, ipHash, passwordMatches, startSession } from "@/features/chat/auth";
import { db, fail, readJson } from "@/features/chat/db";

export const POST = async (request: Request) => {
  if (!adminEnabled()) return fail(503, "disabled");
  const sql = db();
  const ip = ipHash(request);
  await sql`delete from chat_login_failures where created_at < now() - interval '1 day'`;
  const [{ count }] = await sql<{ count: number }[]>`
    select count(*)::int as count from chat_login_failures where ip_hash = ${ip} and created_at > now() - interval '15 minutes'`;
  if (count >= 5) return fail(429, "too-many");
  const { password } = await readJson(request);
  if (!passwordMatches(password)) {
    await sql`insert into chat_login_failures (ip_hash) values (${ip})`;
    return fail(401, "wrong-password");
  }
  await startSession();
  return Response.json({ ok: true });
};

export const DELETE = async () => {
  await endSession();
  return Response.json({ ok: true });
};
