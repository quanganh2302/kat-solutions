"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import CopyButton from "@/components/copy-button";
import { areas, projects, type AreaId } from "@/content/projects";
import { localizedPath, type Locale } from "@/lib/i18n";

const copy = {
  vi: { title: "Sản phẩm KAT đã xây dựng", filter: "Lọc dự án theo mảng", all: "Tất cả", demo: "Mở demo", screenshot: "Ảnh chụp demo", newTab: "mở trong tab mới", accounts: "Tài khoản dùng thử", readOnly: "Dữ liệu mẫu, chỉ xem.", username: "Tên đăng nhập", password: "Mật khẩu", copy: "Sao chép", copied: "Đã chép", soon: "Sắp ra mắt", soonBody: "Demo cho mảng này đang được chuẩn bị. Hãy trao đổi với KAT về bài toán của bạn.", contact: "Liên hệ KAT" },
  en: { title: "Products KAT has built", filter: "Filter projects by area", all: "All", demo: "Open demo", screenshot: "Demo screenshot", newTab: "opens in a new tab", accounts: "Trial accounts", readOnly: "Sample data, view only.", username: "Username", password: "Password", copy: "Copy", copied: "Copied", soon: "Coming soon", soonBody: "A demo for this area is being prepared. Talk to KAT about the challenge you want to solve.", contact: "Contact KAT" },
} as const;

export const ProjectListView = ({ locale, area }: { locale: Locale; area?: AreaId }) => {
  const text = copy[locale];
  const path = localizedPath(locale, "/projects");
  const visible = area ? projects.filter((project) => project.areas.includes(area)) : projects;

  return <>
    <h2 className="display text-center text-3xl font-semibold text-[#d0d9fb] lg:text-[36px] lg:leading-[50px]">{text.title}</h2>
    <nav aria-label={text.filter} className="mt-8 flex flex-wrap justify-center gap-2">
      {[{ id: undefined, label: text.all }, ...areas].map(({ id, label }) => (
        <Link key={label} href={id ? `${path}?area=${id}` : path} replace scroll={false} aria-current={area === id ? "true" : undefined} className={`focus-ring rounded-lg border px-4 py-2 text-sm font-medium transition-colors duration-300 ${area === id ? "border-[#fdda0d] bg-[#fdda0d] text-[#161927]" : "border-[#34405f] text-[#aab4d6] hover:border-[#fdda0d] hover:text-[#fdda0d]"}`}>{label}</Link>
      ))}
    </nav>
    <div className="mt-16 space-y-20 text-left lg:space-y-32">
      {visible.map((project, index) => {
        const item = project.copy[locale];
        // Đếm từ cuối lên: thẻ cuối luôn có ảnh bên phải, so le với khối "AI & Computer Vision" ngay bên dưới.
        const imageRight = (visible.length - index) % 2 === 1;
        return <article key={project.id} className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-20">
          <img src={project.image} alt={`${text.screenshot}: ${item.title}`} width={1280} height={800} loading="lazy" className={`${imageRight ? "lg:order-2" : ""} h-auto w-full rounded-lg`} />
          <div className="flex flex-col">
          <p className="text-xs font-semibold uppercase leading-4 text-[#ffc700]">{areas.filter(({ id }) => project.areas.includes(id)).map(({ label }) => label).join(" · ")}</p>
          <h3 className="display mt-3 text-3xl font-semibold leading-tight text-[#d0d9fb] lg:text-[36px] lg:leading-[46px]">{item.title}</h3>
          <p className="mt-4 text-base leading-7 text-[#aab4d6] lg:text-lg lg:leading-7">{item.description}</p>
          <ul className="mb-7 mt-5 space-y-3">
            {item.points.map((point) => <li key={point} className="grid grid-cols-[26px_1fr] gap-[22px] text-[15px] leading-[26px] text-[#aab4d6] lg:text-[17px]"><span aria-hidden="true" className="font-semibold text-[#36c58a]">✓</span><span>{point}</span></li>)}
          </ul>
          {project.accounts.length > 0 && <section className="mb-7 rounded-lg border border-[#34405f] bg-[#070911] p-4">
            <h4 className="text-sm font-semibold text-[#d0d9fb]">{text.accounts}</h4>
            <p className="mt-1 text-[13px] text-[#aab4d6]">{text.readOnly}</p>
            {project.accounts.map((account) => <div key={account.username} className="mt-3 border-t border-[#34405f] pt-3 text-sm">
              <p className="font-medium text-[#d0d9fb]">{account.role[locale]}</p>
              <dl className="mt-2 space-y-1.5">
                {[[text.username, account.username], [text.password, account.password]].map(([label, value]) => <div key={label} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <dt className="w-28 text-[#aab4d6]">{label}</dt>
                  <dd className="flex items-center gap-3"><code className="text-[#d0d9fb]">{value}</code><CopyButton value={value} label={text.copy} copied={text.copied} /></dd>
                </div>)}
              </dl>
            </div>)}
          </section>}
          {/* Demo là app Next.js khác (multi-zone) nên dùng <a>, không dùng <Link>. */}
          <a href={project.demoUrl} target="_blank" rel="noopener" aria-label={`${text.demo}: ${item.title} (${text.newTab})`} className="button-hover focus-ring self-start rounded-[7px] bg-[#fdda0d] px-5 py-2.5 text-sm font-semibold text-[#161927]">{text.demo}&nbsp;&nbsp;↗</a>
          </div>
        </article>;
      })}
      {visible.length === 0 && <div className="rounded-xl border border-dashed border-[#34405f] p-10 text-center">
        <h3 className="display text-2xl font-semibold text-[#d0d9fb]">{text.soon}</h3>
        <p className="mt-3 leading-7 text-[#aab4d6]">{text.soonBody}</p>
        <Link href={localizedPath(locale, "/contact")} className="text-link focus-ring mt-5 font-medium text-[#d0d9fb]">{text.contact}&nbsp;&nbsp;›</Link>
      </div>}
    </div>
  </>;
};

const ProjectList = ({ locale }: { locale: Locale }) => {
  const param = useSearchParams().get("area");
  return <ProjectListView locale={locale} area={areas.find(({ id }) => id === param)?.id} />;
};

export default ProjectList;
