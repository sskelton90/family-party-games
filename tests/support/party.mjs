// Test helpers: one TV page plus some phone pages, linked by the fake PeerJS.
// All pages share one browser context (BroadcastChannel only reaches pages in the same
// context); each phone gets its own localStorage so the phones don't share a "who am I".
import { test, expect } from "@playwright/test";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const FAKE_PEER = readFileSync(fileURLToPath(new URL("./fake-peer.js", import.meta.url)), "utf8");

// Where each season lives on the site. HALLOWEEN_BASE=/ runs the tests against the old flat layout.
export const SEASONS = {
  halloween: { base: process.env.HALLOWEEN_BASE ?? "/halloween-game/" },
  christmas: { base: process.env.CHRISTMAS_BASE ?? "/christmas-game/" },
};
export const TV_SIZE = { width: 1280, height: 720 };
export const PHONE_SIZE = { width: 390, height: 844 };

export function pageUrl(season, game, query = "") {
  const file = game === "menu" ? "index.html" : `${game}.html`;
  return `${SEASONS[season].base}${file}${query}`;
}

// Fresh context with the fake PeerJS swapped in. `latency` (ms) delays every message.
// `speed` fast-forwards a game's own timers (shows, cut-scenes, helpers) for games that read
// window.__testSpeed; real play always runs at 1.
// `calm` holds the sky, snow, fog and firelight still, like body.kit-calm. Without a GPU every page
// draws them in software, and with many tests running at once that used most of the test time.
// The TV-speed check passes calm: false, because measuring that drawing is its job.
// `gags` ("both" by default) makes KIT.gags() give both in-jokes every round, so every game test sees
// them; real play rations them (see shared/kit.js). Pass gags: "" to get the real ration.
const CALM_CSS = ".kit-stars i, .kit-fog i, .kit-snow, .kit-snow i, .kit-land::after { animation-play-state: paused !important; }";
export async function newPartyContext(browser, { latency = 0, bridge = null, speed = 0, calm = true, gags = "both" } = {}) {
  const ctx = await browser.newContext();
  if (bridge) await bridge.attach(ctx);
  await ctx.route(/peerjs\.min\.js/, (route) => route.fulfill({ contentType: "text/javascript", body: FAKE_PEER }));
  if (latency) await ctx.addInitScript((ms) => { window.__fakePeerLatency = ms; }, latency);
  if (speed) await ctx.addInitScript((x) => { window.__testSpeed = x; }, speed);
  if (gags) await ctx.addInitScript((g) => { window.__gags = g; }, gags);
  if (calm) await ctx.addInitScript((css) => {
    document.addEventListener("DOMContentLoaded", () => { const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st); });
  }, CALM_CSS);
  return ctx;
}

// Links pages in *separate* browser contexts (separate renderer processes, like separate devices)
// by relaying fake-PeerJS messages through the test runner. Used by the TV-speed check so that
// slowing the TV's CPU doesn't also slow the phones.
//   const bridge = makeBridge(); const tvCtx = await newPartyContext(browser, { bridge }); …
export function makeBridge() {
  const pages = new Set(), chains = new Map();
  const deliver = (page, m) => {
    const next = (chains.get(page) || Promise.resolve())
      .then(() => page.evaluate((msg) => window.__fakePeerReceive && window.__fakePeerReceive(msg), m))
      .catch(() => {});                                                    // page mid-navigation: drop, like a lost packet
    chains.set(page, next);
  };
  return {
    async attach(ctx) {
      await ctx.exposeBinding("__fakePeerSend", ({ page }, m) => { for (const p of pages) if (p !== page) deliver(p, m); });
      ctx.on("page", (p) => { pages.add(p); p.on("close", () => { pages.delete(p); chains.delete(p); }); });
    },
  };
}

// Collect page errors so a test can fail on any uncaught exception.
function watchErrors(page, name, errors) {
  page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
}

export async function openTv(ctx, season, game, errors = []) {
  const tv = await ctx.newPage();
  watchErrors(tv, "tv", errors);
  await tv.setViewportSize(TV_SIZE);
  await tv.goto(pageUrl(season, game, "?tv=1"));
  const code = (await tv.locator("#joinCard .jc-code").textContent({ timeout: 15_000 })).trim();
  expect(code).toMatch(/^[A-Z]{4}$/);
  return { tv, code };
}

export async function openPhone(ctx, season, game, code, n, errors = []) {
  const phone = await ctx.newPage();
  watchErrors(phone, `phone${n}`, errors);
  await phone.setViewportSize(PHONE_SIZE);
  // each phone remembers its own player, like a real separate phone
  await phone.addInitScript((prefix) => {
    const real = window.localStorage;
    const shim = {
      getItem: (k) => real.getItem(prefix + k), setItem: (k, v) => real.setItem(prefix + k, String(v)),
      removeItem: (k) => real.removeItem(prefix + k), clear() {}, key: () => null, get length() { return 0; },
    };
    Object.defineProperty(window, "localStorage", { value: shim, configurable: true });
  }, `phone${n}:`);
  await phone.goto(pageUrl(season, game, `?join=${code}`));
  await expect(phone.locator("#dot")).toHaveClass(/ok/, { timeout: 15_000 });
  return phone;
}

// Tap "Who are you?" -> player i. Works for every game's picker (.pick buttons in order).
export async function choosePlayer(phone, i) {
  await phone.locator(".pick").nth(i).click();
  await expect(phone.locator(".pick").nth(i)).toBeHidden();
}

// The TV's Start overlay (it unlocks sound). The TV must never wait on fullscreen/wake lock.
export async function startTv(tv) {
  await tv.locator("#startBtn").click();
  await expect(tv.locator("#start")).toBeHidden();
}

// Tap a phone button. Games listen for pointerdown, and many buttons wobble forever,
// which Playwright's click() would wait on, so send the press straight to the element.
// The whole press (pointerdown, pointerup, click) goes in one round trip to the page: tap loops
// used to spend most of their time on separate dispatchEvent/count/isVisible calls.
// Inside an until() loop use tryTap(): the button may be redrawn between finding and tapping.
function press(els, { times = 1, phase = null, glow = null } = {}) {
  const el = els.find((e) => {
    const r = e.getBoundingClientRect();                                 // Playwright's "visible": a box, and not visibility:hidden
    return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden";
  });
  if (!el) return false;
  const opts = { bubbles: true, cancelable: true, composed: true };
  const touch = { ...opts, isPrimary: true, button: 0, pointerType: "touch" };
  let pressed = false;
  for (let k = 0; k < times; k++) {
    // Checked here, in the same moment as the press, because the round can end between a test's own
    // check and its tap: the button has then become "play again", and the tap would start a new round.
    const st = phase || glow !== null ? window.__fakePeer.lastIn("state") : null;
    if (phase && st?.phase !== phase) break;
    if (glow !== null && !st?.players?.[glow]?.glow) break;
    el.dispatchEvent(new PointerEvent("pointerdown", touch));
    el.dispatchEvent(new PointerEvent("pointerup", touch));
    el.dispatchEvent(new MouseEvent("click", opts));
    pressed = true;
  }
  return pressed;
}
export async function tap(locator) {
  await expect(locator).toBeVisible();
  expect(await locator.evaluateAll(press), "the button is there to tap").toBe(true);
}
// Options: `times` mashes the button that many times in one round trip, like a child would.
// `phase: "play"` only taps while this phone's newest state still has that phase: use it in loops
// that tap until the round ends, or a late tap restarts the game.
// `glow: i` only taps while player i's target glows in that state (timed-tap games such as Special Delivery).
export async function tryTap(locator, { times = 1, phase = null, glow = null } = {}) {
  try { return await locator.evaluateAll(press, { times, phase, glow }); } catch { return false; }   // page mid-navigation
}

// Newest {t:"state"} a phone has received from the TV (games using the shared connection block).
export const lastState = (page) => page.evaluate(() => window.__fakePeer.lastIn("state"));

// Keep doing `step` until `done` is true (both async). Fails with `what` after `timeout` ms.
// `every` is the pause between steps. Short, because tap loops spent most of their time asleep;
// games that ignore too-quick taps (race, band, icing, globe) simply ignore the extras.
export async function until(what, done, step, { timeout = 30_000, every = 80 } = {}) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    if (await done()) return;
    if (step) await step();
    await new Promise((r) => setTimeout(r, every));
  }
  throw new Error(`Timed out: ${what}`);
}

// Everyone heads back to the games list from a phone, then a phone picks `next`.
export async function followMenu({ tv, phones, season, next }) {
  await phones[0].locator("#gamesBtn").click({ delay: 900 });   // Christmas needs a hold (SEASON.menuHold)
  const menu = new RegExp(`${SEASONS[season].base.replace(/\//g, "\\/")}index\\.html\\?`);
  await expect(tv).toHaveURL(new RegExp(menu.source + "tv=1"));
  for (const p of phones) await expect(p).toHaveURL(new RegExp(menu.source + "join="));
  await expect(tv.locator("#joinCard .jc-code")).toBeVisible();
  for (const p of phones) await expect(p.locator("#dot")).toHaveClass(/ok/, { timeout: 15_000 });
  if (!next) return;
  await phones[phones.length - 1].locator(`.game[data-game="${next}"]`).click();
  await expect(tv).toHaveURL(new RegExp(`${next}\\.html\\?tv=1`));
  for (const p of phones) await expect(p).toHaveURL(new RegExp(`${next}\\.html\\?join=`));
  for (const p of phones) await expect(p.locator("#dot")).toHaveClass(/ok/, { timeout: 15_000 });
}

/* One end-to-end test for a game: a TV and `phones` phones join, pick players 0,1,…,
   the TV taps Start, then `play({ tv, phones, code, step })` drives the game and checks the
   TV reacted. Afterwards everyone follows the phone's 🎮 button back to the games list.
   Screenshots of the TV and each phone are attached to the report (use them in PRs).

     gameTest({ season: "christmas", game: "cracker", async play({ tv, phones }) { … } });
*/
export function gameTest({ season, game, phones: count = 2, latency = 0, speed = 0, title, play }) {
  test(title || `${season} ${game}: TV + ${count} phones play, then follow the menu`, async ({ browser }, info) => {
    const errors = [];
    const ctx = await newPartyContext(browser, { latency, speed });
    try {
      const { tv, code } = await openTv(ctx, season, game, errors);
      const phones = [];
      for (let i = 0; i < count; i++) phones.push(await openPhone(ctx, season, game, code, i, errors));
      for (let i = 0; i < count; i++) await choosePlayer(phones[i], i);
      await expect(tv.locator("#jcCount")).toHaveText(`${count} phone${count > 1 ? "s" : ""} joined`);
      await startTv(tv);
      await play({ tv, phones, code, season, game });
      // screenshots for the report, and for pull requests: SCREENSHOTS=docs/screenshots npm test -- <game>
      const shots = [["tv", tv], ...phones.map((p, i) => [`phone${i}`, p])];
      for (const [name, page] of shots) {
        const body = await page.screenshot();
        await info.attach(`${name}.png`, { body, contentType: "image/png" });
        if (process.env.SCREENSHOTS) {
          const dir = join(process.env.SCREENSHOTS, season, game);
          mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, `${name}.png`), body);
        }
      }
      await followMenu({ tv, phones, season });
      expect(errors, "no uncaught errors on any page").toEqual([]);
    } finally { await ctx.close(); }
  });
}

export { test, expect };
