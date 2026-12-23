// Sleigh Ride: each player flies their own sleigh in their own strip of sky, catching presents and
// dropping them down chimneys into one team sack. Santa's pants blow off a washing line and come back,
// and the Robin swipes Santa's hat, everyone catches it, and the Robin gives it back.
import { gameTest, expect, lastState, until, tryTap, tap } from "../../support/party.mjs";

const press = (loc, type) => loc.dispatchEvent(type, { isPrimary: true, button: 0, pointerType: "touch", pointerId: 7 }, { timeout: 1_000 }).catch(() => {});
const sleighY = (tv, n) => tv.locator("#stage .lane").nth(n).locator(".sleigh").evaluate((e) => e.getBoundingClientRect().top);
const wiggle = async (phones) => {                     // the kids mash both buttons
  for (const p of phones) {
    const b = p.locator(Math.random() < .5 ? "#upBtn" : "#downBtn");
    if (await b.isVisible().catch(() => false)) { await press(b, "pointerdown"); await press(b, "pointerup"); }
  }
};

gameTest({
  season: "christmas", game: "sleigh", speed: 8,                         // fast-forward the flight and the gags
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .lane")).toHaveCount(2);             // each player has their own strip of sky
    await expect(tv.locator("#stage .lane").first().locator(".got span")).toHaveCount(10);   // ten presents each
    await tap(phones[0].locator("#bigbtn"));                             // a phone starts the round
    await until("the round starts", async () => (await lastState(phones[0]))?.phase === "play");
    await expect(phones[0].locator("#upBtn")).toBeVisible();             // two huge buttons: up and down
    await expect(phones[0].locator("#downBtn")).toBeVisible();

    // holding a button steers that player's own sleigh (and only theirs)
    const down = phones[0].locator("#downBtn"), up = phones[0].locator("#upBtn");
    await press(up, "pointerdown"); await tv.waitForTimeout(500); await press(up, "pointerup");
    const top = await sleighY(tv, 0);
    await press(down, "pointerdown"); await tv.waitForTimeout(500);
    expect(await sleighY(tv, 0)).toBeGreaterThan(top + 10);
    await press(down, "pointerup");

    let sawPants = false, sawHat = false, sawLit = false;
    await until("every present is delivered", async () => (await lastState(phones[0]))?.phase === "done",
      async () => {
        const s = await lastState(phones[0]);
        if (s?.pants === "blown") sawPants = true;
        if (s?.hat === "away") sawHat = true;
        if (!sawLit) sawLit = (await tv.locator("#stage .house.lit").count()) > 0;   // a delivery lights a window
        await wiggle(phones);
      }, { timeout: 90_000, every: 150 });
    const s = await lastState(phones[0]);
    expect(s.players[0].given).toBe(10); expect(s.players[1].given).toBe(10);   // equal presents
    expect(s.team).toBe(20);                                             // one shared sack
    await expect(tv.locator("#teamCount")).toHaveText("20");
    expect(sawPants, "Santa's pants blew away").toBe(true);
    expect(s.pants).toBe("back");                                        // …and came back
    expect(sawHat, "the Robin took Santa's hat").toBe(true);
    expect(s.hat).toBe("back");                                          // …and gave it back
    await expect(tv.locator("#santaFace")).toHaveText("🎅");
    expect(sawLit, "a delivered present lit a window").toBe(true);
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(2);          // everyone gets a prize
    // any phone can start the next flight, over the next street
    await until("a new round starts", async () => (await lastState(phones[0]))?.phase === "play",
      () => tryTap(phones[1].locator("#bigbtn"), { phase: "done" }));     // taps are ignored until the prizes have been up a while
    const again = await lastState(phones[0]);
    expect(again.team).toBe(0); expect(again.place).not.toBe(s.place);
    await expect(tv.locator("#prizes")).toBeHidden();
    await until("a present is caught", async () => (await tv.locator("#stage .sleigh .cargo.on, #stage .house.lit").count()) > 0,
      () => wiggle(phones), { timeout: 20_000 });
  },
});

gameTest({
  season: "christmas", game: "sleigh", phones: 1, speed: 8,
  title: "christmas sleigh: a lone player gets the Robin as a helper and still gets a prize",
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .lane")).toHaveCount(1);
    await tap(phones[0].locator("#bigbtn"));
    await until("the round starts", async () => (await lastState(phones[0]))?.phase === "play");
    await expect(tv.locator("#stage .lane .helper")).toBeVisible();      // the Robin flies alongside
    // even without touching anything, the gentle pull catches every present: no way to lose
    await until("every present is delivered", async () => (await lastState(phones[0]))?.phase === "done", null, { timeout: 90_000 });
    expect((await lastState(phones[0])).players[0].given).toBe(10);
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(1);
  },
});
