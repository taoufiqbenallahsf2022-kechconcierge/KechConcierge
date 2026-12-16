import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import CategoryCatalog from "@/components/CategoryCatalog";
import { getCategoryContent, getCategoryType } from "@/lib/catalog-api";
import { getLocaleFromPath } from "@/lib/i18n";
import { getPageTitle } from "@/lib/page-title";
import { publicCategories } from "@/lib/public-catalog";
import { getCatalogProducts } from "@/lib/public-content.server";
import { addProductSlugs } from "@/lib/product-index.server";
import { catalogPath, languageAlternates, localizedUrl, pageNumber } from "@/lib/seo-paths";

type Props = {
  searchParams: Promise<{ page?: string | string[] }>;
  params: Promise<{ category: string }>;
};

async function categoryRoute({ params, searchParams }: Props) {
  const { category } = await params;
  const type = getCategoryType(category);
  const configuration = publicCategories.find(item => item.type === type);
  if (!type || !configuration) notFound();
  const requestHeaders = await headers();
  const locale = getLocaleFromPath(requestHeaders.get("x-moorish-public-pathname") || "/");
  const page = pageNumber((await searchParams).page);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://moorishconcierge.com";
  const path = catalogPath(`/${configuration.category}`, page);
  return {
    category: configuration.category, type, locale, page, siteUrl, path,
    content: getCategoryContent(locale, type), url: localizedUrl(siteUrl, locale, path),
  };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { category, locale, content, siteUrl, path, url } = await categoryRoute(props);
  const title = getPageTitle(`${locale === "en" ? "" : `/${locale}`}/${category}`).title;
  const socialImage = "https://imagedelivery.net/qcrNy2QA3vt3EbTLsOQBpA/06b8c914-294e-4155-bb81-627ccaf3fa00/public";
  return {
    title, description: content.description,
    alternates: { canonical: url, languages: languageAlternates(siteUrl, path) },
    openGraph: { type: "website", siteName: "Moorish Concierge", title, description: content.description, url, images: [{ url: socialImage, alt: content.label }] },
    twitter: { card: "summary_large_image", title, description: content.description, images: [socialImage] },
    robots: { index: true, follow: true },
  };
}

export default async function CategoryPage(props: Props) {
  const { category, type, locale, page, siteUrl, url, content } = await categoryRoute(props);
  const catalog = await getCatalogProducts(type, locale, page);
  if (catalog.status === "ok" && page > Math.max(1, catalog.data.totalPages)) notFound();
  const initialData = catalog.status === "ok"
    ? { ...catalog.data, items: await addProductSlugs(catalog.data.items) } : undefined;
  const schemas = [{
    "@context": "https://schema.org", "@type": "CollectionPage", name: content.label,
    description: content.description, url, inLanguage: locale,
    isPartOf: { "@type": "WebSite", name: "Moorish Concierge", url: siteUrl },
    mainEntity: initialData && {
      "@type": "ItemList",
      itemListElement: initialData.items.map((item, i) => ({
        "@type": "ListItem", position: i + 1, name: item.title,
        url: localizedUrl(siteUrl, locale, `/${category}/${encodeURIComponent(item.slug ?? item.uniqueCode)}`),
      })),
    },
  }, {
    "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Moorish Concierge", item: localizedUrl(siteUrl, locale, "/") },
      { "@type": "ListItem", position: 2, name: content.label, item: url },
    ],
  }];

  return (
    <>
      {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />)}
      <CategoryCatalog key={`${locale}:${type}:${page}`} category={category} productType={type} initialLocale={locale} initialPage={page} initialData={initialData} />
    </>
  );
}
