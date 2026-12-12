// Light Up the Street: each player decorates their own block of the street (bulbs on two roofs, a wreath on
// each door, a snowman in the garden), with the wind taking a snowman's pants and the Robin swiping a hat.
// Then everyone holds their button: the countdown runs while everyone holds and only pauses if someone lets go.
// The lights switch on, Santa flies over (dropping the pants back) and every street gets a gold star.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

const PRESS = { isPrimary: true, button: 0, pointerType: "touch" };
const press = (phone) => phone.locator("#bigbtn").dispatchEvent("pointerdown", PRESS);
const letGo = (phone) => phone.locator("#bigbtn").dispatchEvent("pointerup", PRESS);
const me = async (phone, p) => (await lastState(phone))?.players?.[p];
const phase = async (phone) => (await lastState(phone))?.phase;
// a child tapping whichever decoration buttons still have room
const decorate = async (phone) => { for (const k of ["lights", "wreath", "snow"]) await tryTap(phone.locator(`#dec-${k}:not(.full)`)); };

gameTest({
  season: "christmas", game: "lights", speed: 4,   // fast-forward the gags, the countdown and Santa (not 8: the pause check needs the countdown slower than the let-go grace)
  async play({ tv, phones }) {
    const spaces = tv.locator("#stage .space");
    await expect(spaces).toHaveCount(2);                                  // each player has their own block…
    await expect(spaces.first().locator(".house")).toHaveCount(2);        // …with the same two houses
    await expect(spaces.nth(1).locator(".house")).toHaveCount(2);
    await tap(phones[0].locator("#bigbtn"));                              // a phone starts the round
    await until("decorating starts", async () => (await phase(phones[0])) === "decorate");
    await expect(phones[0].locator("#decor .deco")).toHaveCount(3);       // three picture buttons
    await expect(spaces.first().locator(".bulbs i:not([hidden])")).toHaveCount(0);

    // one tap, one bulb on the TV's roof
    await tap(phones[0].locator("#dec-lights"));
    await until("a bulb goes up", async () => (await me(phones[0], 0))?.n.lights === 1);
    await expect(spaces.first().locator(".bulbs i:not([hidden])")).toHaveCount(1);
    await tap(phones[0].locator("#dec-wreath"));
    await expect(spaces.first().locator(".house .wreath:not([hidden])")).toHaveCount(1);
    await tap(phones[0].locator("#dec-snow"));
    await expect(spaces.first().locator(".snowman .sm0:not([hidden])")).toHaveCount(1);

    let sawPants = false, sawRobin = false;
    await until("everyone's street is ready", async () => (await phase(phones[0])) === "hold",
      async () => {
        const s = await lastState(phones[0]);
        if (s?.pants === "gone") sawPants = true;
        if (s?.robin === "away") sawRobin = true;
        for (const p of phones) await decorate(p);
      }, { timeout: 60_000, every: 100 });
    expect(sawPants, "the wind took the pants").toBe(true);
    expect(sawRobin, "the Robin took a hat").toBe(true);
    const s = await lastState(phones[0]);
    for (const p of [0, 1]) expect(s.players[p].n).toEqual({ lights: 16, wreath: 2, snow: 3 });   // equal streets
    expect(s.players[0].hat && s.players[1].hat).toBe(true);              // the hat came back
    await expect(spaces.first().locator(".bulbs i:not([hidden])")).toHaveCount(16);
    await expect(spaces.locator(".lit-g").first()).toHaveCSS("opacity", "0");   // still dark

    // the hold: one phone alone doesn't start the countdown
    await expect(tv.locator("#count")).toHaveText("5");
    await expect(phones[0].locator("#bigbtn.hold")).toBeVisible();
    await press(phones[0]);
    await until("the TV sees the hold", async () => (await me(phones[0], 0))?.hold === true);
    await expect(spaces.first()).toHaveClass(/held/);
    await expect(spaces.nth(1)).toHaveClass(/want/);
    await phones[0].waitForTimeout(500);
    expect((await lastState(phones[0])).count).toBe(5);

    // both hold: it counts down; one lets go: it pauses (and doesn't reset)
    await press(phones[1]);
    await until("the countdown runs", async () => (await lastState(phones[0]))?.count <= 3, null, { every: 50 });
    await letGo(phones[1]);
    await until("the TV sees the let-go", async () => (await me(phones[0], 1))?.hold === false, null, { every: 50 });
    await phones[0].waitForTimeout(450);                                    // past the grace for network blips
    const paused = (await lastState(phones[0])).count;
    await phones[0].waitForTimeout(500);
    const after = await lastState(phones[0]);
    expect(after.phase).toBe("hold");
    expect(after.count).toBe(paused);
    expect(paused).toBeGreaterThan(0);

    // hold again: lights on, Santa, gold stars
    await press(phones[1]);
    await until("the lights switch on", async () => ["lit", "done"].includes(await phase(phones[0])));
    await expect(spaces.locator(".lit-g").first()).not.toHaveCSS("opacity", "0");
    await letGo(phones[0]); await letGo(phones[1]);
    await until("the show ends", async () => (await phase(phones[0])) === "done", null, { timeout: 20_000 });
    expect((await lastState(phones[0])).pants).toBe("back");              // Santa brought the pants back
    await expect(tv.locator("#stage .space.won")).toHaveCount(2);         // everyone gets a gold star
    await expect(tv.locator("#banner")).toBeVisible();
    await expect(phones[1].locator("#bigbtn.go")).toBeVisible();          // any phone can play again
  },
});

gameTest({
  season: "christmas", game: "lights", speed: 8,
  title: "christmas lights: a player who stops gets their street finished, and the Robin holds for them",
  async play({ tv, phones }) {
    await tap(phones[1].locator("#bigbtn"));
    await until("decorating starts", async () => (await phase(phones[0])) === "decorate");
    // only player 1 decorates; player 2 wanders off
    await until("player 1's street is ready", async () => (await me(phones[0], 0))?.done === true,
      () => decorate(phones[0]), { every: 100 });
    expect((await me(phones[0], 1)).done).toBe(false);
    await expect(phones[0].locator("#bigbtn")).toBeVisible();             // the finished player gets a ✨ to play with
    await tap(phones[0].locator("#bigbtn"));
    // after a while the slow street gets finished off for them
    await until("player 2's street gets finished", async () => (await phase(phones[0])) === "hold", null, { timeout: 30_000 });
    expect((await me(phones[0], 1)).n).toEqual({ lights: 16, wreath: 2, snow: 3 });
    // player 1 holds; player 2 never does, so the Robin holds for them
    await press(phones[0]);
    await until("the Robin perches for player 2", async () => (await me(phones[0], 1))?.helped === true, null, { timeout: 15_000 });
    await expect(tv.locator("#stage .space.helped")).toHaveCount(1);
    await until("the lights switch on", async () => ["lit", "done"].includes(await phase(phones[0])), null, { timeout: 15_000 });
    await letGo(phones[0]);
    await until("the show ends", async () => (await phase(phones[0])) === "done", null, { timeout: 20_000 });
  },
});
