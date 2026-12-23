// Candy Cane Crush: each player taps to stomp and crush four little candy canes
// of their own; every crushed cane fills in more of the shared giant cane. A toy's pants fly onto the
// giant cane's crook, Rudolph takes a hat and gives it back, then everyone gets a candy cane.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

// stomp like a child, but only while the round is on (a tap after it ends would start the next one)
const STOMP = { times: 3, phase: "play" };
const me = async (phone, p) => (await lastState(phone))?.players?.[p];
gameTest({
  season: "christmas", game: "crush", speed: 8,                         // fast-forward the flying pieces and the gags
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .space")).toHaveCount(2);            // each player has their own space…
    await expect(tv.locator("#stage .space").first().locator(".shelf .cane")).toHaveCount(4);   // …and four canes to crush
    await expect(tv.locator("#stage .giant .seg")).toHaveCount(24);       // one shared giant cane, still empty
    await expect(tv.locator("#stage .giant .seg.on")).toHaveCount(0);
    await tap(phones[0].locator("#bigbtn"));                             // a phone starts the round
    await until("the round starts", async () => (await lastState(phones[0]))?.phase === "play");
    await expect(phones[0].locator("#bigbtn")).toHaveClass(/stomp/);

    // each stomp cracks the cane on the TV, and the phone shows the same cracks
    await tap(phones[0].locator("#bigbtn"));
    await until("a stomp lands", async () => (await me(phones[0], 0))?.hits === 1);
    for (let k = 0; k < 3; k++) await tap(phones[0].locator("#bigbtn"));
    await until("the cane cracks", async () => (await me(phones[0], 0))?.hits >= 4);
    await expect(tv.locator("#stage .space").first().locator(".canewrap .crack.on")).not.toHaveCount(0);
    await expect(phones[0].locator("#bigbtn .crack.on")).not.toHaveCount(0);

    // crushing a cane fills in part of the giant cane
    await until("the first cane is crushed", async () => (await me(phones[0], 0))?.n >= 1,
      () => tryTap(phones[0].locator("#bigbtn"), STOMP));
    await expect(tv.locator("#stage .giant .seg.on")).not.toHaveCount(0);
    await expect(phones[0].locator("#haul .cane.got")).toHaveCount(1);

    const seen = new Set();
    await until("the giant cane is built", async () => ["built", "done"].includes((await lastState(phones[0]))?.phase),
      async () => {
        const s = await lastState(phones[0]);
        for (const k of ["pants", "hat"]) seen.add(`${k}:${s?.[k]}`);
        await Promise.all(phones.map((p) => tryTap(p.locator("#bigbtn"), STOMP)));
      }, { timeout: 60_000 });
    await expect(tv.locator("#stage .giant .seg.on")).toHaveCount(24);   // every stripe is in
    let s = await lastState(phones[0]);
    expect(s.players[0].n).toBe(4); expect(s.players[1].n).toBe(4);      // equal canes
    expect(s.team).toBe(8);
    expect(seen.has("pants:away"), "a toy's pants flew off").toBe(true);
    expect(s.pants).toBe("back");                                         // …and came back
    expect(seen.has("hat:away"), "Rudolph took a hat").toBe(true);
    expect(s.hat).toBe("back");                                           // …and gave it back
    expect(s.players[0].hat && s.players[1].hat && s.players[0].pants && s.players[1].pants).toBe(true);

    await until("the prizes", async () => (await lastState(phones[0]))?.phase === "done");
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(2);          // everyone gets a candy cane
    await expect(tv.locator("#prizeRow .prize .cane")).toHaveCount(2);
    // any phone can start the next round, with an empty giant cane
    await until("a new round starts", async () => (await lastState(phones[0]))?.phase === "play",
      () => tryTap(phones[1].locator("#bigbtn"), { phase: "done" }));     // taps are ignored until the prizes have been up a while
    s = await lastState(phones[0]);
    expect(s.team).toBe(0); expect(s.players[0].n).toBe(0);
    await expect(tv.locator("#stage .giant .seg.on")).toHaveCount(0);
    await expect(tv.locator("#prizes")).toBeHidden();
  },
});

gameTest({
  season: "christmas", game: "crush", speed: 8,
  title: "christmas crush: a finished player hops and sparkles, the slow one catches up, and mashing is capped",
  async play({ tv, phones }) {
    await tap(phones[0].locator("#bigbtn"));
    await until("the round starts", async () => (await lastState(phones[0]))?.phase === "play");
    // a burst of 20 taps at once only counts a few stomps: everyone has the same allowance
    await tryTap(phones[0].locator("#bigbtn"), { times: 20, phase: "play" });
    await until("the burst lands", async () => (await me(phones[0], 0))?.hits >= 1);
    expect((await me(phones[0], 0)).hits).toBeLessThanOrEqual(6);

    await until("player 1 crushes all four", async () => (await me(phones[0], 0))?.stage === "done",
      () => tryTap(phones[0].locator("#bigbtn"), STOMP), { timeout: 40_000 });
    expect((await lastState(phones[0])).phase).toBe("play");            // nobody's out: the round waits for player 2
    await expect(tv.locator("#stage .space.done")).toHaveCount(1);        // …and player 1 cheers meanwhile
    await expect(phones[0].locator("#padTitle")).toContainText("crushed them all");
    // player 2 is far behind, so each stomp counts twice
    await until("player 2 is stomping", async () => (await me(phones[0], 1))?.hits >= 2,
      () => tryTap(phones[1].locator("#bigbtn"), { phase: "play" }));
    expect((await me(phones[0], 1)).hits % 2).toBe(0);
    await until("player 2 finishes and the prizes come", async () => (await lastState(phones[0]))?.phase === "done",
      () => tryTap(phones[1].locator("#bigbtn"), STOMP), { timeout: 60_000 });
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(2);
  },
});
