import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";

// Root layout khai báo lang="vi" cho cả site; khối này khai báo đúng ngôn ngữ cho nội dung bản tiếng Anh.
const LocaleLayout = async ({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <div lang={locale}>{children}</div>;
};

export default LocaleLayout;
