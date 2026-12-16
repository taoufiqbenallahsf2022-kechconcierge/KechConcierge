import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { once } from "node:events";
import express from "express";
import { originals, parsePage } from "../src/services/editorial.ts";

test("every original can be edited and republished in all six languages", () => {
  assert.equal(originals.size, 11);
  for (const page of originals.values()) assert.deepEqual(parsePage(page, true), page);
  const example = structuredClone(originals.get("day-trips-from-marrakech"));
  example.locales.fr.title = "";
  assert.throws(() => parsePage(example, true), /FR title/);
  assert.doesNotThrow(() => parsePage(example, false));
  example.cover = "https://example.com/cover.jpg";
  assert.throws(() => parsePage(example, false), /Cloudflare/);
  example.cover = "";
  example.sources = [["Link", "javascript:alert(1)"]];
  assert.throws(() => parsePage(example, false), /HTTPS/);
});

const connection = process.env.EDITORIAL_TEST_DATABASE_URL;
test("publish, edit, stale write, withdraw and restore public content", { skip: !connection }, async () => {
  const url = new URL(connection);
  assert.equal(url.hostname, "127.0.0.1");
  assert.equal(url.pathname, "/editorial_test");
  process.env.DATABASE_URL = connection;
  const { prisma, pool } = await import("../src/lib/prisma.ts");
  const { prisma: reader } = await import("../../website-api/src/config/prisma.ts");
  const { editorialRouter } = await import("../src/routes/editorialRoutes.ts");
  const { default: publicRouter } = await import("../../website-api/src/routes/editorial.routes.ts");
  const { requireAdminAuth } = await import("../src/auth/middleware.ts");
  const app = express();
  app.use(express.json());
  app.use("/guarded", requireAdminAuth, editorialRouter);
  app.use("/edit", (req, _res, next) => { req.adminUser = { id: "test-editor" }; next(); }, editorialRouter);
  app.use("/public", publicRouter);
  app.use((err, _req, res, _next) => res.status(err.status || 500).json({ message: err.message }));
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;
  try {
    const migration = new URL("../../../packages/database/prisma/migrations/20261216210000_editorial_pages/migration.sql", import.meta.url);
    await pool.query(await readFile(migration, "utf8"));
    assert.equal((await fetch(base + "/guarded")).status, 401);
    const entries = await fetch(base + "/edit").then(r => r.json());
    assert.equal(entries.length, 11);
    const page = structuredClone(originals.get("day-trips-from-marrakech"));
    page.slug = "test-journey";
    const write = async (revision, action, expected = 200, builtin = false) => {
      const res = await fetch(base + "/edit/" + page.slug, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revision, action, page, builtin }),
      });
      const result = await res.json();
      assert.equal(res.status, expected, result.message);
      return result;
    };
    const published = () => fetch(base + "/public?lang=fr&slug=" + page.slug).then(r => r.json());
    await write(0, "save");
    assert.deepEqual(await published(), []);
    await write(0, "publish", 409);
    const first = await write(1, "publish");
    assert.equal(first.changed, false);
    assert.equal((await published())[0].text.title, page.locales.fr.title);
    page.locales.fr.title = "Confidential draft";
    await write(2, "save");
    await write(2, "publish", 409);
    const visible = await published();
    assert.doesNotMatch(JSON.stringify(visible), /Confidential draft|updatedBy|locales/);
    await write(3, "withdraw");
    assert.deepEqual(await published(), []);
    const saved = await write(4, "publish");
    assert.equal(saved.live, true);
    assert.equal((await published())[0].text.title, "Confidential draft");
    page.slug = "day-trips-from-marrakech";
    await write(0, "publish", 409);
    await write(0, "publish", 200, true);
    const restored = await write(1, "withdraw", 200, true);
    assert.equal(restored.live, true);
    assert.equal(restored.changed, true);
    assert.equal((await published()).length, 1);
  } finally {
    server.closeAllConnections();
    server.close();
    await Promise.all([prisma.$disconnect(), reader.$disconnect()]);
    if (!pool.ended) await pool.end();
  }
});
