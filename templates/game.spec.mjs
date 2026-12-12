// {{TITLE}}: what a short game looks like with a TV and two phones.
// Replace the steps with this game's own: tap the phone buttons a child would tap, then check
// the TV reacted (its {t:"state"} broadcasts, or what's on the TV screen).
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

gameTest({
  season: "{{SEASON}}", game: "{{ID}}",
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .space")).toHaveCount(2);            // each player has their own space
    await tap(phones[0].locator("#bigbtn"));                             // a phone starts the round
    await until("the round starts", async () => (await lastState(phones[0]))?.phase === "play");
    // everyone taps at once, and only while the round is on: a tap just after the end would start the next round
    await until("everyone fills their jar", async () => (await lastState(phones[0]))?.phase === "done",
      () => Promise.all(phones.map((p) => tryTap(p.locator("#bigbtn"), { phase: "play" }))), { timeout: 30_000 });
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(2);          // everyone gets a prize
  },
});
