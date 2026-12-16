import Link from "next/link";
import { ArrowUpRight, CalendarDays, Car, ConciergeBell, House, Music, PartyPopper, Sun } from "lucide-react";
import { getDictionary, type Locale } from "@/lib/i18n";
import { getEditorial } from "@/lib/editorial.server";
import { getPlanCopy } from "@/lib/plan-copy.server";
import { plans, planIds, planPath, type PlanId } from "@/lib/plans";
import { localizedPath } from "@/lib/seo-paths";

const icons = { luxury: Sun, private: ConciergeBell, pool: House, nightlife: Music, airport: Car, party: PartyPopper, itinerary: CalendarDays };

export default async function PlanLinks({ locale, current }: { locale: Locale; current?: PlanId }) {
  const copy = getPlanCopy(locale);
  const { pages } = await getEditorial(locale, current ? plans[current].slug : "");
  return (
    <section className="mx-auto grid max-w-[1380px] gap-7 px-5 py-14 lg:grid-cols-[1fr_2fr] xl:px-8">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.18em] text-orange-700">{copy.eyebrow}</p>
        <h2 className="mt-3 text-3xl font-black text-zinc-950">{current ? copy.more : copy.heading}</h2>
        <Link href={localizedPath(locale, "/blog")} className="mt-5 inline-flex items-center gap-2 font-bold text-orange-700 hover:underline">
          {getDictionary(locale).footer.guides}<ArrowUpRight size={17} aria-hidden />
        </Link>
      </div>
      <div className="grid gap-x-8 sm:grid-cols-2">
        {planIds.filter(id => id !== current).map(id => {
          const Icon = icons[id];
          return (
            <Link key={id} href={localizedPath(locale, planPath(id))} prefetch={false}
              className="group flex items-center gap-3 border-b border-orange-100 py-4 font-bold text-zinc-900 hover:text-orange-700">
              <Icon size={19} aria-hidden className="shrink-0 text-orange-700" />
              {pages.find(page => page.kind === "service" && page.plan === id)?.text.category ?? copy.pages[id].short}
              <ArrowUpRight size={17} aria-hidden className="ml-auto shrink-0 transition-transform group-hover:translate-x-0.5" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
