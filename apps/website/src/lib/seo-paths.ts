import { supportedLocales } from "./catalog-api";

export function localizedPath(locale: string, path: string) {
  const prefix = locale === "en" ? "" : `/${locale}`;
  return (prefix + (path === "/" ? "" : path)) || "/";
}

export function localizedUrl(siteUrl: string, locale: string, path: string) {
  return new URL(localizedPath(locale, path), siteUrl).href;
}

export function languageAlternates(siteUrl: string, path: string) {
  return {
    ...Object.fromEntries(supportedLocales.map(locale => [locale, localizedUrl(siteUrl, locale, path)])),
    "x-default": localizedUrl(siteUrl, "en", path),
  };
}

export function pageNumber(value: string | string[] | null | undefined) {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export function catalogPath(path: string, page: number) {
  return page > 1 ? `${path}?page=${page}` : path;
}
