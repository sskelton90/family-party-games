// Snowman Builder: each phone dresses its own snowman; then the Robin and the blizzard play their tricks and the phone puts things right.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

gameTest({
  season: "christmas", game: "snowman", speed: 6,
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .pk-slot")).toHaveCount(2);          // each player has their own snowman
    await until("phones hear from the TV", async () => !!(await lastState(phones[1]))?.faces);
    const before = (await lastState(phones[0])).faces.slice(0, 2).map((f) => JSON.stringify(f));

    // each phone picks a hat, pants and a scarf; the TV dresses that player's snowman
    for (const p of phones) {
      for (const [tab, opt] of [["hat", "santa"], ["pants", "stripy"], ["scarf", "stripy"]]) {
        await tap(p.locator(`#tab-${tab}`));
        await tap(p.locator(`#opt-${tab}-${opt}`));
      }
    }
    await until("both snowmen are dressed", async () => {
      const f = (await lastState(phones[0]))?.faces || [];
      return [0, 1].every((i) => f[i]?.hat === "santa" && f[i]?.pants === "stripy" && f[i]?.scarf === "stripy" && JSON.stringify(f[i]) !== before[i]);
    });
    await expect(tv.locator("#stage .pk-slot").first().locator('[data-slot="hat"]')).toHaveCount(1);
    for (const p of phones) await tap(p.locator("#lightBtn"));            // ta-da!
    await expect(tv.locator("#stage svg.lit")).toHaveCount(2);

    // the gags: the Robin steals a hat or the blizzard blows the pants away; the phone puts it right
    let sawHat = false, sawPants = false;
    await until("a gag happens and gets fixed", async () => sawHat || sawPants, async () => {
      for (const p of phones) {
        const m = (await lastState(p))?.mode;
        if (!m) continue;
        if (m.type === "pants") { if (await tryTap(p.locator("#pantsBack"))) sawPants = true; }
        else for (const spot of ["cloud", "bush", "tree"]) { await tryTap(p.locator(`#spot-${spot}`)); sawHat = true; }
      }
    }, { timeout: 45_000, every: 400 });
    await until("the gag is over and everything is back", async () => {
      const st = await lastState(phones[0]);
      return !st.mode && st.faces.every((f, i) => i > 1 || (f.hat === "santa" && f.pants === "stripy"));
    }, async () => {
      for (const p of phones) { await tryTap(p.locator("#pantsBack")); for (const s of ["cloud", "bush", "tree"]) await tryTap(p.locator(`#spot-${s}`)); }
    }, { timeout: 30_000, every: 400 });
  },
});
