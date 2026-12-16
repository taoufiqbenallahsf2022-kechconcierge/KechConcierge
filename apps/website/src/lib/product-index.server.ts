import "server-only";
import { cache } from "react";
import { buildProductRoutes, type IndexProduct } from "./product-routes";
import { apiBaseUrl } from "./public-content.server";

// Share the same route table across metadata, pages and the sitemap without
// adding another uncached API request per product.
export const getProductRoutes = cache(async () => {
  try {
    const response = await fetch(new URL("/api/products/seo-index", apiBaseUrl()), {
      next: { revalidate: 300 }, signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`Product index responded ${response.status}`);
    return buildProductRoutes(await response.json() as IndexProduct[]);
  } catch (error) {
    console.error("Product route index unavailable", error);
    return null;
  }
});

export async function addProductSlugs<T extends { type: string; uniqueCode: string }>(items: T[]) {
  if (!items.some(item => /\s/.test(item.uniqueCode))) return items;
  const routes = await getProductRoutes();
  if (!routes) return items;
  return items.map(item => ({ ...item, slug: routes.toSlug(item.type, item.uniqueCode) }));
}
