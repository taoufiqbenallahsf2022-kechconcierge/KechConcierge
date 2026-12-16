import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { CecileAvatar } from "@/components/chat/CecileAvatar";
import Itinerary from "@/components/Itinerary";
import PlanLinks from "@/components/PlanLinks";
import { getCategoryContent } from "@/lib/catalog-api";
import { invitationCopy } from "@/lib/chat-invitation";
import { getDictionary, getLocaleFromPath } from "@/lib/i18n";
import { getEditorial } from "@/lib/editorial.server";
import { getPlanCopy } from "@/lib/plan-copy.server";
import { planSelection } from "@/lib/plan-products";
import { planBySlug, planPath } from "@/lib/plans";
import { addProductSlugs } from "@/lib/product-index.server";
import { getHomeProducts } from "@/lib/public-content.server";
import { languageAlternates, localizedPath, localizedUrl } from "@/lib/seo-paths";
import type { HomeProduct } from "@/store/home-products.store";

type Props = { params: Promise<{ slug: string }> };
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://moorishconcierge.com";

const getPlan = cache(async (slug: string) => {
  const id = planBySlug(slug);
  if (!id) notFound();
  const locale = getLocaleFromPath((await headers()).get("x-moorish-public-pathname") || "/");
  const copy = getPlanCopy(locale);
  const path = planPath(id);
  const [home, { pages }] = await Promise.all([getHomeProducts(locale), getEditorial(locale, slug)]);
  const published = pages.find(p => p.kind === "service" && p.slug === slug);
  const text = published?.text;
  const page = text ? {
    ...text, short: text.category, steps: text.sections.map(s => ({ title: s.title, body: s.text })),
  } : copy.pages[id];
  const { categories, items } = planSelection(id, home.status === "ok" ? home.data : {});
  return {
    id, locale, path, copy, page, text, categories, items,
    url: localizedUrl(siteUrl, locale, path), hero: published?.cover ? { thumbnail: published.cover, thumbnailAlt: text?.photo, title: page.title } : items[0],
  };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page, path, url, hero, text } = await getPlan((await params).slug);
  const title = text?.seoTitle || `${page.title} | Moorish Concierge`;
  const description = text?.seoDescription || page.intro;
  const images = hero ? [hero.thumbnail] : undefined;
  return {
    title, description,
    alternates: { canonical: url, languages: languageAlternates(siteUrl, path) },
    openGraph: { type: "website", siteName: "Moorish Concierge", title, description, url, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function PlanPage({ params }: Props) {
  const { id, locale, copy, page, hero, url, categories, items } = await getPlan((await params).slug);
  const { header } = getDictionary(locale);
  const cta = invitationCopy[locale].cta;
  const chatUrl = localizedPath(locale, `/chat?plan=${id}`);
  const suggestions: (HomeProduct & { slug?: string })[] = await addProductSlugs(items);
  const breadcrumbs = [
    { name: header.home, path: "/" },
    { name: header.services, path: "/services" },
    { name: page.short, path: planPath(id) },
  ];
  const schemas = [{
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map(({ name, path }, i) => ({
      "@type": "ListItem", position: i + 1, name, item: localizedUrl(siteUrl, locale, path),
    })),
  }, {
    "@context": "https://schema.org", name: page.title, description: page.intro, url, image: hero?.thumbnail,
    ...(id === "itinerary" ? { "@type": "WebPage", inLanguage: locale } : {
      "@type": "Service", areaServed: "Marrakech", provider: { "@id": new URL("/#business", siteUrl).href },
    }),
  }];

  return (
    <article className="text-zinc-950" data-track-component="service-plan" data-track-view={`plan.${id}`}>
      {schemas.map(schema => <script key={schema["@type"]} type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />)}
      <div className="mx-auto max-w-[1380px] px-5 pt-8 xl:px-8">
        <nav className="flex flex-wrap items-center gap-2 text-sm text-zinc-600">
          {breadcrumbs.slice(0, 2).map(({ name, path }) => (
            <Link key={path} href={localizedPath(locale, path)} className="flex items-center gap-2 hover:text-orange-700">
              {name}<ChevronRight size={14} aria-hidden />
            </Link>
          ))}
          <span aria-current="page">{page.short}</span>
        </nav>
        <header className="my-9 grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <div className={hero ? "" : "max-w-3xl lg:col-span-2"}>
            <h1 className="text-balance text-4xl font-black leading-tight tracking-tight xl:text-6xl">{page.title}</h1>
            <p className="my-6 max-w-xl text-lg leading-8 text-zinc-700">{page.intro}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href={id === "itinerary" ? "#itinerary" : chatUrl} data-track-target={`plan.${id}.start`}
                className="inline-flex items-center gap-3 rounded-full bg-orange-700 px-5 py-3 font-bold text-white hover:bg-orange-800">
                {id !== "itinerary" && <CecileAvatar size={30} />}
                {id === "itinerary" ? copy.build : cta}
                <ArrowRight size={18} aria-hidden />
              </Link>
              <Link href={localizedPath(locale, "/contact")} className="font-bold underline underline-offset-4">{header.contact}</Link>
            </div>
          </div>
          {hero && (
            <div className="relative aspect-[5/3] overflow-hidden rounded-3xl rounded-tr-[6rem] lg:aspect-[4/3]">
              <Image fill priority src={hero.thumbnail} sizes="(min-width: 1024px) 48vw, 100vw"
                alt={hero.thumbnailAlt || hero.title} className="object-cover" />
            </div>
          )}
        </header>
        <div className="grid gap-12 border-y border-orange-100 py-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          {id === "itinerary" ? (
            <div id="itinerary" className="scroll-mt-28">
              <Itinerary steps={page.steps} day={copy.day} days={copy.days} build={copy.build} chatUrl={chatUrl} cta={cta} />
            </div>
          ) : (
            <section>
              <h2 className="text-3xl font-black">{copy.advice}</h2>
              <ol className="mt-7 space-y-7">
                {page.steps.map(({ title, body }, i) => (
                  <li key={title} className="flex gap-4">
                    <span className="font-black text-orange-700" aria-hidden>0{i + 1}</span>
                    <div>
                      <h3 className="text-xl font-black">{title}</h3>
                      <p className="mt-2 leading-7 text-zinc-700">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <section>
            <h2 className="mb-4 text-2xl font-black">{copy.selection}</h2>
            {suggestions.map(item => {
              const category = categories.find(c => c.type === item.type)!;
              return (
                <Link key={item.id} href={localizedPath(locale, `/${category.category}/${encodeURIComponent(item.slug ?? item.uniqueCode)}`)}
                  className="flex items-center gap-4 border-b border-orange-100 py-3 hover:text-orange-700">
                  <Image src={item.thumbnail} alt="" width={96} height={72} className="h-[72px] w-24 rounded-xl object-cover" />
                  <span className="font-bold">
                    <span className="mb-1 block text-sm font-normal text-zinc-600">{getCategoryContent(locale, category.type).label}</span>
                    {item.title}
                  </span>
                  <ChevronRight className="ml-auto shrink-0" size={18} aria-hidden />
                </Link>
              );
            })}
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3">
              {categories.map(({ category, type }) => (
                <Link key={category} href={localizedPath(locale, `/${category}`)} className="font-bold text-orange-700 hover:underline">
                  {getCategoryContent(locale, type).label} →
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
      <PlanLinks locale={locale} current={id} />
    </article>
  );
}
