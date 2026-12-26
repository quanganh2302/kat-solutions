"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const errors: Record<number, string> = {
  401: "Mật khẩu không đúng.",
  429: "Bạn đã nhập sai nhiều lần. Hãy thử lại sau 15 phút.",
};

const AdminLogin = ({ enabled }: { enabled: boolean }) => {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    setBusy(true);
    const response = await fetch("/api/admin/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) }).catch(() => null);
    setBusy(false);
    if (response?.ok) return router.refresh();
    setError(errors[response?.status ?? 0] ?? "Chưa đăng nhập được. Bạn thử lại nhé.");
  };

  return <main className="flex min-h-dvh items-center justify-center bg-[#080a12] px-5 text-[#d0d9fb] [color-scheme:dark]">
    <div className="w-full max-w-[400px] rounded-2xl border border-[#3e445b] bg-[#111520] p-8">
      <Image src="/images/kat-logo-dark.svg" alt="KAT Solutions" width={132} height={30} className="h-auto w-[132px]" />
      <h1 className="display mt-8 text-2xl font-semibold">Quản lý chat</h1>
      {enabled ? <form onSubmit={submit} className="mt-6">
        <label htmlFor="password" className="text-sm font-medium">Mật khẩu</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="mt-2 h-12 w-full rounded-lg border border-[#3e445b] bg-[#080a12] px-3 focus-visible:border-[#fdda0d] focus-visible:outline-1 focus-visible:outline-[#fdda0d]" />
        <p role="alert" className="mt-3 text-sm text-[#fca5a5] empty:hidden">{error}</p>
        <button type="submit" disabled={busy} className="focus-ring mt-6 h-12 w-full cursor-pointer rounded-lg bg-[#fdda0d] font-semibold text-[#080a12] disabled:cursor-wait disabled:opacity-60">Đăng nhập</button>
      </form> : <p className="mt-4 leading-7 text-[#aab4d6]">Chưa bật. Cần đặt biến DATABASE_URL và ADMIN_PASSWORD (từ 12 ký tự) rồi deploy lại.</p>}
    </div>
  </main>;
};

export default AdminLogin;
