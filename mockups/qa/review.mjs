import { readFileSync, writeFileSync } from "node:fs";
const groups = {
  "The brand": [
    "crew",
    "home",
    "about",
    "how",
    "features",
    "pro",
    "contact",
    "policy",
    "terms",
  ],
  Access: [
    "welcome",
    "login",
    "signup",
    "verify",
    "forgot",
    "recovery",
    "reset",
    "password-saved",
  ],
  "Profile setup": [
    "basics",
    "gender",
    "preferences",
    "upload",
    "bio",
    "interests",
    "profession",
    "location",
    "range",
    "ready",
  ],
  "Meet people": [
    "discover",
    "explore",
    "filters",
    "likes",
    "sent",
    "matches",
    "match",
    "messages",
    "chat",
  ],
  "Profile and settings": [
    "profile",
    "edit",
    "photos",
    "edit-interests",
    "settings",
    "account",
    "prefs",
    "privacy",
    "alerts",
    "security",
    "blocked",
    "report",
    "reported",
    "help",
    "logout",
    "delete",
    "deleted",
  ],
  "VYBE Pro": [
    "plans",
    "checkout",
    "paying",
    "payment-success",
    "payment-failed",
    "membership",
    "history",
  ],
  "Feedback and recovery": [
    "states",
    "no-matches",
    "no-messages",
    "empty",
    "loading",
    "saved",
    "error",
    "404",
  ],
};
const shot = (width, key) =>
  `<img loading="lazy" alt="${width}px ${key}" src="data:image/jpeg;base64,${readFileSync("qa/captures/" + width + "-" + key + ".jpg").toString("base64")}">`;
const titles = Object.fromEntries(
  [
    ...readFileSync("release/Screen-inventory.md", "utf8").matchAll(
      /\| \[([^\]]+)\]\(VYBE.html#([\w-]+)\)/g,
    ),
  ].map((m) => [m[2], m[1]]),
);
writeFileSync(
  "release/Review.html",
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>VYBE • Design review</title><style>@font-face{font-family:Inter;src:url(data:font/woff2;base64,${readFileSync("assets/inter.woff2").toString("base64")})}*{box-sizing:border-box}body{background:#080808;color:white;max-width:1300px;margin:auto;padding:4vw;font:16px Inter,system-ui;letter-spacing:-.03em}h1{font-size:clamp(44px,6vw,82px);letter-spacing:-.065em;margin-bottom:20px}h2{font-size:32px;margin-top:70px}a{color:#d4ff45;text-decoration:none}article{display:grid;grid-template-columns:3.05fr 1fr;gap:20px;margin-bottom:64px}img{width:100%;border-radius:15px;border:1px solid #303030}nav{display:flex;flex-wrap:wrap;gap:18px}h3{display:flex;justify-content:space-between;font-size:20px}h3 a{font-size:15px}p{color:#a3a3a3;line-height:1.6}section{border-top:1px solid #303030}@media(max-width:680px){article{display:flex;flex-direction:column}img:last-child{max-width:340px;margin:auto}}</style><h1>VYBE<span style="color:#d4ff45">.</span> Screen review</h1><p>68 screens · Desktop and mobile · Dark theme<br>Each pair shows the first viewport. Open the prototype to scroll, switch themes and interact. State-dependent pages reflect the current demo session.</p><nav>${Object.keys(
    groups,
  )
    .map((g, i) => `<a href="#g${i}">${g}</a>`)
    .join("")}</nav>${Object.entries(groups)
    .map(
      ([g, keys], i) =>
        `<h2 id="g${i}">${g}</h2>${keys.map((k) => `<section><h3>${titles[k]} <a href="VYBE.html#${k}">Open screen ↗</a></h3><article>${shot(1440, k)}${shot(390, k)}</article></section>`).join("")}<a href="#">Back to index ↑</a>`,
    )
    .join("")}</html>`,
);
