// Pumpkin Decorator: each phone picks parts for its own pumpkin, then lights it up.
import { gameTest, expect, lastState, until } from "../../support/party.mjs";

gameTest({
  season: "halloween", game: "pumpkin",
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .pk-slot")).toHaveCount(2);
    await until("phones hear from the TV", async () => !!(await lastState(phones[1]))?.faces);
    const before = JSON.stringify((await lastState(phones[0])).faces.slice(0, 2));
    for (const p of phones) {
      await p.locator("#tabs button").nth(1).click();                 // second part tab
      await p.locator("#tiles button").nth(1).click();
    }
    await until("both pumpkins change", async () => {
      const f = (await lastState(phones[0]))?.faces || [];
      const b = JSON.parse(before);
      return JSON.stringify(f[0]) !== JSON.stringify(b[0]) && JSON.stringify(f[1]) !== JSON.stringify(b[1]);
    });
    for (const p of phones) await p.locator("#lightBtn").click();
  },
});
