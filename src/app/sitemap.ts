import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";
import { languageUrls, pagePaths } from "@/lib/seo";

const sitemap = (): MetadataRoute.Sitemap =>
  pagePaths.flatMap((path) => {
    const languages = languageUrls(path);
    return locales.map((locale) => ({ url: languages[locale], alternates: { languages } }));
  });

export default sitemap;
