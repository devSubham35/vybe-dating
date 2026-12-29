# VYBE · Neon Noir

Open [the browser prototype](release/VYBE.html), [screen review](release/Review.html), [inventory](release/Screen-inventory.md) or [character gallery](release/VYBE.html#crew). No build or network is required for these files. The editable design is in [OpenPencil](https://cloud.openpencil.dev/documents/a54ac87a-72c8-439d-bc9f-a9a4adf205c6) on **VYBE • Neon Noir journeys**. Use the browser prototype for the connected flows.

## Character system

The 16 transparent WebPs are in assets/mascots. Each is a 304 × 304 square including margins. The mascot helper in app.js sets the source, display variant and decorative accessibility attributes. mascots.css reserves space beside the title, limits motion to short reactions except when waiting, and disables motion when requested. The full-size CSS variants fit within 184 pixels. No 3D runtime or third-party requests are needed.

- **Pip** · Welcome
- **Mello** · Login
- **Nova** · Signup
- **Nori** · Profile setup
- **Hop** · Discover
- **Roam** · Explore
- **Hug** · Likes
- **Duo** · Matches
- **Echo** · Messages
- **Scout** · No matches
- **Moss** · No messages
- **Onyx** · VYBE Pro
- **Chime** · Notifications
- **Bloom** · Success
- **Quiz** · Error
- **Tock** · Loading

## Try it

Use sample details only. The email verification screen shows the demo code. Swipe right on the first Discover card in a fresh session, then send a message. Select Matches to open Messages later. In Settings, select Membership to try a paid plan. The sample method ending in 0002 declines and 4242 succeeds. Reloading resets demo data. Only appearance persists. No real user data, payment or authentication service is connected.

## Source and checks

Open index.html to use the source version or run **node build.mjs** to make the standalone file. To serve the source for tests, run **python3 -m http.server 4371 --bind 127.0.0.1** from this directory. Start playwright-cli at http://127.0.0.1:4371/ then run **playwright-cli run-code --filename=qa/layout.js** and **playwright-cli run-code --filename=qa/journeys.js**. To regenerate the review, create qa/captures, run qa/catalogue.js through the same browser CLI and then run **node qa/review.mjs**. The offline check uses the original absolute path and can be adjusted after moving the project.

The sample people and pricing come from the existing VYBE prototype. Check photography rights before public use. Inter and icon licenses are included in assets/LICENSES.txt.
