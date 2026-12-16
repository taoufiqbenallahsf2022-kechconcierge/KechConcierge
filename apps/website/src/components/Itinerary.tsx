"use client";

import Link from "next/link";
import { useState } from "react";
import { itineraryDays, type Duration } from "@/lib/plans";

type Props = {
  steps: { title: string; body: string }[];
  day: string;
  days: string;
  build: string;
  chatUrl: string;
  cta: string;
};

export default function Itinerary({ steps, day, days, build, chatUrl, cta }: Props) {
  const [duration, setDuration] = useState<Duration>(7);
  return (
    <section>
      <h2 className="text-3xl font-black">{build}</h2>
      <div role="group" aria-label={build} className="my-6 flex flex-wrap gap-2">
        {([3, 5, 7] as const).map(count => (
          <button key={count} type="button" aria-pressed={duration === count} onClick={() => setDuration(count)}
            className="rounded-full border border-orange-100 bg-white px-5 py-3 font-bold aria-pressed:bg-zinc-950 aria-pressed:text-white">
            {count} {days}
          </button>
        ))}
      </div>
      <ol aria-live="polite" className="divide-y divide-orange-100">
        {itineraryDays[duration].map((index, i) => (
          <li key={index} className="grid gap-2 py-5 sm:grid-cols-[6rem_1fr]">
            <span className="font-bold text-orange-700">{day} {i + 1}</span>
            <div>
              <h3 className="text-xl font-black">{steps[index].title}</h3>
              <p className="mt-2 leading-7 text-zinc-700">{steps[index].body}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link href={`${chatUrl}&days=${duration}`} className="mt-3 inline-flex rounded-full bg-orange-700 px-6 py-3 font-bold text-white hover:bg-orange-800">
        {cta} · {duration} {days}
      </Link>
    </section>
  );
}
