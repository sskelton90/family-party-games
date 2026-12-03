// Site-wide checks: redirects, the season switch, seasons never cross-connecting, the games lists.
import { test, expect, newPartyContext, openPhone, SEASONS } from "../support/party.mjs";

const HALLOWEEN = ["bubble", "pumpkin", "race", "knock", "potion", "peek", "monster", "count"];

test.describe("old links keep working", () => {
  for (const g of HALLOWEEN) {
    test(`/${g}.html?join= forwards to /halloween-game/ with the code`, async ({ page }) => {
      await page.goto(`/${g}.html?join=ABCD`);
      await expect(page).toHaveURL(new RegExp(`/halloween-game/${g}\\.html\\?join=ABCD$`));
    });
  }
  test("old games-list links (?tv=1, ?join=) go to the Halloween list", async ({ page }) => {
    await page.goto("/index.html?tv=1");
    await expect(page).toHaveURL(/\/halloween-game\/index\.html\?tv=1$/);
    await page.goto("/?join=WXYZ");
    await expect(page).toHaveURL(/\/halloween-game\/index\.html\?join=WXYZ$/);
  });
  test("/halloween-game/ is the Halloween list", async ({ page }) => {
    await page.goto("/halloween-game/");
    await expect(page.locator("h1")).toHaveText("Halloween Party Games");
  });
});

test.describe("the root goes to the current season", () => {
  for (const [day, season] of [["2026-10-15", "halloween"], ["2026-11-19", "halloween"], ["2026-11-20", "christmas"],
                               ["2026-12-25", "christmas"], ["2027-03-01", "christmas"], ["2027-10-01", "halloween"]]) {
    test(`${day} -> ${season}`, async ({ page }) => {
      await page.clock.setFixedTime(new Date(`${day}T12:00:00`));
      await page.goto("/");
      await expect(page).toHaveURL(new RegExp(`/${season}-game/index\\.html$`));
    });
  }
  test("?season= picks one by hand", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-12-02T12:00:00"));
    await page.goto("/?season=halloween");
    await expect(page).toHaveURL(/\/halloween-game\/index\.html$/);
  });
});

test.describe("Christmas games list", () => {
  test("shows the Christmas look and its games", async ({ page }) => {
    const errors = []; page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/christmas-game/");
    await expect(page.locator("h1")).toHaveText("Christmas Party Games");
    await expect(page.locator(".kit-snow")).toBeVisible();
    await expect(page.locator('.game[data-game="cracker"]')).toBeVisible();
    await expect(page.locator("#soon")).toHaveCount(0);          // "coming soon" goes once there are games
    await expect(page.locator("#otherSeason")).toHaveAttribute("href", "../halloween-game/");
    expect(await page.evaluate(() => [window.SEASON.prefix, typeof KIT, typeof Net])).toEqual(["familyxmas", "undefined", "object"]);
    expect(errors).toEqual([]);
  });
});

test("Christmas and Halloween can't cross-connect", async ({ browser }) => {
  const ctx = await newPartyContext(browser);
  try {
    // a Christmas TV on its games list, hosting code ABCD
    const tv = await ctx.newPage();
    await tv.addInitScript(() => sessionStorage.setItem("familyxmas-tv-code", "ABCD"));
    await tv.goto(SEASONS.christmas.base + "index.html");
    await expect(tv.locator("#joinCard .jc-code")).toHaveText("ABCD");
    // a Christmas phone joins it…
    await openPhone(ctx, "christmas", "menu", "ABCD", 0);
    await expect(tv.locator("#jcCount")).toHaveText("1 phone joined");
    // …but a Halloween phone with the same code finds nothing
    const lost = await ctx.newPage();
    await lost.goto(SEASONS.halloween.base + "index.html?join=ABCD");
    await expect(lost.locator("#statusText")).toHaveText("Looking for the TV…");
    await lost.waitForTimeout(3000);
    await expect(lost.locator("#dot")).not.toHaveClass(/ok/);
    await expect(tv.locator("#jcCount")).toHaveText("1 phone joined");
  } finally { await ctx.close(); }
});

// One test per game, so they run side by side: a phone picks the game from the list, everyone
// follows, then the other phone's 🎮 takes everyone back to the list.
for (const [k, g] of HALLOWEEN.entries()) {
  test(`menu tour: phones pick Halloween ${g} from the list and everyone follows there and back`, async ({ browser }) => {
    const ctx = await newPartyContext(browser);
    try {
      const tv = await ctx.newPage();
      await tv.addInitScript(() => { if (!sessionStorage.getItem("familyparty-tv-code")) sessionStorage.setItem("familyparty-tv-code", "MENU"); });
      await tv.goto(SEASONS.halloween.base + "index.html");
      await expect(tv.locator("#joinCard .jc-code")).toHaveText("MENU");
      const phones = [await openPhone(ctx, "halloween", "menu", "MENU", 0), await openPhone(ctx, "halloween", "menu", "MENU", 1)];
      await phones[k % 2].locator(`.game[data-game="${g}"]`).click();               // a child picks the game
      await expect(tv).toHaveURL(new RegExp(`/${g}\\.html\\?tv=1$`));
      for (const p of phones) await expect(p).toHaveURL(new RegExp(`/${g}\\.html\\?join=MENU$`));
      for (const p of phones) await expect(p.locator("#dot")).toHaveClass(/ok/, { timeout: 15_000 });
      await phones[(k + 1) % 2].locator("#gamesBtn").click();                         // and back to the list
      await expect(tv).toHaveURL(/\/index\.html\?tv=1$/);
      for (const p of phones) await expect(p).toHaveURL(/\/index\.html\?join=MENU$/);
      for (const p of phones) await expect(p.locator("#dot")).toHaveClass(/ok/, { timeout: 15_000 });
    } finally { await ctx.close(); }
  });
}
