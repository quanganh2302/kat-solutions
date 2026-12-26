import { Suspense } from "react";
import CtaBanner from "@/components/cta-banner";
import ProjectList, { ProjectListView } from "@/components/project-list";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import type { Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("vi", "/projects");

const features = [
  {
    title: "AI & Computer Vision",
    description: "KAT phát triển các ứng dụng AI và thị giác máy tính theo bài toán riêng — từ kiểm tra chất lượng đến giám sát và hỗ trợ ra quyết định.",
    points: ["Phát hiện lỗi, vật thể và bất thường theo thời gian thực.", "OCR, phân loại và đo lường được tinh chỉnh theo dữ liệu thực tế.", "Kết nối cảnh báo và kết quả phân tích với hệ thống vận hành."],
  },
  {
    title: "ERP, CRM & Dữ liệu hợp nhất",
    description: "Chuẩn hóa quy trình và kết nối dữ liệu quản trị trên một nền tảng phù hợp với cách doanh nghiệp thực sự vận hành.",
    points: ["Liên kết bán hàng, kho, tài chính, sản xuất và chăm sóc khách hàng.", "Dashboard theo vai trò với dữ liệu được cập nhật tập trung.", "API kết nối các phần mềm và nguồn dữ liệu đang sử dụng."],
  },
  {
    title: "Nền tảng Web & Cộng tác",
    description: "Xây dựng các nền tảng Web trực quan, bảo mật và dễ mở rộng để đội ngũ làm việc trên cùng một nguồn dữ liệu.",
    points: ["Trải nghiệm responsive trên máy tính, tablet và điện thoại.", "Phân quyền linh hoạt theo người dùng, nhóm và quy trình.", "Dữ liệu và thay đổi được đồng bộ trong một môi trường tập trung."],
  },
  {
    title: "Tự động hóa & Tích hợp",
    description: "Kết nối máy móc, camera, cảm biến và phần mềm để biến dữ liệu trực tiếp thành hành động trong quy trình vận hành.",
    points: ["Tích hợp qua REST API, MQTT, OPC UA và các giao thức phù hợp.", "Tự động hóa tác vụ, phê duyệt, cảnh báo và luồng xử lý.", "Theo dõi trạng thái và phản hồi sự cố theo thời gian thực."],
  },
  {
    title: "Trải nghiệm số đa nền tảng",
    description: "KAT thiết kế trải nghiệm số rõ ràng, nhất quán và tối ưu hiệu năng trên nhiều thiết bị, dữ liệu và quy mô sử dụng.",
    points: ["Giao diện trực quan được xây dựng theo nhu cầu người dùng thực tế.", "Kiến trúc có thể mở rộng khi dữ liệu và số lượng người dùng tăng.", "Chất lượng trải nghiệm nhất quán trên mọi thiết bị."],
  },
  {
    title: "Ứng dụng AI chuyên biệt",
    description: "Từ Computer Vision và OCR đến phân tích dữ liệu, KAT phát triển ứng dụng AI phù hợp với từng lĩnh vực và quy trình.",
    points: ["Mô hình được lựa chọn và tinh chỉnh theo dữ liệu của doanh nghiệp.", "Tích hợp kết quả AI trực tiếp vào phần mềm và luồng vận hành.", "Bắt đầu bằng thử nghiệm nhỏ trước khi mở rộng toàn hệ thống."],
  },
] as const;

const featureCopyEn = [
  { title: "AI & Computer Vision", description: "KAT develops AI and computer vision applications around specific operational challenges—from quality inspection to monitoring and decision support.", points: ["Detect defects, objects, and anomalies in real time.", "Fine-tune OCR, classification, and measurement against real-world data.", "Connect alerts and analysis results to operating systems."] },
  { title: "ERP, CRM & Unified Data", description: "Standardize workflows and connect management data on a platform that reflects how the business actually operates.", points: ["Link sales, inventory, finance, production, and customer care.", "Role-based dashboards with centrally updated data.", "APIs that connect existing software and data sources."] },
  { title: "Web Platforms & Collaboration", description: "Build intuitive, secure, and scalable Web platforms so teams work from the same source of information.", points: ["Responsive experiences across desktop, tablet, and mobile.", "Flexible permissions by user, team, and workflow.", "Synchronized data and changes in one central environment."] },
  { title: "Automation & Integration", description: "Connect machines, cameras, sensors, and software to turn direct data into action across operations.", points: ["Integrate through REST API, MQTT, OPC UA, and appropriate protocols.", "Automate tasks, approvals, alerts, and processing flows.", "Monitor status and respond to incidents in real time."] },
  { title: "Multi-platform Digital Experiences", description: "KAT designs clear, consistent digital experiences optimized for performance across devices, data, and usage at scale.", points: ["Intuitive interfaces built around real user needs.", "Architecture that scales as data and user volume grow.", "A consistent experience on every device."] },
  { title: "Specialized AI Applications", description: "From Computer Vision and OCR to data analysis, KAT develops AI applications tailored to each domain and workflow.", points: ["Select and fine-tune models with business data.", "Integrate AI outputs directly into software and operating flows.", "Start with a focused pilot before expanding across the system."] },
] as const;

const pageCopy = {
  vi: { eyebrow: "DỰ ÁN & NĂNG LỰC", title: "Giải pháp được xây dựng từ những bài toán thực tế", body: "Từ ERP, CRM và nền tảng Web đến AI, Computer Vision — KAT Solutions biến nhu cầu thực tế thành các sản phẩm có thể vận hành, đo lường và mở rộng.", capabilityTitle: "Năng lực kỹ thuật" },
  en: { eyebrow: "PROJECTS & CAPABILITIES", title: "Solutions built around real operational challenges", body: "From ERP, CRM, and Web platforms to AI and Computer Vision—KAT Solutions turns real needs into products that can operate, be measured, and scale.", capabilityTitle: "Technical capabilities" },
} as const;

export const Projects = ({ locale = "vi" }: { locale?: Locale }) => (
  <main className="bg-[#070911]">
    <SiteHeader active="projects" locale={locale} />

    <ProjectsContent locale={locale} />
  </main>
);

const ProjectsContent = ({ locale }: { locale: Locale }) => {
  const text = pageCopy[locale];
  const activeFeatures = locale === "vi" ? features : features.map((feature, index) => ({ ...feature, ...featureCopyEn[index]! }));
  return <>
    <section className="bg-[#070911] text-[#d0d9fb]">
      <div className="mx-auto max-w-[1200px] px-5 pb-0 pt-12 text-center xl:px-0 lg:pt-[50px]">
        <p className="text-[13px] font-semibold leading-[18px] text-[#ffc700]">{text.eyebrow}</p>
        <h1 className="display mt-6 text-3xl font-medium leading-tight text-[#ccd4ff] sm:text-4xl lg:mt-7 lg:text-5xl lg:leading-[60px]">{text.title}</h1>
        <p className="mx-auto mt-6 max-w-[820px] text-base leading-7 text-[#ccd4ff] lg:mt-8 lg:text-lg">{text.body}</p>
      </div>

      <div id="products" className="mx-auto mt-16 max-w-[1200px] scroll-mt-24 px-5 xl:px-0">
        <Suspense fallback={<ProjectListView locale={locale} />}><ProjectList locale={locale} /></Suspense>
      </div>

      <div className="mx-auto max-w-[1200px] px-5 pb-20 pt-24 xl:px-0 lg:pb-28 lg:pt-36">
        <h2 className="display text-center text-3xl font-semibold text-[#d0d9fb] lg:text-[36px] lg:leading-[50px]">{text.capabilityTitle}</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {activeFeatures.map((feature) => (
            <article key={feature.title} className="rounded-2xl border border-[#3e445b] bg-[#111520] p-7">
              <h3 className="display text-xl font-semibold leading-7 text-[#fdda0d]">{feature.title}</h3>
              <p className="mt-4 text-base leading-7 text-[#d0d9fb]">{feature.description}</p>
              <ul className="mt-5 space-y-3">
                {feature.points.map((point) => <li key={point} className="grid grid-cols-[18px_1fr] gap-3 text-[15px] leading-6 text-[#aab4d6]"><span aria-hidden="true" className="font-semibold text-[#36c58a]">✓</span><span>{point}</span></li>)}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>

    <CtaBanner locale={locale} />
    <SiteFooter locale={locale} />
  </>;
};

export default function ProjectsPage() { return <Projects locale="vi" />; }
