// Feed the Monster: each phone throws food and the monster on the TV eats it.
import { gameTest, expect, lastState, until, tap } from "../../support/party.mjs";

gameTest({
  season: "halloween", game: "monster",
  async play({ tv, phones }) {
    await tap(phones[0].locator("#food-banana"));
    await tap(phones[1].locator("#food-strawberry"));
    await until("the monster eats both", async () => (await tv.evaluate(() => window.__fakePeer.sent("state").at(-1)?.tummy)) >= 2, null, { timeout: 30_000 });
    const st = await lastState(phones[1]);
    expect(st.players[0].waiting).toBeFalsy();
    expect(st.players[1].waiting).toBeFalsy();
  },
});
