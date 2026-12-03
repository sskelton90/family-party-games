// Knock Knock Street: a phone starts, each player knocks on their own doors and gets sweets.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

gameTest({
  season: "halloween", game: "knock",
  async play({ tv, phones }) {
    await until("lobby", async () => (await lastState(phones[0]))?.phase === "lobby");
    await tap(phones[0].locator("#actBtn"));                       // "Let's go!"
    const sweets = async (i) => [...String((await lastState(phones[i]))?.buckets?.[i] || "").matchAll(/\p{Extended_Pictographic}/gu)].length;
    await until("both buckets get sweets", async () => (await sweets(0)) > 0 && (await sweets(1)) > 0, async () => {
      for (const p of phones) await tryTap(p.locator("#pdoors .pdoor:not(.open):not(.knocked)"));
    }, { every: 600, timeout: 40_000 });
    await expect(tv.locator("#buckets .n").first()).not.toHaveText("0");
  },
});
