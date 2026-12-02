// Starts a new game from templates/: the page, its test, its speed check, and its place in the season.
//   npm run new-game -- christmas cracker "Cracker Pull" "🎉🎩🃏" "Pull a cracker together. BANG!"
// Creates   <season>-game/<id>.html, tests/games/<season>/<id>.spec.mjs
// Edits     <season>-game/theme.js (SEASON.games), <season>-game/index.html (a card),
//           tests/speed/tv-speed.spec.mjs (a speed check), then stamps ?v= hashes.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const [season, id, title, faces = "⭐", what = ""] = process.argv.slice(2);
const SEASONS = {
  halloween: { name: "Halloween", font: "https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&family=Griffy&display=swap",
    backdrop: '<div class="sky"></div>\n<div class="kit-stars" aria-hidden="true"><i></i><i></i></div>\n<div class="kit-land" aria-hidden="true"></div>\n<div class="kit-fog" aria-hidden="true"><i></i><i></i></div>\n<div class="moon" aria-hidden="true"><i></i></div>' },
  christmas: { name: "Christmas", font: "https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&family=Mountains+of+Christmas:wght@700&display=swap",
    backdrop: '<div class="sky"></div>\n<div class="kit-stars" aria-hidden="true"><i></i><i></i></div>\n<div class="kit-land" aria-hidden="true"></div>\n<div class="kit-snow" aria-hidden="true"><i></i><i></i></div>\n<div class="moon" aria-hidden="true"><i></i></div>' },
};
const S = SEASONS[season];
if (!S || !/^[a-z]+$/.test(id || "") || !title) {
  console.error('Usage: npm run new-game -- <halloween|christmas> <id: lowercase letters> "<Title>" ["<faces>"] ["<one line>"]'); process.exit(1);
}
const dir = resolve(ROOT, `${season}-game`), page = resolve(dir, `${id}.html`);
if (existsSync(page)) { console.error(`${season}-game/${id}.html already exists`); process.exit(1); }
const fill = (t) => t.replaceAll("{{SEASON}}", season).replaceAll("{{SEASON_NAME}}", S.name).replaceAll("{{ID}}", id)
  .replaceAll("{{TITLE}}", title).replaceAll("{{FONTS}}", S.font).replaceAll("{{BACKDROP}}", S.backdrop);

writeFileSync(page, fill(readFileSync(resolve(ROOT, "templates/game.html"), "utf8")));
mkdirSync(resolve(ROOT, `tests/games/${season}`), { recursive: true });
writeFileSync(resolve(ROOT, `tests/games/${season}/${id}.spec.mjs`), fill(readFileSync(resolve(ROOT, "templates/game.spec.mjs"), "utf8")));

// the season's game list (net.js only lets the TV and phones go to games listed here)
const themeFile = resolve(dir, "theme.js"); let theme = readFileSync(themeFile, "utf8");
theme = theme.replace(/games: \[([^\]]*)\]/, (all, list) => {
  const ids = list.split(",").map((s) => s.trim()).filter(Boolean);
  ids.push(`"${id}"`); return `games: [${ids.join(", ")}]`;
});
writeFileSync(themeFile, theme);

// a card on the games list
const listFile = resolve(dir, "index.html"); let list = readFileSync(listFile, "utf8");
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const card = `    <a class="game" href="${id}.html" data-game="${id}"><span class="faces">${esc(faces)}</span><span class="name">${esc(title)}</span><span class="what">${esc(what)}</span></a>\n`;
const anchor = list.indexOf('    <div class="game soon"') >= 0 ? '    <div class="game soon"' : "  </div>\n  <div class=\"status\"";
list = list.replace(anchor, card + anchor);
writeFileSync(listFile, list);

// a TV-speed check
const speedFile = resolve(ROOT, "tests/speed/tv-speed.spec.mjs");
writeFileSync(speedFile, readFileSync(speedFile, "utf8").trimEnd() +
  `\nspeedTest({ season: "${season}", game: "${id}", drive: tapAll("#bigbtn") });   // TODO: drive the busiest moment\n`);

execFileSync(process.execPath, [resolve(ROOT, "tools/stamp.mjs")], { stdio: "inherit" });
console.log(`\nCreated ${season}-game/${id}.html and tests/games/${season}/${id}.spec.mjs.
Next: build the game (see CLAUDE.md), run  npm test -- ${id}  and  npm run test:speed -- ${id}`);
