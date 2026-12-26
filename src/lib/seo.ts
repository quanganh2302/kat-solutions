import type { Metadata } from "next";
import { localizedPath, type Locale } from "@/lib/i18n";

export const siteUrl = "https://www.kat-solutions.net";

const pages = {
  "/": {
    vi: ["KAT Solutions | Phần mềm ERP, CRM, Web và AI cho doanh nghiệp", "KAT Solutions xây dựng ERP, CRM, nền tảng Web, AI và Computer Vision cho doanh nghiệp và nhà máy, bắt đầu từ một bước nhỏ."],
    en: ["KAT Solutions | ERP, CRM, Web, and AI software for business", "KAT Solutions builds ERP, CRM, Web platforms, AI, and Computer Vision for businesses and factories, starting with one small step."],
  },
  "/projects": {
    vi: ["Dự án và năng lực | KAT Solutions", "Dùng thử demo quản trị doanh nghiệp, quản lý trung tâm dạy học và cửa hàng trực tuyến do KAT Solutions xây dựng."],
    en: ["Projects and capabilities | KAT Solutions", "Try demos built by KAT Solutions: business management, teaching center management, and an online store."],
  },
  "/about": {
    vi: ["Về chúng tôi | KAT Solutions", "Tầm nhìn, sứ mệnh, giá trị cốt lõi và cách KAT Solutions đồng hành cùng doanh nghiệp trong chuyển đổi số."],
    en: ["About us | KAT Solutions", "The vision, mission, and core values of KAT Solutions, and how we work with businesses going digital."],
  },
  "/contact": {
    vi: ["Liên hệ | KAT Solutions", "Kể cho KAT Solutions việc đang tốn thời gian nhất của bạn. Chúng tôi thường phản hồi trong 1–2 ngày làm việc."],
    en: ["Contact | KAT Solutions", "Tell KAT Solutions what takes up too much of your day. We usually reply within 1–2 business days."],
  },
} as const;

export type PagePath = keyof typeof pages;
export const pagePaths = Object.keys(pages) as PagePath[];

export const languageUrls = (path: PagePath) => ({ vi: siteUrl + localizedPath("vi", path), en: siteUrl + localizedPath("en", path) });

// Route không có tiền tố (/, /about...) dùng bản "vi" nên canonical trỏ về /vi/..., tránh trùng nội dung.
export const pageMetadata = (locale: Locale, path: PagePath): Metadata => {
  const [title, description] = pages[path][locale];
  const urls = languageUrls(path);
  return {
    title,
    description,
    alternates: { canonical: urls[locale], languages: { ...urls, "x-default": urls.vi } },
    openGraph: { title, description, url: urls[locale], siteName: "KAT Solutions", locale: locale === "vi" ? "vi_VN" : "en_US", type: "website", images: [{ url: "/images/og.png", width: 1200, height: 630, alt: "KAT Solutions" }] },
    twitter: { card: "summary_large_image" },
  };
};
