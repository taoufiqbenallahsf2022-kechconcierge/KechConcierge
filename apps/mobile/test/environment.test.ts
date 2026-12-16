import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveApiUrl } from "../src/lib/environment.ts";
import {
  validDates,
  productImages,
  categories,
  money,
} from "../src/lib/domain.ts";
test("phone connects to computer LAN, never its own localhost", () => {
  assert.equal(
    resolveApiUrl(undefined, "192.168.100.7:8081", true),
    "http://192.168.100.7:3001",
  );
  assert.equal(
    resolveApiUrl("https://api.example.com/", undefined, false),
    "https://api.example.com",
  );
});
test("release requires explicit HTTPS and a tunnel never guesses an API hostname", () => {
  assert.throws(() => resolveApiUrl(undefined, undefined, false));
  assert.throws(() =>
    resolveApiUrl("http://api.example.com", undefined, false),
  );
  assert.throws(() => resolveApiUrl("file:///secret", undefined, true));
  assert.throws(() =>
    resolveApiUrl(undefined, "example.exp.direct:8081", true),
  );
});
test("requests reject past or reversed dates and permit a single day", () => {
  const today = new Date(2026, 10, 25);
  assert.equal(validDates("2026-11-26", "2026-11-25", today), false);
  assert.equal(validDates("2026-11-24", "2026-11-25", today), false);
  assert.equal(validDates("invalid", "2026-11-26", today), false);
  assert.equal(validDates("2026-11-31", "2026-12-02", today), false);
  assert.equal(validDates("2026-11-26", "2026-11-26", today), true);
});
test("gallery uses only API media, includes the 50th image and deduplicates thumbnail", () => {
  const product = {
    id: "1",
    type: "VILLA",
    uniqueCode: "one",
    title: "One",
    subtitle: "",
    address: "",
    thumbnail: "https://media.example/one",
    image1: "https://media.example/one",
    image50: "https://media.example/fifty",
    priceEuro: 0,
  };
  assert.deepEqual(productImages(product), [
    "https://media.example/one",
    "https://media.example/fifty",
  ]);
  assert.ok(money(0, "en"));
  assert.equal(money(null, "en"), null);
  assert.ok(!categories.some((c) => ["SPA", "PACK"].includes(c.type)));
});

test("real plan currency symbols never crash product or chat cards", () => {
  for (const locale of ["en", "fr", "es", "it", "pt", "de"]) {
    assert.equal(money(45, locale, "€"), money(45, locale, "EUR"));
    assert.ok(money(45, locale, "$")?.includes("$"));
    assert.ok(money(45, locale, "custom")?.includes("custom"));
  }
});
