import type { Locale } from "@/lib/i18n";

export const areas = [
  { id: "erp", label: "ERP" },
  { id: "crm", label: "CRM" },
  { id: "web", label: "Web Platform" },
  { id: "ai", label: "AI" },
  { id: "computer-vision", label: "Computer Vision" },
  { id: "automation", label: "Automation" },
  { id: "data", label: "Data" },
  { id: "integration", label: "Integration" },
] as const;

export type AreaId = (typeof areas)[number]["id"];

// points: hai dòng đầu là thứ demo đã có; dòng cuối ("Mở rộng với...") là phần làm thêm khi triển khai, demo CHƯA có.
type ProjectCopy = { title: string; description: string; points: string[] };
// Tài khoản CÔNG KHAI, chỉ xem. Phải khớp prisma/seed-demo.ts trong repo của từng demo.
// Không bao giờ đưa tài khoản có quyền ghi vào đây.
type DemoAccount = { role: Record<Locale, string>; username: string; password: string };
// image: ảnh chụp demo (1280x800) từ tài khoản dữ liệu mẫu, không chụp từ tài khoản thật.
export type Project = { id: string; areas: AreaId[]; demoUrl: string; image: string; accounts: DemoAccount[]; copy: Record<Locale, ProjectCopy> };

export const projects: Project[] = [
  {
    id: "asa",
    areas: ["erp", "crm"],
    demoUrl: "/demo/asa",
    image: "/images/demo-asa.webp",
    accounts: [{ role: { vi: "Quản trị", en: "Administrator" }, username: "demo", password: "KatDemo2026" }],
    copy: {
      vi: {
        title: "ASA — Quản lý Job và vận hành dịch vụ",
        description: "Hệ thống điều hành cho doanh nghiệp dịch vụ, nối liền báo giá, tiến độ, công nợ và lợi nhuận của từng Job.",
        points: ["Kiểm soát tiến độ, công nợ và lãi lỗ từng Job.", "Tự động hóa hợp đồng, chứng từ và bảng lương.", "Mở rộng với kế toán, hóa đơn điện tử và ký số."],
      },
      en: {
        title: "ASA — Job and service operations management",
        description: "An operations system for service businesses that connects quotes, progress, receivables, and profit for every job.",
        points: ["Control progress, receivables, and profit per job.", "Automate contracts, paperwork, and payroll.", "Extend with accounting, e-invoicing, and e-signing."],
      },
    },
  },
  {
    id: "tuition",
    areas: ["web", "erp", "data"],
    demoUrl: "/demo/tuition",
    image: "/images/demo-tuition.webp",
    accounts: [
      { role: { vi: "Quản trị trung tâm", en: "Center administrator" }, username: "demo-admin", password: "KatDemo2026" },
      { role: { vi: "Giáo viên", en: "Teacher" }, username: "demo-giaovien", password: "KatDemo2026" },
    ],
    copy: {
      vi: {
        title: "Quản lý trung tâm dạy học",
        description: "Nền tảng vận hành cho trung tâm và giáo viên dạy riêng, tính học phí và lương từ cùng một dữ liệu điểm danh.",
        points: ["Quản lý lịch dạy, điểm danh, học phí và lương.", "Báo cáo doanh thu, phân quyền và trợ lý ảo hỗ trợ.", "Mở rộng với thu phí QR, nhắc Zalo và cổng phụ huynh."],
      },
      en: {
        title: "Teaching center management",
        description: "An operations platform for teaching centers and private teachers, with tuition and salaries calculated from the same attendance data.",
        points: ["Manage schedules, attendance, tuition, and salaries.", "Revenue reports, permissions, and a virtual assistant.", "Extend with QR payments, Zalo reminders, and a parent portal."],
      },
    },
  },
  {
    id: "shoes",
    areas: ["web"],
    demoUrl: "/demo/shoes",
    image: "/images/demo-shoes.webp",
    // Khách mua hàng không cần tài khoản. Tài khoản admin của shop có quyền ghi nên không công khai.
    accounts: [],
    copy: {
      vi: {
        title: "Wonders — Cửa hàng giày trực tuyến",
        description: "Nền tảng bán hàng trực tuyến trọn quy trình, từ tìm kiếm, đặt hàng đến quản lý tồn kho và doanh thu.",
        points: ["Tìm kiếm, lọc nhanh và đặt hàng không cần tài khoản.", "Quản lý đơn hàng, khuyến mãi và tồn kho theo từng size.", "Mở rộng với SEO, thanh toán online và vận chuyển."],
      },
      en: {
        title: "Wonders — Online shoe store",
        description: "An online sales platform covering the full process, from search and ordering to stock and revenue management. The demo store is in Vietnamese.",
        points: ["Fast search, filters, and checkout without an account.", "Manage orders, promotions, and stock for every size.", "Extend with SEO, online payments, and shipping."],
      },
    },
  },
];
