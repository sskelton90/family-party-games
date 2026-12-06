// Unwrap It!: each player rips the paper off three presents of their own (five sheets each, a strip per tap).
// One present has pants, one has a lone sock whose partner turns up later, and one hides Doggy (a family toy),
// who jumps out to sit on the hills; the Robin swipes Doggy's Santa hat and gives it back. Finished players play with their toys, then everyone shows off their presents.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

const tapAll = async (phones) => { for (const p of phones) await tryTap(p.locator("#bigbtn")); };
const me = async (phone, p) => (await lastState(phone))?.players?.[p];

gameTest({
  season: "christmas", game: "unwrap", speed: 4,                           // fast-forward the surprises and the Robin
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
      () => tryTap(phones[0].locator("#bigbtn")), { timeout: 30_000 });
    await expect(tv.locator("#stage .space").first().locator(".gift.open")).toHaveCount(1);
    await expect(phones[0].locator("#bigface")).not.toHaveText("");    // the surprise shows on the phone

    let sawRobin = false, sawHatless = false;
    await until("everyone opens all their presents", async () => (await lastState(phones[0]))?.phase === "done",
      async () => {
        const st = await lastState(phones[0]);
        if (st?.robin === "away") { sawRobin = true; if (st.doggyHat === false) sawHatless = true; }
        await tapAll(phones);
      }, { timeout: 90_000 });
    expect(sawRobin, "the Robin took a hat").toBe(true);
    expect(sawHatless, "it was Doggy's hat").toBe(true);
    const s = await lastState(phones[0]);
    expect(s.players[0].haul).toHaveLength(3); expect(s.players[1].haul).toHaveLength(3);   // equal presents
    const all = [...s.players[0].haul, ...s.players[1].haul];
    expect(all).toContain("🩲");                                          // somebody got pants
    expect(all).toContain("🧦🧦");                                        // the lone sock found its partner
    expect(s.doggyHat).toBe(true);                                       // the stolen hat came back
    expect(s.doggy).toBe("here");                                        // Doggy came out of a present…
    await expect(tv.locator("#doggy")).toBeVisible();                    // …and joins the party
    await expect(tv.locator("#doggy img.on")).toHaveAttribute("data-pose", "jump");
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(2);          // everyone gets a prize
    await expect(tv.locator("#prizeRow .prize").first().locator(".gifts span")).toHaveCount(3);
  },
});

gameTest({
  season: "christmas", game: "unwrap", phones: 2, speed: 4,
  title: "christmas unwrap: a finished player plays with their toys, and the slow one catches up",
  async play({ tv, phones }) {
    await tap(phones[0].locator("#bigbtn"));
    await until("the round starts", async () => (await lastState(phones[0]))?.phase === "play");
    await until("player 1 opens everything", async () => (await me(phones[0], 0))?.stage === "done",
      () => tryTap(phones[0].locator("#bigbtn")), { timeout: 60_000 });
    expect((await lastState(phones[0])).phase).toBe("play");            // nobody's out: the round waits for player 2
    await expect(tv.locator("#stage .space.done .room span")).toHaveCount(3);   // the toys come out to play
    await tap(phones[0].locator("#bigbtn"));
    await expect(tv.locator("#stage .space.done .room span[class*='t-']")).toHaveCount(1);
    // player 2 is far behind, so each tap rips two strips
    await until("player 2 is ripping", async () => (await me(phones[0], 1))?.torn >= 2,
      () => tryTap(phones[1].locator("#bigbtn")));
    expect((await me(phones[0], 1)).torn % 2).toBe(0);
    await until("player 2 finishes", async () => (await lastState(phones[0]))?.phase === "done",
      () => tryTap(phones[1].locator("#bigbtn")), { timeout: 60_000 });
  },
});
