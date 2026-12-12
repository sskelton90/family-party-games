// Snow Globes: a globe each. One phone shakes (motion events), the other taps; each globe fills,
// has a blizzard, settles by itself and shows a scene starring its player. Three scenes, with a hat
// blown off (the Robin brings it back) and pants on a tree, then a mini globe each.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

// what a real shake looks like to the page: big swings in acceleration
const shake = (page) => page.evaluate(() => {
  for (let k = 0; k < 8; k++) {
    window.dispatchEvent(new DeviceMotionEvent("devicemotion", {
      accelerationIncludingGravity: { x: k % 2 ? 16 : -16, y: k % 2 ? -8 : 8, z: 9.8 }, interval: 16,
    }));
  }
});

gameTest({
  season: "christmas", game: "globe", speed: 8,                          // fast-forward blizzards, settling and gags
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .gw")).toHaveCount(2);               // a globe each
    await tap(phones[0].locator("#bigbtn"));                              // a phone starts the round
    await until("the round starts", async () => (await lastState(phones[0]))?.phase === "play");
    await expect(phones[0].locator("#bigbtn")).toHaveClass(/shake/);     // the phone shows the shaking picture

    // shaking the phone (no taps) fills that player's own globe
    await until("shaking fills globe 0", async () => (await lastState(phones[0]))?.globes?.[0]?.fill > 0.1,
      () => shake(phones[0]));
    expect((await lastState(phones[0])).globes[1].fill).toBe(0);         // …and nobody else's

    let scenes = new Set(), sawBlizzard = false;
    const play = async () => {
      const s = await lastState(phones[0]);
      if (s?.phase === "play") scenes.add(s.sceneId);
      if (Object.values(s?.globes || {}).some((g) => g.stage === "blizzard")) sawBlizzard = true;
      await Promise.all([shake(phones[0]), tryTap(phones[1].locator("#bigbtn"), { phase: "play" })]);   // (a tap after the end would start again)
    };
    await until("both globes show the first scene", async () => {
      const g = (await lastState(phones[0]))?.globes; return g?.[0]?.stage === "shown" && g?.[1]?.stage === "shown";
    }, play, { timeout: 30_000 });
    await expect(tv.locator("#stage .globe.shown")).toHaveCount(2);
    await expect(tv.locator("#stage .globe.shown .hero")).toHaveCount(2);  // each starring its own player

    await until("three scenes, then prizes", async () => (await lastState(phones[0]))?.phase === "done", play, { timeout: 90_000 });
    expect(sawBlizzard, "a globe had a blizzard").toBe(true);
    expect(scenes.size, "three different scenes").toBe(3);
    const s = await lastState(phones[0]);
    expect(s.hatBack, "the Robin brought the hat back").toBe(true);
    expect(s.pantsDone, "the pants turned up").toBe(true);
    await expect(tv.locator("#stage .hat.wonky")).toHaveCount(1);         // …a bit wonky
    await expect(tv.locator("#prizeRow .prize .mini")).toHaveCount(2);    // a mini globe each
  },
});

gameTest({
  season: "christmas", game: "globe", phones: 1, speed: 8,
  title: "christmas globe: a lone player gets the Robin's help",
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .gw")).toHaveCount(1);
    await tap(phones[0].locator("#bigbtn"));
    await until("the round starts", async () => (await lastState(phones[0]))?.phase === "play");
    // nobody shakes: the Robin fills the globe on his own
    await until("the Robin helps", async () => (await lastState(phones[0]))?.robin === 0);
    await until("the Robin's snow fills it", async () => (await lastState(phones[0]))?.globes?.[0]?.fill > 0.2);
    await until("three scenes, then a prize", async () => (await lastState(phones[0]))?.phase === "done",
      () => tryTap(phones[0].locator("#bigbtn"), { phase: "play" }), { timeout: 60_000 });
    await expect(tv.locator("#prizeRow .prize")).toHaveCount(1);
  },
});
