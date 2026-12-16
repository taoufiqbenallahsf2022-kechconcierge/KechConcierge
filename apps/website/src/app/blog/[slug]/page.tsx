import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CecileAvatar } from "@/components/chat/CecileAvatar";
import GuideCards from "@/components/GuideCards";
import { BeachClubExample, GuideCatalog } from "@/components/GuideCatalog";
import { invitationCopy } from "@/lib/chat-invitation";
import { getGuides, guideCopy, guideLocale, guideMetadata, siteUrl } from "@/lib/guide-content.server";
import { guideBySlug } from "@/lib/guides";
import { planIds } from "@/lib/plans";
import { getEditorial } from "@/lib/editorial.server";
import { getPlanCopy } from "@/lib/plan-copy.server";
import { planPath } from "@/lib/plans";
import { localizedPath, localizedUrl } from "@/lib/seo-paths";

type Props = { params: Promise<{ slug: string }> };

async function resolveGuide({ params }: Props) {
  const { slug } = await params;
  const locale = await guideLocale();
  const { articles, current } = await getGuides(locale, slug);
  if (!current) notFound();
  return { locale, articles, current };
}

export async function generateMetadata(props: Props) {
  const { current, locale } = await resolveGuide(props);
  return guideMetadata(locale, current);
}

export default async function GuidePage(props: Props) {
  const { locale, articles, current } = await resolveGuide(props);
  const id = guideBySlug(current.slug);
  const copy = guideCopy(locale);
  const { text: article, sources, slug, cover } = current;
  const plan = planIds.find(key => key === current.plan) ?? "private";
  const { pages } = await getEditorial(locale, slug);
  const planLabel = pages.find(p => p.kind === "service" && p.plan === plan)?.text.category ?? getPlanCopy(locale).pages[plan].short;
  const url = localizedUrl(siteUrl, locale, `/blog/${slug}`);
  const indexUrl = localizedUrl(siteUrl, locale, "/blog");
  const publisher = { "@id": new URL("/#business", siteUrl).href, name: "Moorish Concierge", "@type": "Organization", url: siteUrl };
  const schemas = [{
    "@context": "https://schema.org", "@type": "BlogPosting", headline: article.title,
    description: article.intro, image: cover, articleSection: article.category, url,
    dateModified: current.publishedAt || undefined, inLanguage: locale, mainEntityOfPage: url, author: publisher, publisher,
    isPartOf: { "@type": "Blog", name: copy.title, url: indexUrl },
    citation: sources.map(([, href]) => href),
  }, {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Moorish Concierge", item: localizedUrl(siteUrl, locale, "/") },
      { "@type": "ListItem", position: 2, name: copy.title, item: indexUrl },
      { "@type": "ListItem", position: 3, name: article.title, item: url },
    ],
  }];
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-8 text-zinc-950 xl:px-8">
      {schemas.map(schema => <script key={schema["@type"]} type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />)}
      <article data-track-component="travel-guide" data-track-view={`guide.${slug}`}>
        <Link href={localizedPath(locale, "/blog")} className="inline-flex items-center gap-2 text-sm font-bold hover:text-orange-700">
          <ArrowLeft size={16} aria-hidden />{copy.title}
        </Link>
        <header className="mx-auto max-w-4xl py-9 text-center lg:py-14">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-orange-700">{article.category}</p>
          <h1 className="mt-4 text-balance text-4xl font-black leading-tight tracking-tight lg:text-6xl">{article.title}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-zinc-700">{article.intro}</p>
        </header>
        <figure>
          <div className="relative aspect-[3/2] overflow-hidden rounded-3xl sm:aspect-[5/2]">
            <Image src={cover} alt={article.photo} fill priority sizes="(min-width: 1200px) 1150px, 100vw" className="object-cover" />
          </div>
          <figcaption className="mt-2 text-right text-sm text-zinc-600">{article.photo}</figcaption>
        </figure>
        <div className="mx-auto mt-8 grid max-w-5xl items-start gap-10 lg:grid-cols-[16rem_1fr] lg:gap-16">
          <nav aria-label={copy.contents} className="border-l-2 border-orange-300 pl-5 lg:sticky lg:top-28">
            <p className="mb-4 font-black">{copy.contents}</p>
            <ol className="space-y-3 text-sm leading-6 text-zinc-700">
              {article.sections.map(({ title }, i) => (
                <li key={title}><a className="block hover:text-orange-700" href={`#section-${i + 1}`}>{title}</a></li>
              ))}
            </ol>
          </nav>
          <div className="min-w-0 space-y-10">
            {article.sections.map(({ title, text }, i) => (
              <section key={title} id={`section-${i + 1}`} className="scroll-mt-28">
                <h2 className="text-balance text-2xl font-black tracking-tight lg:text-3xl">{title}</h2>
                <p className="mt-3 text-lg leading-8 text-zinc-700">{text}</p>
                {id === "clubs" && i === 0 && <BeachClubExample locale={locale} />}
              </section>
            ))}
            {article.tip && <aside className="rounded-2xl bg-orange-100/70 p-6">
              <h2 className="font-black text-orange-800">{copy.tip}</h2>
              <p className="mt-2 text-lg leading-8">{article.tip}</p>
            </aside>}
            {sources.length > 0 && (
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-zinc-600">
                <strong>{copy.sources}</strong>
                {sources.map(([label, href]) => <a key={href} href={href} className="underline underline-offset-4 hover:text-orange-700">{label}</a>)}
              </div>
            )}
            <section className="border-t border-orange-200 pt-8">
              <h2 className="mb-5 text-2xl font-black">{copy.plan}</h2>
              <GuideCatalog page={current} locale={locale} />
              <div className="mt-6 flex flex-wrap items-center gap-5">
                <Link href={localizedPath(locale, id ? `/chat?guide=${id}` : `/chat?topic=${current.topic}`)} data-track-target={`guide.${slug}.chat`}
                  className="inline-flex items-center gap-3 rounded-full bg-orange-700 px-5 py-3 font-bold text-white hover:bg-orange-800">
                  <CecileAvatar size={30} />{invitationCopy[locale].cta}
                </Link>
                <Link href={localizedPath(locale, planPath(plan))} className="inline-flex items-center gap-2 font-bold hover:text-orange-700">
                  {planLabel}<ArrowRight size={18} aria-hidden />
                </Link>
              </div>
            </section>
          </div>
        </div>
      </article>
      <section className="mt-16 border-t border-orange-200 pt-10">
        <h2 className="mb-6 text-3xl font-black">{copy.more}</h2>
        <GuideCards articles={articles} current={slug} locale={locale} />
      </section>
    </div>
  );
}
