// Icing Artists: a biscuit each. Drawing on a phone pipes icing onto that player's own biscuit on the TV,
// from the same-sized icing bag. Three biscuits (a gingerbread person, a star, a tree) with the pants
// and hat gags on the first, then they take a bow, Rudolph nibbles every star, and everyone gets a rosette.
import { gameTest, expect, lastState, until, tap, tryTap } from "../../support/party.mjs";

// a finger scribble across the phone's biscuit (mouse events become pointer events)
async function scribble(phone, rows = 3) {
  const box = await phone.locator("#pcv").boundingBox();
  if (!box) return;
  const at = (x, y) => [box.x + box.width * x, box.y + box.height * y];
  await phone.mouse.move(...at(.3, .3));
  await phone.mouse.down();
  for (let r = 0; r < rows; r++) {
    await phone.mouse.move(...at(.7, .32 + r * .12), { steps: 6 });
    await phone.mouse.move(...at(.3, .38 + r * .12), { steps: 6 });
  }
  await phone.mouse.up();
}
const canDraw = (phone) => phone.locator("#drawui").isVisible();
// the TV's picture of player p's current biscuit
const tvBiscuit = (tv, p) => tv.evaluate((p) => document.querySelector(`#stage .col[data-p="${p}"] .slot canvas`)?.toDataURL(), p);

gameTest({
  season: "christmas", game: "icing", speed: 8,                         // fast-forward the timer, gags and show
  async play({ tv, phones }) {
    await expect(tv.locator("#stage .col")).toHaveCount(2);              // a column each
    await tap(phones[0].locator("#bigbtn"));                              // a phone starts the round
    await until("the round starts", async () => (await lastState(phones[0]))?.phase === "play");
    for (const p of phones) await expect(p.locator("#drawui")).toBeVisible();
    await until("both biscuits are drawn", async () => !!(await tvBiscuit(tv, 0)) && (await tvBiscuit(tv, 0)) === (await tvBiscuit(tv, 1)));

    // drawing on phone 0 uses its icing and ices its own biscuit on the TV, nobody else's
    await scribble(phones[0]);
    await until("the TV takes phone 0's icing", async () => (await lastState(phones[0]))?.players?.[0]?.bag < 0.9);
    const s = await lastState(phones[0]);
    expect(s.players[1].bag).toBe(1);
    await until("player 0's biscuit has icing", async () => (await tvBiscuit(tv, 0)) !== (await tvBiscuit(tv, 1)));
    const plain = await tvBiscuit(tv, 1);
    await tap(phones[1].locator("#sprBtn"));                              // sprinkles are free
    await until("player 1's biscuit gets sprinkles", async () => (await tvBiscuit(tv, 1)) !== plain);
    expect((await lastState(phones[0])).players[1].bag).toBe(1);

    // keep icing and tapping ✅ through all three biscuits, then the show
    const shapes = new Set();
    const play = async () => {
      const st = await lastState(phones[0]);
      if (st?.phase === "play") shapes.add(st.shape);
      await Promise.all(phones.map(async (p) => {                         // both children draw at once
        if (!(await canDraw(p).catch(() => false))) return;
        await scribble(p, 2).catch(() => {});
        await tryTap(p.locator("#doneBtn:not(.hide)"));
      }));
    };
    await until("three biscuits, then the show", async () => (await lastState(phones[0]))?.phase === "done", play, { timeout: 90_000 });
    expect([...shapes].sort()).toEqual(["person", "star", "tree"]);
    const end = await lastState(phones[0]);
    expect(end.pantsDone, "the pants came back").toBe(true);
    expect(end.hatBack, "the Robin gave the hat back").toBe(true);
    expect(end.nibbled, "Rudolph nibbled the stars").toBe(true);
    await expect(tv.locator("#stage .plate .bis")).toHaveCount(6);       // three biscuits each, on their plates
    await expect(tv.locator("#stage .bis .hat.wonky")).toHaveCount(1);   // …one hat a bit wonky
    await expect(tv.locator("#stage .ipants.back")).toHaveCount(1);      // …and one pair of pants upside down
    await expect(tv.locator("#stage .col.won")).toHaveCount(2);          // a rosette each
    await expect(phones[0].locator("#bigbtn")).toHaveClass(/go/);        // and a phone can play again
  },
});

gameTest({
  season: "christmas", game: "icing", phones: 1, speed: 8,
  title: "christmas icing: a lone player gets the Robin's company, and odd messages are ignored",
  async play({ tv, phones }) {
    const [phone] = phones;
    // listen in on this phone's link, so the test can send messages a real phone never would
    await phone.addInitScript(() => {
      const post = BroadcastChannel.prototype.postMessage;
      BroadcastChannel.prototype.postMessage = function (m) { if (m && m.k === "data") window.__link = { cid: m.cid, to: m.to }; return post.call(this, m); };
    });
    await phone.reload();
    await expect(phone.locator("#dot")).toHaveClass(/ok/, { timeout: 15_000 });
    await tap(phone.locator("#bigbtn"));
    await until("the round starts", async () => (await lastState(phone))?.phase === "play");
    await until("the Robin perches by the biscuit", async () => (await lastState(phone))?.robin === 0);

    const forge = (acts) => phone.evaluate((acts) => {
      const bc = new BroadcastChannel("fake-peerjs");
      for (const a of acts) bc.postMessage({ k: "data", cid: window.__link.cid, to: window.__link.to, data: { t: "act", p: 0, ...a } });
      bc.close();
    }, acts);
    await forge([
      { a: "ice", k: 1, c: 99, pts: [100, 100, 200, 200] },             // a colour that isn't on the list
      { a: "ice", k: 2, c: 1, pts: [100, 100, 5000, 200] },             // off the biscuit
      { a: "ice", k: 3, c: 1, pts: [0.5, 100, 200, 200] },              // not whole numbers
      { a: "ice", k: 4, c: 1, pts: Array(200).fill(500) },              // too many points
      { a: "ice", k: 5, c: 1, pts: "<img src=x onerror=alert(1)>" },
      { a: "sprinkle", pts: [500, 500], cs: [42] },
      { a: "cheat" },
    ]);
    await tv.waitForTimeout(400);
    expect((await lastState(phone)).players[0].bag, "bad messages used no icing").toBe(1);
    await forge([{ a: "ice", k: 6, c: 1, pts: [300, 500, 700, 500] }]);  // …while a good one does
    await until("a good message ices", async () => (await lastState(phone))?.players?.[0]?.bag < 1);

    await until("three biscuits, then a rosette", async () => (await lastState(phone))?.phase === "done", async () => {
      if (await canDraw(phone).catch(() => false)) { await scribble(phone, 1).catch(() => {}); await tryTap(phone.locator("#doneBtn:not(.hide)")); }
    }, { timeout: 90_000 });
    await expect(tv.locator("#stage .plate .bis")).toHaveCount(3);
    await expect(tv.locator("#stage .col.won")).toHaveCount(1);
  },
});
