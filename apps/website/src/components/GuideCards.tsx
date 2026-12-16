import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { guideCopy, guideImage } from "@/lib/guide-content.server";
import { guideIds, guidePath, type GuideId } from "@/lib/guides";
import { localizedPath } from "@/lib/seo-paths";

export default function GuideCards({ locale, current }: { locale: Locale; current?: GuideId }) {
  const copy = guideCopy(locale);
  return (
    <div className="grid gap-x-7 gap-y-10 md:grid-cols-3">
      {guideIds.filter(id => id !== current).map((id, index) => {
        const article = copy.articles[id];
        const featured = !current && index === 0;
        const Heading = featured ? "h2" : current ? "h3" : "h2";
        return (
          <Link key={id} href={localizedPath(locale, guidePath(id))} data-track-target={`guide.${id}`}
            className={featured ? "group grid items-center gap-6 md:col-span-3 md:grid-cols-[1.3fr_1fr] md:gap-12" : "group"}>
            <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-orange-100">
              <Image src={guideImage(id)} fill priority={featured} alt={article.photo}
                sizes={featured ? "(min-width: 768px) 54vw, 100vw" : "(min-width: 768px) 31vw, 100vw"}
                className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
            </div>
            <div className={featured ? "" : "mt-5"}>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-orange-700">{article.category}</p>
              <Heading className={`mt-3 text-balance font-black leading-tight tracking-tight ${featured ? "text-3xl lg:text-5xl" : "text-2xl"}`}>{article.title}</Heading>
              <p className="mt-3 leading-7 text-zinc-700">{article.intro}</p>
              <span className="mt-4 inline-flex items-center gap-2 font-bold group-hover:text-orange-700">
                {copy.read} <ArrowUpRight aria-hidden size={18} className="text-orange-700" />
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
