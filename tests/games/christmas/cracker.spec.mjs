// Cracker Pull: pairs pull crackers together (a lone player pulls with the Robin), three crackers
// each, with a joke per bang, pants in one cracker and Rudolph swiping a hat, then everyone's toys.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

// everyone pulls at once, and only while the round is on (a tap after it ends would start the next one)
const tapAll = (phones) => Promise.all(phones.map((p) => tryTap(p.locator("#bigbtn"), { phase: "play" })));

gameTest({
  season: "christmas", game: "cracker", speed: 8,                          // fast-forward the bangs, jokes and Rudolph
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .pair")).toHaveCount(1);              // two players share one cracker
    await expect(tv.locator("#stage .end")).toHaveCount(2);               // …each at their own end
    await tap(phones[0].locator("#bigbtn"));                               // a phone starts the round
    await until("the round starts", async () => (await lastState(phones[0]))?.phase === "play");
    await until("the first cracker bangs", async () => (await lastState(phones[0]))?.lanes?.[0]?.stage === "bang",
      () => tapAll(phones));
    await expect(tv.locator("#stage .pair.bang")).toHaveCount(1);
    await expect(tv.locator("#stage .joke.on")).toHaveCount(1);           // a joke is shown (and read out)
    await until("a toy each from the first cracker", async () => {
      const s = await lastState(phones[0]); return s?.haul?.[0]?.length === 1 && s?.haul?.[1]?.length === 1;
    });
    await expect(phones[0].locator("#padCrown")).toHaveClass(/on/);       // the phone shows its paper hat…
    await expect(phones[0].locator("#haul span.got")).toHaveCount(1);     // …and its toy
    // Rudolph swipes a hat after the second cracker; tapping walks him back
    let sawThief = false;
    await until("everyone has three toys", async () => (await lastState(phones[0]))?.phase === "done",
      async () => { if ((await lastState(phones[0]))?.lanes?.[0]?.stage === "thief") sawThief = true; await tapAll(phones); },
      { timeout: 60_000 });
    expect(sawThief, "Rudolph took a hat").toBe(true);
    const s = await lastState(phones[0]);
    expect(s.haul[0]).toHaveLength(3); expect(s.haul[1]).toHaveLength(3);  // equal toys
    expect([...s.haul[0], ...s.haul[1]]).toContain("🩲");                  // one cracker had pants in it
    expect(s.hats.sort()).toEqual([0, 1]);                                 // the stolen hat came back
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(2);          // everyone gets a prize
    await expect(tv.locator("#prizeRow .prize").first().locator(".gift span")).toHaveCount(3);
  },
});

gameTest({
  season: "christmas", game: "cracker", phones: 3, speed: 8,
  title: "christmas cracker: 3 phones pull two crackers at once, the Robin helps the third player",
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .pair")).toHaveCount(2);              // nobody waits for a turn
    await expect(tv.locator("#stage .end.robin")).toHaveCount(1);         // the Robin holds the other end
    await tap(phones[2].locator("#bigbtn"));
    await until("the round starts", async () => (await lastState(phones[0]))?.phase === "play");
    // only the lone player taps: the Robin pulls too, so their cracker still bangs
    await until("the Robin's cracker bangs", async () => (await lastState(phones[2]))?.lanes?.[1]?.n >= 1,
      () => tryTap(phones[2].locator("#bigbtn"), { phase: "play" }), { timeout: 30_000 });
    await until("everyone has three toys", async () => (await lastState(phones[0]))?.phase === "done",
      () => tapAll(phones), { timeout: 60_000 });
    const s = await lastState(phones[0]);
    for (const p of [0, 1, 2]) expect(s.haul[p]).toHaveLength(3);
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(3);
  },
});
