// Bubble Pop: after the TV countdown, each phone's big button pops that player's bubbles.
import { gameTest, expect, until, tap, tryTap } from "../../support/party.mjs";

gameTest({
  season: "halloween", game: "bubble",
  async play({ tv, phones }) {
    const chip = (i) => tv.locator("#scores .score").nth(i);
    await expect(chip(0)).toHaveClass(/\bon\b/);                    // both players lit up on the TV
    await expect(chip(1)).toHaveClass(/\bon\b/);
    await expect(tv.locator("#countdown")).toBeHidden({ timeout: 8_000 });
    await until("both players pop bubbles", async () =>
      Number(await chip(0).locator(".n").textContent()) >= 3 && Number(await chip(1).locator(".n").textContent()) >= 3,
      async () => { for (const p of phones) await tryTap(p.locator("#bigbtn")); });
    await expect(phones[0].locator("#count")).not.toHaveText("0");
  },
});
