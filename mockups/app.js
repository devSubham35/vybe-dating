const $ = (s) => document.querySelector(s),
  app = $("#app"),
  modal = $("#modal"),
  toast = $("#toast");
const esc = (s) =>
  String(s ?? "").replace(
    /[<>&"']/g,
    (x) =>
      ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" })[
        x
      ],
  );
const I = (n, s = 20) =>
  n
    ? `<svg width="${s}" height="${s}" aria-hidden="true" viewBox="0 0 24 24">${icons[n] || icons["check"]}</svg>`
    : "";
const B = (text, a, c = "btn", icon = "") =>
  `<button type="button" class="${c}" data-a="${a}">${I(icon)}${esc(text)}</button>`;
const R = (a, icon, label, c = "", s = 21) =>
  `<button type="button" class="round ${c}" data-a="${a}" aria-label="${label}" title="${label}">${I(icon, s)}</button>`;
const cast = [
  ["pip", "Welcome"],
  ["mello", "Login"],
  ["nova", "Signup"],
  ["nori", "Profile setup"],
  ["hop", "Discover"],
  ["roam", "Explore"],
  ["hug", "Likes"],
  ["duo", "Matches"],
  ["echo", "Messages"],
  ["scout", "No matches"],
  ["moss", "No messages"],
  ["onyx", "VYBE Pro"],
  ["chime", "Notifications"],
  ["bloom", "Success"],
  ["quiz", "Error"],
  ["tock", "Loading"],
];
function mascot(name, variant = "badge") {
  return `<img class="mascot ${variant}" data-character="${name}" width="304" height="304" src="assets/mascots/${name}.webp" decoding="async" aria-hidden="true" alt="">`;
}
const companions = {
  login: "mello",
  signup: "nova",
  forgot: "scout",
  verify: "chime",
  recovery: "chime",
  reset: "mello",
  plans: "onyx",
  membership: "onyx",
  checkout: "onyx",
  loading: "tock",
  paying: "tock",
  alerts: "chime",
  history: "onyx",
  photos: "nori",
};
const buddy = () => (setup.includes(screen) ? "nori" : companions[screen]);
const title = (h, p = "") =>
  `<header class="stack"><div class="row headline"><h1>${esc(h)}</h1>${buddy() ? mascot(buddy(), screen === "interests" ? "guide" : "badge") : ""}</div>${p ? `<p>${esc(p)}</p>` : ""}</header>`;
const logo = `<button class="logo" data-a="home">VYBE</button>`,
  tick = `<span class="verified">${I("check", 14)}</span>`;
const pic = (src, size = 0, extra = "") =>
  `<span class="${size ? "avatar" : "img"} ${extra}" style="--s:${size}px"><i class="${Number.isInteger(src) && src < 4 ? "sheet" : ""}" style="${typeof src === "string" ? `background-image:url('${src}')` : src < 4 ? "background-position:" + ["0 0", "100% 0", "0 100%", "100% 100%"][src] : `background-image:url('${images[src]}')`}"></i></span>`;
const F = (key, name, val = "", type = "text", attrs = "") =>
  `<label>${name}<input name="${key}" value="${esc(val)}" type="${type}" ${attrs} required></label>`;
const S = (key, name, opts, val) =>
  `<label>${name}<select name="${key}">${opts.map((o) => `<option ${o == val ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>`;
const check = (key, name, on, req = "") =>
  `<label class="option"><span>${name}</span><input type="checkbox" name="${key}" ${on ? "checked" : ""} ${req}></label>`;
const form = (id, body, cta, footer = "") =>
  `<form id="${id}">${body}<div role="alert" class="formerr"></div><button class="btn primary">${cta} ${I("arrow-right", 18)}</button>${footer}</form>`;
const choices = (key, ls, v) =>
  `<div class="wrap">${ls.map((x) => `<label class="pill pick"><input type="checkbox" name="${key}" value="${x}" ${v.includes(x) ? "checked" : ""}>${x}</label>`).join("")}</div>`;
const options = (k, t, v) =>
  `<label class="option">${t}<input type="radio" name="${k}" value="${t}" ${v === t ? "checked" : ""}></label>`;
const tags = [
    "Music",
    "Travel",
    "Gaming",
    "Fitness",
    "Books",
    "Hiking",
    "Films",
    "Food",
    "Art",
    "Coffee",
    "Dance",
    "Fashion",
  ],
  goals = ["Long-term", "Casual dating", "New friends"],
  genders = ["Woman", "Man", "Non-binary"],
  pref = ["Everyone", "Women", "Men"];
const seed = {
  birthday: "2000-06-18",
  name: "Isha",
  age: 26,
  gender: "Woman",
  job: "Product Designer",
  city: "Kolkata",
  who: "Everyone",
  goal: "Long-term",
  bio: "I’m happiest with a camera in hand, a train ticket and no plans for Sunday.",
  prompt: "A sunrise hike and a long coffee break.",
  tags: tags.slice(0, 4),
  pics: [34],
  email: "isha@example.com",
  phone: "",
};
const fresh = () => ({
  low: 18,
  high: 45,
  distance: 30,
  who: "Everyone",
  goal: "Any",
  tag: "Any",
  online: false,
});
let me = { ...seed },
  draft = { ...fresh(), ...me },
  photodraft = [...me.pics],
  light = false,
  screen = "",
  subject = 1,
  filt = fresh(),
  filter = 0,
  deck = 0,
  query = "",
  returnTo = "discover",
  code = "482916",
  email = seed.email,
  plan = "Free",
  order = "Pro",
  renew = "Monthly",
  privacy = { online: true, dist: true, read: true, pause: false },
  alerts = { matches: true, messages: true, likes: true, promo: false },
  chatData = {},
  blocked = [],
  sent = [],
  passed = [],
  matches = [1, 2, 3, 4],
  received = [0, 5, 6, 7],
  notice = true,
  timer,
  reply,
  toastTimer,
  unlock = false;
try {
  light = localStorage.getItem("vybe-appearance") === "light";
} catch {}
function theme() {
  return R("theme", light ? "moon" : "sun", "Switch theme");
}
function setTheme() {
  document.documentElement.classList.toggle("light", light);
}
function go(to) {
  modal.close();
  if (location.hash === "#" + to) render();
  else location.hash = to;
}
function flash(t) {
  clearTimeout(toastTimer);
  toast.textContent = t;
  toastTimer = setTimeout(() => (toast.textContent = ""), 2400);
}
function close() {
  modal.close();
}
function dialog(h, body, pop = false) {
  if (modal.open) close();
  modal.className = pop ? "pop" : "";
  modal.innerHTML = `<div class="col"><div class="bar"><h2 id="dialogtitle">${esc(h)}</h2>${h === "Notifications" ? mascot("chime") : ""}${R("close", "x", "Close")}</div>${body}</div>`;
  modal.setAttribute("aria-labelledby", "dialogtitle");
  modal.showModal();
}
function msg(h, t, i, action, cta, sec = "") {
  return `<div class="col status">${mascot(["error", "404", "payment-failed"].includes(screen) ? "quiz" : i === "message-circle" ? "moss" : i === "heart" || i === "compass" || i === "pause" ? "scout" : i === "credit-card" ? "onyx" : ["saved", "ready", "password-saved", "payment-success", "reported", "deleted"].includes(screen) ? "bloom" : "nori", "state")}<h1>${esc(h)}</h1><p>${esc(t)}</p>${B(cta, action, "btn primary") + sec}</div>`;
}
const navNames = [
    "Discover",
    "Explore",
    "Likes",
    "Matches",
    "Messages",
    "Profile",
    "Settings",
  ],
  navIcons = [
    "compass",
    "search",
    "heart",
    "heart-handshake",
    "message-circle",
    "user-round",
    "settings",
  ];
function logoHead(back) {
  return `<div class="bar">${R(back, "arrow-left", "Back")}${logo}${theme()}</div>`;
}
function shell(body, section) {
  let menu = navNames
    .map(
      (n, j) =>
        `<button data-a="${n.toLowerCase()}" aria-label="${n}" class="${section === j ? "active" : ""}">${I(navIcons[j], 23)}<span>${n}</span>${(j == 2 && received.length) || (j == 4 && unread.size) ? `<span class="count">${j === 2 ? received.length : unread.size}</span>` : ""}</button>`,
    )
    .join("");
  let promo = `<article class="panel col">${I("crown", 28)}<h3>VYBE ${plan === "Free" ? "Pro" : plan}</h3><p>${plan === "Free" ? "Unlock unlimited likes, see who likes you and more." : "Your membership is active."}</p>${B(plan === "Free" ? "Upgrade now" : "Membership", plan === "Free" ? "plans" : "membership", "btn primary", "arrow-right")}</article>`;
  let bar = `<div class="bar top">${R("side", "menu", "Toggle sidebar", "tablet")}${B("Search people, interests or cities…", "search", "search", "search")}<div class="row">${bell()}${theme()}<button data-a="menu" aria-label="Profile menu">${pic(me.pics[0], 45)}${I("chevron-down", 17)}</button></div></div>`;
  let bottom = [0, 1, 2, 3, 5]
    .map(
      (j) =>
        `<button data-a="${navNames[j].toLowerCase()}" class="${section === j || (section === 4 && j === 3) ? "active" : ""}">${I(j === 0 ? "house" : navIcons[j], 22)}${navNames[j]}${j === 3 && unread.size ? '<i class="dot"></i>' : ""}</button>`,
    )
    .join("");
  return `<div class="shell ${expanded ? "expanded" : ""}"><aside class="rail">${logo}<nav class="nav">${menu}</nav>${promo}${R("plans", "crown", "Upgrade", "mobile")}</aside><main>${bar}<div class="enter">${body}</div></main><nav class="bottom">${bottom}</nav></div>`;
}
const bell = () =>
  `<button class="bell" data-a="notifications" aria-label="Notifications">${I("bell", 24)}${notice ? '<i class="dot"></i>' : ""}</button>`;
const paper = (content, back = "home", step = 0) =>
  `<div class="split"><aside class="poster">${pic(1)}${logo}<h1>Find your kind<br>of different<span style="color:var(--lime)">.</span></h1></aside><main class="paper col enter">${logoHead(back)}${step ? `<small>Step ${step} of 10</small><div class="progress">${Array.from({ length: 10 }, (_, i) => `<span class="${i < step ? "done" : ""}"></span>`).join("")}</div>` : ""}${content}</main></div>`;
function narrow(body, back = "settings", section = 6) {
  return shell(
    `<div class="narrow col"><div class="bar">${R(back, "arrow-left", "Back")}<div class="mobile">${theme()}</div></div>${body}</div>`,
    section,
  );
}

let expanded = false,
  unread = new Set([1, 2, 3]),
  bills = [],
  matchedAt = { 1: "Just now", 2: "Today", 3: "Yesterday", 4: "2 days ago" },
  reports = [];
const pages = {
  about: [
    "About VYBE",
    "Find your kind of different.",
    "Start with a shared obsession, a favourite place or a plan for Sunday. See where it takes you.",
    28,
    [
      [
        "People first",
        "Your photos, stories and interests are the first things people see. Your birthday stays private.",
      ],
      [
        "A mutual yes",
        "Chat opens when you’ve both liked each other. Pass quietly or take another look later.",
      ],
      [
        "Space to breathe",
        "Pause discovery without losing touch with the people you’ve already met.",
      ],
    ],
  ],
  how: [
    "How it works",
    "From a like to a hello.",
    "A few small steps from setting up a profile to planning your first coffee.",
    30,
    [
      [
        "01    Tell your story",
        "Add your favourite photos, a short bio and at least three interests.",
      ],
      [
        "02    Find your people",
        "Explore by interest or swipe right on a profile. Swipe left to pass.",
      ],
      [
        "03    Say hello",
        "When you both like each other, open Matches and send a message.",
      ],
    ],
  ],
  features: [
    "Features",
    "A better way to meet.",
    "Follow a shared interest, find someone nearby or see who already likes you.",
    23,
    [
      [
        "Discover",
        "See one profile at a time, with space for the details that matter.",
      ],
      [
        "Explore",
        "Narrow your search by interests, age, distance and relationship goals.",
      ],
      [
        "Messages",
        "Send photos and messages to your matches. Control read receipts in Privacy.",
      ],
    ],
  ],
  pro: [
    "VYBE Pro",
    "Make the first move.",
    "See everyone who likes you and put your profile in the spotlight.",
    31,
    [
      ["Free", "Discover, match and message at no cost."],
      [
        "Plus · ₹299 / month",
        "Explore with unlimited likes and advanced filters.",
      ],
      [
        "Pro · ₹499 / month",
        "Unlock all your likes and get a weekly profile boost.",
      ],
    ],
  ],
  contact: [
    "Contact",
    "We’re listening.",
    "Choose a topic and write your message. Save a copy to share with support. This preview doesn’t send email.",
    29,
    [
      [
        "Safety",
        "To report someone, open their profile and choose Report in the options menu.",
      ],
      [
        "Membership",
        "View your plan and billing history in Settings under Membership.",
      ],
      [
        "Support",
        "Visit the Help centre for answers about matching, privacy and billing.",
      ],
    ],
  ],
  policy: [
    "Privacy policy",
    "Your data, your say.",
    "How this interactive preview handles your information.",
    4,
    [
      [
        "What stays here",
        "Photos, profile details and messages live in memory in this tab. Reload to clear them. Use sample details only.",
      ],
      [
        "What we remember",
        "Your browser stores your light or dark appearance preference. Clear site data to reset it.",
      ],
      [
        "Your choices",
        "Pause discovery, hide your distance or clear the current profile under Settings. No payment details are collected.",
      ],
    ],
  ],
  terms: [
    "Terms and conditions",
    "Respect each other.",
    "Guidelines for using this adults-only experience.",
    15,
    [
      [
        "Adults only",
        "You must be at least 18. Use sample details and only share images you have permission to use.",
      ],
      [
        "Consent matters",
        "Respect boundaries. Do not impersonate, harass or pressure other people. Use the profile menu to block or report.",
      ],
      [
        "Preview access",
        "Accounts, messages and payments are simulated. Selecting a plan will never charge you or create a subscription.",
      ],
    ],
  ],
};
const footer = () =>
  `<footer class="bar">${logo}<div class="wrap">${
    Object.entries(pages)
      .map(([a, [n]]) => B(n, a, "inline"))
      .join("") +
    B("Meet the crew", "crew", "inline") +
    B("Help", "help", "inline") +
    B("Preview states", "states", "inline")
  }</div></footer>`;
const masthead = () =>
  `<header class="bar">${logo}<nav class="row">${B("About", "about") + B("How it works", "how") + B("Features", "features") + B("VYBE Pro", "pro")}</nav><div class="row">${theme()}${B("Log in", "login") + B("Get started", "signup", "btn primary") + R("site-menu", "menu", "Site navigation", "siteMenu")}</div></header>`;
function publicPage(k) {
  const [label, h, d, img, items] = pages[k],
    pro = k === "pro",
    contact = k === "contact";
  const fields =
    F("email", "Email address", "", "email") +
    S(
      "topic",
      "Topic",
      ["Account", "Membership", "Feedback", "Safety"],
      "Account",
    ) +
    '<label>Message<textarea name="message" rows="4" maxlength="1200" required></textarea></label>';
  const action = pro
    ? B("Compare plans", "plans", "btn primary", "crown")
    : B("Get started", "signup", "btn primary", "arrow-right");
  return `<main class="public enter">${masthead()}<div class="hero"><div class="col"><div class="row"><b class="eyebrow">${label}</b>${pro ? mascot("onyx", "guide") : ""}</div><h1>${h}</h1><p>${d}</p>${contact ? form("contact", fields, "Save request") : action}</div><div class="campaign">${pic(img)}${pro ? "<strong>VYBE<br>PRO.</strong>" : ""}</div></div><section class="three">${items.map(([n, copy]) => `<article class="panel col"><h3>${n}</h3><p>${copy}</p></article>`).join("")}</section>${footer()}</main>`;
}
function home() {
  return `<main class="public enter">${masthead()}
 <div class="hero"><div class="col">${mascot("pip", "wave")}<h1>Dating should<br><em>feel different.</em></h1><p>Meet people who share your energy, values and vision.</p><div class="wrap landingcta">${B("Find your connection", "signup", "btn primary", "arrow-right") + B("How it works", "scroll-steps")}</div>${B("Explore Discover", "discover", "inline", "compass")}</div>${pic(1)}</div>
 <section id="steps" class="col"><h2>How it works</h2><div class="three">${[
   [
     "user-round",
     "Tell your story",
     "Share your photos, interests and what you’re looking for.",
   ],
   [
     "compass",
     "Discover your people",
     "Find nearby people with shared interests.",
   ],
   [
     "message-circle",
     "Start a conversation",
     "When you both like each other, say hello.",
   ],
 ]
   .map(
     ([i, h, t]) =>
       `<article class="panel col">${I(i, 27)}<h3>${h}</h3><p>${t}</p></article>`,
   )
   .join("")}</div></section>
 <section class="twos"><article class="panel col" id="safety">${I("shield-check", 32)}<h2>You choose what to share.</h2><p>Hide your distance, pause discovery or block a profile whenever you need to.</p>${B("Privacy and safety", "privacy", "btn")}</article><article class="panel col">${I("crown", 32)}<h2>Get more with VYBE Pro</h2><p>See who likes you and boost your profile with a monthly or annual plan.</p>${B("Compare plans", "plans", "btn primary")}</article></section>
 ${footer()}</main>`;
}
function welcome() {
  return `<main class="welcome col">${pic(1)}<div class="bar full">${logo + theme()}</div><div class="col full"><h1>Less<br>Swiping.<br>More<br><span style="color:var(--lime)">Connecting.</span></h1><p>Meet people who match your energy, interests and vibe.</p>${B("Get started", "signup", "btn primary", "arrow-right") + B("Log in", "login")}</div></main>`;
}
const mail = () =>
  F(
    "email",
    "Email address",
    email,
    "email",
    'autocomplete="off" maxlength="128"',
  );
const password = (name = "pass", label = "Password") =>
  F(
    name,
    label,
    "",
    "password",
    'autocomplete="new-password" minlength="8" placeholder="8 or more characters"',
  );
const testHint =
  "<small>Interactive demo. Use sample details only. No account or email is created.</small>";
const signupBody = () =>
  mail() +
  password() +
  check("terms", "I’m 18+ and accept the terms", false, "required") +
  B("View terms", "terms", "inline") +
  testHint;
function access(s) {
  if (s === "login" || s === "signup") {
    let reg = s === "signup";
    return paper(
      title(
        reg ? "Find your person." : "Welcome back.",
        reg ? "Start by creating your profile." : "Pick up where you left off.",
      ) +
        form(
          s,
          reg
            ? signupBody()
            : mail() +
                password() +
                B("Forgot password?", "forgot", "inline") +
                testHint,
          reg ? "Create account" : "Log in",
          B("Continue with Google", "google") +
            B(
              reg ? "Already a member? Log in" : "Create an account",
              reg ? "login" : "signup",
              "inline",
            ),
        ),
    );
  }
  if (s === "forgot")
    return paper(
      title("Forgot password?", "Request a six-digit recovery code.") +
        form(s, mail() + testHint, "Send code"),
      "login",
    );
  if (s === "verify" || s === "recovery")
    return paper(
      title(
        "Check your inbox.",
        "Enter the six-digit code for " + email + ".",
      ) +
        form(
          s,
          F(
            "otp",
            "Verification code",
            "",
            "text",
            'class="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code"',
          ) +
            `<div class="hint">Demo code · <strong>${code}</strong></div>` +
            B("Resend code", "resend", "inline"),
          "Verify email",
          B("Change email", s === "verify" ? "signup" : "forgot", "inline"),
        ),
      s === "verify" ? "signup" : "forgot",
    );
  if (s === "reset")
    return paper(
      title("A fresh start.", "Choose a new demo password.") +
        form(
          s,
          `<input hidden autocomplete="username" value="${esc(email)}">` +
            password("pass", "New password") +
            password("confirm", "Confirm password") +
            testHint,
          "Reset password",
        ),
      "forgot",
    );
  if (s === "password-saved")
    return paper(
      msg(
        "Password updated.",
        "Log in to continue the demo.",
        "check",
        "login",
        "Back to login",
      ),
      "login",
    );
  if (s === "ready")
    return paper(
      msg(
        "You’re all set.",
        "Your profile is ready. Meet people who share your vibe.",
        "sparkles",
        "discover",
        "Discover",
      ),
      "range",
    );
}
const journey = [
  [
    "basics",
    "Start with you.",
    "Your birthday stays private. Only your age appears on your profile.",
  ],
  [
    "gender",
    "How do you identify?",
    "Choose the gender that feels right for you.",
  ],
  [
    "preferences",
    "Who’s your type?",
    "Set your dating preferences. You can always change them later.",
  ],
  [
    "upload",
    "Show your smile.",
    "Choose up to six photos. The first one is your cover.",
  ],
  ["bio", "Make it personal.", "Give someone a reason to say hello."],
  ["interests", "What’s your vibe?", "Choose at least three things you enjoy."],
  [
    "profession",
    "What do you do?",
    "Share a little about your day-to-day life.",
  ],
  [
    "location",
    "Where are you based?",
    "Share your city without giving away your exact location.",
  ],
  [
    "range",
    "Set your range.",
    "Choose the ages and distance you’re comfortable with.",
  ],
];
const setup = journey.map(([name]) => name);
function ageAt(birthday) {
  const d = new Date(birthday + "T00:00:00"),
    now = new Date();
  return (
    now.getFullYear() -
    d.getFullYear() -
    Number(
      now.getMonth() < d.getMonth() ||
        (now.getMonth() === d.getMonth() && now.getDate() < d.getDate()),
    )
  );
}
const rangeFields = (v) =>
  `<div class="grid">${F("low", "Minimum age", v.low, "number", 'min="18" max="99"') + F("high", "Maximum age", v.high, "number", 'min="18" max="99"')}</div>` +
  F("distance", "Distance in km", v.distance, "number", 'min="1" max="500"');
const basics = (v) =>
  F("name", "First name", v.name, "text", 'maxlength="24" pattern=".*[^ ].*"') +
  `<div class="grid">${F("birthday", "Date of birth", v.birthday, "date") + S("gender", "Gender", genders, v.gender)}</div>` +
  F("job", "Profession", v.job, "text", 'maxlength="45"');
const city = (v) => F("city", "City", v.city, "text", 'maxlength="36"');
const prefFields = (v) =>
  S("who", "Interested in", pref, v.who) +
  S("goal", "Relationship goal", goals, v.goal);
const interestFields = (v) => choices("tag", tags, v.tags);
const bioFields = (v) =>
  `<label>About me<textarea name="bio" maxlength="280" required>${esc(v.bio)}</textarea></label>` +
  F("prompt", "My ideal Sunday", v.prompt, "text", 'maxlength="120"');
function photoFields() {
  return `<div class="grid photos">${photodraft.map((p, j) => `<div class="stack">${pic(p)}<div class="row">${R("cover:" + j, "star", j ? "Make cover" : "Cover photo", j ? "" : "primary", 17)}${(j > 0 ? R("earlier:" + j, "arrow-left", "Move photo earlier", "", 16) : "") + (j < photodraft.length - 1 ? R("later:" + j, "arrow-right", "Move photo later", "", 16) : "") + R("remove:" + j, "trash-2", "Remove photo " + (j + 1), "", 17)}</div></div>`).join("")}</div><label>Add photos<input type="file" id="photoPicker" accept="image/png,image/jpeg,image/webp" multiple></label><small>Up to 6 images, 10 MB each. Files stay in this tab. Star a photo to make it your cover.</small>${B("Use sample photo", "sample", "btn", "image-plus")}`;
}
function onboarding(s) {
  let i = setup.indexOf(s);
  const [, t, d] = journey[i];
  const fields = {
    basics: (v) =>
      F(
        "name",
        "First name",
        v.name,
        "text",
        'maxlength="24" autocomplete="given-name"',
      ) + F("birthday", "Date of birth", v.birthday, "date"),
    gender: (v) => genders.map((g) => options("gender", g, v.gender)).join(""),
    preferences: prefFields,
    upload: photoFields,
    bio: bioFields,
    interests: interestFields,
    profession: (v) => F("job", "Profession", v.job, "text", 'maxlength="45"'),
    location: city,
    range: rangeFields,
  };
  return paper(
    title(t, d) +
      form(s, fields[s](draft), s === "range" ? "Finish profile" : "Continue"),
    setup[i - 1] || "signup",
    i + 1,
  );
}
function edit(s) {
  if (s === "photos")
    return narrow(
      title("Your photos", "Update your cover or add another photo.") +
        form(s, photoFields(), "Save photos"),
      "profile",
      5,
    );
  if (s === "edit-interests")
    return narrow(
      title("Your interests", "Select at least three.") +
        form(s, interestFields(me), "Save interests"),
      "profile",
      5,
    );
  return narrow(
    title("Edit profile") +
      form("edit", basics(me) + city(me) + bioFields(me), "Save changes") +
      B("Manage photos", "photos") +
      B("Edit interests", "edit-interests"),
    "profile",
    5,
  );
}

const members = [
  ["Ananya", 24, 5, "Product Designer", 0, 96, 0, 0, [0, 1, 2, 3]],
  ["Aarav", 25, 3, "Creative Director", 3, 94, 1, 0, [1, 0, 5, 7]],
  ["Mia", 26, 2, "Illustrator", 28, 92, 0, 1, [8, 0, 6]],
  ["Kabir", 24, 8, "Photographer", 30, 87, 1, 2, [3, 1, 8]],
  ["Tara", 25, 4, "Architect", 4, 90, 0, 0, [7, 2, 4]],
  ["Sanya", 22, 6, "Photographer", 23, 93, 0, 0, [0, 1, 3]],
  ["Neil", 28, 5, "Chef", 15, 86, 1, 1, [7, 9, 5]],
  ["Maya", 26, 9, "Artist", 25, 88, 0, 0, [1, 8, 0]],
  ["Riya", 23, 2, "Architect", 29, 89, 0, 1, [3, 5, 7]],
  ["Arjun", 25, 4, "Writer", 31, 82, 1, 0, [4, 6, 9]],
].map(([name, age, km, job, img, score, g, l, t], i) => ({
  name,
  age,
  km,
  job,
  img,
  score,
  gender: genders[g],
  goal: goals[l],
  tags: t.map((j) => tags[j]),
  online: i % 3 !== 2,
  id: i,
}));
const P = (i) => members[i];
function avatar(i, s = 49) {
  return pic(P(i).img, s);
}
function chips(list) {
  return `<div class="wrap">${list.map((t) => `<span class="tag">${I(["music", "plane", "gamepad-2", "dumbbell", "book", "mountain", "film", "utensils", "palette", "coffee", "sparkles", "shirt"][tags.indexOf(t)], 15)}${t}</span>`).join("")}</div>`;
}
const filters = ["For You", "Nearby", "Best Matches", "Recently Active"];
function people(search = "") {
  let list = members.filter(
    (p) =>
      !blocked.includes(p.id) &&
      p.age >= filt.low &&
      p.age <= filt.high &&
      p.km <= filt.distance &&
      (filt.goal === "Any" || p.goal === filt.goal) &&
      (filt.who === "Everyone" ||
        p.gender === genders[pref.indexOf(filt.who) === 1 ? 0 : 1]) &&
      (filt.tag === "Any" || p.tags.includes(filt.tag)) &&
      (!(filt.online || filter === 3) || p.online) &&
      [p.name, p.job, ...p.tags, "Kolkata"]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase().trim()),
  );
  if (filter === 1) list.sort((a, b) => a.km - b.km);
  if (filter === 2) list.sort((a, b) => b.score - a.score);
  if (filter === 3) list.reverse();
  return list;
}
const tabs = () =>
  `<div class="tabs">${filters.map((n, j) => B(n, "tab:" + j, "pill " + (j === filter ? "active" : ""), ["sparkle", "map-pin", "heart", "zap"][j])).join("")}</div>`;
function filterFields() {
  return (
    S("sort", "Sort profiles", filters, filters[filter]) +
    `<div class="grid">${F("low", "Minimum age", filt.low, "number", 'min="18" max="99"') + F("high", "Maximum age", filt.high, "number", 'min="18" max="99"')}</div>` +
    F(
      "distance",
      "Distance in km",
      filt.distance,
      "number",
      'min="1" max="500"',
    ) +
    S("who", "Interested in", pref, filt.who) +
    S("tag", "Interest", ["Any", ...tags], filt.tag) +
    S("goal", "Relationship goal", ["Any", ...goals], filt.goal) +
    check("online", "Online now", filt.online)
  );
}
function filterPage() {
  return narrow(
    title("Discovery filters", "Fine-tune the people you see.") +
      form(
        "filters",
        filterFields(),
        "Apply filters",
        B("Reset filters", "clearfilter"),
      ),
    returnTo,
    returnTo === "explore" ? 1 : 0,
  );
}
const presence = (p) =>
  `<span class="presence">${p.online ? '<i class="dot"></i>Online' : "Recently active"}</span>`;
function cover(i, detail = false) {
  const p = P(i);
  return `<article data-person="${i}" class="cover col">${pic(p.img === 0 && matchMedia("(max-width:660px)").matches ? 2 : p.img)}
 <div class="bar">${presence(p)}${R("safety:" + i, "ellipsis", "Profile options", "more")}</div>
 <div class="col"><div class="bar"><div class="stack"><h2><button class="inline" data-a="${detail ? "details:" : "view:"}${i}">${p.name}, ${p.age} ${tick}</button></h2><div class="row">${I("map-pin", 17)} Kolkata · ${p.km} km away</div><div class="row">${I("briefcase-business", 17)} ${p.job}</div></div><div class="score" style="--pct:${p.score}%"><b>${p.score}%</b><small>Vibe Match</small></div></div>${chips(p.tags)}</div></article>`;
}
function controls(i) {
  return `<div class="controls">${R("pass:" + i, "x", "Pass", "", 37) + R("super:" + i, "star", "Super Like", "", 30) + R("like:" + i, "heart", "Like", "primary", 33)}</div>`;
}
function tile(i, type = "like") {
  const p = P(i);
  if (matches.includes(i)) type = "chat";
  return `<article class="tile col">${pic(p.img)}<div class="bar">${presence(p)}${R((type === "back" ? "like" : type) + ":" + i, type === "chat" ? "message-circle" : "heart", type === "chat" ? "Chat with " + p.name : "Like " + p.name, sent.includes(i) ? "liked" : "")}</div><button class="open col" data-a="view:${i}"><strong>${p.name}, ${p.age} ${tick}</strong><span>${I("map-pin", 15)} ${p.km} km away</span>${type === "chat" ? `<small>Matched · ${matchedAt[i]}</small>` : ""}</button>${type === "back" ? B("Like back", "like:" + i, "btn primary", "heart") : ""}</article>`;
}
const empty = (
  h = "No profiles found",
  d = "Widen your preferences or reset your filters.",
) =>
  msg(
    h,
    d,
    "compass",
    "clearfilter",
    "Reset filters",
    B("Adjust filters", "filters"),
  );
function tiles(list, type) {
  return list.length
    ? `<div class="grid tiles">${list.map((i) => tile(i, type)).join("")}</div>`
    : empty();
}
function related() {
  let near = members
    .filter((p) => !blocked.includes(p.id) && !matches.includes(p.id))
    .sort((a, b) => a.km - b.km)
    .slice(0, 4);
  return `<aside class="related col"><article class="panel col"><div class="bar"><h3>Your Matches</h3>${B("View all", "matches", "inline", "arrow-right")}</div><div class="bar">${matches
    .slice(0, 3)
    .map(
      (i) =>
        `<button data-a="chat:${i}" aria-label="Chat with ${P(i).name}">${avatar(i, 62)}</button>`,
    )
    .join(
      "",
    )}${matches.length > 3 ? B("+" + (matches.length - 3), "matches", "round") : !matches.length ? B("Find matches", "explore") : ""}</div></article>
 <article class="panel col"><div class="bar"><h3>Nearby People</h3>${B("See all", "nearby", "inline", "arrow-right")}</div>${near.map((p) => `<div class="bar"><button class="row" data-a="view:${p.id}">${avatar(p.id, 55)}<span class="stack" style="text-align:left"><b>${p.name}, ${p.age} ${tick}</b><small>${p.km} km away</small></span></button>${R("like:" + p.id, "heart", "Like " + p.name, sent.includes(p.id) ? "liked" : "")}</div>`).join("")}</article>
 <article class="boost panel col"><h3>${I("zap", 22)} Boost your profile</h3><p>Get 3× more views and match faster.</p>${B(unlock ? "Boost active" : "Boost now", "boost", "btn primary", "arrow-right")}<span class="rocket">${I("rocket", 62)}</span></article></aside>`;
}
function discover() {
  const set = people().filter(
    (p) =>
      !matches.includes(p.id) && !passed.includes(p.id) && !sent.includes(p.id),
  );
  const card = privacy.pause
    ? msg(
        "Discovery paused",
        "Resume to start meeting people.",
        "pause",
        "privacy",
        "Manage privacy",
      )
    : set.length
      ? cover(set[0].id) + controls(set[0].id)
      : msg(
          "You’re caught up.",
          "Change your filters or revisit profiles you passed.",
          "compass",
          "revisit",
          "Review profiles",
          B("Adjust filters", "filters"),
        );
  return shell(
    `<div class="discover"><section class="feed col"><header class="stack"><div class="bar"><div class="row headline"><h1>Discover</h1>${mascot("hop", "peek")}</div><div class="row">${bellMobile() + R("filters", "list-filter", "Advanced filters")}</div></div><p>People who match your vibe.</p></header>${tabs() + card}</section>${related()}</div>`,
    0,
  );
}
function bellMobile() {
  return '<div class="mobile">' + bell() + "</div>";
}
function explore() {
  let list = people(query).map((p) => p.id);
  return shell(
    `<div class="col"><div class="bar"><div class="row headline"><h1>Explore</h1>${mascot("roam")}</div>${R("filters", "sliders-horizontal", "Advanced filters")}</div><div class="row"><input id="query" aria-label="Search" placeholder="Search people, interests or cities…" value="${esc(query)}">${R("clearfilter", "rotate-ccw", "Clear search and filters")}</div>${tabs()}<div class="genres" aria-label="Interests">${tags.map((t, i) => B(t, "interest:" + t, "pill " + (filt.tag === t ? "active" : ""), ["music", "plane", "gamepad-2", "dumbbell", "book", "mountain", "film", "utensils", "palette", "coffee", "sparkles", "shirt"][i])).join("")}</div><section id="results">${tiles(list)}</section></div>`,
    1,
  );
}
function connections(s) {
  const isMatch = s === "matches",
    list = isMatch ? matches : s === "sent" ? sent : received,
    free = s === "likes" && plan !== "Pro";
  const header = isMatch
    ? `<div class="bar"><div class="row headline"><h1>Matches</h1>${mascot("duo", "pairBadge")}</div>${B("Messages" + (unread.size ? " · " + unread.size : ""), "messages", "btn primary", "message-circle")}</div>`
    : `<div class="bar"><div class="row headline"><h1>Likes</h1>${mascot("hug")}</div>${bellMobile()}</div><div class="tabs">${["likes", "sent"].map((k, i) => B((i ? "Sent " : "Likes you ") + (i ? sent : received).length, k, "pill " + (s === k ? "active" : ""))).join("")}</div>`;
  const upsell =
    free && list.length > 2
      ? `<article class="box bar upsell"><div class="row">${list
          .slice(0, 2)
          .map((i) => avatar(i, 44))
          .join(
            "",
          )}</div><div class="grow"><b>See all your likes</b><p>Unlock with Pro</p></div>${B("Unlock", "plans", "btn primary")}</article>`
      : "";
  const recent =
    isMatch && matches.length
      ? `<div class="recent col"><h3>Recent matches</h3><div class="wrap">${matches
          .slice(0, 6)
          .map(
            (i) =>
              `<button data-a="chat:${i}" class="stack">${avatar(i, 57)}${P(i).name}${unread.has(i) ? '<i class="dot"></i>' : ""}</button>`,
          )
          .join("")}</div></div>`
      : "";
  const cards = list
    .map((i, j) =>
      free && j >= 2
        ? `<article class="tile col locked">${pic(P(i).img)}${B("View with Pro", "plans", "btn", "crown")}</article>`
        : tile(i, isMatch ? "chat" : s === "likes" ? "back" : "like"),
    )
    .join("");
  return shell(
    `<div class="col">${header + recent + upsell}${cards ? `<div class="grid tiles">${cards}</div>` : msg(isMatch ? "No matches yet" : "Nothing here yet", "Discover people who share your vibe.", "heart", "discover", "Discover")}</div>`,
    isMatch ? 3 : 2,
  );
}
function celebration() {
  return `<main class="match center col">${R("discover", "x", "Close")}<div class="pair row">${pic(me.pics[0])}${pic(P(subject).img)}<span class="mark">${I("heart", 32)}</span></div><div class="cheer">${mascot("duo", "celebrate")}<h1>It’s a<br>Match!</h1></div><p>You and ${P(subject).name} liked each other.</p>${B("Send a message", "chat:" + subject, "btn primary full", "message-circle") + B("Keep exploring", "discover", "btn full")}</main>`;
}
function previewInfo(i) {
  const p = P(i);
  return `<div class="center">${avatar(i, 88)}</div><h3>${p.name}, ${p.age}</h3><p>${p.job} · Kolkata</p>${chips(p.tags)}<p>${p.score}% Vibe Match · ${p.goal}</p>`;
}
function preview(i) {
  subject = i;
  dialog(
    "Profile",
    cover(i, true) +
      `<p>Looking for ${P(i).goal.toLowerCase()}. Ask me about ${P(i).tags[0].toLowerCase()} and my favourite places in Kolkata.</p>` +
      (matches.includes(i)
        ? B("Send a message", "chat:" + i, "btn primary")
        : controls(i)),
  );
}
const clock = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
function threads() {
  return `<section class="threads col"><div class="bar"><div class="row headline"><h2>Messages</h2>${mascot("echo", "tiny")}</div>${R("matches", "square-pen", "Start a conversation")}</div>${matches.length ? matches.map((i) => `<button class="box row ${screen === "chat" && i === subject ? "selected" : ""}" data-a="chat:${i}">${avatar(i, 46)}<span class="grow stack"><b>${P(i).name}</b><small>${esc(chatData[i]?.at(-1)?.text || (chatData[i]?.at(-1)?.img ? "Photo" : unread.has(i) ? "New message" : "Start a conversation"))}</small></span>${unread.has(i) ? '<i class="dot"></i>' : I("chevron-right", 16)}</button>`).join("") : msg("No messages yet", "When you match, say hello.", "message-circle", "discover", "Discover")}</section>`;
}
function messages() {
  return shell(`<div class="narrow">${threads()}</div>`, 4);
}
function bubble(m) {
  return `<div class="message ${m.mine ? "outbound" : ""}">${m.img ? `<img src="${m.img}" alt="Shared photo">` : `<div class="bubble ${m.mine ? "sent" : ""}">${esc(m.text)}</div>`}<small>${m.time || "9:24 PM"}${m.mine && privacy.read ? " · " + (m.seen ? "Read" : "Sent") : ""}</small></div>`;
}
function chat() {
  if (!matches.includes(subject)) return messages();
  unread.delete(subject);
  let p = P(subject);
  chatData[subject] ??= [
    { text: "Hey! Your travel photos are amazing!" },
    {
      mine: true,
      text: "Thanks! Where was your last trip?",
      time: "9:27 PM",
      seen: true,
    },
    { text: "Manali! Totally worth it.", time: "9:30 PM" },
    { img: images[33], time: "9:31 PM" },
  ];
  return shell(
    `<div class="inbox">${threads()}<div class="col chat"><div class="bar">${R("messages", "arrow-left", "Back to messages")}<button class="row" data-a="view:${subject}">${avatar(subject, 44)}<span>${p.name}<br><small>${p.online ? "Online now" : "Recently active"}</small></span></button>${R("safety:" + subject, "ellipsis", "Conversation options")}</div><hr><div class="history" aria-live="polite">${chatData[subject].map(bubble).join("") || '<div class="box">You matched! Ask about ' + p.tags[0].toLowerCase() + ".</div>"}</div><form id="chat" class="row">${R("attach", "image-plus", "Share photo")}<input type="file" accept="image/png,image/jpeg,image/webp" hidden id="chatPhoto"><input name="text" placeholder="Type a message…" aria-label="Message" maxlength="600" required><button class="round primary" aria-label="Send">${I("send-horizontal")}</button></form></div><aside class="chatDetail col">${previewInfo(subject) + line("View profile", "view:" + subject) + line("Unmatch", "unmatch:" + subject)}</aside></div>`,
    4,
  );
}
function completion() {
  let n =
    [
      me.name,
      me.age,
      me.bio,
      me.city,
      me.prompt,
      me.job,
      me.goal,
      me.tags.length >= 3,
      me.pics.length,
      me.pics.length >= 2,
    ].filter(Boolean).length * 10;
  return `<div class="stack"><div class="bar"><b>Profile completion</b><b>${n}%</b></div><progress value="${n}" max="100" aria-label="Profile completion"></progress>${n < 100 ? B("Add another photo", "photos", "inline") : ""}</div>`;
}
function profile() {
  return shell(
    `<div class="col"><div class="bar"><h1>Profile</h1><div class="row">${theme() + R("settings", "settings", "Settings")}</div></div><div class="banner" style="background-image:url(${images[33]})">${pic(me.pics[0], 140)}</div><div class="bar actionrow" style="margin-top:52px"><div class="stack"><h2>${esc(me.name)}, ${esc(me.age)} ${tick}</h2><p>${esc(me.job)} · ${esc(me.city)}</p></div>${B("Edit profile", "edit", "btn primary", "pencil")}</div><div class="twos"><article class="panel col">${completion()}<hr><h3>About me</h3><p>${esc(me.bio)}</p><hr><h3>My ideal Sunday</h3><p>${esc(me.prompt)}</p><hr><div class="bar"><h3>Interests</h3>${R("edit-interests", "pencil", "Edit interests")}</div>${chips(me.tags)}</article><article class="panel col"><div class="bar"><h3>Photos</h3>${B("Manage photos", "photos", "inline")}</div><div class="grid photos">${me.pics.map((p) => pic(p)).join("")}</div><hr><h3>Looking for</h3><p>${esc(me.goal)} · ${esc(me.who)}</p>${B("Change preferences", "prefs")}</article></div></div>`,
    5,
  );
}
function line(n, a, i = "chevron-right") {
  return `<button class="option" data-a="${a}"><span>${esc(n)}</span>${I(i)}</button>`;
}
function toggles(v, names) {
  return Object.keys(v)
    .map((k, i) => check("toggle-" + k, names[i], v[k]))
    .join("");
}
function clearDemo() {
  pending.forEach(clearTimeout);
  pending.clear();
  for (const src of new Set([
    ...me.pics,
    ...photodraft,
    ...draft.pics,
    ...Object.values(chatData)
      .flat()
      .map((m) => m.img),
  ]))
    if (typeof src === "string" && src.startsWith("blob:"))
      URL.revokeObjectURL(src);
  me = { ...seed };
  draft = { ...fresh(), ...seed };
  photodraft = [...seed.pics];
  email = seed.email;
  filt = fresh();
  filter = 0;
  query = "";
  blocked = [];
  sent = [];
  passed = [];
  matches = [1, 2, 3, 4];
  received = [0, 5, 6, 7];
  chatData = {};
  unread = new Set([1, 2, 3]);
  notice = true;
  plan = "Free";
  order = "Pro";
  renew = period = "Monthly";
  receipt = null;
  unlock = false;
  bills = [];
  reports = [];
  subject = 1;
  privacy = { online: true, dist: true, read: true, pause: false };
  alerts = { matches: true, messages: true, likes: true, promo: false };
}
function securityPage(s) {
  if (s === "deleted")
    return paper(
      msg(
        "Account deleted",
        "The demo session has been cleared.",
        "circle-check",
        "welcome",
        "Back to welcome",
      ),
    );
  if (s === "logout")
    return narrow(
      msg(
        "Log out?",
        "This clears your changes in this demo.",
        "log-out",
        "signout",
        "Log out",
        B("Cancel", "settings"),
      ),
      "settings",
    );
  if (s === "delete")
    return narrow(
      title(
        "Delete account?",
        "This clears all your changes, photos and messages in this demo. Type DELETE to confirm.",
      ) +
        form(
          "delete",
          F(
            "confirm",
            "Confirmation",
            "",
            "text",
            'autocomplete="off" pattern="DELETE"',
          ),
          "Delete account",
          B("Cancel", "security"),
        ),
      "security",
    );
  return narrow(
    title("Security", "Manage access to your account.") +
      line("Change password", "forgot") +
      line("Privacy and safety", "privacy") +
      line("Delete account", "delete", "trash-2"),
  );
}
function billing() {
  return narrow(
    title("Billing history", "Your membership activity in this demo.") +
      (bills.length
        ? bills
            .map(
              (b) =>
                `<div class="box bar"><span class="stack"><b>${b.item}</b><small>${b.date} · ${b.status}</small></span><strong>₹${b.total}</strong></div>`,
            )
            .join("")
        : msg(
            "No charges yet",
            "Your plan changes will appear here.",
            "credit-card",
            "plans",
            "Compare plans",
          )),
    "membership",
  );
}
function manage(s) {
  if (s === "settings")
    return narrow(
      title("Settings") +
        line("Account", "account", "user-round") +
        line("Preferences", "prefs", "sliders-horizontal") +
        line("Privacy and safety", "privacy", "shield-check") +
        line("Notifications", "alerts", "bell") +
        line("Security", "security", "shield") +
        line("Membership · " + plan, "membership", "crown") +
        line("Help centre", "help", "circle-help") +
        line(
          "Switch to " + (light ? "dark" : "light") + " mode",
          "theme",
          light ? "moon" : "sun",
        ) +
        line("Log out", "logout", "log-out"),
      "profile",
    );
  if (s === "prefs")
    return narrow(
      title("Preferences") +
        form(s, prefFields(me), "Save preferences") +
        line("Advanced filters", "filters"),
    );
  if (s === "account")
    return narrow(
      title("Account settings") +
        form(
          s,
          F("email", "Email address", me.email, "email") +
            F(
              "phone",
              "Phone number (optional)",
              me.phone,
              "tel",
              'pattern="[+0-9 ]{7,17}"',
            ).replace(" required", ""),
          "Save account",
        ) +
        line("Change password", "forgot") +
        line("Log out", "logout"),
    );
  if (s === "privacy")
    return narrow(
      title("Privacy and safety", "You decide what to share.") +
        form(
          s,
          toggles(privacy, [
            "Show online status",
            "Show distance",
            "Read receipts",
            "Pause discovery",
          ]),
          "Save preferences",
        ) +
        line("Blocked people · " + blocked.length, "blocked"),
    );
  if (s === "alerts")
    return narrow(
      title("Notification preferences", "Choose what brings you back.") +
        form(
          s,
          toggles(alerts, [
            "New matches",
            "Messages",
            "Likes",
            "Product announcements",
          ]),
          "Save preferences",
        ),
    );
  if (s === "blocked")
    return narrow(
      title("Blocked people") +
        (blocked.length
          ? blocked
              .map(
                (i) =>
                  `<div class="bar box">${avatar(i)}<b>${P(i).name}</b>${B("Unblock", "unblock:" + i)}</div>`,
              )
              .join("")
          : msg(
              "No blocked people",
              "People you block will appear here.",
              "shield",
              "privacy",
              "Back to privacy",
            )),
      "privacy",
    );
  if (s === "report")
    return narrow(
      title(
        "Report " + P(subject).name,
        "Choose the closest reason. Reports in this preview stay local.",
      ) +
        form(
          s,
          [
            "Fake profile",
            "Spam or scams",
            "Inappropriate behaviour",
            "Something else",
          ]
            .map((t) => options("reason", t, "Spam or scams"))
            .join("") +
            '<label>Details (optional)<textarea name="details" maxlength="400"></textarea></label>',
          "Submit report",
          B("Cancel", "discover"),
        ),
      "discover",
    );
  if (s === "reported")
    return narrow(
      msg(
        "Report recorded",
        "Demo only. No report was sent.",
        "shield-check",
        "discover",
        "Back to Discover",
        B("Block profile", "block:" + subject),
      ),
      "discover",
    );
  if (s === "help")
    return narrow(
      title("Help centre") +
        [
          "How do I meet someone?",
          "How can I control my visibility?",
          "How do I manage my plan?",
          "How do I report someone?",
        ]
          .map(
            (q, j) =>
              `<details class="box"><summary>${q}</summary><p>${["Like a profile in Discover. If they like you too, you can chat in Matches.", "Open Privacy and safety and turn on Pause discovery.", "Choose Membership in Settings to change or cancel your plan.", "Open the three-dot menu on a profile or in a conversation. Select Report."][j]}</p></details>`,
          )
          .join("") +
        line("Safety and privacy", "privacy") +
        line("Preview states", "states"),
    );
}
const prices = { Free: 0, Plus: 299, Pro: 499 },
  benefits = {
    Free: "Discover, match and message",
    Plus: "Unlimited likes and advanced filters",
    Pro: "All Plus features, see your likes and a weekly boost",
  };
let period = "Monthly",
  receipt = null;
const total = () => prices[order] * (renew === "Annual" ? 10 : 1);
function premium(s) {
  if (s === "plans")
    return narrow(
      title(
        "Choose your plan",
        "Switch plans any time. Annual plans include two months free.",
      ) +
        form(
          s,
          S("period", "Billing cycle", ["Monthly", "Annual"], renew) +
            Object.keys(prices)
              .map(
                (k) =>
                  `<label class="option"><span><strong>${k} · <span data-price="${k}">₹${prices[k] * (renew === "Annual" ? 10 : 1)}</span></strong><br><small>${benefits[k]}</small></span><input type="radio" name="plan" value="${k}" ${k === order ? "checked" : ""}></label>`,
              )
              .join(""),
          "Review plan",
          B("Back to membership", "membership"),
        ),
      "membership",
    );
  if (s === "checkout")
    return narrow(
      title("Checkout", "Review your subscription before confirming.") +
        `<div class="panel col"><h2>VYBE ${order}</h2><p>${benefits[order]}</p><hr><div class="bar"><b>${renew} total</b><h2>₹${total()}</h2></div></div>` +
        form(
          s,
          S(
            "method",
            "Payment method",
            ["Demo card •••• 4242", "Demo card •••• 0002 (declined)"],
            "",
          ) +
            '<p class="hint">Test checkout. No card details or real payments are collected.</p>',
          "Confirm payment",
          B("Change plan", "plans"),
        ),
      "plans",
    );
  if (s === "payment-failed")
    return narrow(
      msg(
        "Payment failed",
        "The demo card was declined. Select the card ending in 4242 to try again.",
        "credit-card",
        "checkout",
        "Try again",
        B("Change plan", "plans"),
      ),
      "plans",
    );
  if (s === "payment-success" && plan === "Free")
    return narrow(
      msg(
        "No active payment",
        "Select a plan to start a demo checkout.",
        "credit-card",
        "plans",
        "Choose a plan",
      ),
      "membership",
    );
  if (s === "payment-success")
    return narrow(
      msg(
        "Payment confirmed",
        "VYBE " +
          plan +
          " is active. Demo receipt · ₹" +
          (receipt || 0) +
          " · " +
          period,
        "circle-check",
        "membership",
        "View membership",
        B("See likes", "likes"),
      ),
      "membership",
    );
  return narrow(
    title("Your membership") +
      `<div class="panel col">${I("crown", 33)}<h2>VYBE ${plan}</h2><p>Active · ${plan === "Free" ? "Free" : period + " · ₹" + receipt}</p><p>${benefits[plan]}</p></div>` +
      B(
        plan === "Free" ? "Compare plans" : "Change plan",
        "plans",
        "btn primary",
      ) +
      (plan !== "Free" ? B("Cancel subscription", "cancelplan") : "") +
      line("Billing history", "history", "credit-card") +
      B("See likes", "likes"),
  );
}
function states(s) {
  if (s === "no-matches")
    return narrow(
      msg(
        "No matches yet",
        "Like someone in Discover to start a connection.",
        "heart",
        "discover",
        "Discover",
      ),
      "states",
      3,
    );
  if (s === "no-messages")
    return narrow(
      msg(
        "No messages yet",
        "When you match, say hello.",
        "message-circle",
        "matches",
        "View matches",
      ),
      "states",
      4,
    );
  if (s === "states")
    return narrow(
      title("Preview states", "Try each recovery path in the prototype.") +
        [
          ["Meet the crew", "crew"],
          ["No matches", "no-matches"],
          ["No messages", "no-messages"],
          ["Empty results", "empty"],
          ["Loading", "loading"],
          ["Network error", "error"],
          ["Payment declined", "payment-failed"],
          ["Profile saved", "saved"],
          ["Page not found", "404"],
          ["Welcome", "welcome"],
          ["Landing page", "home"],
        ]
          .map(([n, a]) => line(n, a))
          .join(""),
      "help",
    );
  if (s === "empty") return narrow(empty(), "states");
  if (s === "loading" || s === "paying") {
    timer = setTimeout(
      () => go(s === "loading" ? "discover" : "payment-success"),
      1200,
    );
    return narrow(
      title(s === "loading" ? "Finding your people…" : "Confirming payment…") +
        '<div class="skeleton" role="status" aria-label="Loading"></div>' +
        B(
          s === "loading" ? "Cancel" : "View membership",
          s === "loading" ? "states" : "membership",
        ),
      s === "loading" ? "states" : "membership",
    );
  }
  if (s === "error")
    return narrow(
      msg(
        "Something went wrong",
        "We couldn’t load these profiles. Your preferences are saved.",
        "refresh-cw",
        "loading",
        "Try again",
      ),
      "states",
    );
  if (s === "saved")
    return narrow(
      msg(
        "Changes saved",
        "Your profile is up to date.",
        "check",
        "profile",
        "View profile",
      ),
      "profile",
    );
  return narrow(
    msg(
      "Page not found",
      "This link is no longer available.",
      "compass",
      "discover",
      "Back to Discover",
    ),
    "home",
  );
}

function gallery() {
  return `<main class="public enter">${masthead()}<section class="col"><b class="eyebrow">VYBE • Neon Noir</b><h1>Meet the crew.</h1><div class="gallery">${cast.map(([id, label], i) => `<button class="panel col" data-a="${["home", "login", "signup", "interests", "discover", "explore", "likes", "match", "messages", "no-matches", "no-messages", "pro", "alerts", "saved", "error", "loading"][i]}">${mascot(id, "showcase")}<strong>${id[0].toUpperCase() + id.slice(1)}</strong><small>${label}</small></button>`).join("")}</div></section>${footer()}</main>`;
}
const routes = [
  "crew",
  "no-matches",
  "no-messages",
  ...Object.keys(pages),
  "security",
  "delete",
  "deleted",
  "logout",
  "history",
  "home",
  "welcome",
  "login",
  "signup",
  "forgot",
  "verify",
  "recovery",
  "reset",
  "password-saved",
  ...setup,
  "ready",
  "discover",
  "explore",
  "filters",
  "likes",
  "sent",
  "matches",
  "match",
  "messages",
  "chat",
  "profile",
  "edit",
  "edit-interests",
  "photos",
  "settings",
  "account",
  "privacy",
  "prefs",
  "alerts",
  "blocked",
  "report",
  "reported",
  "help",
  "plans",
  "checkout",
  "payment-success",
  "payment-failed",
  "membership",
  "paying",
  "saved",
  "states",
  "empty",
  "loading",
  "error",
  "404",
];
function render() {
  close();
  clearTimeout(timer);
  setTheme();
  let old = screen;
  screen = location.hash.slice(1) || "home";
  if (!routes.includes(screen)) screen = "404";
  if (screen === "photos" && old !== "photos") photodraft = [...me.pics];
  if (screen === "upload" && old !== "upload") photodraft = [...draft.pics];
  let s = screen;
  let views = {
    crew: gallery,
    ...Object.fromEntries(Object.keys(pages).map((k) => [k, publicPage])),
    home,
    security: securityPage,
    delete: securityPage,
    deleted: securityPage,
    logout: securityPage,
    history: billing,
    welcome,
    discover,
    explore,
    filters: filterPage,
    match: celebration,
    messages,
    chat,
    profile,
  };
  let view =
    views[s] ||
    (setup.includes(s)
      ? onboarding
      : [
            "login",
            "signup",
            "forgot",
            "verify",
            "recovery",
            "reset",
            "password-saved",
            "ready",
          ].includes(s)
        ? access
        : ["edit", "photos", "edit-interests"].includes(s)
          ? edit
          : ["likes", "matches", "sent"].includes(s)
            ? connections
            : [
                  "settings",
                  "prefs",
                  "privacy",
                  "alerts",
                  "account",
                  "help",
                  "blocked",
                  "report",
                  "reported",
                ].includes(s)
              ? manage
              : [
                    "plans",
                    "membership",
                    "payment-success",
                    "payment-failed",
                    "checkout",
                  ].includes(s)
                ? premium
                : states);
  app.innerHTML = view(s);
  document.title = "VYBE • " + s.replaceAll("-", " ");
  if (s !== old) window.scrollTo(0, 0);
  if ($(".history")) $(".history").scrollTop = $(".history").scrollHeight;
}
function issue(f, t) {
  let a = f.querySelector(".formerr");
  if (a) {
    a.textContent = t;
    a.scrollIntoView({ block: "nearest" });
  } else flash(t);
}
function begin() {
  draft = {
    ...fresh(),
    ...seed,
    birthday: "",
    name: "",
    age: "",
    job: "",
    city: "",
    bio: "",
    prompt: "",
    tags: [],
    pics: [],
    email,
  };
  go("basics");
}
function openFilters() {
  returnTo =
    screen === "explore"
      ? "explore"
      : screen === "prefs"
        ? "prefs"
        : "discover";
  go("filters");
}
function resetFilters() {
  filt = fresh();
  query = "";
  filter = 0;
  passed = [];
  go(
    screen === "filters"
      ? returnTo
      : screen === "explore"
        ? "explore"
        : "discover",
  );
}
let animating = false;
async function verdict(type, i) {
  if (animating) return;
  let card = $("article.cover");
  if (card && +card.dataset.person === i && !modal.open) {
    animating = true;
    let d = type === "pass" ? -1 : 1;
    await card.animate(
      [
        { opacity: 1 },
        {
          opacity: 0,
          transform: "translateX(" + d * 24 + "%) rotate(" + d * 6 + "deg)",
        },
      ],
      {
        duration: matchMedia("(prefers-reduced-motion:reduce)").matches
          ? 0
          : 210,
        easing: "ease-in",
      },
    ).finished;
    animating = false;
  }
  close();
  if (type === "pass") {
    passed = [...new Set([...passed, i])];
    received = received.filter((j) => j !== i);
    render();
    return;
  }
  if (matches.includes(i)) {
    subject = i;
    go("chat");
    return;
  }
  if (sent.includes(i)) {
    sent = sent.filter((j) => j !== i);
    render();
    flash("Like withdrawn");
    return;
  }
  sent.unshift(i);
  if (received.includes(i)) {
    received = received.filter((j) => j !== i);
    matches.unshift(i);
    matchedAt[i] = "Just now";
    chatData[i] = [];
    subject = i;
    go("match");
  } else {
    render();
    flash(type === "super" ? "Super Like sent" : "Like sent");
  }
}
function detach(i) {
  matches = matches.filter((j) => j !== i);
  sent = sent.filter((j) => j !== i);
  received = received.filter((j) => j !== i);
  delete chatData[i];
  unread.delete(i);
}
function confirmAction(h, p, t, a) {
  dialog(h, `<p>${p}</p>` + B(t, a, "btn primary") + B("Cancel", "close"));
}
function send(m) {
  const i = subject,
    log = chatData[i];
  log.push({ ...m, mine: true, time: clock() });
  render();
  $("#chat input[name=text]")?.focus();
  clearTimeout(pending.get(i));
  const history = $(".history");
  history.insertAdjacentHTML(
    "beforeend",
    '<small id="typing">' + P(i).name + " is typing…</small>",
  );
  history.scrollTop = history.scrollHeight;
  pending.set(
    i,
    setTimeout(() => {
      pending.delete(i);
      if (chatData[i] !== log) return;
      log.forEach((m) => {
        if (m.mine) m.seen = true;
      });
      log.push({
        text: m.img
          ? "Love this photo!"
          : "Sounds good! How about coffee on Sunday?",
        time: clock(),
      });
      if (subject === i && screen === "chat" && $(".history")) {
        const h = $(".history");
        h.innerHTML = log.map(bubble).join("");
        h.scrollTop = h.scrollHeight;
      } else {
        unread.add(i);
        if (alerts.messages) notice = true;
      }
    }, 1250),
  );
}
const pending = new Map();
function photosRefresh() {
  if (screen === "upload") draft.pics = [...photodraft];
  render();
}
function action(a) {
  let [k, val] = a.split(":"),
    i = Number(val);
  if (k === "close") {
    close();
    return;
  }
  if (k === "theme") {
    light = !light;
    try {
      localStorage.setItem("vybe-appearance", light ? "light" : "dark");
    } catch {}
    setTheme();
    close();
    document.querySelectorAll('[data-a="theme"]').forEach((e) => {
      if (e.classList.contains("round"))
        e.innerHTML = I(light ? "moon" : "sun", 21);
      else
        e.innerHTML =
          "Switch to " +
          (light ? "dark" : "light") +
          " mode" +
          I(light ? "moon" : "sun");
    });
    return;
  }
  if (k === "scroll-steps" || k === "scroll-safety") {
    document
      .getElementById(k.slice(7))
      .scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
          ? "instant"
          : "smooth",
      });
    return;
  }
  if (k === "site-menu")
    return dialog(
      "VYBE",
      Object.entries(pages)
        .map(([a, [n]]) => line(n, a))
        .join("") +
        line("Log in", "login") +
        line("Get started", "signup"),
    );
  if (k === "side") {
    expanded = !expanded;
    $(".shell").classList.toggle("expanded", expanded);
    return;
  }
  if (k === "google")
    return dialog(
      "Choose a demo account",
      "<p>Simulated sign-in. No connection to Google.</p>" +
        line(
          "Ananya · Demo account",
          screen === "signup" ? "googlejoin" : "discover",
          "user-round",
        ),
    );
  if (k === "googlejoin") {
    email = seed.email;
    begin();
    return;
  }
  if (k === "resend") {
    code = code === "482916" ? "739201" : "482916";
    render();
    flash("New demo code ready");
    return;
  }
  if (k === "earlier" || k === "later") {
    photodraft.splice(
      i + (k === "earlier" ? -1 : 1),
      0,
      photodraft.splice(i, 1)[0],
    );
    return photosRefresh();
  }
  if (k === "sample" || k === "remove" || k === "cover") {
    if (k === "sample") {
      if (photodraft.length >= 6) return flash("Choose up to six photos");
      photodraft.push(
        [34, 28, 23, 29, 25, 2].find((n) => !photodraft.includes(n)),
      );
    }
    if (k === "remove") photodraft.splice(i, 1);
    if (k === "cover") photodraft.unshift(photodraft.splice(i, 1)[0]);
    return photosRefresh();
  }
  if (k === "menu")
    return dialog(
      "My account",
      line("View profile", "profile", "user-round") +
        line("VYBE Pro", "plans", "crown") +
        line("Settings", "settings", "settings") +
        line("Log out", "logout", "log-out"),
      true,
    );
  if (k === "notifications") {
    notice = false;
    document.querySelectorAll(".bell .dot").forEach((d) => d.remove());
    return dialog(
      "Notifications",
      (alerts.messages && unread.size
        ? line(
            P([...unread][0]).name + " · New message",
            "chat:" + [...unread][0],
            "message-circle",
          )
        : "") +
        (alerts.matches ? line("Your matches", "matches", "heart") : "") +
        (alerts.likes
          ? line(received.length + " people like you", "likes", "heart")
          : "") +
        line("Notification preferences", "alerts", "settings"),
      true,
    );
  }
  if (
    k === "filters" &&
    matchMedia("(max-width:660px)").matches &&
    ["discover", "explore"].includes(screen)
  ) {
    returnTo = screen;
    dialog(
      "Discovery filters",
      form(
        "filters",
        filterFields(),
        "Apply filters",
        B("Reset filters", "clearfilter"),
      ),
    );
    modal.classList.add("sheetModal");
    return;
  }
  if (k === "interest") {
    filt.tag = filt.tag === val ? "Any" : val;
    render();
    return;
  }
  if (k === "filters") return openFilters();
  if (k === "tab" || k === "nearby") {
    filter = k === "nearby" ? 1 : i;
    query = "";
    passed = [];
    if (k === "nearby") go("explore");
    else render();
    return;
  }
  if (k === "clearfilter" || k === "revisit") return resetFilters();
  if (k === "search") {
    go("explore");
    setTimeout(() => $("#query")?.focus(), 70);
    return;
  }
  if (k === "view") return preview(i);
  if (k === "details")
    return dialog(
      P(i).name,
      previewInfo(i) + B("Back to profile", "view:" + i),
    );
  if (k === "chat" && val != null) {
    subject = i;
    unread.delete(i);
    notice = unread.size > 0;
    go("chat");
    return;
  }
  if (["like", "pass", "super"].includes(k)) return verdict(k, i);
  if (k === "attach") return $("#chatPhoto").click();
  if (k === "safety") {
    subject = i;
    dialog(
      P(i).name,
      line("Report", "report", "flag") +
        line("Block", "block:" + i, "ban") +
        (matches.includes(i)
          ? line("Unmatch", "unmatch:" + i, "heart-crack")
          : ""),
    );
    return;
  }
  if (k === "block" || k === "unmatch")
    return confirmAction(
      (k === "block" ? "Block " : "Unmatch ") + P(i).name + "?",
      k === "block"
        ? "This person won’t be able to find or message you."
        : "This will remove this match and conversation.",
      k === "block" ? "Block profile" : "Unmatch",
      "confirm-" + k + ":" + i,
    );
  if (k === "confirm-block" || k === "confirm-unmatch") {
    detach(i);
    if (k === "confirm-block") {
      blocked.push(i);
      go("blocked");
    } else {
      passed.push(i);
      go("matches");
    }
    return;
  }
  if (k === "unblock") {
    blocked = blocked.filter((j) => j !== i);
    render();
    flash("Profile unblocked");
    return;
  }
  if (k === "boost") {
    if (plan !== "Pro") go("plans");
    else {
      unlock = true;
      render();
      flash("Profile boost active in this demo");
    }
    return;
  }
  if (k === "cancelplan")
    return confirmAction(
      "Cancel membership?",
      "Switch to the free plan immediately in this demo.",
      "Switch to Free",
      "free",
    );
  if (k === "free") {
    bills.unshift({
      item: "VYBE " + plan,
      date: new Date().toLocaleDateString(),
      status: "Cancelled",
      total: 0,
    });
    plan = "Free";
    order = "Pro";
    unlock = false;
    go("membership");
    return;
  }
  if (k === "signout") {
    clearDemo();
    go("welcome");
    return;
  }
  if (routes.includes(k)) go(k);
}
function submit(e) {
  e.preventDefault();
  let f = e.target,
    s = f.id,
    data = new FormData(f),
    v = Object.fromEntries(data);
  for (let k of Object.keys(v))
    if (typeof v[k] === "string" && !["pass", "confirm"].includes(k))
      v[k] = v[k].trim();
  if (Object.keys(v).some((k) => !v[k] && !["details", "phone"].includes(k)))
    return issue(f, "Complete the required fields.");
  if (s === "contact") {
    const file = URL.createObjectURL(
      new Blob([v.topic + " • " + v.email + "\n\n" + v.message], {
        type: "text/plain",
      }),
    );
    const link = document.createElement("a");
    link.href = file;
    link.download = "vybe-request.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(file), 3000);
    return dialog(
      "Request saved",
      "<p>Your browser has the text file. No email was sent.</p>" +
        B("Done", "home", "btn primary"),
    );
  }
  if (s === "login") {
    if (!v.pass.trim()) return issue(f, "Use a sample password.");
    me.email = v.email;
    go("discover");
    return;
  }
  if (s === "signup" || s === "forgot") {
    if (s === "signup" && !v.pass.trim())
      return issue(f, "Use a sample password.");
    email = v.email;
    go(s === "signup" ? "verify" : "recovery");
    return;
  }
  if (s === "verify" || s === "recovery") {
    if (v.otp !== code)
      return issue(f, "This code didn’t match. Try the demo code shown above.");
    if (s === "verify") begin();
    else go("reset");
    return;
  }
  if (s === "reset") {
    if (v.pass !== v.confirm) return issue(f, "The passwords don’t match.");
    go("password-saved");
    return;
  }
  if (s === "edit" || s === "basics") {
    v.age = ageAt(v.birthday);
    if (!Number.isInteger(v.age) || v.age < 18 || v.age > 99)
      return issue(f, "VYBE is for adults aged 18 to 99.");
  }
  if (s === "range" && +v.low > +v.high)
    return issue(f, "Minimum age cannot exceed maximum age.");
  if (s === "interests" || s === "edit-interests") {
    v = { tags: data.getAll("tag") };
    if (v.tags.length < 3) return issue(f, "Select at least three interests.");
  }
  if (s === "photos" || s === "upload") {
    if (!photodraft.length) return issue(f, "Add at least one photo.");
    v = { pics: [...photodraft] };
  }
  if (setup.includes(s)) {
    Object.assign(draft, v);
    if (s === "range") {
      me = { ...draft };
      filt = { ...fresh(), ...v, who: me.who, goal: me.goal };
      go("ready");
    } else go(setup[setup.indexOf(s) + 1]);
    return;
  }
  if (["photos", "edit", "edit-interests", "prefs", "account"].includes(s)) {
    Object.assign(me, v);
    if (s === "prefs") {
      filt.who = v.who;
      filt.goal = v.goal;
    }
    go(["account", "prefs"].includes(s) ? "settings" : "saved");
    flash("Changes saved");
    return;
  }
  if (s === "filters") {
    if (+v.low > +v.high)
      return issue(f, "Minimum age must be below or equal to maximum age.");
    filter = filters.indexOf(v.sort);
    filt = { ...v, online: data.has("online") };
    query = "";
    passed = [];
    go(returnTo === "prefs" ? "discover" : returnTo);
    return;
  }
  if (s === "privacy" || s === "alerts") {
    let settings = s === "alerts" ? alerts : privacy;
    for (let k in settings) settings[k] = data.has("toggle-" + k);
    go("settings");
    flash("Preferences saved");
    return;
  }
  if (s === "report") {
    reports.push({ id: subject, ...v });
    go("reported");
    return;
  }
  if (s === "plans") {
    renew = v.period;
    if (v.plan === "Free") {
      if (plan === "Free") go("membership");
      else action("cancelplan");
      return;
    }
    order = v.plan;
    go("checkout");
    return;
  }
  if (s === "delete" && v.confirm === "DELETE") {
    clearDemo();
    go("deleted");
    return;
  }
  if (s === "checkout") {
    bills.unshift({
      item: "VYBE " + order + " · " + renew,
      date: new Date().toLocaleDateString(),
      total: total(),
      status: v.method.includes("0002") ? "Declined" : "Paid",
    });
    if (v.method.includes("0002")) go("payment-failed");
    else {
      period = renew;
      receipt = total();
      plan = order;
      go("paying");
    }
    return;
  }
  if (s === "chat") send({ text: v.text });
}
document.addEventListener("submit", submit);
document.addEventListener("click", (e) => {
  if (e.target === modal) {
    let b = modal.getBoundingClientRect();
    if (
      e.clientX < b.left ||
      e.clientX > b.right ||
      e.clientY < b.top ||
      e.clientY > b.bottom
    )
      close();
    return;
  }
  let target = e.target.closest("[data-a]");
  if (target) {
    action(target.dataset.a);
    return;
  }
  let c = e.target.closest("article.cover");
  if (c && !modal.open) preview(+c.dataset.person);
});
document.addEventListener("input", (e) => {
  if (e.target.id === "query") {
    query = e.target.value;
    $("#results").innerHTML = tiles(people(query).map((p) => p.id));
  }
  if (e.target.name === "period") {
    document
      .querySelectorAll("[data-price]")
      .forEach(
        (t) =>
          (t.textContent =
            "₹" +
            prices[t.dataset.price] * (e.target.value === "Annual" ? 10 : 1)),
      );
  }
});
document.addEventListener("change", async (e) => {
  let input = e.target;
  if (input.type !== "file") return;
  let from = screen;
  for (let f of input.files) {
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(f.type) ||
      f.size > 10485760
    ) {
      flash("Choose a JPEG, PNG or WebP under 10 MB.");
      continue;
    }
    let url = URL.createObjectURL(f),
      img = new Image();
    img.src = url;
    try {
      await img.decode();
    } catch {
      URL.revokeObjectURL(url);
      flash("This photo could not be opened.");
      continue;
    }
    if (from !== screen || (input.id === "chatPhoto" && !input.isConnected)) {
      URL.revokeObjectURL(url);
      return;
    }
    if (input.id === "chatPhoto") {
      send({ img: url });
      return;
    }
    if (photodraft.length === 6) {
      flash("You can add up to six photos.");
      URL.revokeObjectURL(url);
      break;
    }
    photodraft.push(url);
  }
  if (input.id === "photoPicker") photosRefresh();
});
let finger;
app.addEventListener(
  "touchstart",
  (e) => {
    let el = e.target.closest("article.cover");
    finger = el
      ? {
          id: +el.dataset.person,
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        }
      : null;
  },
  { passive: true },
);
app.addEventListener("touchend", (e) => {
  if (!finger) return;
  let dx = e.changedTouches[0].clientX - finger.x,
    dy = e.changedTouches[0].clientY - finger.y;
  if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy))
    verdict(dx > 0 ? "like" : "pass", finger.id);
  finger = null;
});
onhashchange = render;
render();
