// Spooky Derby: a phone starts the race, both phones tap to the finish, everyone gets a prize.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

gameTest({
  season: "halloween", game: "race",
  async play({ tv, phones }) {
    await expect(tv.locator("#track .lane")).toHaveCount(2);           // two racers, no snail
    await tap(phones[0].locator("#bigbtn"));                     // "Tap to start!"
    await until("race begins", async () => (await lastState(phones[0]))?.phase === "race");
    // both racers hop to the finish at once (taps closer than 230 ms don't count, so pace them),
    // and only during the race: a tap after the finish would start the next one
    await until("everyone finishes", async () => (await lastState(phones[0]))?.phase === "done",
      () => Promise.all(phones.map((p) => tryTap(p.locator("#bigbtn"), { phase: "race" }))), { every: 260, timeout: 45_000 });
    await expect(tv.locator("#prizes")).toBeVisible();
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(2);         // everyone wins a prize
    const st = await lastState(phones[1]);
    expect(st.places[0]).toBeGreaterThan(0);
    expect(st.places[1]).toBeGreaterThan(0);
  },
});
