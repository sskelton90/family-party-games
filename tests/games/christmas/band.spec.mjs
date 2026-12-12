// Jingle Band: everyone plays the same tune on their own instrument; the TV judges the beat.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

gameTest({
  season: "christmas", game: "band", speed: 4, latency: 150,   // phones on real Wi-Fi are a little late: the TV still judges the beat
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .space")).toHaveCount(2);            // each player has their own lane
    await tap(phones[0].locator("#bigbtn"));                             // a phone starts the song
    await until("the song starts", async () => (await lastState(phones[0]))?.phase === "play");
    await until("a tap lands on the beat", async () => (await tv.locator("#stage .note.got").count()) > 0,
      async () => { for (const p of phones) await tryTap(p.locator("#bigbtn")); }, { timeout: 20_000 });
    if (process.env.SCREENSHOTS) await tv.screenshot({ path: `${process.env.SCREENSHOTS}/christmas/band/tv-playing.png` });   // a picture mid-song for the pull request

    // keep tapping while the tune plays: taps near the beat light up the notes and send sparkles
    await until("the song ends", async () => (await lastState(phones[0]))?.phase === "done",   // (a tap after the end would start it again)
      () => Promise.all(phones.map((p) => tryTap(p.locator("#bigbtn"), { phase: "play" }))), { timeout: 40_000 });
    await expect(tv.locator("#stage .space.bow")).toHaveCount(2);        // everyone takes a bow
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(2);         // and everyone gets a prize
    await expect(tv.locator("#stage .hat.gone")).toHaveCount(0);         // the robin gave the hat back
  },
});
