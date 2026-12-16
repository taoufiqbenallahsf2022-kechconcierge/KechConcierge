# Moorish Concierge mobile

Native customer application using the existing website-api. Target: Android Expo Go **58.0.5**, supported **SDK 58**. Expo ~58.0.26, React Native 0.88.1, React 19.3.0. Commit package-lock.json and use npm ci to reproduce the dependency versions.

## Run on your Android phone

From the repository root, run `npm run dev` to start the website, website API, administration, administration API and Expo together.

For mobile-only development, run `npm run dev:web-api` and `npm run dev:mobile` in separate terminals.

Connect the computer and phone to the same Wi-Fi. Open Expo Go and scan the QR code in the second terminal, or enter the printed exp:// LAN URL. Metro uses port 8082; website-api uses port 3001. Port 8081 remains reserved for the administration API. Both ports must be reachable on your private network. No change to the website environment files is needed.

The API address automatically uses Expo's development computer hostname with port 3001. A physical phone's localhost refers to the phone, so never configure localhost as its API server. If using a tunnel, a different API port, or a remote development API, copy .env.example to .env.local and set EXPO_PUBLIC_API_URL to the reachable website-api base URL (without /api). Restart Expo after changing it. EXPO_PUBLIC_WEBSITE_URL chooses the matching website for legal pages and browser links. These are public URLs; never put OpenAI, JWT, database or mail secrets in the mobile project.

## Implemented

- Discover: configured image/video hero, automatic slides respecting reduced motion, real home collections, swipeable cards and a final View all card.
- Explore: six public categories, pagination, category search, pull to refresh. SPA and Packs stay hidden; Nightclub browsing uses a dark background.
- Products: API descriptions, highlights, details, published prices, swipeable image gallery/fullscreen viewer, swipeable plans and inclusions, server-configured CTA labels.
- Booking requests: selected plan, native date selection, full name, email and optional phone, existing contact-request endpoint. Sending a request never claims a booking or availability is confirmed.
- My trip: API-backed guest/account cart, plan/date editing, removal and combined request submission. An already-created contact request is reused if cart submission needs retrying in the current screen.
- Chats: anonymous/authenticated history, Cécile/Asmaa title from the API, foreground/focused conversation polling, typing, clickable Markdown links and compact native product carousels. Agent/handoff rules remain in website-api.
- Once-per-installation-visitor invitation after three seconds on discovery pages; full-width square bottom sheet, dim backdrop and approved Cécile photo/copy.
- Email/password sign-in, signup and email-based recovery; secure native token storage. Logout rotates the guest journey and forms reset on identity changes. Verification/reset emails use existing website links.
- Profile editing, communication consents, six languages, About/Contact, legal/payment links opened in the browser.
- Existing Visitors/Page Visits/Interactions endpoints receive screen visits, product taps, gallery/plan changes and scroll-depth milestones. Source is mobile-app. Analytics failure cannot block a customer action; no form contents are logged.

## Expo Go limits and release work

Google sign-in is prepared on both login and signup screens. In Expo Go, tapping it explains that it requires the installed app; the native module is never imported. In a configured development/release build it requests a Google ID token and sends it to the existing /api/auth/google-auth endpoint, using the same secure app session and visitor journey. Email/password continues to work in Expo Go. See https://docs.expo.dev/guides/google-authentication/.

Physical phone testing is still required: Expo Doctor, TypeScript, tests and bundle export do not prove behavior on your device. Android signing for the internal APK is managed by Expo. Push notifications, app-store submission and universal app links are separate release steps. Browser preview uses in-memory authentication and is not the release target.

A release requires EXPO_PUBLIC_API_URL to be an explicit HTTPS website-api address. Legal/payment links must use the matching website. The existing API needs its existing OpenAI/mail configuration; no new server credentials are required.

## Checks

    npm --prefix apps/mobile run typecheck
    npm --prefix apps/mobile run lint
    npm --prefix apps/mobile test

From apps/mobile:

    npx expo install --check
    npx expo-doctor
    npm run export

Export produces an Android JavaScript bundle, not an APK. Do not publish an export without release environment URLs.

Static dictionaries and invitation wording were copied from the website. Product translations, hero and CTA configuration load from website-api at runtime. Refresh dictionaries after website wording changes with `npm --prefix apps/mobile run sync:copy`.

## Google sign-in for installed builds

1. Set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in the mobile environment to the same public Web OAuth client ID already used by website-api GOOGLE_CLIENT_ID. No new server environment variable is needed.
2. In the same Google Cloud project, configure an Android OAuth client for com.moorishconcierge.mobile and the SHA-1 fingerprint of the actual development/release signing certificate. The fingerprint depends on the build; it cannot be guessed from the source code. No Firebase project is required.
3. For iOS, also supply EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID. app.config.ts derives the reversed iOS URL scheme and enables the non-Firebase Google plugin only when that ID is present. Android uses native autolinking.
4. Test sign-in on the installed build. For a future Google Play release, register the Play app signing SHA-1 separately if it differs from the Expo signing certificate.

The Inter font files are bundled locally and require no font CDN at runtime. Compact result cards use two columns on normal phone widths, with a one-column fallback on narrow screens. Shared form screens include the device bottom inset in their scroll padding.

## Android APK connected to production

From apps/mobile, sign into an Expo account with access to @taouben/moorish-concierge, then run:

    npx eas-cli@latest build --platform android --profile production-apk

The production-apk profile builds a signed, directly installable APK. Keep the existing EAS keystore so installed copies can be updated and the Google Android client keeps matching. The repository-root .easignore limits the upload to mobile source, assets and build configuration. If adding new build inputs, check the archive with eas build:inspect before uploading.

The APK runs without Expo Go or a Metro server. The profile includes the public Web OAuth client ID used by the production website and these public URLs:

    EXPO_PUBLIC_API_URL=https://api.moorishconcierge.com
    EXPO_PUBLIC_WEBSITE_URL=https://moorishconcierge.com

The app appends /api and calls the existing production website-api for products, authentication, chats and trip requests. No separate mobile API is required. This uses live accounts and sends real production requests. These URLs are bundled into the app; changing a local .env after installing an APK does not change the installed bundle.

Use an internal APK build profile for direct installation, rather than the Play Store AAB format. Native Google sign-in additionally requires the Android OAuth client for com.moorishconcierge.mobile and that build's signing SHA-1, in the same Google Cloud project as the existing Web client. A production API URL alone does not activate Google sign-in. Keep private API, database, mail and OpenAI credentials on the server.

See https://docs.expo.dev/build-reference/apk/ and https://docs.expo.dev/guides/environment-variables/.
