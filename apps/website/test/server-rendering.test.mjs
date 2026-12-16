import assert from "node:assert/strict";
import test from "node:test";
import { createServer, get } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";

const website = fileURLToPath(new URL("../", import.meta.url));
const legacy = [
  ["VILLA", "premium-villa-marrakech-Villa Bohème", "premium-villa-marrakech-villa-boheme"],
  ["SWIMMINGPOOL", "marrakech-beachclub-snob beach", "marrakech-beachclub-snob-beach"],
  ["NIGHTCLUB", "marrakech-nightclub-555famous club", "marrakech-nightclub-555famous-club"],
  ["ACTIVITY", "marrakech-Essaouira day tour", "marrakech-essaouira-day-tour"],
  ["RESTAURANT", "restaurant-marrakech-lotus club", "restaurant-marrakech-lotus-club"],
  ["RESTAURANT", "restaurant-marrakech-la trattoria", "restaurant-marrakech-la-trattoria"],
  ["RESTAURANT", "restaurant-marrakech-la la la", "restaurant-marrakech-la-la-la"],
];
const hiddenTypes = new Set(["PACK", "SPA"]);
const categories = { VILLA: "villas", TRANSPORTATION: "transportation", SWIMMINGPOOL: "beachclubs", NIGHTCLUB: "nightclubs", PACK: "packs", ACTIVITY: "experiences", RESTAURANT: "restaurants", SPA: "spa" };
const homeKeys = { VILLA: "villa", TRANSPORTATION: "transportation", SWIMMINGPOOL: "swimmingpool", NIGHTCLUB: "nightclub", PACK: "pack", ACTIVITY: "activity", RESTAURANT: "restaurant", SPA: "spa" };
function product(type, language, page = 1) {
  return { id: `fixture-${type}`, type, uniqueCode: `fixture-${type.toLowerCase()}`, title: `SSR ${language} ${type} page ${page}`, subtitle: `Subtitle ${language}`, description: `Full public description ${language} ${type}`, address: "Marrakech", order: 1, thumbnail: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c", thumbnailAlt: `Photo ${language}`, image1: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c", imageAlts: {}, priceEuro: 750, priceWithDriverEuro: type === "VILLA" ? 820 : null, priceWithDriverLabel: "Driver included", currency: "EUR", priceTitle: "From", details: [{ label: "Guests", value: "6" }], tags: [], plans: [{ id: "fixture-plan", uniqueCode: "fixture-plan", title: "Fixture service option", description: "Plan description", salePrice: 120, currency: "EUR", pricingUnit: "PER_VEHICLE", options: [{ id: "fixture-inclusion", title: "Private driver", order: 1 }] }] };
}
const visible = html => html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

test("Production HTML contains public content and crawlable links across languages and product types", { timeout: 120000 }, async () => {
  let offline = false;
  let editorialLive = false;
  const counts = new Map();
  const api = createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    counts.set(req.url, (counts.get(req.url) || 0) + 1);
    const language = (url.searchParams.get("lang") || "en").toUpperCase();
    const send = (data, status = 200) => { res.writeHead(status, { "Content-Type": "application/json" }); res.end(JSON.stringify(data)); };
    if (offline) return send({}, 503);
    if (url.pathname === "/api/website-configuration/editorial") {
      if (!editorialLive) return send([]);
      const lang = language.toLowerCase();
      const sample = (kind, slug, title) => ({
        kind, slug, cover: "https://imagedelivery.net/qcrNy2QA3vt3EbTLsOQBpA/sample/public",
        topic: "experiences", plan: "airport", sources: [], products: [],
        publishedAt: "2026-12-16T12:00:00.000Z",
        text: { category: lang + " label", photo: "Example", title: lang + " " + title,
          intro: lang + " article intro", tip: "Local insight", seoTitle: lang + " SEO " + title,
          seoDescription: lang + " custom description",
          sections: url.searchParams.get("slug") === slug ? [{ title: "Overview", text: lang + " body copy" }] : [] },
      });
      return send([sample("blog", "new-marrakech-guide", "New article"),
        sample("blog", "day-trips-from-marrakech", "Revised article"),
        sample("service", "marrakech-airport-transfers", "Revised service")]);
    }
    if (url.pathname === "/api/products/details/marrakech-beachclub-cafedelmar") {
      const uniqueCode = "marrakech-beachclub-cafedelmar";
      return send({ ...product("SWIMMINGPOOL", language), uniqueCode, plans: [
        { id: "special", uniqueCode: uniqueCode + "9", title: "Fixture special", pricingUnit: "PER_TABLE", salePrice: 1, currency: "€" },
        { id: "entry", uniqueCode: uniqueCode + "7", title: "Fixture admission", pricingUnit: "PER_PERSON", salePrice: 35, currency: "€" },
        { id: "bed", uniqueCode: uniqueCode + "3", title: "Fixture daybed", pricingUnit: "PER_TABLE", salePrice: 170, currency: "€" },
      ] });
    }
    if (url.pathname === "/api/website-configuration/hero") return send({ heroSlides: [{ id: "fixture-hero", mediaType: "IMAGE", mediaUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c", title: `SSR ${language} homepage heading`, description: `Homepage description ${language}`, eyebrow: "Marrakech", buttonLabel: "Explore villas", buttonUrl: "/villas", altText: "Villa", isActive: true }], settings: { durationMs: 7000, transitionMs: 1000 } });
    if (url.pathname === "/api/products/seo-index") return send([
      ...legacy.map(([type, uniqueCode]) => ({ type, uniqueCode, updatedAt: "2026-01-01" })),
      { type: "SWIMMINGPOOL", uniqueCode: "marrakech-beachclub-famous-beach", updatedAt: "2026-01-01" },
      { type: "PACK", uniqueCode: "hidden", updatedAt: "2026-01-01" },
    ]);
    if (url.pathname === "/api/products/home") return send(Object.fromEntries(Object.keys(categories).map(type => [homeKeys[type], [product(type, language)]])));
    if (url.pathname.startsWith("/api/products/details/")) {
      const code = decodeURIComponent(url.pathname.split("/").pop());
      if (!code.startsWith("fixture-") && code !== "temporary-failure" && code !== "marrakech-beachclub-famous-beach"
        && !legacy.some(([type, original]) => type === url.searchParams.get("type") && code === original)) return send({}, 404);
      if (url.pathname.endsWith("/temporary-failure")) return send({ message: "Temporary failure" }, 503);
      return send(product(url.searchParams.get("type"), language));
    }
    const type = url.pathname.split("/").pop();
    if (categories[type]) { const page = Number(url.searchParams.get("page") || 1); return send({ items: [product(type, language, page)], page, perPage: 12, total: 13, totalPages: 2 }); }
    return send({ message: "Not found" }, 404);
  });
  api.listen(0, "127.0.0.1"); await once(api, "listening");
  const reservation = createServer(); reservation.listen(0, "127.0.0.1"); await once(reservation, "listening");
  const port = reservation.address().port; await new Promise(resolve => reservation.close(resolve));
  const base = `http://localhost:${port}`;
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port), "-H", "localhost"], { cwd: website, env: { ...process.env, NEXT_PUBLIC_SITE_URL: "https://moorishconcierge.com", API_URL: `http://127.0.0.1:${api.address().port}`, NEXT_TELEMETRY_DISABLED: "1" }, stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
  let logs = ""; child.stdout.on("data", data => { logs = (logs + data).slice(-12000); }); child.stderr.on("data", data => { logs = (logs + data).slice(-12000); });
  try {
    for (let attempt = 0; !logs.includes("Ready") && attempt < 100; attempt++) { assert.equal(child.exitCode, null, logs); await wait(200); }
    assert.ok(logs.includes("Ready"), logs);
    for (const language of ["en", "fr", "es", "it", "de", "pt"]) {
      const prefix = language === "en" ? "" : `/${language}`;
      const homeResponse = await fetch(`${base}${prefix || "/"}`);
      const home = visible(await homeResponse.text());
      assert.ok(home.includes('href="' + prefix + '/blog"'));
      assert.equal(home.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1], `SSR ${language.toUpperCase()} homepage heading`, `${homeResponse.url} initial heading; API requests: ${JSON.stringify([...counts.keys()])}`);
      for (const type of Object.keys(categories).filter(type => !hiddenTypes.has(type))) {
        assert.ok(home.includes(`SSR ${language.toUpperCase()} ${type} page 1`));
        assert.ok(home.includes(`href="${prefix}/${categories[type]}/fixture-${type.toLowerCase()}"`));
      }
      assert.ok(!home.includes(`SSR ${language.toUpperCase()} PACK`), "Hidden packs are not promoted on the homepage");
      for (const [type, category] of Object.entries(categories)) {
        if (hiddenTypes.has(type)) {
          assert.equal((await fetch(`${base}${prefix}/${category}`)).status, 404, `${language}/${category} is unavailable publicly`);
          assert.equal((await fetch(`${base}${prefix}/${category}/fixture-${type.toLowerCase()}`)).status, 404, "Hidden product URLs are unavailable too");
          continue;
        }
        const listing = visible(await fetch(`${base}${prefix}/${category}?page=2`).then(r => r.text()));
        assert.ok(listing.includes(`SSR ${language.toUpperCase()} ${type} page 2`), `${language}/${category} initial listing`);
        if (language === "en" && ["VILLA", "TRANSPORTATION"].includes(type)) {
          const expected = type === "VILLA" ? "Luxury Villa Rentals in Marrakech | Moorish Concierge" : "Private Transfers & Chauffeur Services in Marrakech | Moorish Concierge";
          assert.equal(listing.match(/<title[^>]*>(.*?)<\/title>/)?.[1].replaceAll("&amp;", "&"), expected);
          assert.equal(listing.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1], type === "VILLA" ? "Villas" : "Transportation", "SEO titles do not alter the visible category heading");
        }
        assert.ok(listing.includes('aria-current="page"'), "Pagination retains its current-page marker");
        const path = `/api/products/details/fixture-${type.toLowerCase()}?lang=${language.toUpperCase()}&type=${type}`;
        const before = counts.get(path) || 0;
        const detail = visible(await fetch(`${base}${prefix}/${category}/fixture-${type.toLowerCase()}`).then(r => r.text()));
        assert.match(detail, new RegExp(`<h1[^>]*>SSR ${language.toUpperCase()} ${type} page 1</h1>`));
        assert.ok(detail.includes(`Full public description ${language.toUpperCase()} ${type}`));
        assert.ok(detail.includes("750"));
        assert.ok(detail.includes('data-track-component="product"'));
        assert.equal(counts.get(path) - before, 1, "Metadata and body share one product API response per request");
      }
    }
    // Exercise domain rules on this local server without contacting either deployment.
    const robotsFor = host => new Promise((resolve, reject) => {
      get(base + "/fr/services", { headers: { Host: host } }, res => {
        res.resume();
        resolve(res.headers["x-robots-tag"]);
      }).on("error", reject);
    });
    assert.equal(await robotsFor("sandbox.moorishconcierge.com"), "noindex, nofollow");
    assert.equal(await robotsFor("moorishconcierge.com"), undefined);
    const sitemapResponse = await fetch(`${base}/sitemap.xml`);
    assert.equal(sitemapResponse.status, 200);
    const sitemap = await sitemapResponse.text();
    assert.doesNotMatch(sitemap, /%20|\/(fr|es|de|pt|it)\/</);
    const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]);
    assert.equal(new Set(urls).size, urls.length);
    const plans = urls.filter(url => url.includes("/services/"));
    assert.equal(plans.length, 42);
    const headings = new Set();
    for (const language of ["en", "fr", "es", "it", "de", "pt"]) {
      const prefix = language === "en" ? "" : `/${language}`;
      const localized = plans.filter(url => new URL(url).pathname.startsWith(prefix + "/services/"));
      assert.equal(localized.length, 7);
      const services = visible(await fetch(base + prefix + "/services").then(r => r.text()));
      const home = visible(await fetch(base + prefix + "/").then(r => r.text()));
      for (const url of localized) {
        const path = new URL(url).pathname;
        for (const source of [home, services]) assert.ok(source.includes('href="' + path + '"'), path);
        const res = await fetch(base + path, { redirect: "manual" });
        assert.equal(res.status, 200, path);
        const html = await res.text();
        const content = visible(html);
        const h1 = content.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1];
        assert.ok(h1 && content.includes("<title>" + h1 + " | Moorish Concierge</title>"), path);
        headings.add(h1);
        assert.ok(content.includes('rel="canonical" href="' + url + '"'), path);
        assert.equal((content.match(/hreflang="/gi) || []).length, 7, path);
        assert.ok(!content.includes("noindex"), path);
        assert.ok(content.includes('href="' + prefix + '/chat?plan='), path);
        assert.ok(html.includes('"@type":"BreadcrumbList"'), path);
        if (path.endsWith("-itinerary")) {
          assert.equal((content.match(/aria-pressed="/g) || []).length, 3);
          assert.ok(content.includes(language === "es" ? "Esauira" : "Essaouira") && content.includes("Jemaa"), path);
        } else assert.ok(html.includes('"@type":"Service"'), path);
        if (path.endsWith("-private-pool")) {
          assert.ok(!content.includes("fixture-villa"), "A generic villa is not a confirmed private-pool match");
          assert.ok(content.includes('href="' + prefix + '/villas"'));
        }
        if (path.endsWith("-airport-transfers")) assert.ok(content.includes(prefix + "/transportation/fixture-transportation"));
      }
    }
    assert.equal(headings.size, 42);
    const articles = urls.filter(url => url.includes("/blog/"));
    assert.equal(articles.length, 24);
    const headlines = new Set();
    for (const language of ["en", "fr", "es", "it", "de", "pt"]) {
      const prefix = language === "en" ? "" : `/${language}`;
      const path = prefix + "/blog";
      assert.ok(urls.includes("https://moorishconcierge.com" + path));
      const index = await fetch(base + path);
      assert.equal(index.status, 200);
      const hub = visible(await index.text());
      const localized = articles.filter(url => new URL(url).pathname.startsWith(path + "/"));
      assert.equal(localized.length, 4);
      for (const url of localized) {
        const articlePath = new URL(url).pathname;
        assert.ok(hub.includes('href="' + articlePath + '"'), articlePath);
        const res = await fetch(base + articlePath, { redirect: "manual" });
        assert.equal(res.status, 200, articlePath);
        const html = await res.text();
        const body = visible(html);
        assert.ok(body.includes('rel="canonical" href="' + url + '"'), articlePath);
        assert.equal((body.match(/hreflang="/gi) || []).length, 7);
        assert.equal((body.match(/<h1\b/g) || []).length, 1);
        assert.equal((body.match(/id="section-/g) || []).length, 4);
        assert.ok(!body.includes("noindex"));
        assert.ok(body.includes('href="' + prefix + '/chat?guide='), articlePath);
        assert.ok(body.includes('href="' + prefix + '/services/'), articlePath);
        assert.ok(body.includes('href="' + path + '"'));
        const data = Array.from(html.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/gs), m => JSON.parse(m[1]));
        const post = data.find(item => item["@type"] === "BlogPosting");
        assert.equal(post.url, url);
        assert.equal(post.inLanguage, language);
        assert.ok(body.includes(post.headline), articlePath);
        assert.ok(data.some(item => item["@type"] === "BreadcrumbList"));
        headlines.add(post.headline);
        if (articlePath.endsWith("club-prices")) {
          assert.ok(body.includes("Fixture admission") && body.includes("Fixture daybed"));
          assert.ok(!body.includes("Fixture special"));
        }
      }
    }
    assert.equal(headlines.size, 24);
    editorialLive = true;
    const revised = await fetch(base + "/sitemap.xml").then(r => r.text());
    const paths = Array.from(revised.matchAll(/<loc>([^<]+)<\/loc>/g), m => m[1]);
    assert.equal(paths.length, urls.length + 6);
    assert.equal(new Set(paths).size, paths.length);
    for (const lang of ["en", "fr", "it", "es", "pt", "de"]) {
      const prefix = lang === "en" ? "" : "/" + lang;
      const hub = visible(await fetch(base + prefix + "/blog").then(r => r.text()));
      assert.ok(hub.includes('href="' + prefix + '/blog/new-marrakech-guide"'));
      assert.ok(hub.includes(lang + " Revised article"));
      for (const [path, title] of [["/blog/new-marrakech-guide", "New article"],
        ["/blog/day-trips-from-marrakech", "Revised article"], ["/services/marrakech-airport-transfers", "Revised service"]]) {
        const page = await fetch(base + prefix + path);
        assert.equal(page.status, 200);
        const content = visible(await page.text());
        assert.ok(content.includes("<title>" + lang + " SEO " + title + "</title>"), path);
        assert.ok(content.includes('content="' + lang + ' custom description"'), path);
        assert.ok(content.includes(lang + " body copy"), path);
        assert.ok(content.includes('rel="canonical" href="https://moorishconcierge.com' + prefix + path + '"'));
        assert.ok(paths.includes("https://moorishconcierge.com" + prefix + path));
      }
    }
    editorialLive = false;
    assert.equal((await fetch(base + "/blog/new-marrakech-guide")).status, 404);
    assert.ok(!(await fetch(base + "/sitemap.xml").then(r => r.text())).includes("new-marrakech-guide"));
    assert.equal((await fetch(base + "/fr/blog/unlisted")).status, 404);
    offline = true;
    const fallback = await fetch(base + "/blog/marrakech-beach-club-prices");
    assert.equal(fallback.status, 200);
    const text = visible(await fallback.text());
    assert.ok(text.includes("Separate credit from rental") && text.includes('href="/beachclubs"'));
    assert.ok(!text.includes("Fixture admission") && !text.includes("Fixture daybed"));
    offline = false;
    const draft = async path => {
      const html = visible(await fetch(base + path).then(r => r.text()));
      return html.match(/<textarea[^>]*>(.*?)<\/textarea>/)?.[1];
    };
    assert.match(await draft("/fr/chat?guide=trips"), /excursion au départ/);
    assert.equal(await draft("/chat?guide=unknown"), "");
    assert.equal(await draft("/chat/fixture?guide=trips"), "");
    assert.match(await draft("/fr/chat?plan=itinerary&days=5"), /5 jours/);
    assert.match(await draft("/chat?plan=airport"), /Menara/);
    assert.equal(await draft("/chat?plan=unknown"), "");
    assert.equal(await draft("/chat/fixture?plan=airport"), "");
    assert.equal((await fetch(base + "/fr/services/unknown-plan")).status, 404);

    for (const language of ["en", "fr", "es", "it", "de", "pt"]) {
      const prefix = language === "en" ? "" : `/${language}`;
      const listing = await fetch(`${base}${prefix}/villas?page=2&utm_source=social`).then(r => r.text());
      const canonical = `https://moorishconcierge.com${prefix}/villas?page=2`;
      assert.ok(listing.includes(`rel="canonical" href="${canonical}"`));
      assert.match(listing, /<link [^>]*hreflang="fr"[^>]*href="https:\/\/moorishconcierge\.com\/fr\/villas\?page=2"/i);
      assert.ok(listing.includes(`href="${prefix}/villas"`));
      assert.ok(!listing.includes(`href="${prefix}/villas?page=1"`));
      for (const [type, original, clean] of legacy) {
        const category = categories[type];
        const path = `${prefix}/${category}/${clean}`;
        assert.ok(urls.includes(`https://moorishconcierge.com${path}`), path);
        const from = `${base}${prefix}/${category}/${encodeURIComponent(original)}?ref=ig`;
        const redirect = await fetch(from, { redirect: "manual" });
        assert.equal(redirect.status, 308, from);
        assert.equal(new URL(redirect.headers.get("location"), base).href, `${base}${path}?ref=ig`);
        const page = await fetch(`${base}${path}`, { redirect: "manual" });
        assert.equal(page.status, 200, path);
        const html = await page.text();
        assert.ok(visible(html).includes(`SSR ${language.toUpperCase()} ${type} page 1`), path);
        assert.ok(html.includes(`rel="canonical" href="https://moorishconcierge.com${path}"`), path);
        assert.ok(!html.includes("noindex"), path);
        assert.ok(html.includes(encodeURIComponent("https://moorishconcierge.com" + path)), "WhatsApp shares the public localized URL");
        assert.ok(counts.has(`/api/products/details/${encodeURIComponent(original)}?lang=${language.toUpperCase()}&type=${type}`), path);
      }
    }
    assert.equal((await fetch(`${base}/fr/villas?page=99`)).status, 404);
    const historic = await fetch(`${base}/fr/beachclubs/marrakech-beachclub-famous%20beach`, { redirect: "manual" });
    assert.equal(historic.status, 308);
    assert.equal(historic.headers.get("location"), "/fr/beachclubs/marrakech-beachclub-famous-beach");
    assert.ok(!/\/(packs|spa)(?:[\/<])/.test(sitemap), "Hidden categories and products are not in the sitemap");
    for (const alias of ["pack", "packs", "spa"]) {
      assert.equal((await fetch(`${base}/fr/${alias}`)).status, 404, "Hidden aliases cannot reopen a category");
    }
    const missing = await fetch(`${base}/villas/missing`); assert.equal(missing.status, 404);
    const temporary = await fetch(`${base}/villas/temporary-failure`); assert.equal(temporary.status, 200, "Temporary upstream failures preserve browser retry fallback");
    assert.ok(!visible(await temporary.text()).includes("SSR EN VILLA"), "A failed page must not reuse another request's product");
    assert.ok(!logs.includes("ReferenceError"), logs);
    await Promise.all(["en", "fr", "de", "it", "es", "pt"].map(async language => {
      const prefix = language === "en" ? "" : `/${language}`;
      const html = visible(await fetch(`${base}${prefix}/transportation/fixture-transportation`).then(r => r.text()));
      assert.equal(html.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1], `SSR ${language.toUpperCase()} TRANSPORTATION page 1`, "Concurrent requests keep their own language");
    }));
  } catch (error) { console.error(logs); throw error; } finally {
    child.kill();
    await Promise.race([once(child, "exit"), wait(5000)]);
    api.closeAllConnections(); await new Promise(resolve => api.close(resolve));
  }
});
