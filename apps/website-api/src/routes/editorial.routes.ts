import { Router } from "express";
import type { EditorialPage, Language } from "../../../website/src/content/editorial-types";
import { prisma } from "../config/prisma";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const locale = String(req.query.lang ?? "en").toLowerCase() as Language;
    if (!["en", "fr", "it", "es", "de", "pt"].includes(locale)) return res.status(400).json({ message: "Unsupported language" });
    const rows = await prisma.editorialPage.findMany({
      where: { publishedAt: { not: null } },
      select: { published: true, publishedAt: true },
      orderBy: { publishedAt: "desc" },
    });
    const pages = rows.flatMap(row => {
      if (!row.published) return [];
      const { locales, ...page } = row.published as EditorialPage;
      const text = locales[locale];
      if (!text) return [];
      // Index, navigation and sitemap requests don't need the body of every article.
      const full = req.query.slug === page.slug;
      return [{ ...page, publishedAt: row.publishedAt, text: full ? text : { ...text, sections: [] } }];
    });
    res.setHeader("Cache-Control", "no-store");
    res.json(pages);
  } catch (e) { next(e); }
});

export default router;
