export type IndexProduct = { type: string; uniqueCode: string; updatedAt: string };

// Preserve published, case-sensitive codes. Only migrate codes containing whitespace.
export function buildProductRoutes(products: IndexProduct[]) {
  const key = (type: string, code: string) => `${type}/${code}`;
  const reserved = new Set(products.map(p => key(p.type, p.uniqueCode)));
  const codes = new Map<string, string>();
  const slugs = new Map<string, string>();
  const entries = products.filter(p => /\s/.test(p.uniqueCode))
    .sort((a, b) => a.uniqueCode.localeCompare(b.uniqueCode, "en"));
  for (const { type, uniqueCode } of entries) {
    const base = uniqueCode.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "item";
    let slug = base;
    for (let suffix = 2; reserved.has(key(type, slug)); suffix++) slug = `${base}-${suffix}`;
    reserved.add(key(type, slug));
    codes.set(key(type, slug), uniqueCode);
    slugs.set(key(type, uniqueCode), slug);
  }
  // This earlier code was already renamed in the catalog.
  const oldBeach = "marrakech-beachclub-famous beach";
  const beach = "marrakech-beachclub-famous-beach";
  if (!reserved.has(key("SWIMMINGPOOL", oldBeach)) && reserved.has(key("SWIMMINGPOOL", beach))) {
    codes.set(key("SWIMMINGPOOL", oldBeach), beach);
  }
  return {
    products,
    toCode: (type: string, slug: string) => codes.get(key(type, slug)) ?? slug,
    toSlug: (type: string, code: string) => slugs.get(key(type, code)) ?? code,
  };
}
