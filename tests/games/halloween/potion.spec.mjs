// Potion Pot: each phone drops two ingredients into its own pot and a potion brews on the TV.
import { gameTest, expect, lastState, until, tap } from "../../support/party.mjs";

gameTest({
  season: "halloween", game: "potion",
  async play({ phones }) {
    for (const [i, p] of phones.entries()) {
      await tap(p.locator("#ing-frog"));
      await expect(p.locator("#slot0")).toHaveClass(/full/);
      await tap(p.locator(i ? "#ing-star" : "#ing-ice"));
    }
    await until("both potions brew", async () => {
      const st = await lastState(phones[0]);
      return !!(st?.players?.[0]?.brewing && st?.players?.[1]?.brewing);
    });
    await expect(phones[0].locator("#padTitle")).not.toHaveText("Pick two things!");
  },
});
