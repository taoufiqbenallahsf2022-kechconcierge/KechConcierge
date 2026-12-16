import assert from "node:assert/strict";
import test from "node:test";
import { buildProductRoutes } from "../src/lib/product-routes";
import { catalogPath, languageAlternates, pageNumber } from "../src/lib/seo-paths";

test("slug mapping is reversible, type-specific and preserves exact codes", () => {
  const products = ["Villa Bohème", "Villa Boheme", "villa-boheme", "villa-boheme-2", "Villa-Safir"]
    .map(uniqueCode => ({ type: "VILLA", uniqueCode, updatedAt: "2026-01-01" }));
  const routes = buildProductRoutes(products);
  const reversed = buildProductRoutes([...products].reverse());
  for (const { type, uniqueCode } of products) {
    const slug = routes.toSlug(type, uniqueCode);
    assert.equal(routes.toCode(type, slug), uniqueCode);
    assert.equal(reversed.toSlug(type, uniqueCode), slug);
    assert.equal(routes.toCode("RESTAURANT", slug), slug);
    if (uniqueCode.includes(" ")) assert.match(slug, /^villa-boheme-[34]$/);
    else assert.equal(slug, uniqueCode);
  }
});

test("canonical pagination and localized home URLs omit page one and locale trailing slashes", () => {
  const domain = "https://moorishconcierge.com";
  const home = languageAlternates(domain, "/");
  assert.equal(home["x-default"], domain + "/");
  assert.equal(home.fr, domain + "/fr");
  for (const input of [undefined, "0", "-1", "1", "1.5", "Infinity", "oops"]) {
    assert.equal(catalogPath("/villas", pageNumber(input)), "/villas");
  }
  const path = catalogPath("/villas", pageNumber(["2", "4"]));
  assert.equal(languageAlternates(domain, path).de, domain + "/de/villas?page=2");
});
