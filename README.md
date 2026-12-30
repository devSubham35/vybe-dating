# VYBE

Next.js 16 App Router, React 19 and TypeScript. The original offline designs and photo credits remain under mockups. The live app reads profiles from Postgres. Nothing seeds people or matches.

[Screen map with all 68 prototype entries](SCREENS.md) · [Implementation reports](PHASES.md)

## Local demo

With the development server running, open [Try with sample data](http://localhost:3000/demo) or use the link on the login page. The demo starts on Discover. Like Mira to get an instant match, send a message, or try a simulated checkout.

Demo mode uses a browser session cookie shared across tabs on the same host. Each tab keeps its own sample data in session storage. Use **Reset** to restore the examples in that tab or **Exit demo** to clear them and return to the live app. Reload other tabs after switching. Use fictional details and small test photos. The demo is disabled in production builds.

Run `node tests/demo.mjs` against the local development server to check the demo.

## City suggestions

The picker searches the Indian cities and towns in `public/cities.json` locally. Selecting a city sets its centre coordinates for distance matching. The list is adapted from [GeoNames](https://www.geonames.org/) via [all-the-cities 3.1.0](https://www.npmjs.com/package/all-the-cities), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Entries were filtered to India, grouped by state or union territory, normalized for search and rounded to two decimal places.

## Run

Use Node 24, npm ci, and a configured .env.local. Run npm run dev or npm run build followed by npm start. Open http://localhost:3000. The server checks APP_URL against browser origins for writes. Use the exact scheme, host and port without a trailing slash.

The linked Neon project is vybe-dating. The local checkout targets production. For future development use an isolated branch and check its target before running migrations or integration tests. The initial migration and the two additional migrations for preferences, billing and onboarding drafts have been applied. Use neon deploy to synchronize neon.ts and pull service variables and npm run db:migrate to apply pending migrations. Neon Auth must exist first because public.users references neon_auth.user. Keep the manual constraints in the initial SQL migration. The Node server uses postgres.js with the pooled URL and prepared statements disabled. Drizzle Kit uses the unpooled URL.

Use .env.example for the additional server-only settings. Generate a different NEON_AUTH_COOKIE_SECRET for each environment with openssl rand -hex 32. Set VYBE_NEON_PROJECT_ID and VYBE_NEON_API_KEY for account removal. This key grants project-wide management access. Keep it in a secret store. The handler checks the session, verifies the password again with Neon Auth and deletes only that identity via the [branch API](https://neon.com/docs/auth/guides/manage-auth-api). Configure ADMIN_IDS as comma-separated, verified Neon user UUIDs. The public contact form writes to the admin inbox.

## Services

- Registration supports Neon Auth email and password or Google. Google returns through /auth/return, which exchanges the verifier in the Next.js proxy. Account contact details are private and separate from the sign-in address. On /verify choose Send code, enter the email OTP and confirm. /forgot-password uses a reset OTP. On this branch email verification is optional for ordinary accounts. Enable required verification in Neon and retest sign-up before launching with mandatory verification.
- Use /onboarding for a new profile. PATCH /api/onboarding stores each validated private step. GET /api/onboarding resumes the draft and refreshes the image links. The final PUT /api/profiles checks age, at least three interests and media ownership, then writes the profile, preferences and interests and clears the draft in one transaction. Signed-in members can edit their profile, cover and interests separately. Discovery uses mutual preferences. Pausing discovery hides the profile and preserves existing chats. A pass can be undone by choosing Revisit passed profiles in the empty feed. Profile verification uses a separate selfie for manual admin review.
- Media goes through Sharp into the private uploads bucket. Image links last 15 minutes. The review and photo rights for public use of the supplied design assets remain with the project owner.
- The chat opener calls the deployed icebreaker function. The browser subscribes to a sealed, per-user revision query. Incoming changes invalidate API reads. Conversation access is checked in Postgres for every read and write.
- Free accounts get 20 likes in a rolling 24 hours. Plus (₹299/month) and Pro (₹499/month) are manually renewed purchases. An annual purchase costs ten times the monthly rate. Both paid plans unlock unlimited likes and advanced filters. Only Pro unlocks received likes and one 30-minute boost every seven days. There is no automatic renewal. Cancellation ends access immediately. Set the Razorpay key ID, key secret and webhook secret, configure automatic capture and point payment.captured and payment.failed to /api/subscriptions/webhook on the HTTPS app origin. Orders stay pending until a verified capture or signed failure arrives. Only a captured payment activates benefits. Admin tools show transaction history and can expire access. Refunds are handled in Razorpay.

## Verification

Run npm run check and npm test. For a live smoke test use a fresh test branch with the same auth settings, Google Chrome installed and the built app running locally. Run VYBE_LIVE_TEST=1 node tests/neon.mjs. This registers two temporary users, briefly makes them discoverable, tests the services and requests deletion in finally. If interrupted, check for remaining test accounts and objects. See PHASES.md for results and limits.

### Additional checks

- Use `node tests/layout.mjs` to check public pages, light and dark styling, theme persistence and unknown routes. Use `node tests/social.mjs` to verify the Google handoff. It intercepts the provider redirect before consent.
- Use `bash tests/billing.sh` with PostgreSQL binaries installed. It creates a temporary socket-only database, applies the migrations and runs server-side billing and moderation tests using simulated Razorpay API responses.
- For the full Chrome journey, run `VYBE_LIVE_TEST=1 VYBE_JOURNEY=1 VYBE_SCREENS=1 node tests/neon.mjs` on an empty test branch. Add `VYBE_NO_PAYMENTS=1` only when the test environment has no Razorpay keys to verify the unavailable checkout response. The default live test also covers the concurrency case with two simultaneous likes.
- Use a verified account in ADMIN_IDS to check the admin interface. Test mailbox OTP, OAuth consent, real payments, webhooks and refund operations separately before releasing. Review legal copy, data retention, user safety operations and photo licensing before publishing the app.

### Branded verification emails

Deploy the app with the server-only SMTP variables in .env.example and the branch’s NEON_AUTH_BASE_URL. Use port 465 for implicit TLS or 587 for STARTTLS. In Neon Settings → Better Auth → Webhooks, subscribe `send.otp` to `https://<your-app-host>/api/webhooks/neon-auth` with a 10-second timeout. Test on an isolated branch before enabling production delivery. Localhost cannot receive Neon webhooks.

This subscription replaces default delivery for email verification, password reset and sign-in codes. Verify receipt for each enabled flow. Monitor delivery errors on the server and remove the subscription to restore default delivery. The two-minute resend countdown is per address in the browser tab and is independent of Neon’s code expiration and rate limits.
