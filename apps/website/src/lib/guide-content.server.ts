import "server-only";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { getLocaleFromPath, type Locale } from "./i18n";
import { guideIds, guides } from "./guides";
import { getEditorial } from "./editorial.server";
import { languageAlternates, localizedUrl } from "./seo-paths";
import type { PublishedPage } from "@/content/editorial-types";
import defaults from "@/content/editorial-defaults.json";
import en from "@/content/guides/en.json";
import fr from "@/content/guides/fr.json";
import es from "@/content/guides/es.json";
import it from "@/content/guides/it.json";
import pt from "@/content/guides/pt.json";
import de from "@/content/guides/de.json";

const translations: Record<Locale, typeof en> = { en, fr, es, it, pt, de };
export const guideCopy = (locale: Locale) => translations[locale];
export const guideLocale = async () => getLocaleFromPath((await headers()).get("x-moorish-public-pathname") ?? "/");
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://moorishconcierge.com";
export const cafeDelMar = "marrakech-beachclub-cafedelmar";

export async function getGuides(locale: Locale, slug = "") {
  const { pages, unavailable } = await getEditorial(locale, slug);
  const copy = guideCopy(locale);
  const articles = new Map<string, PublishedPage>();
  for (const page of pages) {
    if (page.kind === "blog") articles.set(page.slug, page);
  }
  for (const id of guideIds) {
    const original = defaults.guides[id];
    if (!articles.has(original.slug)) articles.set(original.slug, {
      ...original, kind: "blog", sources: original.sources as [string, string][], publishedAt: "",
      text: { ...copy.articles[id], seoTitle: "", seoDescription: "" },
    });
  }
  if (slug && unavailable && !articles.has(slug)) throw new Error("Guide service temporarily unavailable");
  return { articles: [...articles.values()], current: articles.get(slug) };
}

export function guideMetadata(locale: Locale, article?: PublishedPage): Metadata {
  const copy = guideCopy(locale);
  const path = article ? `/blog/${article.slug}` : "/blog";
  const url = localizedUrl(siteUrl, locale, path);
  const title = article?.text.seoTitle || `${article?.text.title ?? copy.title} | Moorish Concierge`;
  const description = article?.text.seoDescription || article?.text.intro || copy.intro;
  const image = { url: article?.cover ?? guides.trips.cover, alt: article?.text.photo ?? copy.articles.trips.photo };
  return {
    title, description,
    alternates: { canonical: url, languages: languageAlternates(siteUrl, path) },
    openGraph: { type: article ? "article" : "website", siteName: "Moorish Concierge", title, description, url, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
