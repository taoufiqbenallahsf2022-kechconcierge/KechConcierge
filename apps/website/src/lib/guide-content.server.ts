import "server-only";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { getLocaleFromPath, type Locale } from "./i18n";
import { guidePath, type GuideId } from "./guides";
import type { PlanId } from "./plans";
import { languageAlternates, localizedUrl } from "./seo-paths";
import en from "@/content/guides/en.json";
import fr from "@/content/guides/fr.json";
import es from "@/content/guides/es.json";
import it from "@/content/guides/it.json";
import pt from "@/content/guides/pt.json";
import de from "@/content/guides/de.json";

const translations: Record<Locale, typeof en> = { en, fr, es, it, pt, de };
export const guideCopy = (locale: Locale) => translations[locale];
export const guideLocale = async () => getLocaleFromPath((await headers()).get("x-moorish-public-pathname") ?? "/");
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://moorishconcierge.com";
export const cafeDelMar = "marrakech-beachclub-cafedelmar";

// Covers use the site's own published photography. Reading never depends on the catalog API.
type GuideDetails = {
  cover: string;
  plan: PlanId;
  products: string[];
  sources: [string, string][];
};

export const guideDetails: Record<GuideId, GuideDetails> = {
  trips: {
    cover: "be55f330-8677-4ba8-f56a-d58ada867700",
    plan: "itinerary",
    products: ["marrakech-agafaydesert", "marrakech-ourika-valley", "marrakech-imlildaytrip", "marrakech-Essaouira day tour"],
    sources: [
      ["Agafay", "https://visitmarrakech.com/en/destinations/agafay"],
      ["Ourika", "https://visitmarrakech.com/en/places/ourika"],
      ["Imlil", "https://visitmarrakech.com/en/places/imlil"],
      ["Essaouira", "https://www.visitmorocco.com/en/travel/essaouira-mogador"],
    ],
  },
  areas: {
    cover: "be40614e-73af-4a42-da45-971009032000",
    plan: "pool",
    products: ["Villa-luxurious-terracotta", "luxury-villa-marrakech"],
    sources: [
      ["Medina", "https://www.visitmarrakech.com/en/places/the-medina-of-marrakech"],
      ["Guéliz", "https://www.visitmarrakech.com/en/places/gueliz"],
      ["Hivernage", "https://visitmarrakech.com/fr/lieux/lhivernage"],
      ["Palmeraie", "https://www.visitmarrakech.com/en/places/the-palmeraie-annakhil"],
    ],
  },
  clubs: {
    cover: "a1ec242f-99ec-4713-05a7-57bb02d98f00",
    plan: "party",
    products: [cafeDelMar, "marrakech-beachclub-snob beach", "marrakech-beachclub-famous-beach"],
    sources: [],
  },
  dinner: {
    cover: "46a5e420-b921-4a57-5ae0-5085ec797b00",
    plan: "nightlife",
    products: ["restaurant-marrakech-Nobu", "restaurant-marrakech-comptoirdarna", "best-restaurant-marrakech-nouba"],
    sources: [
      ["Nobu", "https://www.nobuhotels.com/marrakech/dining/rooftop-garden-restaurant-sushi-bar/"],
      ["Comptoir Darna", "https://www.comptoirmarrakech.com/"],
      ["Nouba", "https://noubamarrakech.com/"],
    ],
  },
};

export function guideImage(id: GuideId) {
  return `https://imagedelivery.net/qcrNy2QA3vt3EbTLsOQBpA/${guideDetails[id].cover}/public`;
}

export function guideMetadata(locale: Locale, id?: GuideId): Metadata {
  const copy = guideCopy(locale);
  const page = id ? copy.articles[id] : copy;
  const path = id ? guidePath(id) : "/blog";
  const url = localizedUrl(siteUrl, locale, path);
  const title = `${page.title} | Moorish Concierge`;
  const description = page.intro;
  const image = { url: guideImage(id ?? "trips"), alt: copy.articles[id ?? "trips"].photo };
  return {
    title, description,
    alternates: { canonical: url, languages: languageAlternates(siteUrl, path) },
    openGraph: { type: id ? "article" : "website", siteName: "Moorish Concierge", title, description, url, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
