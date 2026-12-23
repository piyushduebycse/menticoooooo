# Mentico performance audit

23 December 2026 · Baseline commit `fbeca66` · Local production builds · No deployment

## WebP follow-up

The Lighthouse results below apply to the earlier AVIF-first build at `17b1b34`. The subsequent WebP batch used Sharp at quality 82 and effort 6. See the [source-by-source size comparison](./IMAGE-OPTIMIZATION.md) for the savings against the original JPEGs and PNGs.

Local Chrome loaded all 13 homepage images, including those below the fold. The table counts image file bytes once per request, excluding headers. It measures the complete page after loading lazy images. The initial viewport transfers less.

| Viewport and pixel density | Previous AVIF images | Current WebP images | Increase | Current WebP hero |
|---|---:|---:|---:|---:|
| 390 px at 2× | 354,552 B | 426,922 B | 72,370 B | 37,958 B |
| 1440 px at 1× | 311,643 B | 349,790 B | 38,147 B | 44,272 B |

Chrome fetched the hero once in each of nine viewport and pixel density combinations. The largest mobile hero was 76,106 bytes. All 68 production WebP files decoded. Page heights matched wherever earlier measurements were available. Payment and tracking checks used mocks. Lighthouse was not rerun for this batch.

## Earlier Lighthouse audit

The optimized homepage scored **94 mobile and 100 desktop** in each of three paired Lighthouse rounds. The mobile timing targets still need work. Median FCP was 1.73 s and LCP was 2.96 s. Desktop met the requested timing targets.

## Results

Each cell is the median of three cold-cache navigations. Sizes use decimal kB. The initial JavaScript measurement covers all first-party Vite chunks requested for the homepage, including lazy route chunks in the baseline. Transfer includes HTTP overhead.

| Metric | Before | After | Improvement |
|---|---:|---:|---:|
| Mobile performance | 71 | 94 | +23 points |
| Desktop performance | 75 | 100 | +25 points |
| Mobile FCP | 2.85 s | 1.73 s | 39% faster |
| Desktop FCP | 0.65 s | 0.40 s | 39% faster |
| Mobile LCP | 7.00 s | 2.96 s | 58% faster |
| Desktop LCP | 1.27 s | 0.60 s | 53% faster |
| Mobile TBT | 108.5 ms | 22 ms | 86.5 ms less |
| Desktop TBT | 0 ms | 0 ms | Unchanged |
| Mobile CLS | 0 | 0 | Unchanged in paired runs |
| Desktop CLS | 0.512 | 0 | −0.512 |
| Mobile Speed Index | 2.85 s | 1.73 s | 39% faster |
| Desktop Speed Index | 0.81 s | 0.40 s | 51% faster |
| Mobile page transfer | 1,833.9 kB | 434.8 kB | 76% less |
| Desktop page transfer | 1,833.9 kB | 389.3 kB | 79% less |
| Initial JS, minified | 911.5 kB | 339.0 kB | 63% less |
| Initial JS, transferred | 276.3 kB | 107.0 kB | 61% less |
| Mobile image transfer | 1,423.5 kB | 234.8 kB | 84% less |
| Desktop image transfer | 1,423.5 kB | 189.3 kB | 87% less |
| Successful HTTP requests on either device | 33 | 20 | 13 fewer |
| Accessibility on either device | 95 | 96 | +1 point |
| SEO on either device | 100 | 100 | Unchanged |
| Mobile best practices | 96 | 100 | +4 points |
| Desktop best practices | 100 | 100 | Unchanged |

The measured transfer deltas imply about **1.40 MB saved per cold mobile visit** and **1.44 MB per cold desktop visit**, or roughly 14 GB per 10,000 comparable mobile visits. Real savings will vary with caching, scrolling, devices, encodings and third-party delivery. Image and JS savings are already included in these totals.

## Measurement conditions

- Lighthouse 12.8.2 with headless Chrome 159 on Windows. Standard simulated mobile and desktop profiles ran on the same machine in alternating before/after pairs, with Lighthouse storage resets, gzip for text assets and a shared browser process. The original relied on Google Fonts. The optimized page served local fonts. These lab results exclude mobile carrier latency to Vercel and live tracking overhead.
- Raw mobile scores were 58, 72, 71 before and 94, 94, 94 after. Desktop scores were 75, 75, 76 before and 100, 100, 100 after. The first browser startup was more expensive. Separate fresh-process diagnostic runs showed substantial variance. Desktop CLS reflects the footer and a font reflow in this environment. Separate mobile browser tracing captured a 0.342 shift involving the footer at 390px, despite zero median mobile CLS in the paired runs.
- Successful request counts exclude blocked requests and inline data URLs. Lighthouse listed 35 mobile and 34 desktop resource entries before, and 22 on each device after. The lab blocked Meta and other marketing endpoints, stubbed the Vercel scripts and used the existing localhost Firebase Analytics exclusion. On a non-local hostname with a configured measurement ID, Firebase App and Analytics add about 15.7 kB gzip before external Google scripts. Local best-practice scores can be affected by blocked third parties.
- The supplied live PageSpeed report measured mobile 46, desktop 80, mobile LCP 7.3 s and CLS 0.317/0.319. It is a separate reference. No new live score or field Core Web Vitals have been measured. Public read-only checks found the same baseline entry bundle on www.mentico.co.in, Brotli and CDN hits for HTML and JS, HTML revalidation, one-year immutable JS, and one-day caching on the old JPEG. The apex has one canonical 308 to www. Use the www URL directly for ads.

## Changes and tradeoffs

- The route placeholder occupied 60vh, with the footer outside Suspense. The browser could paint the footer in the viewport and move it several screens when Home arrived. The build now renders the anonymous homepage to static HTML and React hydrates it. Other URLs use a separate empty SPA shell. Route and access placeholders reserve the viewport. The homepage needs no Firebase response to display its content.
- Sharp produced 98 hashed AVIF and WebP files across 14 active images. The 560,682-byte hero now has AVIF variants from 13,146 to 73,835 bytes. A 390px screen at 2× selected 32,168 bytes and a simulated high-density Android screen selected 59,875 bytes. The preload and picture use identical responsive selection, and the hero loads eagerly at high priority. Below-fold illustrations and both current bonus banners load lazily. Full-size reader chat links and original art remain available. The old combined showcase and other unused large artwork have optional derivatives outside the deployed app. Run `npm run images` to regenerate active assets, or `npm run images -- --all` for the additional local archive in `dist-ssr/unused-artwork`.
- Local variable Outfit and DM Sans preserve the observed Google font versions. DM Sans is limited to weights 400–700. Outfit uses the original smaller variable binary with a CSS range of 400–800. A small DM Sans rupee subset avoids two extended font downloads. Extended subsets remain available for other text. JetBrains Mono had no styling references. The two Latin fonts are preloaded, and fallback metrics approximate the hero widths. Removed unused legacy CSS, retained responsive and animation rules, and loaded minified styles ahead of module requests.
- React Router still splits checkout, dashboard, login and secondary pages. The modal loads when opened. UI dependencies share one cached bundle. Only the sticky bar updates on threshold crossings. The carousel timer runs while visible and respects reduced motion. Replaced duplicate purchase listeners with a common provider. The library still verifies access server-side and shares the matching response with Telegram and bonus controls. No client-side response authorizes a PDF download.
- Firebase Analytics starts independently on configured non-local sites. Auth loads on session-aware routes or menu/modal intent. Firestore loads for profile or ticket operations and shares simultaneous profile reads. Firebase persistence, server authorization, pricing, Razorpay order/verification logic, rules and deployment credentials were left in place. No separate admin route or standalone GTM container was present. Razorpay already used a single on-demand SDK loader. Removed unconditional gateway preconnects.
- Vercel rules reserve /assets for hashed immutable resources and exclude API and platform paths from the SPA fallback. Unversioned images retain shorter caching. Private API responses keep their existing no-store policies.

## Verification and limits

- The production build finished without warnings. All 37 existing tests passed, including payment, recovery, server authorization and PDF boundaries. Three new build checks cover prerendering, preload selection, script exclusions, dimensions and content hashes. Lint exited successfully with ten existing warnings.
- Compared mobile and desktop screenshots with motion frozen only during capture. At 320, 360, 390, 412, 768 and 1440 CSS pixels, document heights matched and there was no horizontal overflow. Tested image decoding, a single hero request, navigation, both plan choices, FAQs, checkout validation, cancellation, payment failure, pending confirmation, retry, mock access verification, community links and a fixture download. No unexpected console errors occurred in the isolated tests. Expected failure fixtures produced application error logs and a simulated 503.
- Used the built-in mock auth mode in a separate temporary build for registration, password reset, login, persistence and logout. Simulated Instagram and Facebook user agents in Chrome with touch input. Verified one Meta init and PageView, one Google configuration, one load of each Vercel SDK and no initial checkout, auth or Firestore requests. Three distinct checkout attempts produced three Vercel checkout events. Confirmation retry produced one successful purchase event with no extra checkout event. External delivery was intercepted.
- Source contains Meta PageView, Vercel checkout_initiated and purchase_success, and a manual_viewed helper. There are no explicit Meta ViewContent, InitiateCheckout or Purchase calls in the baseline. These may be configured externally. No new conversion events were added. Confirm externally defined Meta rules, consent and actual collection in the appropriate test dashboards before release.
- Real OAuth, Firestore persistence against a live project, real Razorpay charges/webhooks, email delivery, production download links, third-party ingestion, physical Android WebViews and Indian cellular networks remain unverified. Some controls and edge cases were checked by inspection only. No real payments or live test conversions were sent.
- Remaining costs include the main stylesheet, React hydration, rendering the hero and the browser's early fetch of nearby lazy images. Inline CSS and lower JavaScript priority experiments gave inconsistent LCP and higher blocking times. The retained build prioritizes stable interactions. The existing low-contrast text flagged by Lighthouse was left unchanged to preserve the palette.

## Files changed

| Area | Paths |
|---|---|
| Build and routing | `index.html`, `package.json`, `package-lock.json`, `vite.config.js`, `vercel.json`, `scripts/prerender.mjs`, `scripts/generate-images.mjs`, `scripts/performance.test.mjs` |
| Entry and styles | `src/App.jsx`, `src/main.jsx`, `src/prerender.jsx`, `src/brand.css`, `src/index.css`, `src/landing.css`, `src/fonts.css` |
| Assets | `public/assets/photos/*`, `src/photos.js`, `src/imageSets.js`, `src/fonts/{dm-sans,dm-sans-ext,outfit,outfit-ext,rupee}.woff2`, both font license files |
| Components under src/components | `AuthModal.jsx`, `ChatTestimonials.jsx`, `Footer.jsx`, `LearningJourney.jsx`, `Navbar.jsx`, `PdfHighlightsModal.jsx`, `ProtectedRoute.jsx`, `PurchasePlans.jsx`, `ResponsiveImage.jsx`, `TelegramAccess.jsx` |
| Pages under src/pages | `About.jsx`, `Contact.jsx`, `Dashboard.jsx`, `Downloads.css`, `Home.jsx`, `Login.jsx`, `Product.jsx`, `Terms.jsx` |
| Authentication and access | `src/context/AuthContext.jsx`, `src/hooks/usePurchaseAccess.js`, `src/services/{firebase,firebaseAnalytics,firebaseApp,firebaseConfig,firebaseProfiles,readingProgress}.js` |
| Audit | `PERFORMANCE.md` |

## Release checklist

1. Keep the original source images and include the generated assets and font licenses. Exclude local audit files and the unrelated untracked main.py. Run `npm ci`, `npm test`, `npm run build` and `node --test scripts/performance.test.mjs` with Node 22.
2. Check Vercel uses **npm run build** and **dist**. A direct vite build skips prerendering and the SPA shell. Confirm production and preview Firebase projects, measurement IDs, authorized domains and payment modes separately. The local environment and CI reference Firebase settings, but Vercel environment mappings were unavailable for verification. Keep Speed Insights and Web Analytics enabled as intended.
3. Use an isolated Vercel preview with test credentials and event interception. Check /, query parameters, /purchase, /login, /library, aliases, /api routes and /_vercel scripts. Confirm the hero loads once, hashed media has immutable caching and HTML revalidates. Verify any project-level rewrites do not override vercel.json.
4. Obtain production approval before pushing to main or promoting a deployment. The repository has an optional production workflow on main and Vercel Git integration may also deploy. After release, repeat PageSpeed checks on the www address, review field data and verify attribution using approved test tooling. Roll back to the preceding deployment if checkout, routing or attribution regresses.
