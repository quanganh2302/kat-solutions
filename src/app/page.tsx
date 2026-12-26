import Link from "next/link";
import ConnectedOperations from "@/components/connected-operations";
import CtaBanner from "@/components/cta-banner";
import ProjectHighlight from "@/components/project-highlight";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import SolutionCarousel from "@/components/solution-carousel";
import { areas, projects } from "@/content/projects";
import { contactEmail, solutionCardsByLocale } from "@/content/site";
import { localizedPath, type Locale } from "@/lib/i18n";
import { pageMetadata, siteUrl } from "@/lib/seo";

export const metadata = pageMetadata("vi", "/");

const organizationJson = JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: "KAT Solutions", url: siteUrl, logo: `${siteUrl}/icon.svg`, email: contactEmail });

const copy = {
  vi: {
    hero: "Từ một ý tưởng nhỏ.", heroSecond: "Đến những giá trị thành hình.",
    network: "KAT Solutions hợp nhất ERP, CRM, AI, Computer Vision và nền tảng Web trong một kiến trúc vận hành chung — giúp dữ liệu, quy trình và đội ngũ luôn kết nối theo thời gian thực.", networkLink: "Hệ sinh thái KAT", projectsTitle: "Dự án tiêu biểu", projectsBody: "Mở demo và dùng thử trực tiếp với dữ liệu mẫu.", projectsLink: "Xem dự án",
    partnershipTitle: <>Hơn cả công nghệ.<br />Đồng hành cùng chuyển đổi.</>, partnershipBody: "KAT Solutions đồng hành từ bước đi đầu tiên, biến nhu cầu thực tế thành sản phẩm có thể vận hành và phát triển lâu dài.",
    buildTitle: "KAT xây dựng cùng bạn", buildBody: "Chúng tôi phân tích, thiết kế và triển khai giải pháp trọn gói — từ thử nghiệm ban đầu đến hệ thống vận hành thực tế.", buildLink: "Trao đổi cùng KAT",
    growTitle: "Phát triển cùng đội ngũ", growBody: "KAT cung cấp nền tảng, kiến trúc và hỗ trợ kỹ thuật để đội ngũ của bạn chủ động mở rộng sản phẩm.", growLink: "Bắt đầu dự án",
    processTitle: "Quy trình làm việc", processBody: "Đi từng bước nhỏ, thấy kết quả rồi mới làm tiếp.", process: [["Tìm hiểu công việc", "Chúng tôi xem cách đội ngũ của bạn đang làm và cùng chọn việc tốn thời gian nhất."], ["Thử trên phạm vi nhỏ", "Chúng tôi làm một bản dùng được cho một bộ phận để bạn thử với công việc thật."], ["Triển khai", "Chúng tôi chỉnh theo góp ý, chuyển dữ liệu và hướng dẫn mọi người sử dụng."], ["Đồng hành", "Chúng tôi theo dõi khi hệ thống chạy thật và mở rộng khi bạn cần."]],
    solutionsTitle: <>Hệ sinh thái giải pháp<br />cho từng bước chuyển đổi</>, solutionsBody: "Từ quản trị ERP, CRM và nền tảng Web đến AI, tự động hóa và Computer Vision — mỗi giải pháp đều bắt đầu từ nhu cầu thực tế của doanh nghiệp.",
  },
  en: {
    hero: "From a small idea.", heroSecond: "To lasting value.",
    network: "KAT Solutions brings ERP, CRM, AI, Computer Vision, and Web platforms into one operating architecture—keeping data, workflows, and teams connected in real time.", networkLink: "KAT ecosystem", projectsTitle: "Featured projects", projectsBody: "Open a demo and try it with sample data.", projectsLink: "View projects",
    partnershipTitle: <>More than technology.<br />A partner in transformation.</>, partnershipBody: "KAT Solutions works with you from the first step, turning real-world needs into products that can operate and grow over time.",
    buildTitle: "KAT builds with you", buildBody: "We analyze, design, and deliver end-to-end solutions—from initial pilots to systems that support real operations.", buildLink: "Talk to KAT",
    growTitle: "Grow with your team", growBody: "KAT provides the platforms, architecture, and technical support your team needs to scale with confidence.", growLink: "Start a project",
    processTitle: "How we work", processBody: "Small steps, with results you can see before moving on.", process: [["Understand the work", "We look at how your team works today and choose the most time-consuming task together."], ["Try it small", "We build a working version for one team so you can test it on real tasks."], ["Roll out", "We adjust to feedback, move your data, and show everyone how to use it."], ["Stay involved", "We keep an eye on the live system and extend it when you need more."]],
    solutionsTitle: <>A solution ecosystem<br />for every step of transformation</>, solutionsBody: "From ERP, CRM, and Web platforms to AI, automation, and Computer Vision—every solution starts with a real business need.",
  },
} as const;

export const Home = ({ locale = "vi" }: { locale?: Locale }) => {
  const text = copy[locale];

  return <main>
    <SiteHeader active="home" locale={locale} />
    <section className="dark-grid relative isolate overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <div className="hero-reference-grid">
          <span className="hero-grid-beam hero-grid-beam-x hero-grid-beam-x-1" />
          <span className="hero-grid-beam hero-grid-beam-x hero-grid-beam-x-2" />
          <span className="hero-grid-beam hero-grid-beam-x hero-grid-beam-x-3" />
          <span className="hero-grid-beam hero-grid-beam-y hero-grid-beam-y-1" />
          <span className="hero-grid-beam hero-grid-beam-y hero-grid-beam-y-2" />
        </div>
      </div>
      <div className="relative z-10 mx-auto flex min-h-[560px] flex-col items-center justify-center px-5 py-16 text-center sm:min-h-[min(calc(100svh-64px),820px)] sm:px-8">
        <h1 className="display text-5xl font-medium leading-none sm:text-[80px] sm:leading-[96px]">
          <span className="block text-[#fdda0d]">Great Transformations</span>
          <span className="block text-[#d0d9fb]">Start Small</span>
        </h1>
        <p className="mt-8 text-base leading-7 text-[#d0d9fb] sm:mt-10 sm:text-xl sm:leading-7"><span className="block text-[#aab4d6]">{text.hero}</span><span>{text.heroSecond}</span></p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href={localizedPath(locale, "/contact")} className="focus-ring inline-flex h-12 items-center rounded-[7px] bg-[#fdda0d] px-6 text-lg font-medium text-[#161927] transition-colors duration-300 hover:bg-[#ffe54d]">{text.buildLink}&nbsp; →</Link>
          <Link href={localizedPath(locale, "/projects")} className="focus-ring inline-flex h-12 items-center rounded-[7px] border border-[#535a79] px-6 text-lg font-medium text-[#d0d9fb] transition-colors duration-300 hover:border-[#fdda0d] hover:text-[#fdda0d]">{text.projectsLink}</Link>
        </div>
        <nav aria-label={locale === "vi" ? "Dự án theo mảng" : "Projects by area"} className="mt-14 flex w-full max-w-[1200px] flex-wrap justify-center gap-x-7 gap-y-3 text-xs tracking-wide text-[#aab4d6] sm:mt-20 sm:text-sm lg:justify-between">
          {areas.map(({ id, label }) => <Link key={id} href={`${localizedPath(locale, "/projects")}?area=${id}#products`} className="text-link focus-ring py-1 uppercase">{label}</Link>)}
        </nav>
      </div>
    </section>
    <section className="relative z-10 h-[700px] overflow-x-clip bg-[#03050a] sm:h-[990px]">
      <picture>
        <source media="(min-width: 640px)" srcSet="/images/enterprise-network-figma.webp" />
        <img src="/images/enterprise-network-raw.webp" alt={text.networkLink} className="absolute inset-0 h-full w-full object-cover sm:inset-auto sm:left-1/2 sm:top-[-140px] sm:h-[1130px] sm:w-[2048px] sm:max-w-none sm:-translate-x-1/2" />
      </picture>
      <div aria-hidden="true" className="hero-to-network-transition sm:hidden" />
      <div className="absolute inset-x-5 top-6 z-10 mx-auto max-w-[730px] sm:flex sm:items-center sm:justify-between sm:gap-10">
        <p className="max-w-[350px] text-[11px] font-medium leading-[18px] text-[#fdda0d] sm:max-w-[490px] sm:text-[14px] sm:font-normal sm:leading-[21px] sm:text-[#aab4d6]">{text.network}</p>
        <Link href={localizedPath(locale, "/projects")} className="button-hover focus-ring hidden h-11 shrink-0 items-center rounded-[7px] border border-[#404d70] bg-[#080a12] px-4 text-[14px] text-[#d0d9fb] sm:flex">{text.networkLink}&nbsp; →</Link>
      </div>
      <ProjectHighlight locale={locale} />
      <ConnectedOperations locale={locale} />
    </section>
    <section className="bg-white py-18 text-[#1a212d] sm:py-24"><div className="site-shell"><div className="mx-auto max-w-3xl text-center"><h2 className="display text-3xl font-semibold leading-tight sm:text-5xl sm:leading-[1.25]">{text.partnershipTitle}</h2><p className="mt-5 text-base leading-7 text-[#343b49] sm:text-lg">{text.partnershipBody}</p></div><div className="relative mt-14 grid overflow-hidden rounded-xl border border-[#d9ddea] md:grid-cols-2"><span className="absolute left-1/2 top-0 hidden h-full border-l border-[#d9ddea] md:block" /><div className="p-7 sm:p-10"><h3 className="display text-2xl font-semibold">{text.buildTitle}</h3><p className="mt-4 max-w-lg leading-7 text-[#343b49]">{text.buildBody}</p><Link className="text-link focus-ring mt-6 inline-block font-medium" href={localizedPath(locale, "/contact")}>›&nbsp;&nbsp; {text.buildLink}</Link></div><div className="p-7 sm:p-10"><h3 className="display text-2xl font-semibold">{text.growTitle}</h3><p className="mt-4 max-w-lg leading-7 text-[#343b49]">{text.growBody}</p><Link className="text-link focus-ring mt-6 inline-block font-medium" href={localizedPath(locale, "/contact")}>›&nbsp;&nbsp; {text.growLink}</Link></div></div><div className="mx-auto mt-24 max-w-3xl text-center"><h2 className="display text-3xl font-semibold leading-tight sm:text-5xl sm:leading-[1.25]">{text.projectsTitle}</h2><p className="mt-5 text-base leading-7 text-[#343b49] sm:text-lg">{text.projectsBody}</p></div><div className="mt-14 grid gap-8 md:grid-cols-3">{projects.map((project) => <Link key={project.id} href={`${localizedPath(locale, "/projects")}#${project.id}`} className="card-hover focus-ring overflow-hidden rounded-xl border border-[#d9ddea] bg-white"><img src={project.image} alt="" width={1280} height={800} loading="lazy" className="h-auto w-full border-b border-[#d9ddea]" /><div className="p-6"><h3 className="display text-xl font-semibold leading-7">{project.copy[locale].title}</h3><p className="mt-3 text-[15px] leading-6 text-[#4d546b]">{project.copy[locale].description}</p></div></Link>)}</div><div className="mx-auto mt-24 max-w-3xl text-center"><h2 className="display text-3xl font-semibold leading-tight sm:text-5xl sm:leading-[1.25]">{text.solutionsTitle}</h2><p className="mt-5 text-base leading-7 text-[#343b49] sm:text-lg">{text.solutionsBody}</p></div><SolutionCarousel cards={solutionCardsByLocale[locale]} locale={locale} /></div></section>
    <section className="relative overflow-hidden bg-[#080a12] text-[#d0d9fb]"><div className="hero-reference-grid" aria-hidden="true" /><div className="relative mx-auto max-w-[1376px] px-5 py-20 sm:px-8 sm:py-24"><h2 className="display text-center text-3xl font-semibold leading-tight sm:text-5xl">{text.processTitle}</h2><p className="mt-5 text-center text-base leading-7 text-[#aab4d6] sm:text-lg">{text.processBody}</p><ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{text.process.map(([title, description], index) => <li key={title} className="rounded-2xl border border-[#3e445b] bg-[#111520] p-7"><span aria-hidden="true" className="display flex size-11 items-center justify-center rounded-lg border border-[#fdda0d] text-xl font-semibold text-[#fdda0d]">{index + 1}</span><h3 className="display mt-6 text-xl font-semibold leading-7">{title}</h3><p className="mt-3 text-base leading-7 text-[#aab4d6]">{description}</p></li>)}</ol></div></section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: organizationJson }} />
    <CtaBanner locale={locale} /><SiteFooter locale={locale} />
  </main>;
};

export default function HomePage() { return <Home locale="vi" />; }
