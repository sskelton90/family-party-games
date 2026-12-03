// Runs the TV-speed check only for the pages a change touches, instead of every game.
//   npm run test:speed:changed                    compares with origin/main, plus uncommitted work
//   node tools/speed-changed.mjs --base <ref>     compares with another branch or commit (CI)
//   node tools/speed-changed.mjs --list           just prints what it would measure
// Which pages it measures:
//   <season>-game/<id>.html changed       that game, plus that season's games list
//   <season>-game/index.html changed      that season's games list
//   only the `games:` list in theme.js    that season's games list (a new game being added)
//   only speedTest(...) lines changed     those games (a new game's speed line)
//   <season>-game/theme.js or theme.css   every page of that season
//   shared/, the speed or test helpers,   everything
//   Playwright config, packages
//   anything else (docs, other tests)     nothing
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const base = opt("--base") || "origin/main";
const listOnly = args.includes("--list");

const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).split("\n").filter(Boolean);
// compare the working tree (committed and not) with where this branch left `base`
const from = git("merge-base", base, "HEAD")[0].trim();
const files = new Set([...git("diff", "--name-only", from), ...git("ls-files", "--others", "--exclude-standard")]);
// the lines a file gained or lost (a new file: all of it)
const changedLines = (f) => git("diff", "-U0", from, "--", f).filter((l) => /^[+-]/.test(l) && !/^(\+\+\+|---) /.test(l))
  .map((l) => l.slice(1).trim()).filter((l) => l && !l.startsWith("//"));

const SHARED = [/^shared\//, /^tests\/support\//, /^playwright\.config\./, /^package(-lock)?\.json$/, /^tools\/speed-changed\.mjs$/];
let all = false;
const pages = new Set();                                    // title patterns: "<season> <game>"
for (const f of files) {
  if (SHARED.some((re) => re.test(f))) { all = true; break; }
  let m;
  if ((m = f.match(/^([a-z]+)-game\/theme\.js$/))) {
    const lines = changedLines(f);
    if (lines.length && lines.every((l) => /^games:/.test(l))) pages.add(`${m[1]} menu`);
    else pages.add(`${m[1]} [a-z0-9-]+`);
  } else if ((m = f.match(/^([a-z]+)-game\/theme\.css$/))) {
    pages.add(`${m[1]} [a-z0-9-]+`);
  } else if (f === "tests/speed/tv-speed.spec.mjs") {
    for (const l of changedLines(f)) {
      const t = l.match(/^speedTest\(\{ season: "([a-z]+)", game: "([a-z0-9-]+)"/);
      if (t) pages.add(`${t[1]} ${t[2]}`);
      else if (!/^(\}|\)|for |await |before|drive|const foods)/.test(l)) { all = true; break; }   // helpers or imports
    }
  } else if ((m = f.match(/^([a-z]+)-game\/([a-z0-9-]+)\.html$/)) && existsSync(f)) {
    pages.add(`${m[1]} menu`);
    if (m[2] !== "index") pages.add(`${m[1]} ${m[2]}`);
  }
  if (all) break;
}

if (!all && !pages.size) { console.log(`TV speed: nothing to measure (no game pages changed since ${base}).`); process.exit(0); }
const what = all ? "every page (a shared file changed)" : [...pages].sort().join(", ").replace(/ \[a-z0-9-\]\+/g, " (every page)");
console.log(`TV speed: measuring ${what}`);
if (listOnly) process.exit(0);

// test titles read "<season> <game>: TV keeps…" (and --grep also sees the file path before them)
const grep = all ? [] : ["--grep", `(^| )(${[...pages].join("|")}): TV keeps`];
const run = spawnSync("npx", ["playwright", "test", "--project=tv-speed", "--workers=1", "--pass-with-no-tests", ...grep],
  { stdio: "inherit" });
process.exit(run.status ?? 1);
