import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
const read = (name) => readFileSync(name, "utf8");
const mime = {
  webp: "image/webp",
  jpg: "image/jpeg",
  woff2: "font/woff2",
  png: "image/png",
};
const embed = (name) =>
  "data:" +
  mime[name.split(".").pop()] +
  ";base64," +
  readFileSync(name).toString("base64");
const pack = (s) => s.replace(/assets\/[\w-]+\.(?:jpg|woff2|png)/g, embed);
const mascots = Object.fromEntries(
  readdirSync("assets/mascots")
    .filter((f) => f.endsWith(".webp"))
    .map((f) => [f.split(".")[0], embed("assets/mascots/" + f)]),
);
const scripts =
  pack(read("assets.js")) +
  "\nconst sprites=" +
  JSON.stringify(mascots) +
  ";\n" +
  read("app.js").replace("assets/mascots/${name}.webp", "${sprites[name]}");
const html = read("index.html")
  .replace(
    /<link rel="stylesheet" href="([^"]+)"\s*\/?>/g,
    (_, f) => "<style>" + pack(read(f)) + "</style>",
  )
  .replace('<script src="assets.js"></script>', "")
  .replace(
    '<script src="app.js"></script>',
    () => "<script>" + scripts + "</script>",
  );
if (!scripts.includes("${sprites[name]}") || html.includes('src="app.js"'))
  throw Error("Bundle check failed");
mkdirSync("release", { recursive: true });
writeFileSync(
  "release/VYBE.html",
  html + "\n<!--" + read("assets/LICENSES.txt") + "-->",
);
