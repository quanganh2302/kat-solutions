import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "kat-admin";
const MAX_AGE = 7 * 24 * 60 * 60; // giây
const MIN_LENGTH = 12;

const secret = () => {
  const password = process.env.ADMIN_PASSWORD ?? "";
  return password.length >= MIN_LENGTH ? password : null;
};

export const adminEnabled = () => Boolean(process.env.DATABASE_URL && secret());

// Ký bằng chính mật khẩu: đổi mật khẩu là mọi phiên cũ hết hiệu lực.
const sign = (value: string) => createHmac("sha256", secret() ?? "").update(value).digest("hex");
const equal = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export const passwordMatches = (input: unknown) => {
  const password = secret();
  return Boolean(password && typeof input === "string" && equal(input, password));
};

export const startSession = async () => {
  const expires = String(Date.now() + MAX_AGE * 1000);
  // lax (không phải strict) để bấm link từ mail báo vào vẫn còn đăng nhập.
  (await cookies()).set(COOKIE, `${expires}.${sign(`session:${expires}`)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE });
};

export const endSession = async () => (await cookies()).delete(COOKIE);

export const isAdmin = async () => {
  if (!secret()) return false;
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return Boolean(expires && signature && equal(signature, sign(`session:${expires}`)) && Number(expires) > Date.now());
};

// Chỉ lưu bản băm của IP, đủ để giới hạn số lần gửi.
export const ipHash = (request: Request) =>
  sign(`ip:${request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown"}`).slice(0, 32);
