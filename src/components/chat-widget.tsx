"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import SendIcon from "@/components/send-icon";
import { contactEmail } from "@/content/site";
import { startPolling, useRecentChange } from "@/features/chat/poll";
import { sendEmail } from "@/lib/emailjs";
import { localizedPath, type Locale } from "@/lib/i18n";

const content = {
  vi: {
    open: "Mở khung chat", close: "Đóng khung chat", title: "Chat với KAT", greeting: "Xin chào! Bạn muốn trao đổi điều gì với KAT Solutions?",
    placeholder: "Nhập tin nhắn...", send: "Gửi", newChat: "Cuộc trò chuyện mới", history: "Lịch sử trò chuyện", expand: "Phóng to", shrink: "Thu nhỏ",
    historyEmpty: "Chưa có cuộc trò chuyện nào.", historyNote: "Lịch sử chỉ lưu trên trình duyệt này, tối đa 20 cuộc trò chuyện.",
    notice: "Trợ lý chat đang được thiết lập nên chưa thể trả lời, và tin nhắn này chưa được gửi tới KAT. Bạn có thể viết cho chúng tôi qua trang Liên hệ.", contact: "Đến trang Liên hệ",
    online: "Chúng tôi đang trực và sẽ trả lời bạn ngay tại đây.", offline: "Hiện chưa có người trực. Bạn cứ nhắn và để lại email, chúng tôi sẽ trả lời sau.",
    emailLabel: "Email để nhận trả lời", emailSave: "Lưu", emailSaving: "Đang lưu...", retry: "Chưa gửi được. Gửi lại", emailSaved: "Đã lưu email. Chúng tôi sẽ trả lời tại đây hoặc qua email.",
    failed: "Chưa gửi được. Bạn thử lại sau ít phút hoặc viết cho chúng tôi qua trang Liên hệ.", privacy: "Nội dung chat được lưu lại để KAT Solutions tư vấn cho bạn.", unread: "có tin nhắn mới", historyNoteLive: "Danh sách này chỉ hiện trên trình duyệt bạn đang dùng, tối đa 20 cuộc trò chuyện.",
  },
  en: {
    open: "Open chat", close: "Close chat", title: "Chat with KAT", greeting: "Hello! What would you like to discuss with KAT Solutions?",
    placeholder: "Type a message...", send: "Send", newChat: "New conversation", history: "Conversation history", expand: "Expand", shrink: "Shrink",
    historyEmpty: "No conversations yet.", historyNote: "History is saved in this browser only, up to 20 conversations.",
    notice: "The chat assistant is still being set up, so it cannot reply yet and this message has not been sent to KAT. You can write to us through the Contact page.", contact: "Go to the Contact page",
    online: "We are here and will reply to you right in this chat.", offline: "No one is available right now. Leave a message and your email, and we will get back to you.",
    emailLabel: "Email for our reply", emailSave: "Save", emailSaving: "Saving...", retry: "Not sent. Try again", emailSaved: "Email saved. We will reply here or by email.",
    failed: "We could not send this. Please try again in a few minutes or use the Contact page.", privacy: "This chat is saved so KAT Solutions can advise you.", unread: "new message", historyNoteLive: "This list only appears in the browser you are using, up to 20 conversations.",
  },
} as const;

// "notice" không lưu chữ: hiển thị theo ngôn ngữ của trang đang mở.
type Message = { from: "user" | "admin"; text: string } | { from: "notice" };
// id = thời điểm bắt đầu. key có khi cuộc trò chuyện nằm trên server; seen = số tin của KAT mà khách đã xem.
type Conversation = { id: number; messages: Message[]; key?: string; hasEmail?: boolean; seen?: number };
type Snapshot = { key: string; online: boolean; hasEmail: boolean; messages: Message[]; notify?: { id: string; email: string | null; text: string } };
// Tin đã hiện trên màn hình nhưng server chưa xác nhận. chat = id cuộc trò chuyện, key có khi cuộc đó đã nằm trên server.
type Outgoing = { id: number; chat: number; key?: string; text: string; failed?: boolean };
type Store = { activeId: number | null; conversations: Conversation[] }; // mới nhất trước

const STORAGE_KEY = "kat-chat";
const MAX_CONVERSATIONS = 20;
const EMPTY: Store = { activeId: null, conversations: [] };

const isMessage = (m: Partial<{ from: string; text: unknown }> | null) => m?.from === "notice" || ((m?.from === "user" || m?.from === "admin") && typeof m.text === "string");
const isConversation = (c: Partial<Conversation> | null) => Number.isFinite(c?.id) && Array.isArray(c?.messages) && c.messages[0]?.from === "user" && c.messages.every(isMessage);

const loadStore = (): Store => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!Array.isArray(raw?.conversations)) return EMPTY;
    const conversations: Conversation[] = raw.conversations.filter(isConversation);
    return { conversations, activeId: conversations.some((c) => c.id === raw.activeId) ? raw.activeId : null };
  } catch {
    return EMPTY; // Render trên server, trình duyệt chặn storage hoặc dữ liệu hỏng.
  }
};

const saveStore = (store: Store) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {} // Không lưu được thì vẫn chat được đến khi tải lại trang.
};

const put = ({ activeId, conversations }: Store, next: Conversation, activate = false): Store =>
  ({ activeId: activate ? next.id : activeId, conversations: [next, ...conversations.filter((c) => c.id !== next.id)].slice(0, MAX_CONVERSATIONS) });

const adminCount = (c?: Conversation) => c?.messages.filter((m) => m.from === "admin").length ?? 0;

const request = async (method: "POST" | "PATCH", body: object): Promise<Snapshot | null> => {
  // keepalive: khách vừa gửi xong đã đóng trang thì tin vẫn tới nơi.
  const response = await fetch("/api/chat", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true }).catch(() => null);
  return response?.ok ? response.json() : null;
};

// Mail báo đi từ trình duyệt của khách, giống biểu mẫu liên hệ. Gửi được mới đánh dấu, để lần sau còn thử lại.
const notifyOwner = async ({ key, notify }: Snapshot) => {
  if (!notify) return;
  const message = `[KAT Chat]\n${notify.text}\n\n${notify.email ? `Email của khách: ${notify.email}` : "Khách chưa để lại email."}\nTrả lời tại: ${window.location.origin}/admin?c=${notify.id}`;
  if (await sendEmail({ name: "khách chat trên web KAT", email: notify.email ?? contactEmail, message })) await request("PATCH", { key, notified: true });
};

// Chưa bật chat trực tiếp (không có database): trả về một thông báo cố định.
const getReply = (): Message => ({ from: "notice" });

const addMessage = ({ activeId, conversations }: Store, text: string): Store => {
  const active = conversations.find((c) => c.id === activeId) ?? { id: Date.now(), messages: [] };
  const next: Conversation = { ...active, messages: [...active.messages, { from: "user", text }, getReply()] };
  return put({ activeId, conversations }, next, true);
};

const createOutgoing = (text: string, chat: number | null, key?: string): Outgoing => ({ id: Math.random(), chat: chat ?? Date.now(), key, text });

const iconButton = "focus-ring flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors duration-300 enabled:hover:bg-[#202944] enabled:hover:text-[#fdda0d] disabled:cursor-not-allowed disabled:opacity-40";
const icon = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const ChatWidget = ({ locale, live }: { locale: Locale; live: boolean }) => {
  const t = content[locale];
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [input, setInput] = useState("");
  const [online, setOnline] = useState<boolean | null>(null);
  const [outbox, setOutbox] = useState<Outgoing[]>([]);
  const [emailStatus, setEmailStatus] = useState<"idle" | "saving" | "failed">("idle");
  // Khung chat luôn đóng lúc mới tải nên đọc localStorage ở đây không gây lệch hydration.
  const [store, setStore] = useState(loadStore);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const queue = useRef(Promise.resolve());
  const queued = useRef(0);
  const version = useRef(0); // Tăng mỗi lần ghi, để bỏ kết quả hỏi định kỳ đã cũ.
  const keys = useRef(new Map<number, string>());
  const notifying = useRef(false);

  const active = store.conversations.find((c) => c.id === store.activeId);

  const activeKey = active?.key;
  const activeId = active?.id;
  const waiting = outbox.filter((m) => m.chat === store.activeId);
  const messages: (Message & { outgoing?: Outgoing })[] = [...(active?.messages ?? []), ...waiting.map((outgoing) => ({ from: "user" as const, text: outgoing.text, outgoing }))];
  const isChatting = useRecentChange(messages.length);
  const unread = adminCount(active) > (active?.seen ?? 0);

  const update = (next: Store) => {
    setStore(next);
    saveStore(next);
  };

  // Server là bản gốc: mỗi lần nhận về thì thay toàn bộ tin nhắn của cuộc trò chuyện.
  const receive = (id: number, { key, online, hasEmail, messages }: Snapshot, { create = false, seen = true } = {}) => {
    setOnline(online);
    setStore((previous) => {
      const old = previous.conversations.find((c) => c.id === id);
      if (!old && !create) return previous;
      const next: Conversation = { id, key, hasEmail, messages, seen: seen ? adminCount({ id, messages }) : old?.seen };
      if (JSON.stringify(old) === JSON.stringify(next)) return previous; // Không đổi thì không cuộn lại khung chat.
      const store = put(previous, next);
      saveStore(store);
      return store;
    });
  };

  // Mở khung: hỏi mỗi 4 giây, đang trò chuyện thì 1,5 giây. Đóng khung: 30 và 6 giây, chỉ khi đã có cuộc trò chuyện.
  // ponytail: hỏi định kỳ, đổi sang kênh đẩy (SSE/WebSocket) nếu lượng khách lớn.
  useEffect(() => {
    if (!live || (!open && !activeKey)) return;
    let stopped = false;
    const poll = async () => {
      if (document.hidden || queued.current) return;
      const started = version.current;
      const response = await fetch("/api/chat", { headers: activeKey ? { "x-chat-key": activeKey } : {}, cache: "no-store" }).catch(() => null);
      if (stopped || !response?.ok) return;
      const data = await response.json();
      if (stopped || started !== version.current) return;
      if (activeKey && activeId) receive(activeId, data, { seen: open });
      else setOnline(data.online);
    };
    const stop = startPolling(poll, () => isChatting.current() ? (open ? 1500 : 6000) : (open ? 4000 : 30000));
    return () => {
      stopped = true;
      stop();
    };
  }, [live, open, activeKey, activeId, isChatting]);

  // Đồng bộ giữa các tab để tab này không ghi đè cuộc trò chuyện của tab kia.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) setStore(loadStore());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (open && !showHistory) inputRef.current?.focus();
    if (!open && wasOpen.current) launcherRef.current?.focus();
    wasOpen.current = open;
  }, [open, showHistory]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.isComposing) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [active, outbox, open, showHistory]);

  // Ghi lần lượt: giữ đúng thứ tự tin, và tin thứ hai của cuộc mới chờ được key từ tin đầu.
  const enqueue = (job: () => Promise<void>) => {
    queued.current++;
    queue.current = queue.current.then(async () => {
      version.current++;
      await job();
    }).catch(() => {}).finally(() => {
      version.current++;
      queued.current--;
    });
  };

  const deliver = (message: Outgoing) => enqueue(async () => {
    const data = await request("POST", { key: keys.current.get(message.chat) ?? message.key, text: message.text, locale });
    if (!data) {
      setOutbox((all) => all.map((m) => m.id === message.id ? { ...m, failed: true } : m));
      return;
    }
    keys.current.set(message.chat, data.key);
    setOutbox((all) => all.filter((m) => m.id !== message.id));
    // Key đổi nghĩa là cuộc cũ đã bị xoá trên server: cuộc mới thay chỗ của nó.
    receive(message.chat, data, { create: true });
    if (notifying.current) return; // Đang gửi mail cho tin trước, link trong mail mở cùng cuộc trò chuyện.
    notifying.current = true;
    notifyOwner(data).finally(() => { notifying.current = false; });
  });

  const send = () => {
    const text = input.trim();
    if (!text) return;
    inputRef.current?.focus();
    setInput("");
    if (!live) return update(addMessage(store, text));
    const message = createOutgoing(text, store.activeId, activeKey);
    setStore((previous) => ({ ...previous, activeId: message.chat }));
    setOutbox((all) => [...all, message]); // Hiện ngay, lưu lên server sau.
    deliver(message);
  };

  const retry = (message: Outgoing) => {
    setOutbox((all) => all.map((m) => m.id === message.id ? { ...m, failed: false } : m));
    deliver(message);
  };

  const saveEmail = (email: string) => {
    if (!activeId) return;
    setEmailStatus("saving");
    enqueue(async () => {
      const data = await request("PATCH", { key: activeKey, email });
      setEmailStatus(data ? "idle" : "failed");
      if (!data) return;
      receive(activeId, data);
      notifyOwner(data);
    });
  };

  const startNew = () => {
    update({ ...store, activeId: null });
    setShowHistory(false);
    inputRef.current?.focus();
  };

  const bubble = "max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-[21px] [overflow-wrap:anywhere]";
  const botBubble = `${bubble} self-start rounded-bl-sm border border-[#3e445b] bg-[#0a1128] text-[#d0d9fb]`;

  return <div lang={locale}>
    <button ref={launcherRef} type="button" onClick={() => { setShowHistory(false); setOpen(true); }} aria-label={unread ? `${t.open}, ${t.unread}` : t.open} title={t.open} aria-haspopup="dialog" aria-expanded={open} className={`focus-ring fixed bottom-5 right-5 z-40 size-14 cursor-pointer items-center justify-center rounded-full border-2 border-[#080a12] bg-[#fdda0d] text-[#080a12] shadow-[0_8px_24px_rgba(3,5,10,.45)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:scale-105 sm:bottom-6 sm:right-6 ${open ? "hidden" : "flex"}`}>
      <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden>
        <path fill="currentColor" d="M12 3C6.5 3 2 6.8 2 11.5c0 2.5 1.3 4.8 3.4 6.3-.1 1.2-.6 2.3-1.4 3.2 1.9-.1 3.6-.8 4.9-1.8 1 .2 2 .3 3.1.3 5.5 0 10-3.6 10-8S17.5 3 12 3Z" />
        <path stroke="#fdda0d" strokeWidth="2.5" strokeLinecap="round" d="M8 11.5h0M12 11.5h0M16 11.5h0" />
      </svg>
      {unread && <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 size-4 rounded-full border-2 border-[#080a12] bg-[#ef4444]" />}
    </button>

    {/* z-40 và chừa 64px phía trên: luôn nằm dưới header dính (z-50). */}
    {open && <section role="dialog" aria-label={t.title} className={`fixed inset-x-3 bottom-3 z-40 flex h-[calc(100dvh-88px)] flex-col overflow-hidden rounded-2xl border border-[#3b82f6] [color-scheme:dark] bg-[#111520] text-[#d0d9fb] shadow-[0_0_0_4px_rgba(59,130,246,.18),0_24px_64px_rgba(3,5,10,.75)] sm:left-auto sm:right-6 sm:bottom-6 ${expanded ? "sm:h-[calc(100dvh-112px)] sm:w-[min(760px,calc(100vw-48px))]" : "sm:h-[min(600px,calc(100dvh-112px))] sm:w-[400px]"}`}>
      <div className="flex shrink-0 items-center gap-2.5 border-b-2 border-[#fdda0d] bg-[#0a1128] py-3 pl-4 pr-2">
        {/* Mèo màu đen và vàng nên cần nền sáng để thấy rõ trên thanh tiêu đề tối. */}
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-[#fdda0d] bg-[#eef1fb]"><Image src="/images/chatbot.png" alt="" width={38} height={38} /></span>
        <h2 className="display min-w-0 flex-1 truncate text-base font-bold text-white">{t.title}</h2>
        <div className="flex shrink-0">
          <button type="button" onClick={() => setShowHistory(!showHistory)} aria-pressed={showHistory} aria-label={t.history} title={t.history} className={`${iconButton} ${showHistory ? "bg-[#202944] text-[#fdda0d]" : ""}`}>
            <svg {...icon}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5m4-1v5l4 2" /></svg>
          </button>
          <button type="button" onClick={startNew} disabled={!showHistory && !messages.length} aria-label={t.newChat} title={t.newChat} className={iconButton}>
            <svg {...icon}><path d="M21 11.5c0 4.4-4 8-9 8-1 0-2-.1-2.9-.4L4 21l1.3-3.7A7.5 7.5 0 0 1 3 11.5c0-4.4 4-8 9-8s9 3.6 9 8ZM12 8.5v6m-3-3h6" /></svg>
          </button>
          <button type="button" onClick={() => setExpanded(!expanded)} aria-pressed={expanded} aria-label={expanded ? t.shrink : t.expand} title={expanded ? t.shrink : t.expand} className={`${iconButton} max-sm:hidden`}>
            <svg {...icon}><path d={expanded ? "M20 4l-6 6m0-5v5h5M4 20l6-6m-5 0h5v5" : "M14 10l6-6m-5 0h5v5M10 14l-6 6m0-5v5h5"} /></svg>
          </button>
          <button type="button" onClick={() => setOpen(false)} aria-label={t.close} title={t.close} className={iconButton}>
            <svg {...icon}><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
      </div>

      {showHistory ? <>
        <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain p-4">
          {store.conversations.length === 0 && <li className="m-auto text-sm text-[#aab4d6]">{t.historyEmpty}</li>}
          {store.conversations.map(({ id, messages }) => <li key={id}>
            <button type="button" onClick={() => { update({ ...store, activeId: id }); setShowHistory(false); }} aria-current={id === store.activeId ? "true" : undefined} className={`focus-ring w-full cursor-pointer rounded-lg border bg-[#0a1128] px-3.5 py-2.5 text-left transition-colors duration-300 hover:border-[#fdda0d] ${id === store.activeId ? "border-[#3b82f6]" : "border-[#3e445b]"}`}>
              <span className="block truncate text-sm font-medium">{messages[0].from === "user" && messages[0].text}</span>
              <span className="mt-0.5 block text-xs text-[#aab4d6]">{new Date(id).toLocaleString(locale === "vi" ? "vi-VN" : "en-GB", { dateStyle: "short", timeStyle: "short" })}</span>
            </button>
          </li>)}
        </ul>
        <p className="shrink-0 border-t border-[#3e445b] px-4 py-3 text-xs leading-[18px] text-[#aab4d6]">{live ? t.historyNoteLive : t.historyNote}</p>
      </> : <>
        <div ref={listRef} role="log" aria-live="polite" aria-label={t.title} tabIndex={0} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#fdda0d]">
          <p className={botBubble}>{t.greeting}</p>
          {live && online !== null && <p className="flex items-start gap-2 text-xs leading-[18px] text-[#aab4d6]"><span aria-hidden="true" className={`mt-[5px] size-2 shrink-0 rounded-full ${online ? "bg-[#4ade80]" : "bg-[#868da6]"}`} />{online ? t.online : t.offline}</p>}
          {messages.map((message, index) => message.from === "user"
            ? <div key={index} className="flex max-w-[85%] flex-col items-end self-end">
              {/* Chỉ mờ đi khi server trả lời chậm hơn 0,7 giây. */}
              <p className={`${bubble} max-w-full! rounded-br-sm bg-[#fdda0d] text-[#080a12] ${message.outgoing && !message.outgoing.failed ? "opacity-60 transition-opacity delay-700 duration-300 starting:opacity-100" : ""}`}>{message.text}</p>
              {message.outgoing?.failed && <button type="button" onClick={() => retry(message.outgoing!)} className="focus-ring mt-1 cursor-pointer rounded text-xs! leading-[18px] text-[#fca5a5] underline underline-offset-4">{t.retry}</button>}
            </div>
            : message.from === "admin" ? <p key={index} className={botBubble}>{message.text}</p>
            : <div key={index} className={botBubble}>
              <p>{t.notice}</p>
              <Link href={localizedPath(locale, "/contact")} onClick={() => setOpen(false)} className="focus-ring mt-2 inline-block font-semibold text-[#fdda0d] underline underline-offset-4">{t.contact}</Link>
            </div>)}
          {live && active?.key && (active.hasEmail ? <p className="text-xs leading-[18px] text-[#aab4d6]">{t.emailSaved}</p> : online === false && <form onSubmit={(e) => { e.preventDefault(); saveEmail(String(new FormData(e.currentTarget).get("email"))); }} className="rounded-2xl border border-[#3e445b] bg-[#0a1128] p-3.5">
            <label className="block text-sm font-medium" htmlFor="chat-email">{t.emailLabel}</label>
            <div className="mt-2 flex gap-2">
              <input id="chat-email" name="email" type="email" required maxLength={200} autoComplete="email" placeholder="name@company.com" className="h-11 min-w-0 flex-1 rounded-lg border border-[#3e445b] bg-[#080a12] px-3 placeholder:text-[#aab4d6] focus-visible:border-[#fdda0d] focus-visible:outline-1 focus-visible:outline-[#fdda0d]" />
              <button type="submit" disabled={emailStatus === "saving"} className="focus-ring h-11 shrink-0 cursor-pointer rounded-lg border border-[#fdda0d] px-4 text-sm! font-semibold! text-[#fdda0d] disabled:cursor-wait disabled:opacity-60">{emailStatus === "saving" ? t.emailSaving : t.emailSave}</button>
            </div>
          </form>)}
          {(emailStatus === "failed" || waiting.some((m) => m.failed)) && <p role="alert" className="text-sm leading-[21px] text-[#fca5a5]">{t.failed} <Link href={localizedPath(locale, "/contact")} onClick={() => setOpen(false)} className="focus-ring underline underline-offset-4">{t.contact}</Link></p>}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex shrink-0 items-end gap-2 border-t border-[#3e445b] bg-[#0a1128] p-3">
          <textarea ref={inputRef} rows={1} value={input} maxLength={1000} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            send();
          }} aria-label={t.placeholder} placeholder={t.placeholder} className="field-sizing-content max-h-32 min-h-11 min-w-0 flex-1 resize-none rounded-lg border border-[#3e445b] bg-[#080a12] px-3 py-2 placeholder:text-[#aab4d6] focus-visible:border-[#fdda0d] focus-visible:outline-1 focus-visible:outline-[#fdda0d]" />
          <button type="submit" disabled={!input.trim()} aria-label={t.send} title={t.send} className="focus-ring flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#fdda0d] text-[#080a12] transition-opacity duration-300 disabled:cursor-not-allowed disabled:opacity-50"><SendIcon /></button>
        </form>
        {live && <p className="shrink-0 bg-[#0a1128] px-3 pb-3 text-xs leading-[18px] text-[#aab4d6]">{t.privacy}</p>}
      </>}
    </section>}
  </div>;
};

// Root layout không biết locale nên suy ra từ URL; các route không có tiền tố là tiếng Việt.
const SiteChat = ({ live }: { live: boolean }) => {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return <ChatWidget live={live} locale={pathname === "/en" || pathname.startsWith("/en/") ? "en" : "vi"} />;
};

export default SiteChat;
