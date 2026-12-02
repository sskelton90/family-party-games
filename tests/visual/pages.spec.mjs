// Look-alike check for every page: home, TV and phone screens at TV and phone sizes.
// Not run in CI (fonts differ between machines). Use it around big refactors:
//   npm run test:visual -- --update-snapshots   (before the change: record)
//   npm run test:visual                         (after the change: compare)
import { test, expect } from "@playwright/test";
import { SEASONS, TV_SIZE, PHONE_SIZE, newPartyContext } from "../support/party.mjs";

const season = process.env.VISUAL_SEASON || "halloween";
const GAMES = (process.env.VISUAL_GAMES || "bubble,pumpkin,race,knock,potion,peek,monster,count").split(",");
const base = SEASONS[season].base;
const shots = [
  ["menu-tv", "index.html", TV_SIZE],
  ["menu-phone", "index.html", PHONE_SIZE],
  ...GAMES.flatMap((g) => [
    [`${g}-home-tv`, `${g}.html`, TV_SIZE],
    [`${g}-home-phone`, `${g}.html`, PHONE_SIZE],
    [`${g}-tv`, `${g}.html?tv=1`, TV_SIZE],
    [`${g}-phone`, `${g}.html?join=ZZZZ`, PHONE_SIZE],
  ]),
];

for (const [name, path, size] of shots) {
  test(`${season} ${name}`, async ({ browser }) => {
    const ctx = await newPartyContext(browser);
    const page = await ctx.newPage();
    await page.setViewportSize(size);
    await page.goto(base + path);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(700);
    await expect(page).toHaveScreenshot(`${season}-${name}.png`, {
      animations: "disabled", maxDiffPixelRatio: 0.01,
      mask: [page.locator("#joinCard, #pool, .status, #statusText, canvas")],
    });
    await ctx.close();
  });
}
