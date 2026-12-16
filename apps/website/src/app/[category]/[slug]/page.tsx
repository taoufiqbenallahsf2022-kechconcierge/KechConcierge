import { permanentRedirect } from "next/navigation";
import ProductDetailsPage from "@/components/ProductDetailsPage";
import { productRoute } from "@/lib/product-seo";
import { localizedPath, localizedUrl } from "@/lib/seo-paths";

type Props = {
  params: Promise<{ category: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ProductPage({ params, searchParams }: Props) {
  const { category, slug } = await params;
  const route = await productRoute(category, slug);
  if (route.redirect && route.product) {
    const query = new URLSearchParams();
    for (const [key, values] of Object.entries(await searchParams)) {
      if (values !== undefined) for (const value of [values].flat()) query.append(key, value);
    }
    permanentRedirect(localizedPath(route.locale, route.path) + (query.size ? `?${query}` : ""));
  }
  return <ProductDetailsPage key={`${route.locale}:${route.path}`} categoryParameter={route.category}
    productUrl={localizedUrl(process.env.NEXT_PUBLIC_SITE_URL || "https://moorishconcierge.com", route.locale, route.path)}
    uniqueCode={route.code} initialLocale={route.locale} initialProduct={route.product} />;
}
