// How a 2-year-old really plays: mashing without stopping, putting the phone down, and poking the wrong button.
import { test, gameTest, expect, lastState, until, tap, tryTap, newPartyContext, openTv, openPhone, choosePlayer } from "../../support/party.mjs";

const big = (p) => p.locator("#bigbtn");
// one go at whatever the phone shows right now, never checking whether the round is over
const MASH = {
  sleigh: async (p) => { if (!(await tryTap(p.locator("#upBtn")))) await tryTap(big(p)); },
  lights: async (p) => {
    const phase = (await lastState(p))?.phase;
    if (phase === "hold") await big(p).dispatchEvent("pointerdown", { isPrimary: true, button: 0, pointerType: "touch" });
    else if (phase === "decorate") for (const d of ["lights", "wreath", "snow"]) await tryTap(p.locator(`#dec-${d}:not(.full)`), { times: 3 });
    else await tryTap(big(p));
  },
};
const SPEED = 4;
for (const game of ["band", "cracker", "crush", "reindeer", "unwrap", "sleigh", "lights", "chimney"]) {
  gameTest({
    season: "christmas", game, phones: 1, speed: SPEED,
    title: `christmas ${game}: mashing never skips the prizes`,
    async play({ phones: [phone] }) {
      await phone.evaluate(() => {                                         // note when each phase starts
        window.__phases = [];
        setInterval(() => { const p = window.__fakePeer.lastIn("state")?.phase, l = window.__phases; if (p && p !== l.at(-1)?.p) l.push({ p, t: performance.now() }); }, 10);
      });
      const shown = () => phone.evaluate(() => { const l = window.__phases, k = l.findIndex((x) => x.p === "done"); return k >= 0 && l[k + 1] ? l[k + 1].t - l[k].t : 0; });
      await until("a round ends and the mashing starts another", shown, () => (MASH[game] || ((p) => tryTap(big(p), { times: 2 })))(phone), { timeout: 75_000 });
      expect(await shown(), "ms the prizes were up").toBeGreaterThan(5000 / SPEED - 150);   // a little slack for the messages
    },
  });
}

for (const game of ["unwrap", "crush"]) {
  gameTest({
    season: "christmas", game, speed: 8,
    title: `christmas ${game}: the Robin finishes for a phone that's been put down`,
    async play({ tv, phones }) {
      await tap(big(phones[0]));
      let helped = false;
      await until("the round ends without player 2 ever tapping", async () => (await lastState(phones[0]))?.phase === "done", async () => {
        helped ||= (await lastState(phones[0]))?.players?.[1]?.helped === true;
        await tryTap(big(phones[0]), { times: 3, phase: "play" });
      }, { timeout: 60_000 });
      expect(helped, "the Robin helped player 2").toBe(true);
      await expect(tv.locator("#prizeRow .prize")).toHaveCount(2);
    },
  });
}

gameTest({
  season: "christmas", game: "snowman", phones: 1,
  title: "christmas snowman: mashing Surprise! doesn't leave the TV behind",
  async play({ tv, phones: [phone] }) {
    await tryTap(phone.locator("#surpriseBtn"), { times: 40 });
    await tap(phone.locator("#lightBtn"));
    await expect(tv.locator("body")).toHaveClass(/lit/, { timeout: 6_000 });   // at most one change per part was waiting
  },
});

test("christmas: a phone can start the game before anyone presses Start on the TV, and a stray tap on 🎮 does nothing", async ({ browser }) => {
  const ctx = await newPartyContext(browser);
  // Playwright counts as a user, which unlocks sound. A real TV keeps it locked until a press.
  await ctx.addInitScript(() => {
    let pressed = false; addEventListener("pointerdown", (e) => { pressed ||= e.isTrusted; }, true);
    window.AudioContext = class extends AudioContext { get state() { return pressed ? super.state : "suspended"; } };
  });
  try {
    const { tv, code } = await openTv(ctx, "christmas", "cracker");
    const phone = await openPhone(ctx, "christmas", "cracker", code, 0);
    await choosePlayer(phone, 0);
    await tap(big(phone));
    await expect(tv.locator("#start")).toBeHidden();
    await until("the round starts", async () => (await lastState(phone))?.phase === "play");
    await expect(tv.locator(".kit-sound")).toBeVisible();                 // "Press OK on the TV for sound"
    await tv.mouse.click(640, 700);
    await expect(tv.locator(".kit-sound")).toHaveCount(0);
    await phone.locator("#gamesBtn").click();
    await expect(phone.locator(".hold-tip")).toBeVisible();
    await phone.waitForTimeout(1200);
    await expect(tv).toHaveURL(/cracker\.html/);
    await phone.locator("#gamesBtn").click({ delay: 900 });
    await expect(tv).toHaveURL(/index\.html\?tv=1/);
  } finally { await ctx.close(); }
});
