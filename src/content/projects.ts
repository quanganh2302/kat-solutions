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

type ProjectCopy = { title: string; description: string; points: string[] };
// Tài khoản CÔNG KHAI, chỉ xem. Phải khớp prisma/seed-demo.ts trong repo của từng demo.
// Không bao giờ đưa tài khoản có quyền ghi vào đây.
type DemoAccount = { role: Record<Locale, string>; username: string; password: string };
export type Project = { id: string; areas: AreaId[]; demoUrl: string; accounts: DemoAccount[]; copy: Record<Locale, ProjectCopy> };

export const projects: Project[] = [
  {
    id: "asa",
    areas: ["erp", "crm"],
    demoUrl: "/demo/asa",
    accounts: [{ role: { vi: "Quản trị", en: "Administrator" }, username: "demo", password: "KatDemo2026" }],
    copy: {
      vi: {
        title: "ASA — Quản lý Job và vận hành dịch vụ",
        description: "Hệ thống nội bộ cho doanh nghiệp dịch vụ: theo dõi từng Job từ khách hàng, người phụ trách đến tiến độ và chứng từ.",
        points: ["Danh mục khách hàng và dịch vụ gắn với từng Job.", "Theo dõi tiến độ, thời hạn và giá trị hợp đồng.", "Sinh biểu mẫu hợp đồng, đề nghị thanh toán và nghiệm thu."],
      },
      en: {
        title: "ASA — Job and service operations management",
        description: "An internal system for service businesses that tracks each job from customer and owner through to progress and paperwork.",
        points: ["Customer and service records linked to every job.", "Progress, deadline, and contract value tracking.", "Generated contracts, payment requests, and acceptance minutes."],
      },
    },
  },
  {
    id: "tuition",
    areas: ["web", "erp", "data"],
    demoUrl: "/demo/tuition",
    accounts: [
      { role: { vi: "Quản trị trung tâm", en: "Center administrator" }, username: "demo-admin", password: "KatDemo2026" },
      { role: { vi: "Giáo viên", en: "Teacher" }, username: "demo-giaovien", password: "KatDemo2026" },
    ],
    copy: {
      vi: {
        title: "Quản lý trung tâm dạy nhạc",
        description: "Nền tảng Web cho trung tâm và giáo viên dạy nhạc, quản lý lớp học, điểm danh, học phí và lương trên cùng một nguồn dữ liệu.",
        points: ["Phân quyền riêng cho quản trị viên và giáo viên.", "Học phí và lương được tính từ dữ liệu điểm danh.", "Dashboard tổng hợp, giao diện tiếng Việt và tiếng Anh."],
      },
      en: {
        title: "Music center management",
        description: "A Web platform for music centers and teachers that manages classes, attendance, tuition, and salaries from one source of data.",
        points: ["Separate permissions for administrators and teachers.", "Tuition and salaries calculated from attendance data.", "Summary dashboard with Vietnamese and English interfaces."],
      },
    },
  },
];
