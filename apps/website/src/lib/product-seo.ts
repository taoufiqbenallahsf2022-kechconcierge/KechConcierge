import { cache } from "react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getLocaleFromPath, type Locale } from "./i18n";
import { getCanonicalCategory, getCategoryContent, getCategoryType } from "./catalog-api";
import { isPublicProductType } from "./public-catalog";
import { getProductContent } from "./public-content.server";
import { getProductRoutes } from "./product-index.server";
import type { ProductDetails } from "@/store/product-details.store";

export const productRoute = cache(async (category: string, slug: string) => {
  const type = getCategoryType(category);
  if (!type || !isPublicProductType(type)) notFound();
  const pathname = (await headers()).get("x-moorish-public-pathname");
  const locale = getLocaleFromPath(pathname || "/");
  // Next can supply different encodings to page and metadata after a locale rewrite.
  // Decode the original URL segment once. The API client encodes the exact code once.
  let segment = slug;
  if (pathname) {
    try { segment = decodeURIComponent(pathname.split("/").pop()!); }
    catch { notFound(); }
  }
  if (!segment || /[/\\]/.test(segment) || segment === "." || segment === "..") notFound();
  const index = await getProductRoutes();
  const code = index?.toCode(type, segment) ?? segment;
  const canonicalSlug = index?.toSlug(type, code) ?? code;
  const canonicalCategory = getCanonicalCategory(type);
  const path = `/${canonicalCategory}/${encodeURIComponent(canonicalSlug)}`;
  const result = await getProductContent(type, code, locale);
  if (result.status === "missing") {
    if (!index) throw new Error("Cannot resolve product without the route index");
    notFound();
  }
  if (result.status === "ok" && result.data.type !== type) notFound();
  return {
    code, locale, path, category: canonicalCategory,
    label: getCategoryContent(locale, type).label,
    redirect: category !== canonicalCategory || segment !== canonicalSlug,
    product: result.status === "ok" ? result.data : undefined,
  };
});

const cities = { en: "Marrakech", fr: "Marrakech", es: "Marrakech", pt: "Marraquexe", it: "Marrakech", de: "Marrakesch" };

export function productTitle(title: string, locale: Locale, label: string) {
  const city = /marrake(ch|sh|sch)|marraquexe/i.test(title) ? "" : ` ${cities[locale]}`;
  return `${title}${city} – ${label} | Moorish Concierge`;
}

export function seoDescription(product: ProductDetails, locale: Locale, label: string) {
  const source = [product.subtitle, product.description]
    .map(text => text?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim())
    .filter((text, i, all) => text && text !== product.title && all.indexOf(text) === i)
    .join(" · ");
  const clean = source || `${product.title} – ${label}, ${cities[locale]}`;
  if (clean.length <= 160) return clean;
  const shortened = clean.slice(0, 157);
  const lastSpace = shortened.lastIndexOf(" ");
  return `${shortened.slice(0, lastSpace > 120 ? lastSpace : 157)}…`;
}
