import GuideCards from "@/components/GuideCards";
import { guideCopy, guideLocale, guideMetadata, siteUrl } from "@/lib/guide-content.server";
import { guideIds, guidePath } from "@/lib/guides";
import { localizedUrl } from "@/lib/seo-paths";

export async function generateMetadata() {
  return guideMetadata(await guideLocale());
}

export default async function TravelBlog() {
  const locale = await guideLocale();
  const copy = guideCopy(locale);
  const blog = {
    "@context": "https://schema.org", "@type": "Blog", name: copy.title, description: copy.intro,
    url: localizedUrl(siteUrl, locale, "/blog"), inLanguage: locale,
    blogPost: guideIds.map(id => ({
      "@type": "BlogPosting", headline: copy.articles[id].title, url: localizedUrl(siteUrl, locale, guidePath(id)),
    })),
  };
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-12 text-zinc-950 xl:px-8" data-track-component="blog">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blog).replace(/</g, "\\u003c") }} />
      <div className="mb-10 border-b border-orange-200 pb-8">
        <h1 className="text-balance text-4xl font-black tracking-tight lg:text-6xl">{copy.title}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-700">{copy.intro}</p>
      </div>
      <GuideCards locale={locale} />
    </section>
  );
}
