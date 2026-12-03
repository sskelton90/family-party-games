// TV-speed check: the TV page runs with Chrome's CPU slowed down (like a Chromecast or an old iPad)
// while phones play, and we measure how many frames per second the TV manages.
import { test, expect } from "@playwright/test";
import { newPartyContext, makeBridge, openTv, openPhone, choosePlayer, startTv } from "./party.mjs";

export const THROTTLE = Number(process.env.TV_THROTTLE) || 5;     // 4–6x is roughly a Chromecast with Google TV
// For now this check mostly reports: CI machines have no GPU and share the CPU with the phone pages,
// so numbers run low (Halloween games measured 20–29 fps here at 5x, menus 37–50). It fails only on a
// clear collapse. Compare a new game's number with the Halloween ones; raise this once tuned on the real TV.
export const MIN_FPS = Number(process.env.TV_MIN_FPS) || 15;

// Count animation frames on a page for `ms` milliseconds; returns average fps and the worst gap.
export async function measureFps(page, ms) {
  return page.evaluate((ms) => new Promise((done) => {
    let frames = 0, worst = 0, last = performance.now();
    const start = last;
    function tick(now) {
      frames++; worst = Math.max(worst, now - last); last = now;
      if (now - start < ms) requestAnimationFrame(tick);
      else done({ fps: Math.round(frames * 1000 / (now - start)), worstGapMs: Math.round(worst) });
    }
    requestAnimationFrame(tick);
  }), ms);
}

/* One speed test.
     speedTest({ season: "christmas", game: "cracker", async drive({ tv, phones }) { …one round of taps… } })
   `drive` is called over and over while frames are counted, to keep the TV busy like real play.
   game: "menu" measures the games list (no phones). */
export function speedTest({ season, game, phones: count = 2, seconds = 8, minFps = MIN_FPS, before, drive }) {
  test(`${season} ${game}: TV keeps ≥${minFps} fps at ${THROTTLE}x slower CPU`, async ({ browser }, info) => {
    test.setTimeout(120_000);
    // the TV and each phone get their own browser context, i.e. their own process, like real devices
    const bridge = makeBridge(), contexts = [];
    const fresh = async () => { const c = await newPartyContext(browser, { bridge, calm: false }); contexts.push(c); return c; };
    const ctx = await fresh();
    try {
      let tv, phones = [];
      if (game === "menu") {
        tv = await ctx.newPage();
        await tv.setViewportSize({ width: 1280, height: 720 });
        await tv.goto(`/${season}-game/index.html`);
      } else {
        const opened = await openTv(ctx, season, game);
        tv = opened.tv;
        for (let i = 0; i < count; i++) phones.push(await openPhone(await fresh(), season, game, opened.code, i));
        for (let i = 0; i < count; i++) await choosePlayer(phones[i], i);
        await startTv(tv);
      }
      if (before) await before({ tv, phones });
      // Real phones are separate devices. Here they share this computer with the TV, so also freeze
      // their decorations (they still send taps and get messages) and measure only the TV's own work.
      for (const p of phones) await p.addStyleTag({ content: "*, *::before, *::after { animation-play-state: paused !important; transition: none !important; }" });
      const cdp = await ctx.newCDPSession(tv);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: THROTTLE });
      let busy = true;
      const driving = (async () => { while (busy && drive) { await drive({ tv, phones }).catch(() => {}); await tv.waitForTimeout(150); } })();
      await tv.waitForTimeout(1500);                                  // let it settle (Bubble Pop picks its quality level)
      const result = await measureFps(tv, seconds * 1000);
      busy = false; await driving;
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      const calm = await tv.evaluate(() => document.body.classList.contains("kit-calm"));
      info.annotations.push({ type: "tv-speed", description: `${result.fps} fps, worst frame gap ${result.worstGapMs} ms, calm mode ${calm ? "on" : "off"}` });
      console.log(`[tv-speed] ${season}/${game} @${THROTTLE}x: ${result.fps} fps, worst gap ${result.worstGapMs} ms${calm ? ", calm mode on" : ""}`);
      expect(result.fps, `${season}/${game} frame rate at ${THROTTLE}x CPU throttle`).toBeGreaterThanOrEqual(minFps);
    } finally { for (const c of contexts) await c.close(); }
  });
}
