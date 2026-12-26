"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Conversation = { id: string; email: string | null; locale: string; at: string; preview: string; lastFrom: "user" | "admin"; unread: number };
type Message = { id: string; from: "user" | "admin"; text: string; at: string };
type Data = { online: boolean; conversations: Conversation[]; messages: Message[] };

const POLL_MS = 4000;
const time = (at: string) => new Date(at).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const button = "focus-ring cursor-pointer rounded-lg border border-[#3e445b] px-3 text-sm! font-medium transition-colors duration-300 hover:border-[#fdda0d] hover:text-[#fdda0d]";

const AdminChat = ({ initialId }: { initialId: string | null }) => {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(initialId);
  const [data, setData] = useState<Data | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef(0);

  const load = async (id: string | null) => {
    const current = ++requestRef.current;
    const response = await fetch(`/api/admin/chat${id ? `?c=${id}` : ""}`, { cache: "no-store" }).catch(() => null);
    if (current !== requestRef.current) return; // Đã có lần tải mới hơn (vd vừa chọn khách khác).
    if (response?.status === 401) return router.refresh(); // Hết phiên: server trả về trang đăng nhập.
    if (!response?.ok) return setError("Mất kết nối. Trang sẽ tự thử lại.");
    setError("");
    setData(await response.json());
  };

  // Chỉ hỏi khi trang đang hiện, để hệ thống biết bạn có thật sự đang xem hay không.
  useEffect(() => {
    const poll = () => { if (!document.hidden) load(selectedId); };
    poll();
    const timer = setInterval(poll, POLL_MS);
    document.addEventListener("visibilitychange", poll);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load không phụ thuộc state nào khác
  }, [selectedId]);

  const messages = data?.messages ?? [];
  const lastId = messages.at(-1)?.id;
  const unread = data?.conversations.reduce((sum, c) => sum + c.unread, 0) ?? 0;
  const selected = data?.conversations.find((c) => c.id === selectedId);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [lastId, selectedId]);

  useEffect(() => {
    document.title = `${unread ? `(${unread}) ` : ""}Quản lý chat | KAT Solutions`;
  }, [unread]);

  const call = async (method: string, body: object) => {
    setBusy(true);
    const response = await fetch("/api/admin/chat", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    setBusy(false);
    if (!response?.ok) setError("Chưa thực hiện được. Bạn thử lại nhé.");
    return Boolean(response?.ok);
  };

  const select = (id: string | null) => {
    setSelectedId(id);
    setInput("");
    setData((previous) => previous && { ...previous, messages: [] });
  };

  const reply = async () => {
    const text = input.trim();
    if (!text || busy || !selectedId) return;
    if (!(await call("POST", { id: selectedId, text }))) return;
    setInput("");
    await load(selectedId);
  };

  const toggle = async () => {
    if (data && await call("PATCH", { online: !data.online })) await load(selectedId);
  };

  const remove = async () => {
    if (!window.confirm("Xoá hẳn cuộc trò chuyện này? Không khôi phục lại được.")) return;
    if (await call("DELETE", { id: selectedId })) select(null);
  };

  const logout = async () => {
    await fetch("/api/admin/session", { method: "DELETE" }).catch(() => null);
    router.refresh();
  };

  return <main className="flex h-dvh flex-col bg-[#080a12] text-[#d0d9fb] [color-scheme:dark]">
    <header className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-2 border-b border-[#3e445b] px-3 py-3 md:px-4">
      <h1 className="display mr-auto text-lg md:text-xl font-semibold">Quản lý chat</h1>
      <button type="button" role="switch" aria-checked={data?.online ?? false} disabled={!data || busy} onClick={toggle} title="Tự chuyển sang Không trực nếu bạn không mở trang này trong 30 phút" className={`${button} flex h-10 items-center gap-2`}>
        <span aria-hidden="true" className={`size-2.5 rounded-full ${data?.online ? "bg-[#4ade80]" : "bg-[#868da6]"}`} />{data?.online ? "Đang trực" : "Không trực"}
      </button>
      <button type="button" onClick={logout} className={`${button} h-10`}>Đăng xuất</button>
      <p role="alert" className="w-full text-sm text-[#fca5a5] empty:hidden">{error}</p>
    </header>

    <div className="flex min-h-0 flex-1">
      <nav aria-label="Các cuộc trò chuyện" className={`w-full shrink-0 overflow-y-auto border-[#3e445b] md:block md:w-[340px] md:border-r ${selectedId ? "hidden" : ""}`}>
        {data?.conversations.length === 0 && <p className="p-6 text-[#aab4d6]">Chưa có khách nào nhắn.</p>}
        <ul>
          {data?.conversations.map((c) => <li key={c.id}>
            <button type="button" onClick={() => select(c.id)} aria-current={c.id === selectedId ? "true" : undefined} className={`block w-full cursor-pointer border-b border-[#202944] px-4 py-3.5 text-left transition-colors duration-300 hover:bg-[#111520] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#fdda0d] ${c.id === selectedId ? "bg-[#111520]" : ""}`}>
              <span className="flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate font-medium">{c.email ?? `Khách #${c.id}`}</span>
                {c.unread > 0 && <span className="rounded-full bg-[#fdda0d] px-2 text-xs font-bold leading-5 text-[#080a12]">{c.unread}<span className="sr-only"> tin chưa đọc</span></span>}
                <span className="shrink-0 text-xs text-[#aab4d6]">{time(c.at)}</span>
              </span>
              <span className={`mt-1 block truncate text-sm ${c.unread ? "text-white" : "text-[#aab4d6]"}`}>{c.lastFrom === "admin" && "Bạn: "}{c.preview}</span>
            </button>
          </li>)}
        </ul>
      </nav>

      <section aria-label="Nội dung trò chuyện" className={`min-w-0 flex-1 flex-col ${selectedId ? "flex" : "hidden md:flex"}`}>
        {!selectedId ? <p className="m-auto px-6 text-center text-[#aab4d6]">Chọn một khách ở bên trái để xem và trả lời.</p> : <>
          <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-[#3e445b] px-3 py-3 md:px-4">
            <button type="button" onClick={() => select(null)} aria-label="Về danh sách" title="Về danh sách" className={`${button} h-10 md:hidden`}>←</button>
            <p className="min-w-0 flex-1 truncate font-medium">{selected?.email ?? `Khách #${selectedId}`}{selected?.locale === "en" && <span className="ml-2 text-sm text-[#aab4d6]">Tiếng Anh</span>}</p>
            {selected?.email && <a href={`mailto:${selected.email}`} className={`${button} flex h-10 items-center`}>Gửi email</a>}
            <button type="button" onClick={remove} disabled={busy} className={`${button} h-10 hover:border-[#f87171]! hover:text-[#fca5a5]!`}>Xoá</button>
          </div>
          <div ref={listRef} role="log" aria-label="Tin nhắn" tabIndex={0} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#fdda0d]">
            {messages.map((m) => <div key={m.id} className={`max-w-[85%] md:max-w-[70%] ${m.from === "admin" ? "self-end" : "self-start"}`}>
              <p className={`whitespace-pre-wrap rounded-2xl px-4 py-2.5 leading-6 [overflow-wrap:anywhere] ${m.from === "admin" ? "rounded-br-sm bg-[#fdda0d] text-[#080a12]" : "rounded-bl-sm border border-[#3e445b] bg-[#111520]"}`}>{m.text}</p>
              <p className={`mt-1 text-xs text-[#aab4d6] ${m.from === "admin" ? "text-right" : ""}`}>{time(m.at)}</p>
            </div>)}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); reply(); }} className="flex shrink-0 items-end gap-2 border-t border-[#3e445b] p-3">
            <textarea rows={1} value={input} maxLength={1000} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => {
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              reply();
            }} aria-label="Nhập câu trả lời" placeholder="Nhập câu trả lời..." className="field-sizing-content max-h-40 min-h-11 min-w-0 flex-1 resize-none rounded-lg border border-[#3e445b] bg-[#111520] px-3 py-2 placeholder:text-[#aab4d6] focus-visible:border-[#fdda0d] focus-visible:outline-1 focus-visible:outline-[#fdda0d]" />
            <button type="submit" disabled={!input.trim() || busy} className="focus-ring h-11 shrink-0 cursor-pointer rounded-lg bg-[#fdda0d] px-5 font-semibold text-[#080a12] disabled:cursor-not-allowed disabled:opacity-50">Gửi</button>
          </form>
        </>}
      </section>
    </div>
  </main>;
};

export default AdminChat;
