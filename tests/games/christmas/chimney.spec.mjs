// Special Delivery: each player flies their own sleigh along their own street of three houses and taps
// to drop a present when the sleigh is over a chimney. Misses bounce back into the sack; nobody gets
// stuck. Three streets, Grandpa's pants, the Robin's hat, then a team count and a present for everyone.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

const mine = async (phone, i) => (await lastState(phone))?.players?.[i] || {};
// player i drops a present if their chimney glows on this phone right now: the look and the tap in one step,
// because a separate look and tap took two round trips and often missed the window
const dropOnGlow = (phone, i) => tryTap(phone.locator("#bigbtn"), { phase: "play", glow: i });

gameTest({
  season: "christmas", game: "chimney", speed: 5,                        // fast-forward the flights and the gags
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .lane")).toHaveCount(2);             // each player has their own street
    await expect(tv.locator("#stage .lane").first().locator(".house")).toHaveCount(3);
    await expect(tv.locator("#stage .lane").first().locator(".got span")).toHaveCount(9);   // nine presents each
    await tap(phones[0].locator("#bigbtn"));                             // a phone starts the round
    await until("the round starts", async () => (await lastState(phones[0]))?.phase === "play");

    // tapping too early is a joke, not a loss: the present bounces back and nothing is used up
    await tap(phones[0].locator("#bigbtn"));
    await until("the early tap misses", async () => (await mine(phones[0], 0)).misses >= 1);
    expect((await mine(phones[0], 0)).given).toBe(0);
    await expect(tv.locator("#stage .lane").first().locator(".house.lit")).toHaveCount(0);

    // tapping while the chimney glows drops the present down it
    await until("the first chimney glows", async () => (await mine(phones[0], 0)).glow, null, { every: 40 });
    await expect(phones[0].locator("#bigbtn")).toHaveClass(/glow/);      // the phone shows it too
    await tap(phones[0].locator("#bigbtn"));
    await until("a present goes down the chimney", async () => (await mine(phones[0], 0)).hits === 1);
    await expect(tv.locator("#stage .lane").first().locator(".house.lit")).toHaveCount(1);

    const seen = new Set();
    await until("every street is delivered", async () => (await lastState(phones[0]))?.phase === "done",
      async () => {
        const s = await lastState(phones[0]);
        for (const k of ["phase", "pants", "hat"]) seen.add(`${k}:${s?.[k]}`);
        await Promise.all(phones.map((p, i) => dropOnGlow(p, i)));
      }, { timeout: 120_000, every: 30 });
    const s = await lastState(phones[0]);
    expect(s.players[0].given).toBe(9); expect(s.players[1].given).toBe(9);   // equal presents
    expect(s.team).toBe(18);
    expect(s.players[0].hits + s.players[1].hits).toBeGreaterThan(2);    // timed taps really deliver
    expect(seen.has("phase:street"), "on to the next street").toBe(true);
    expect(seen.has("phase:count"), "we counted them all").toBe(true);
    expect(seen.has("pants:asked"), "Grandpa wished for his pants").toBe(true);
    expect(s.pants).toBe("found");                                        // …and got them
    expect(seen.has("hat:away"), "the Robin took a hat").toBe(true);
    expect(s.hat).toBe("back");                                           // …and gave it back
    await expect(tv.locator("#prizeTotal")).toHaveText("18");
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(2);          // everyone gets a present
    // any phone can start the next game, on new streets
    await until("a new game starts", async () => (await lastState(phones[0]))?.phase === "play",
      () => tryTap(phones[1].locator("#bigbtn"), { phase: "done" }));     // taps are ignored until the prizes have been up a while
    const again = await lastState(phones[0]);
    expect(again.team).toBe(0); expect(again.place).not.toBe(s.place);
    await expect(tv.locator("#prizes")).toBeHidden();
  },
});

gameTest({
  season: "christmas", game: "chimney", latency: 150,
  title: "christmas chimney: a tap on the glow still counts when the phone lags",
  async play({ tv, phones }) {
    await tap(phones[0].locator("#bigbtn"));
    await until("the round starts", async () => (await lastState(phones[0]))?.phase === "play");
    await until("the first chimney glows", async () => (await mine(phones[0], 0)).glow, null, { every: 40 });
    await tap(phones[0].locator("#bigbtn"));                             // 150 ms there, 150 ms back
    await until("it goes down the chimney", async () => (await mine(phones[0], 0)).hits === 1);
    expect((await mine(phones[0], 0)).misses).toBe(0);
  },
});

gameTest({
  season: "christmas", game: "chimney", phones: 1, speed: 16,
  title: "christmas chimney: a player who never taps still delivers everything and gets a present",
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .lane")).toHaveCount(1);
    await tap(phones[0].locator("#bigbtn"));
    await until("the round starts", async () => (await lastState(phones[0]))?.phase === "play");
    // no taps at all: the sleigh comes round, slower, until the residents reach up and catch them
    await until("every street is delivered", async () => (await lastState(phones[0]))?.phase === "done", null, { timeout: 120_000 });
    const s = await lastState(phones[0]);
    expect(s.players[0].given).toBe(9);
    expect(s.hat).toBe("back");
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(1);
  },
});
