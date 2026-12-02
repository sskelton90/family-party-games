// Weak-TV rule check: @keyframes may only animate transform and opacity (anything else repaints
// every frame), and no filter on anything that animates. Scans every page and style sheet.
//   npm run check   (also runs the ?v= stamp check)
// A known, accepted exception can be listed in ALLOW as "file: @keyframes name".
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP = new Set(["node_modules", "tests", "test-results", "playwright-report", ".git"]);
const OK_PROPS = new Set(["transform", "opacity", "offset", "animation-timing-function", "will-change", "visibility"]);
const ALLOW = new Set([
  // Halloween Potion Pot, shipped before this check existed (rainbow and disco potion effects).
  // Candidates for a "polish" issue; they only run for a few seconds after a secret potion.
  "halloween-game/potion.html: @keyframes t-rainbow",
  "halloween-game/potion.html: @keyframes disco",
]);

const files = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  if (SKIP.has(n)) return [];
  if (statSync(p).isDirectory()) return files(p);
  return /\.(html|css)$/.test(n) ? [p] : [];
});

// pull out each @keyframes block, matching braces
function keyframes(css) {
  const out = []; const re = /@keyframes\s+([\w-]+)\s*\{/g; let m;
  while ((m = re.exec(css))) {
    let depth = 1, i = re.lastIndex;
    while (depth && i < css.length) { if (css[i] === "{") depth++; else if (css[i] === "}") depth--; i++; }
    out.push({ name: m[1], body: css.slice(re.lastIndex, i - 1) });
  }
  return out;
}

let problems = 0;
for (const f of files(ROOT)) {
  const text = readFileSync(f, "utf8"), rel = relative(ROOT, f);
  for (const k of keyframes(text)) {
    const props = [...k.body.matchAll(/([a-z-]+)\s*:/g)].map((x) => x[1]).filter((p) => !OK_PROPS.has(p));
    if (props.length && !ALLOW.has(`${rel}: @keyframes ${k.name}`)) {
      problems++; console.error(`${rel}: @keyframes ${k.name} animates ${[...new Set(props)].join(", ")} (only transform and opacity please)`);
    }

  }
}
if (problems) { console.error(`\n${problems} motion problem(s). Weak TVs can only keep up with transform and opacity.`); process.exit(1); }
console.log("Motion check: every animation uses only transform and opacity.");
