import { isAdmin } from "@/features/chat/auth";
import { cleanText, db, fail, readJson } from "@/features/chat/db";

const toId = (value: unknown) => (/^\d{1,15}$/.test(String(value)) ? String(value) : null);

export const GET = async (request: Request) => {
  if (!(await isAdmin())) return fail(401, "unauthorized");
  const sql = db();
  const id = toId(new URL(request.url).searchParams.get("c"));
  const [settings] = await sql<{ online: boolean }[]>`update chat_settings set admin_seen_at = now() where id = 1 returning online`;
  if (id) await sql`update chat_conversations set admin_read_at = now() where id = ${id}`;
  const messages = id ? await sql`select id, sender as from, text, created_at as at from chat_messages where conversation_id = ${id} order by id` : [];
  // ponytail: chỉ 100 cuộc mới nhất, thêm phân trang khi nhiều hơn.
  const conversations = await sql`
    select c.id, c.email, c.locale, c.last_message_at as at, last.text as preview, last.sender as "lastFrom",
      (select count(*)::int from chat_messages m where m.conversation_id = c.id and m.sender = 'user' and m.created_at > coalesce(c.admin_read_at, '-infinity')) as unread
    from chat_conversations c
    join lateral (select text, sender from chat_messages m where m.conversation_id = c.id order by m.id desc limit 1) last on true
    order by c.last_message_at desc limit 100`;
  return Response.json({ online: settings.online, conversations, messages });
};

export const POST = async (request: Request) => {
  if (!(await isAdmin())) return fail(401, "unauthorized");
  const sql = db();
  const body = await readJson(request);
  const id = toId(body.id);
  const text = cleanText(body.text);
  if (!id || !text) return fail(400, "invalid");
  // Đã trả lời xong lượt này: khách hỏi tiếp lúc vắng thì lại báo mail.
  const updated = await sql`update chat_conversations set last_message_at = now(), notified_at = null where id = ${id}`;
  if (!updated.count) return fail(404, "not-found");
  await sql`insert into chat_messages (conversation_id, sender, text) values (${id}, 'admin', ${text})`;
  return Response.json({ ok: true });
};

export const PATCH = async (request: Request) => {
  if (!(await isAdmin())) return fail(401, "unauthorized");
  const { online } = await readJson(request);
  if (typeof online !== "boolean") return fail(400, "invalid");
  await db()`update chat_settings set online = ${online}, admin_seen_at = now() where id = 1`;
  return Response.json({ ok: true });
};

export const DELETE = async (request: Request) => {
  if (!(await isAdmin())) return fail(401, "unauthorized");
  const id = toId((await readJson(request)).id);
  if (!id) return fail(400, "invalid");
  await db()`delete from chat_conversations where id = ${id}`;
  return Response.json({ ok: true });
};
