import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCategoryContent } from "@/lib/catalog-api";
import { cafeDelMar, guideCopy, guideDetails } from "@/lib/guide-content.server";
import { guides, type GuideId } from "@/lib/guides";
import type { Locale } from "@/lib/i18n";
import { getProductRoutes } from "@/lib/product-index.server";
import { getHomeProducts, getProductContent } from "@/lib/public-content.server";
import { publicCategories } from "@/lib/public-catalog";
import { localizedPath } from "@/lib/seo-paths";

export async function GuideCatalog({ id, locale }: { id: GuideId; locale: Locale }) {
  const category = publicCategories.find(c => c.category === guides[id].topic)!;
  const [home, routes] = await Promise.all([getHomeProducts(locale), getProductRoutes()]);
  const items = home.status === "ok" ? home.data[category.homeKey] : undefined;
  return (
    <div className="flex flex-wrap gap-3">
      <Link className="rounded-full bg-zinc-950 px-5 py-3 font-bold text-white hover:bg-orange-700"
        href={localizedPath(locale, `/${category.category}`)}>{getCategoryContent(locale, category.type).label}</Link>
      {routes && guideDetails[id].products.map(code => {
        const item = items?.find(p => p.type === category.type && p.uniqueCode === code);
        if (!item?.title || !routes.products.some(p => p.type === category.type && p.uniqueCode === code)) return null;
        const slug = routes.toSlug(category.type, code);
        return (
          <Link key={code} className="inline-flex items-center gap-2 rounded-full border border-orange-200 px-4 py-3 font-bold hover:border-orange-600"
            href={localizedPath(locale, `/${category.category}/${encodeURIComponent(slug)}`)}>
            {item.title}<ArrowUpRight size={16} aria-hidden />
          </Link>
        );
      })}
    </div>
  );
}

export async function BeachClubExample({ locale }: { locale: Locale }) {
  const result = await getProductContent("SWIMMINGPOOL", cafeDelMar, locale);
  if (result.status !== "ok" || result.data.uniqueCode !== cafeDelMar || result.data.type !== "SWIMMINGPOOL") return null;
  const copy = guideCopy(locale);
  const { plans, title } = result.data;
  // Compare general entry and a standard daybed. Promotional offers have different eligibility.
  const pass = plans?.find(p => p.uniqueCode === cafeDelMar + "7" && p.pricingUnit === "PER_PERSON");
  const bed = plans?.find(p => p.uniqueCode === cafeDelMar + "3" && p.pricingUnit === "PER_TABLE");
  if (!pass || !bed || ![pass, bed].every(p => p.title && ["€", "EUR"].includes(p.currency) && Number.isFinite(p.salePrice) && p.salePrice > 0)) return null;
  const euros = new Intl.NumberFormat(locale, { style: "currency", currency: "EUR", minimumFractionDigits: 0 });
  return (
    <aside className="mt-6 rounded-2xl border border-orange-100 bg-white p-5">
      <h3 className="font-bold">{copy.example} · <Link href={localizedPath(locale, `/beachclubs/${cafeDelMar}`)} className="underline underline-offset-4">{title}</Link></h3>
      <dl className="my-3 divide-y divide-orange-100">
        {[pass, bed].map(plan => (
          <div key={plan.id} className="flex flex-wrap justify-between gap-2 py-3">
            <dt>{plan.title}</dt>
            <dd className="font-bold">{euros.format(plan.salePrice)} {plan === pass ? copy.person : copy.table}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm leading-6 text-zinc-600">{copy.note}</p>
    </aside>
  );
}
