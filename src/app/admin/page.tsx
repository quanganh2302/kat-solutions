import type { Metadata } from "next";
import AdminChat from "@/features/chat/admin-chat";
import AdminLogin from "@/features/chat/admin-login";
import { adminEnabled, isAdmin } from "@/features/chat/auth";

export const metadata: Metadata = { title: "Quản lý chat | KAT Solutions", description: null, robots: { index: false, follow: false } };

const AdminPage = async ({ searchParams }: { searchParams: Promise<{ c?: string | string[] }> }) => {
  const { c } = await searchParams;
  if (!(await isAdmin())) return <AdminLogin enabled={adminEnabled()} />;
  return <AdminChat initialId={typeof c === "string" && /^\d+$/.test(c) ? c : null} />;
};

export default AdminPage;
