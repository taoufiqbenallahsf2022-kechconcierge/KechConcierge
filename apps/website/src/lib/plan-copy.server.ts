import "server-only";
import type { Locale } from "./i18n";
import en from "@/content/plans/en.json";
import fr from "@/content/plans/fr.json";
import es from "@/content/plans/es.json";
import it from "@/content/plans/it.json";
import pt from "@/content/plans/pt.json";
import de from "@/content/plans/de.json";

const copy: Record<Locale, typeof en> = { en, fr, es, it, pt, de };
export const getPlanCopy = (locale: Locale) => copy[locale];
