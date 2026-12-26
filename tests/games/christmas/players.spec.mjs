// Six characters, but at most four play at once. Extra phones share a character; nobody is shut out.
import { test, expect, newPartyContext, openTv, openPhone, choosePlayer, lastState, until } from "../../support/party.mjs";

const seats = async (phone) => Object.keys((await lastState(phone))?.seats || {}).map(Number).sort();

test("christmas: Capy and Marshall can play, and a fifth character has to wait for a place", async ({ browser }) => {
  const errors = [], ctx = await newPartyContext(browser);
  try {
    const { tv, code } = await openTv(ctx, "christmas", "unwrap", errors);
    const phones = [];
    for (const [n, i] of [0, 1, 4, 5].entries()) { phones.push(await openPhone(ctx, "christmas", "unwrap", code, n, errors)); await choosePlayer(phones[n], i); }
    await expect(tv.locator("#stage .space")).toHaveCount(4);
    await expect(tv.locator('#stage [data-toy="capy"]')).toHaveCount(1);
    await expect(tv.locator('#stage [data-toy="marshall"]')).toHaveCount(1);

    // a fifth phone: the two left over are greyed out, the four playing can be shared
    const fifth = await openPhone(ctx, "christmas", "unwrap", code, 4, errors);
    await expect(fifth.locator("#who-2")).toBeDisabled(); await expect(fifth.locator("#who-3")).toBeDisabled();
    // even if it asks (say, it remembered Phil from yesterday), the TV says no and it chooses again
    await fifth.evaluate(() => { const b = document.getElementById("who-2"); b.disabled = false; b.click(); });
    await expect(fifth.locator("#who")).toBeVisible();
    await expect(tv.locator("#stage .space")).toHaveCount(4);
    expect(await seats(phones[0])).toEqual([0, 1, 4, 5]);
    await choosePlayer(fifth, 4);
    await expect(tv.locator("#stage .space")).toHaveCount(4);

    // someone already playing can swap to a free character, though all four places are taken
    await phones[0].locator("#swap").click();
    await expect(phones[0].locator("#who-2")).toBeEnabled();
    await choosePlayer(phones[0], 2);
    await until("Phil takes Doggy's place", async () => (await seats(phones[0])).join() === "1,2,4,5");
    await expect(tv.locator("#stage .space")).toHaveCount(4);

    // when a phone leaves, its place is free again
    await phones[1].close();
    await phones[0].locator("#swap").click();
    await expect(phones[0].locator("#who-0")).toBeEnabled();
    expect(errors).toEqual([]);
  } finally { await ctx.close(); }
});

test("christmas: the TV's keyboard stops at four players", async ({ browser }) => {
  const errors = [], ctx = await newPartyContext(browser);
  try {
    for (const [game, space] of [["unwrap", "#stage .space"], ["cocoa", "#stage .station"], ["reindeer", ".lane"], ["lights", "#stage .space"]]) {
      const { tv } = await openTv(ctx, "christmas", game, errors);
      await tv.locator("#startBtn").click();
      for (const k of "123456") await tv.keyboard.press(k);
      await expect(tv.locator(`${space}`), game).toHaveCount(4);
      await tv.close();
    }
    expect(errors).toEqual([]);
  } finally { await ctx.close(); }
});
