// Peekaboo Ghosts: a phone starts, each player peeks in hiding places until they find a ghost.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

gameTest({
  season: "halloween", game: "peek",
  async play({ tv, phones }) {
    await until("lobby", async () => (await lastState(phones[0]))?.phase === "lobby");
    await tap(phones[0].locator("#actBtn"));                       // "Let's look!"
    const found = async (i) => String((await lastState(phones[i]))?.players?.[i]?.peeks || "").split(",").includes("g");
    await until("both players find a ghost", async () => (await found(0)) && (await found(1)), async () => {
      for (const p of phones) await tryTap(p.locator("#pgrid .tile:not(.peeked):not(.wiggle)"));
    }, { every: 500, timeout: 40_000 });
    await expect(tv.locator("#jars .got").first()).toBeVisible();
  },
});
