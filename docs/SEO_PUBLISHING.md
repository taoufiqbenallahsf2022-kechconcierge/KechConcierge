# Publishing SEO content

## Rollout

Deploy the additive EditorialPage migration in packages/database/prisma/migrations/20261216210000_editorial_pages before starting the updated APIs. Generate the Prisma client for both APIs. The project commands from the repository root are below.

```sh
npm run db:generate
cd packages/database
npx prisma migrate status
npx prisma migrate deploy
```

Run the migration with the target database environment configured. Check pending migrations first. The project-level db:migrate:deploy wrapper also runs a legacy villa backfill. The editorial migration requires no data seed.

Deploy website-api and admin-api, then website and admin. The admin API build reads the original page JSON under apps/website/src/content, so build from the repository checkout. No mobile deployment is needed.

The editor uses the existing admin login, Cloudflare Images configuration and optional OpenAI translation settings. Manual translation remains available without an API key. The AI translation button sends the selected English copy to the configured translation provider. It only changes the selected language in the editor.

## Workflow

1. Go to Website → SEO & travel guides. Open a page or choose New guide.
2. For a new guide, check the proposed URL before the first save. The same slug is used in each language. A saved URL stays fixed to protect existing links.
3. Edit the sections, cover, related catalog items and sources. Search titles and meta descriptions fall back to the page heading with brand and the introduction. A custom search title replaces that entire title.
4. Save draft keeps the public version unchanged. Review each language and the preview before publishing. The preview shows the text and cover. Live catalog data appears on the public page.
5. Publish applies all six languages together. New guides appear in the blog and sitemap. Unpublish removes a new guide from both and retains its draft. Restoring an original page returns its public URL to the bundled copy and keeps the edited draft.

For the itinerary keep seven days in order. Shorter trips reuse the opening days and departure day. Featured products must be active and in positions 1–10 in their category. The beach club pricing example uses the existing catalog plans.

## Smoke test

On staging, save a test guide and check that its public route returns 404. Publish it and check the localized headings, canonical URLs and language links in the sitemap. Save a second draft and confirm the first published text still appears publicly. Unpublish and verify the URL is removed from the sitemap. Leave staging protected by noindex.
