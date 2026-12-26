import { ipHash } from "@/features/chat/auth";
import { cleanText, db, fail, readJson } from "@/features/chat/db";
import { isLocale } from "@/lib/i18n";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const enabled = () => Boolean(process.env.DATABASE_URL);

type Row = { id: string; key: string; email: string | null; notified_at: Date | null };

const findConversation = async (key: unknown) => {
  if (typeof key !== "string" || !UUID.test(key)) return undefined;
  const [row] = await db()<Row[]>`select id, key, email, notified_at from chat_conversations where key = ${key}`;
  return row;
};

// "Đang trực" chỉ có giá trị khi trang admin vừa mở trong 30 phút, để không hứa với khách khi quên tắt.
const getStatus = async () => {
  const [row] = await db()<{ online: boolean; watching: boolean }[]>`
    select online and admin_seen_at > now() - interval '30 minutes' is true as online,
           online and admin_seen_at > now() - interval '1 minute' is true as watching
    from chat_settings where id = 1`;
  return row;
};

const snapshot = async (conversation: Row, online: boolean) => ({
  key: conversation.key,
  online,
  hasEmail: Boolean(conversation.email),
  messages: await db()`select sender as from, text from chat_messages where conversation_id = ${conversation.id} order by id`,
});

// Trình duyệt của khách gửi mail báo qua EmailJS (như biểu mẫu liên hệ) rồi báo lại "notified".
// Gửi lỗi thì notified_at vẫn trống nên tin nhắn sau sẽ thử lại.
const notice = (conversation: Row, text: string) => ({ id: conversation.id, email: conversation.email, text });

export const GET = async (request: Request) => {
  if (!enabled()) return fail(503, "disabled");
  const { online } = await getStatus();
  const key = request.headers.get("x-chat-key");
  if (!key) return Response.json({ online });
  const conversation = await findConversation(key);
  return conversation ? Response.json(await snapshot(conversation, online)) : fail(404, "not-found");
};

export const POST = async (request: Request) => {
  if (!enabled()) return fail(503, "disabled");
  const sql = db();
  const body = await readJson(request);
  const text = cleanText(body.text);
  if (!text) return fail(400, "invalid");

  let conversation = await findConversation(body.key);
  const isNew = !conversation;
  if (conversation) {
    const [{ recent, total }] = await sql<{ recent: number; total: number }[]>`
      select count(*) filter (where created_at > now() - interval '1 minute')::int as recent, count(*)::int as total
      from chat_messages where conversation_id = ${conversation.id} and sender = 'user'`;
    if (recent >= 10 || total >= 200) return fail(429, "too-many");
  } else {
    const ip = ipHash(request);
    const [{ count }] = await sql<{ count: number }[]>`
      select count(*)::int as count from chat_conversations where ip_hash = ${ip} and created_at > now() - interval '1 hour'`;
    if (count >= 5) return fail(429, "too-many");
    const locale = typeof body.locale === "string" && isLocale(body.locale) ? body.locale : "vi";
    [conversation] = await sql<Row[]>`insert into chat_conversations (locale, ip_hash) values (${locale}, ${ip}) returning id, key, email, notified_at`;
  }

  await sql`insert into chat_messages (conversation_id, sender, text) values (${conversation.id}, 'user', ${text})`;
  await sql`update chat_conversations set last_message_at = now() where id = ${conversation.id}`;

  const { online, watching } = await getStatus();
  const notify = !conversation.notified_at && (isNew || !watching) ? notice(conversation, text) : undefined;
  return Response.json({ ...(await snapshot(conversation, online)), notify });
};

export const PATCH = async (request: Request) => {
  if (!enabled()) return fail(503, "disabled");
  const sql = db();
  const body = await readJson(request);
  const conversation = await findConversation(body.key);
  if (!conversation) return fail(404, "not-found");

  if (body.notified === true) {
    await sql`update chat_conversations set notified_at = now() where id = ${conversation.id}`;
    return Response.json({ ok: true });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (email.length > 200 || !EMAIL.test(email)) return fail(400, "invalid");
  await sql`update chat_conversations set email = ${email} where id = ${conversation.id}`;
  const { online } = await getStatus();
  const isFirstEmail = !conversation.email;
  conversation.email = email;
  const [last] = await sql<{ text: string }[]>`select text from chat_messages where conversation_id = ${conversation.id} and sender = 'user' order by id desc limit 1`;
  return Response.json({ ...(await snapshot(conversation, online)), notify: isFirstEmail ? notice(conversation, last.text) : undefined });
};
