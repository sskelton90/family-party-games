// Snowman Builder: each phone dresses its own snowman; then the Robin and the blizzard play their tricks and the phone puts things right.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

gameTest({
  season: "christmas", game: "snowman", speed: 12,                       // fast-forward the gags, their flights and the decorating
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
    for (const p of phones) await tap(p.locator("#lightBtn"));            // ta-da!
    await expect(tv.locator("#stage svg.lit")).toHaveCount(2);

    // the gags: the Robin steals a hat or the blizzard blows the pants away; a phone puts it right.
    // `acted` only counts when a rescue button was really on a phone's screen and got tapped.
    let acted = false;
    await until("a gag happens, the phone puts it right, and everything is back", async () => {
      const st = await lastState(phones[0]);
      return acted && !st.mode && [0, 1].every((i) => st.faces[i].hat === "santa" && st.faces[i].pants === "stripy");
    }, async () => {
      for (const p of phones) {
        if (await tryTap(p.locator("#pantsBack"))) acted = true;
        for (const spot of ["cloud", "bush", "tree"]) if (await tryTap(p.locator(`#spot-${spot}`))) acted = true;
      }
    }, { timeout: 60_000 });
  },
});
