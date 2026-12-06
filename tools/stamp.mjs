// Cache-busting: every local script/style link written as  src="file.js?v=…"  gets ?v= set to
// a short hash of that file, so phones and the TV fetch a fresh copy whenever it changes.
//   npm run stamp           rewrite the ?v= values in every page
//   npm run stamp -- --check  fail (exit 1) if any page is out of date or links a missing file (CI)
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP = new Set(["node_modules", "tests", "test-results", "playwright-report", ".git", ".github", "templates"]);
const check = process.argv.includes("--check");

function pages(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (SKIP.has(n)) return [];
    if (statSync(p).isDirectory()) return pages(p);
    return n.endsWith(".html") ? [p] : [];
  });
}
// scripts can name pictures too (shared/cast.js): "../shared/…webp?v=…", relative to a season folder
const scripts = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  if (SKIP.has(n) || n === "vendor") return [];
  if (statSync(p).isDirectory()) return scripts(p);
  return n.endsWith(".js") ? [p] : [];
});
const hash = (file) => createHash("sha1").update(readFileSync(file)).digest("hex").slice(0, 8);

let stale = 0, missing = 0;
// scripts first: their own hashes change when their pictures do
for (const file of scripts(ROOT)) {
  const js = readFileSync(file, "utf8");
  const out = js.replace(/"(\.\.\/[^":?#]+\.(?:webp|png|svg|jpg))\?v=([^"]*)"/g, (all, path, v) => {
    const pic = resolve(ROOT, "shared", path);
    if (!existsSync(pic)) { missing++; console.error(`${relative(ROOT, file)}: missing ${path}`); return all; }
    const h = hash(pic);
    if (h !== v) { stale++; if (check) console.error(`${relative(ROOT, file)}: ${path}?v=${v} should be ?v=${h}`); }
    return `"${path}?v=${h}"`;
  });
  if (!check && out !== js) { writeFileSync(file, out); console.log(`stamped ${relative(ROOT, file)}`); }
}
for (const page of pages(ROOT)) {
  const html = readFileSync(page, "utf8");
  const out = html.replace(/\b(src|href)="([^":?#]+)\?v=([^"]*)"/g, (all, attr, path, v) => {
    const file = resolve(dirname(page), path);
    if (!existsSync(file)) { missing++; console.error(`${relative(ROOT, page)}: missing ${path}`); return all; }
    const h = hash(file);
    if (h !== v) { stale++; if (check) console.error(`${relative(ROOT, page)}: ${path}?v=${v} should be ?v=${h}`); }
    return `${attr}="${path}?v=${h}"`;
  });
  if (!check && out !== html) { writeFileSync(page, out); console.log(`stamped ${relative(ROOT, page)}`); }
}
if (missing || (check && stale)) { console.error(check ? "Run: npm run stamp" : ""); process.exit(1); }
if (check) console.log("All ?v= stamps are up to date.");
