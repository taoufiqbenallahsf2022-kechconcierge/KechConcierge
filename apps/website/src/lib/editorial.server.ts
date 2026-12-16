import "server-only";
import { cache } from "react";
import type { PublishedPage } from "@/content/editorial-types";
import type { Locale } from "./i18n";
import { apiBaseUrl } from "./public-content.server";

// Share one snapshot between the metadata, navigation and body for this request.
export const getEditorial = cache(async (locale: Locale, slug = "") => {
  const url = new URL("/api/website-configuration/editorial", apiBaseUrl());
  url.searchParams.set("lang", locale);
  if (slug) url.searchParams.set("slug", slug);
  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(4500) });
    // Support a rolling deployment with the previous API.
    if (response.status === 404) return { pages: [], unavailable: false };
    if (response.ok) {
      const pages: PublishedPage[] = await response.json();
      if (Array.isArray(pages)) return { pages, unavailable: false };
    }
  } catch { /* The original pages can still render from bundled content. */ }
  return { pages: [], unavailable: true };
});
