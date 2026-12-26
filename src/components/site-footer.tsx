import Link from "next/link";
import { contactEmail, workingHours } from "@/content/site";
import { localizedPath, type Locale } from "@/lib/i18n";

const solutions = [["ERP", "erp"], ["CRM", "crm"], ["Web Platform", "web"], ["AI", "ai"], ["Computer Vision", "computer-vision"]] as const;
const content = {
  vi: { tagline: "Phần mềm cho doanh nghiệp và nhà máy, bắt đầu từ một bước nhỏ.", pages: "Trang", solutions: "Giải pháp", contact: "Liên hệ", links: [["Trang chủ", "/"], ["Dự án", "/projects"], ["Về chúng tôi", "/about"], ["Liên hệ", "/contact"]], place: "Việt Nam" },
  en: { tagline: "Software for businesses and factories, starting with one small step.", pages: "Pages", solutions: "Solutions", contact: "Contact", links: [["Home", "/"], ["Projects", "/projects"], ["About us", "/about"], ["Contact", "/contact"]], place: "Vietnam" },
} as const;

const SiteFooter = ({ locale = "vi" }: { locale?: Locale }) => {
  const text = content[locale];
  const heading = "text-sm font-semibold text-[#fdda0d]";
  return <footer className="border-t border-[#202944] bg-[#080a12] text-[#aab4d6]">
    <div className="mx-auto grid max-w-[1648px] grid-cols-2 gap-10 px-5 py-14 text-[15px] leading-6 lg:grid-cols-[1.6fr_1fr_1fr_1.4fr] lg:px-10">
      <div className="col-span-2 lg:col-span-1">
        <img src="/images/kat-logo-dark.svg" alt="KAT Solutions" className="h-[34.9px] w-[154px]" />
        <p className="mt-5 max-w-[320px]">{text.tagline}</p>
      </div>
      <nav aria-label={text.pages}>
        <p className={heading}>{text.pages}</p>
        <ul className="mt-4 grid gap-2">{text.links.map(([label, href]) => <li key={href}><Link href={localizedPath(locale, href)} className="text-link focus-ring">{label}</Link></li>)}</ul>
      </nav>
      <nav aria-label={text.solutions}>
        <p className={heading}>{text.solutions}</p>
        <ul className="mt-4 grid gap-2">{solutions.map(([label, area]) => <li key={area}><Link href={`${localizedPath(locale, "/projects")}?area=${area}#products`} className="text-link focus-ring">{label}</Link></li>)}</ul>
      </nav>
      <div className="col-span-2 lg:col-span-1">
        <p className={heading}>{text.contact}</p>
        <a href={`mailto:${contactEmail}`} className="text-link focus-ring mt-4 text-[#d0d9fb]">{contactEmail}</a>
        <p className="mt-2">{workingHours[locale]}<br />{text.place}</p>
      </div>
    </div>
    <div className="border-t border-[#202944]"><p className="mx-auto max-w-[1648px] px-5 py-5 text-sm lg:px-10">© 2026 KAT SOLUTIONS</p></div>
  </footer>;
};

export default SiteFooter;
