import type { Locale } from "@/lib/i18n";

export type SolutionCard = { tag: string; title: string; description: string; image: string };

const solutionCardsVi: SolutionCard[] = [
  { tag: "ERP & CRM", title: "Kết nối quản trị, dữ liệu và vận hành trên một nền tảng", description: "Chuẩn hóa quy trình, giảm dữ liệu phân mảnh và tạo góc nhìn thống nhất cho doanh nghiệp.", image: "/images/demo-asa.webp" },
  { tag: "WEB PLATFORM", title: "Bán hàng và phục vụ khách trên nền tảng Web", description: "Website, cửa hàng trực tuyến và ứng dụng web chạy tốt trên mọi thiết bị.", image: "/images/demo-shoes.webp" },
  { tag: "AI & AUTOMATION", title: "Đưa AI vào quy trình vận hành doanh nghiệp", description: "Phân tích dữ liệu, phát hiện bất thường và hỗ trợ đội ngũ ra quyết định nhanh hơn.", image: "/images/solution-automation.svg" },
  { tag: "COMPUTER VISION", title: "Quan sát và tự động hóa bằng thị giác máy tính", description: "Kết nối camera với AI để kiểm tra, giám sát và cảnh báo theo thời gian thực.", image: "/images/solution-vision.svg" },
];

const solutionCardsEn: SolutionCard[] = [
  { tag: "ERP & CRM", title: "Connect management, data, and operations on one platform", description: "Standardize workflows, reduce fragmented data, and create a shared view of the business.", image: "/images/demo-asa.webp" },
  { tag: "WEB PLATFORM", title: "Sell and serve customers on the Web", description: "Websites, online stores, and web apps that work well on every device.", image: "/images/demo-shoes.webp" },
  { tag: "AI & AUTOMATION", title: "Bring AI into day-to-day business operations", description: "Analyze data, detect anomalies, and help teams make faster decisions.", image: "/images/solution-automation.svg" },
  { tag: "COMPUTER VISION", title: "Observe and automate with computer vision", description: "Connect cameras with AI for real-time inspection, monitoring, and alerts.", image: "/images/solution-vision.svg" },
];

export const solutionCardsByLocale: Record<Locale, SolutionCard[]> = { vi: solutionCardsVi, en: solutionCardsEn };

export const contactEmail = "anh.doanquang98@gmail.com";
export const workingHours: Record<Locale, string> = { vi: "Thứ Hai – Thứ Bảy · 08:30 – 17:30", en: "Monday – Saturday · 08:30 – 17:30" };
