import type { Metadata } from "next";
import { productRoute, productTitle, seoDescription } from "@/lib/product-seo";
import { languageAlternates, localizedUrl } from "@/lib/seo-paths";

type Props = { children: React.ReactNode; params: Promise<{ category: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, slug } = await params;
  const { product, locale, path, label } = await productRoute(category, slug);
  if (!product) return { robots: { index: false, follow: false } };
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://moorishconcierge.com";
  const canonical = localizedUrl(siteUrl, locale, path);
  const title = productTitle(product.title, locale, label);
  const description = seoDescription(product, locale, label);
  const languages = languageAlternates(siteUrl, path);
  const images = product.thumbnail ? [{ url: product.thumbnail, alt: product.thumbnailAlt || product.title }] : undefined;
  return {
    title, description, alternates: { canonical, languages }, robots: { index: true, follow: true },
    openGraph: { type: "website", siteName: "Moorish Concierge", title, description, url: canonical, images },
    twitter: { card: "summary_large_image", title, description, images: product.thumbnail ? [product.thumbnail] : undefined },
  };
}

export default async function ProductSeoLayout({ children, params }: Props) {
  const { category, slug } = await params;
  const route = await productRoute(category, slug);
  const { product, locale, path, label } = route;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://moorishconcierge.com";
  const url = localizedUrl(siteUrl, locale, path);
  const schemas = product ? [{
    "@context": "https://schema.org", "@type": "Service", name: product.title, serviceType: label,
    description: seoDescription(product, locale, label), image: product.thumbnail || undefined, url,
    provider: { "@id": new URL("/#business", siteUrl).href },
    ...(product.priceEuro != null ? { offers: { "@type": "Offer", price: product.priceEuro, priceCurrency: "EUR", url } } : {}),
  }, {
    "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Moorish Concierge", item: localizedUrl(siteUrl, locale, "/") },
      { "@type": "ListItem", position: 2, name: label, item: localizedUrl(siteUrl, locale, `/${route.category}`) },
      { "@type": "ListItem", position: 3, name: product.title, item: url },
    ],
  }] : [];
  return <>{schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />)}{children}</>;
}
