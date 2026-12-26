// Unwrap It!: each player rips the paper off three presents of their own (five sheets each, a strip per tap).
// One present has pants, one has a lone sock whose partner turns up later, and the Robin swipes a Santa hat
// and gives it back. Finished players play with their toys, then everyone shows off their presents.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

// mash, like a child, but only while the round is on (a tap after it ends would start the next one)
const RIP = { times: 3, phase: "play" };
const tapAll = (phones) => Promise.all(phones.map((p) => tryTap(p.locator("#bigbtn"), RIP)));
const me = async (phone, p) => (await lastState(phone))?.players?.[p];

gameTest({
  season: "christmas", game: "unwrap", speed: 8,                           // fast-forward the surprises and the Robin
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .space")).toHaveCount(2);            // each player has their own space…
    await expect(tv.locator("#stage .shelf").first().locator("span")).toHaveCount(3);   // …and three presents
    await tap(phones[0].locator("#bigbtn"));                             // a phone starts the round
    await until("the round starts", async () => (await lastState(phones[0]))?.phase === "play");
    expect((await me(phones[0], 0)).stage).toBe("wrap");

    // each tap rips one strip off the TV's present
    await tap(phones[0].locator("#bigbtn"));
    await until("a strip is ripped", async () => (await me(phones[0], 0))?.torn === 1);
    await expect(tv.locator("#stage .space").first().locator(".strip:not([hidden])")).toHaveCount(3);
    await expect(phones[0].locator("#bigbtn .strip:not([hidden])")).toHaveCount(3);   // the phone shows it too

    // keep ripping until the first present opens
    await until("the first present opens", async () => (await me(phones[0], 0))?.stage === "open",
      () => tryTap(phones[0].locator("#bigbtn"), RIP), { timeout: 30_000 });
    await expect(tv.locator("#stage .space").first().locator(".gift.open")).toHaveCount(1);
    await expect(phones[0].locator("#bigface")).not.toHaveText("");    // the surprise shows on the phone

    let sawRobin = false;
    await until("everyone opens all their presents", async () => (await lastState(phones[0]))?.phase === "done",
      async () => { if ((await lastState(phones[0]))?.robin === "away") sawRobin = true; await tapAll(phones); },
      { timeout: 90_000 });
    expect(sawRobin, "the Robin took a hat").toBe(true);
    const s = await lastState(phones[0]);
    expect(s.players[0].haul).toHaveLength(3); expect(s.players[1].haul).toHaveLength(3);   // equal presents
    const all = [...s.players[0].haul, ...s.players[1].haul];
    expect(all).toContain("🩲");                                          // somebody got pants
    expect(all).toContain("🧦🧦");                                        // the lone sock found its partner
    expect(s.players[0].hat && s.players[1].hat).toBe(true);             // the stolen hat came back
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(2);          // everyone gets a prize
    await expect(tv.locator("#prizeRow .prize").first().locator(".gifts > span")).toHaveCount(3);   // > : a sock is a span inside the span
  },
});

gameTest({
  season: "christmas", game: "unwrap", phones: 2, speed: 8,
  title: "christmas unwrap: a finished player plays with their toys, and the slow one catches up",
  async play({ tv, phones }) {
    await tap(phones[0].locator("#bigbtn"));
    await until("the round starts", async () => (await lastState(phones[0]))?.phase === "play");
    await until("player 1 opens everything", async () => (await me(phones[0], 0))?.stage === "done",
      () => tryTap(phones[0].locator("#bigbtn"), RIP), { timeout: 60_000 });
    expect((await lastState(phones[0])).phase).toBe("play");            // nobody's out: the round waits for player 2
    await expect(tv.locator("#stage .space.done .room span")).toHaveCount(3);   // the toys come out to play
    await tap(phones[0].locator("#bigbtn"));
    // at least one: mashed taps still on their way when the last present opened play with a toy too
    await expect(tv.locator("#stage .space.done .room span[class*='t-']")).not.toHaveCount(0);
    // player 2 is far behind, so each tap rips two strips
    await until("player 2 is ripping", async () => (await me(phones[0], 1))?.torn >= 2,
      () => tryTap(phones[1].locator("#bigbtn"), { phase: "play" }));
    expect((await me(phones[0], 1)).torn % 2).toBe(0);
    await until("player 2 finishes", async () => (await lastState(phones[0]))?.phase === "done",
      () => tryTap(phones[1].locator("#bigbtn"), RIP), { timeout: 60_000 });
  },
});
