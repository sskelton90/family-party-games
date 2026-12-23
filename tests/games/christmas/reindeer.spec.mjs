// Reindeer Race: a phone starts the race, both reindeer hop to the finish, Rudolph swipes a Santa hat and
// gives it back at the finish line, the pants blow off the washing line and come back, and everyone wins a prize.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

gameTest({
  season: "christmas", game: "reindeer", speed: 8,                    // fast-forward the countdown and the gags
  async play({ tv, phones }) {
    await expect(tv.locator("#track .lane")).toHaveCount(2);           // two racers, no snail
    await tap(phones[0].locator("#bigbtn"));                           // "Tap to start!"
    await until("race begins", async () => (await lastState(phones[0]))?.phase === "race");
    // both reindeer hop to the finish at once (taps closer than 230 ms don't count, so pace them),
    // and only during the race: a tap after the finish would start the next one
    const seen = new Set();
    await until("everyone finishes", async () => (await lastState(phones[0]))?.phase === "done",
      async () => {
        const s = await lastState(phones[0]);
        for (const k of ["hat", "pants"]) seen.add(`${k}:${s?.[k]}`);
        if (s?.hat === "away") await expect(phones[s.victim].locator("#padTitle")).toContainText("Rudolph");
        await Promise.all(phones.map((p) => tryTap(p.locator("#bigbtn"), { phase: "race" })));
      }, { every: 260, timeout: 45_000 });
    const st = await lastState(phones[1]);
    expect(st.places[0]).toBeGreaterThan(0);
    expect(st.places[1]).toBeGreaterThan(0);
    expect(seen.has("hat:away"), "Rudolph took a hat").toBe(true);
    expect(st.hat).toBe("back");                                       // …and gave it back
    expect(st.hats[0] && st.hats[1]).toBe(true);
    expect(seen.has("pants:gone"), "the pants blew away").toBe(true);
    expect(st.pants).toBe("back");                                     // …and came back
    await expect(tv.locator("#prizes")).toBeVisible();
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(2);       // everyone wins a prize
    // any phone starts the next race, somewhere new
    await until("a new race starts", async () => (await lastState(phones[0]))?.round === 2,
      () => tryTap(phones[1].locator("#bigbtn"), { phase: "done" }));     // taps are ignored until the prizes have been up a while
    await expect(tv.locator("#prizes")).toBeHidden();
    const again = await lastState(phones[0]);
    expect(again.places[0]).toBe(0); expect(again.hat).toBe("");
  },
});

gameTest({
  season: "christmas", game: "reindeer", phones: 1, speed: 8,
  title: "christmas reindeer: a lone racer races the snail, and still gets a prize without tapping",
  async play({ tv, phones }) {
    await expect(tv.locator("#track .lane")).toHaveCount(2);           // the snail joins a lone racer
    await expect(tv.locator("#track .lane.snail")).toHaveCount(1);
    await tap(phones[0].locator("#bigbtn"));
    await until("race begins", async () => (await lastState(phones[0]))?.phase === "race");
    await until("the prizes come anyway", async () => (await lastState(phones[0]))?.phase === "done", null, { timeout: 30_000 });
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(2);
    expect((await lastState(phones[0])).places.snail).toBeUndefined();
  },
});
