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

// Dự án tiêu biểu: mô tả năng lực KAT ở mảng đó ("KAT xây dựng..."), không phải danh sách tính năng của riêng demo.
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
        title: "ASA — Quản trị doanh nghiệp dịch vụ",
        description: "KAT xây dựng hệ thống ERP và CRM theo quy trình riêng của từng doanh nghiệp, từ khách hàng, công việc đến tài chính.",
        points: ["Quản lý khách hàng, báo giá, hợp đồng và tiến độ.", "Kiểm soát công nợ, dòng tiền, chi phí và lợi nhuận.", "Tích hợp kế toán, hóa đơn điện tử và ký số."],
      },
      en: {
        title: "ASA — Service business management",
        description: "KAT builds ERP and CRM systems around each company's own processes, from customers and daily work to finance.",
        points: ["Manage customers, quotes, contracts, and progress.", "Control receivables, cash flow, costs, and profit.", "Integrate accounting, e-invoicing, and e-signing."],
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
        description: "KAT phát triển nền tảng quản lý đào tạo, kết nối trung tâm, giáo viên, học viên và phụ huynh trên cùng một hệ thống.",
        points: ["Tuyển sinh, xếp lịch, điểm danh và theo dõi học tập.", "Tự động tính học phí, lương và thu phí trực tuyến.", "Cổng phụ huynh, nhắc lịch tự động và trợ lý ảo."],
      },
      en: {
        title: "Teaching center management",
        description: "KAT develops education platforms that connect centers, teachers, students, and parents in one system.",
        points: ["Enrollment, scheduling, attendance, and progress.", "Automated tuition, salaries, and online payments.", "Parent portal, reminders, and a virtual assistant."],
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
        title: "Wonders — Thương mại điện tử",
        description: "KAT xây dựng website thương mại điện tử giúp doanh nghiệp thu hút khách, bán hàng và vận hành trên một nền tảng.",
        points: ["Chuẩn SEO, tải nhanh và tối ưu cho điện thoại.", "Thanh toán trực tuyến, vận chuyển và khuyến mãi.", "Quản lý đơn hàng, tồn kho và bán hàng đa kênh."],
      },
      en: {
        title: "Wonders — E-commerce",
        description: "KAT builds e-commerce websites that help businesses attract customers, sell, and run operations on one platform.",
        points: ["SEO-ready, fast, and optimized for mobile.", "Online payments, shipping, and promotions.", "Manage orders, stock, and multichannel sales."],
      },
    },
  },
  {
    id: "trace-system",
    areas: ["automation", "data"],
    demoUrl: "/demo/trace-system",
    image: "/images/demo-trace-system.webp",
    // Demo không có đăng nhập, chỉ dùng dữ liệu mẫu.
    accounts: [],
    copy: {
      vi: {
        title: "Factory Trace — Truy xuất và OEE nhà máy",
        description: "KAT xây dựng hệ thống truy xuất nguồn gốc và phân tích hiệu suất, giúp nhà máy theo dõi từng máy, từng ca và từng sản phẩm.",
        points: ["Tra cứu hồ sơ từng sản phẩm qua các công đoạn, theo mã và lô vật tư.", "Phân tích OEE, thời gian dừng máy và nguyên nhân tổn thất.", "Mô hình dây chuyền 3D, báo cáo sản lượng và chất lượng."],
      },
      en: {
        title: "Factory Trace — Traceability and OEE",
        description: "KAT builds traceability and performance analysis systems that help factories follow every machine, shift, and product.",
        points: ["Look up each product's record across every step, by code and material lot.", "Analyze OEE, machine downtime, and the causes of losses.", "3D line view with output and quality reports."],
      },
    },
  },
];
