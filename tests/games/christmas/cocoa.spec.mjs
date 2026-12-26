// Hot Chocolate: each phone drops two things into its own mug, and that player's toy goes silly on the TV.
import { test, gameTest, expect, lastState, until, tap, newPartyContext, openTv, openPhone, choosePlayer } from "../../support/party.mjs";

const player = async (phone, i) => (await lastState(phone))?.players?.[i];
const mix = async (phone, a, b) => { await tap(phone.locator(`#ing-${a}`)); await tap(phone.locator(`#ing-${b}`)); };

gameTest({
  season: "christmas", game: "cocoa", speed: 3,
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .station")).toHaveCount(2);           // each player has their own mug
    const free = () => until("both mugs are empty again", async () => (await Promise.all([0, 1].map((i) => player(phones[0], i)))).every((x) => x && !x.brewing && !x.slots.length));
    await until("phones hear from the TV", async () => !!(await player(phones[1], 1)));

    // an ordinary mix each: the toy keeps its own mug, and effects of both things show
    await mix(phones[0], "snowball", "pants"); await mix(phones[1], "rainbow", "marshmallow");
    await expect(tv.locator('[data-p="0"] .potname')).toHaveText("Frosty Pantsy Cocoa");
    await expect(tv.locator('[data-p="0"] .pants')).toBeVisible();
    await expect(tv.locator('[data-p="1"] .potname')).toHaveText("Rainbow Puffy Cocoa");
    await expect(tv.locator('[data-p="1"] .arch')).toBeVisible();
    await free();
    await expect(tv.locator(".pants, .arch, .potname")).toHaveCount(0);

    // the family jokes are secret recipes: the pants and the hat fly away, and both come back
    // (the moments are short at this speed, so the TV page notes them down itself)
    await tv.evaluate(() => {
      window.__story = [[], []];
      const note = () => window.__story.forEach((l, i) => {
        const q = (s) => document.querySelector(`[data-p="${i}"] ${s}`), worn = q(i ? ".worn" : ".pants");
        const now = `${q(".face").dataset.pose} ${!worn ? "none" : worn.style.visibility === "hidden" ? "gone" : "on"}`;
        if (l.at(-1) !== now) l.push(now);
      });
      window.__noting = setInterval(note, 10);
    });
    await mix(phones[0], "pants", "balloon"); await mix(phones[1], "hat", "balloon");
    await expect(tv.locator(".fly .undies")).toBeAttached();
    await expect(tv.locator(".fly .robin")).toBeAttached();
    await free();
    const story = await tv.evaluate(() => { clearInterval(window.__noting); return window.__story; });
    for (const s of story) expect(s).toEqual(expect.arrayContaining(["cheer on", "surprised gone"]));
    for (const s of story) expect(s.lastIndexOf("cheer on"), "it came back").toBeGreaterThan(s.indexOf("surprised gone"));
    expect((await lastState(phones[0])).secrets).toEqual(["flyingpants", "runawayhat"]);
    await expect(tv.locator("#found .got")).toHaveCount(2);
    await expect(phones[1].locator("#got span")).toHaveCount(2);

    // the clue button lights up one thing, then both
    await tap(phones[0].locator("#hintBtn")); await expect(phones[0].locator(".ing.clue")).toHaveCount(1);
    await tap(phones[0].locator("#hintBtn")); await expect.poll(() => phones[0].locator(".ing.clue").count()).toBeGreaterThan(0);   // two, or one when the recipe is the same thing twice
    await mix(phones[0], "rainbow", "star"); await mix(phones[1], "snowball", "marshmallow");
    await expect(tv.locator('[data-p="0"] .trans')).toBeVisible();         // leave something silly on screen for the pictures
  },
});

test("christmas cocoa: every one of the 78 mixes works, and a phone may start the game", async ({ browser }) => {
  const errors = [], ctx = await newPartyContext(browser, { speed: 60 });
  try {
    const { tv, code } = await openTv(ctx, "christmas", "cocoa", errors);
    const phones = [];
    for (let i = 0; i < 4; i++) { phones.push(await openPhone(ctx, "christmas", "cocoa", code, i, errors)); await choosePlayer(phones[i], i); }
    await expect(tv.locator("#stage .station")).toHaveCount(4);
    await expect(tv.locator("#start")).toBeVisible();
    const keys = await phones[0].locator(".ing").evaluateAll((l) => l.map((b) => b.id.slice(4)));
    expect(keys).toHaveLength(12);
    const pairs = keys.flatMap((a, i) => keys.slice(i).map((b) => [a, b]));
    await Promise.all(phones.map(async (p, i) => {
      for (const [a, b] of pairs.filter((_, k) => k % 4 === i)) {
        // one tap each, then wait for the TV: tapping again before it answers would mix a with itself
        await tap(p.locator(`#ings:not(.busy) #ing-${a}`));
        await until(`${a} goes in`, async () => (await player(p, i))?.slots[0] === a, null, { every: 25 });
        await tap(p.locator(`#ings:not(.busy) #ing-${b}`));
        await until(`${a} + ${b} wears off`, async () => !(await player(p, i)).slots.length, null, { every: 25 });
      }
    }));
    await expect(tv.locator("#start")).toBeHidden();
    const found = await tv.evaluate(() => JSON.parse(localStorage.getItem("christmas-cocoa-found")).length);
    expect(found).toBe(78);
    await expect(tv.locator("#found .got")).toHaveCount(20);
    await expect(tv.locator("#count")).toHaveText("20 of 20 secrets");
    expect(errors).toEqual([]);
  } finally { await ctx.close(); }
});
