import { Router } from "express";
import { isDeepStrictEqual } from "node:util";
import { Prisma, type EditorialPage as Row } from "../../../../packages/database/generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { invalid, originals, parsePage, translateCopy } from "../services/editorial.js";

export const editorialRouter = Router();

function entry(slug: string, row?: Row) {
  const original = originals.get(slug);
  const live = row?.published ?? original;
  const draft = row?.draft ?? original;
  return {
    draft, builtin: !!original, live: !!live, revision: row?.revision ?? 0,
    changed: !isDeepStrictEqual(draft, live),
    updatedAt: row?.updatedAt ?? null, publishedAt: row?.publishedAt ?? null,
  };
}

editorialRouter.use((_req, res, next) => {
  res.setHeader("Cache-Control", "private, no-store");
  next();
});

editorialRouter.get("/", async (_req, res, next) => {
  try {
    const entries = new Map(Array.from(originals.keys(), slug => [slug, entry(slug)]));
    const rows = await prisma.editorialPage.findMany({ orderBy: { updatedAt: "desc" } });
    for (const row of rows) entries.set(row.slug, entry(row.slug, row));
    res.json(Array.from(entries.values()));
  } catch (e) { next(e); }
});

editorialRouter.get("/products", async (_req, res, next) => {
  try {
    const query = { where: { isActive: true, order: { gte: 1, lte: 10 } }, select: { uniqueCode: true, titleEN: true } } as const;
    const [villas, restaurants, nightclubs, beachclubs, experiences, transportation] = await Promise.all([
      prisma.villa.findMany(query), prisma.restaurant.findMany(query), prisma.nightClub.findMany(query),
      prisma.beachClub.findMany(query), prisma.activity.findMany(query), prisma.transportation.findMany(query),
    ]);
    res.json({ villas, restaurants, nightclubs, beachclubs, experiences, transportation });
  } catch (e) { next(e); }
});

editorialRouter.post("/translate", async (req, res, next) => {
  try {
    res.json(await translateCopy(req.body?.text, req.body?.kind === "blog", req.body?.target));
  } catch (e) { next(e); }
});

editorialRouter.put("/:slug", async (req, res, next) => {
  try {
    const { action, revision, page, builtin } = req.body ?? {};
    const slug = req.params.slug;
    if (!Number.isSafeInteger(revision) || revision < 0 || !["save", "publish", "withdraw"].includes(action)) invalid("Invalid editorial request.");
    if (originals.has(slug) !== builtin) invalid("This URL is already reserved. Choose a different URL.", 409);
    const changes = { updatedBy: req.adminUser!.id, revision: { increment: 1 } };
    let row: Row;
    if (action === "withdraw") {
      if (!revision) invalid("There is no publication to withdraw.");
      row = await prisma.editorialPage.update({
        where: { slug, revision, publishedAt: { not: null } },
        data: { ...changes, publishedAt: null, published: Prisma.DbNull },
      });
    } else {
      const draft = parsePage(page, action === "publish");
      if (draft.slug !== slug) invalid("Changing an existing URL is not supported.");
      const data = {
        draft, updatedBy: req.adminUser!.id,
        ...(action === "publish" ? { published: draft, publishedAt: new Date() } : {}),
      };
      row = revision === 0
        ? await prisma.editorialPage.create({ data: { slug, ...data } })
        : await prisma.editorialPage.update({ where: { slug, revision }, data: { ...data, revision: { increment: 1 } } });
    }
    res.json(entry(slug, row));
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && ["P2002", "P2025"].includes(e.code)) {
      return res.status(409).json({ message: "Another editor changed this page or the URL is already in use. Reload before editing again." });
    }
    next(e);
  }
});
