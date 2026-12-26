import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";

export const metadata: Metadata = { title: "Không tìm thấy trang | KAT Solutions" };

// Trang 404 dùng chung cho mọi đường dẫn nên không biết ngôn ngữ: hiện cả hai.
const NotFound = () => (
  <main className="bg-[#080a12]">
    <SiteHeader active="" />
    <section className="relative overflow-hidden text-[#d0d9fb]">
      <div className="hero-reference-grid" aria-hidden="true" />
      <div className="relative mx-auto flex min-h-[560px] max-w-[720px] flex-col items-center justify-center px-5 py-20 text-center">
        <p className="display text-7xl font-semibold text-[#fdda0d] sm:text-8xl">404</p>
        <h1 className="display mt-6 text-3xl font-semibold leading-tight sm:text-4xl">Không tìm thấy trang này</h1>
        <p className="mt-4 text-lg leading-8 text-[#aab4d6]">Đường dẫn có thể đã đổi hoặc bị gõ nhầm.<br /><span lang="en">This page could not be found.</span></p>
        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Link href="/vi" className="focus-ring inline-flex h-12 items-center rounded-[7px] bg-[#fdda0d] px-6 text-lg font-medium text-[#161927] transition-colors duration-300 hover:bg-[#ffe54d]">Về trang chủ</Link>
          <Link href="/en" lang="en" className="focus-ring inline-flex h-12 items-center rounded-[7px] border border-[#535a79] px-6 text-lg font-medium text-[#d0d9fb] transition-colors duration-300 hover:border-[#fdda0d] hover:text-[#fdda0d]">English home page</Link>
        </div>
      </div>
    </section>
    <SiteFooter />
  </main>
);

export default NotFound;
