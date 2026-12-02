// Count the Cats: each phone picks Little, counts the cats in its own lane on the TV and gets a star.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

gameTest({
  season: "halloween", game: "count",
  async play({ tv, phones }) {
    for (const p of phones) await p.locator("#lvl-little").click();
    const stars = async (i) => Number((await lastState(phones[0]))?.players?.[i]?.stars) || 0;
    await until("both players earn a star", async () => (await stars(0)) > 0 && (await stars(1)) > 0, async () => {
      for (const [i, p] of phones.entries()) {
        const n = await tv.locator("#lanes .lane").nth(i).locator(".critter").count();   // Little level: only cats
        const b = p.locator("#answers button", { hasText: new RegExp(`^${n}`) });
        if (n) await tryTap(b);
      }
    }, { every: 1000, timeout: 45_000 });
    await expect(phones[0].locator("#starN")).not.toHaveText("0");
  },
});
