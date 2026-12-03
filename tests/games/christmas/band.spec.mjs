// Jingle Band: everyone plays the same tune on their own instrument; the TV judges the beat.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

gameTest({
  season: "christmas", game: "band", speed: 4,
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .space")).toHaveCount(2);            // each player has their own lane
    await tap(phones[0].locator("#bigbtn"));                             // a phone starts the song
    await until("the song starts", async () => (await lastState(phones[0]))?.phase === "play");
    if (process.env.SCREENSHOTS) {                                       // a picture mid-song for the pull request
      await until("a few notes are played", async () => (await tv.locator("#stage .note.got").count()) > 3,
        async () => { for (const p of phones) await tryTap(p.locator("#bigbtn")); }, { timeout: 30_000 });
      await tv.screenshot({ path: `${process.env.SCREENSHOTS}/christmas/band/tv-playing.png` });
    }
    await until("a tap lands on the beat", async () => (await tv.locator("#stage .note.got").count()) > 0,
      async () => { for (const p of phones) await tryTap(p.locator("#bigbtn")); }, { timeout: 30_000 });
    // keep tapping while the tune plays: taps near the beat light up the notes and send sparkles
    await until("the song ends", async () => (await lastState(phones[0]))?.phase === "done",
      async () => { for (const p of phones) await tryTap(p.locator("#bigbtn")); }, { timeout: 60_000 });
    await expect(tv.locator("#stage .space.bow")).toHaveCount(2);        // everyone takes a bow
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(2);         // and everyone gets a prize
    await expect(tv.locator("#stage .hat.gone")).toHaveCount(0);         // the robin gave the hat back
  },
});
