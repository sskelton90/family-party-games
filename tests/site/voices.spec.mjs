// The TV announcer (KIT.say): picks the most natural voice, remembers the one picked on voices.html,
// and falls back to a voice on the device when an online voice fails. The browser's voices are faked,
// since headless Chromium has few or none.
import { test, expect } from "../support/party.mjs";

const local = (name, lang = "en-GB") => ({ name, lang, voiceURI: name, localService: true, default: false });
const online = (name, lang = "en-GB") => ({ name, lang, voiceURI: name, localService: false, default: false });
// what Chrome on Windows lists, and what Edge on Windows 11 lists
const CHROME = [local("Microsoft David - English (United States)", "en-US"), local("Microsoft Hazel - English (United Kingdom)"),
  local("Microsoft George - English (United Kingdom)"), online("Google US English", "en-US"),
  online("Google UK English Female"), online("Google UK English Male"), online("Google français", "fr-FR")];
const EDGE = [local("Microsoft Hazel - English (United Kingdom)"), online("Microsoft Ryan Online (Natural) - English (United Kingdom)"),
  online("Microsoft Libby Online (Natural) - English (United Kingdom)"), online("Microsoft Aria Online (Natural) - English (United States)", "en-US")];

// fake speechSynthesis: window.__said lists [text, voice name, pitch]; voices named in __failing error out
async function fakeVoices(page, voices) {
  await page.addInitScript((voices) => {
    window.__said = []; window.__failing = [];
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.voice = null; this.pitch = 1; this.rate = 1; } };
    const s = window.speechSynthesis;
    s.getVoices = () => voices;
    s.cancel = () => {};
    s.speak = (u) => {
      window.__said.push([u.text, u.voice && u.voice.name, u.pitch]);
      if (u.voice && window.__failing.includes(u.voice.name) && u.onerror) setTimeout(() => u.onerror({ error: "network" }), 0);
    };
  }, voices);
}

test("Chrome on Windows: the games use Google UK English Female, at a natural pitch", async ({ page }) => {
  await fakeVoices(page, CHROME);
  await page.goto("/christmas-game/cracker.html");
  expect(await page.evaluate(() => { KIT.say("Hello"); return window.__said; }))
    .toEqual([["Hello", "Google UK English Female", 1.05]]);
});

test("Edge on Windows 11: the games use a Natural UK voice", async ({ page }) => {
  await fakeVoices(page, EDGE);
  await page.goto("/christmas-game/cracker.html");
  expect(await page.evaluate(() => KIT.voice().name)).toBe("Microsoft Libby Online (Natural) - English (United Kingdom)");
});

test("an online voice that fails is said again with a voice on the device", async ({ page }) => {
  await fakeVoices(page, CHROME);
  await page.goto("/christmas-game/cracker.html");
  await page.evaluate(() => { window.__failing = ["Google UK English Female"]; KIT.say("Ready, steady, go!"); });
  await expect.poll(() => page.evaluate(() => window.__said)).toEqual([
    ["Ready, steady, go!", "Google UK English Female", 1.05],
    ["Ready, steady, go!", "Microsoft Hazel - English (United Kingdom)", 1.05],
  ]);
});

test("voices.html: hear a voice, pick it for every game, then go back to automatic", async ({ page }) => {
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await fakeVoices(page, CHROME);
  await page.goto("/christmas-game/voices.html");
  await expect(page.locator("#current")).toHaveText("Google UK English Female");
  await expect(page.locator("#english .row")).toHaveCount(6);
  await expect(page.locator("#english .row .name").first()).toHaveText("Google UK English Female");   // most natural first
  await expect(page.locator("#other .row")).toHaveCount(1);

  const george = page.locator("#english .row", { hasText: "George" });
  await george.locator(".play").click();
  expect((await page.evaluate(() => window.__said)).at(-1)[1]).toBe("Microsoft George - English (United Kingdom)");
  await george.locator(".use").click();
  await expect(page.locator("#current")).toHaveText("Microsoft George - English (United Kingdom)");
  await expect(george).toHaveClass(/chosen/);

  // every game on this browser now uses George
  await page.goto("/christmas-game/band.html");
  expect(await page.evaluate(() => KIT.voice().name)).toBe("Microsoft George - English (United Kingdom)");

  await page.goto("/christmas-game/voices.html");
  await page.locator("#auto").click();
  await expect(page.locator("#current")).toHaveText("Google UK English Female");
  await expect(page.locator("#auto")).toBeHidden();
  expect(errors).toEqual([]);
});

test("the games list links to voices.html, but not on phones or on the TV during a party", async ({ page }) => {
  await page.goto("/christmas-game/");
  await expect(page.locator("#voicePage")).toHaveAttribute("href", "voices.html");
  await page.goto("/christmas-game/index.html?join=ABCD");                      // a phone
  await expect(page.locator("#voicePage")).toHaveCount(0);
  await page.evaluate(() => sessionStorage.setItem("familyxmas-tv-code", "ABCD")); // the TV, back from a game
  await page.goto("/christmas-game/index.html");
  await expect(page.locator("#voicePage")).toHaveCount(0);
});
