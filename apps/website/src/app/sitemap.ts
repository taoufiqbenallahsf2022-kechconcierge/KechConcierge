import type { MetadataRoute } from "next";
import { getEditorial } from "@/lib/editorial.server";
import { guideIds, guidePath } from "@/lib/guides";
import { planIds, planPath } from "@/lib/plans";
import { connection } from "next/server";
import { supportedLocales as languages } from "@/lib/catalog-api";
import { publicCategories } from "@/lib/public-catalog";
import { getProductRoutes } from "@/lib/product-index.server";
import { languageAlternates, localizedUrl } from "@/lib/seo-paths";

const routes = ["/", "/about", "/services", "/contact", "/terms", "/blog", ...guideIds.map(guidePath), ...planIds.map(planPath), ...publicCategories.map(p => `/${p.category}`)];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Resolve the API at runtime, including when it isn't reachable during a build.
  await connection();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://moorishconcierge.com";
  const [index, editorial] = await Promise.all([getProductRoutes(), getEditorial("en")]);
  if (editorial.unavailable) throw new Error("Cannot publish an incomplete editorial sitemap");
  if (!index) throw new Error("Cannot publish an incomplete product sitemap");
  const pages: MetadataRoute.Sitemap = [];
  function add(path: string, lastModified?: Date) {
    const alternates = { languages: languageAlternates(siteUrl, path) };
    for (const locale of languages) {
      pages.push({ url: localizedUrl(siteUrl, locale, path), alternates, lastModified });
    }
  }
  const published = new Map(editorial.pages.map(page => [
    (page.kind === "blog" ? "/blog/" : "/services/") + page.slug, new Date(page.publishedAt),
  ]));
  for (const path of new Set([...routes, ...published.keys()])) add(path, published.get(path));
  for (const { type, uniqueCode, updatedAt } of index.products) {
    const category = publicCategories.find(p => p.type === type)?.category;
    if (category) add(`/${category}/${encodeURIComponent(index.toSlug(type, uniqueCode))}`, new Date(updatedAt));
  }
  return pages;
}
