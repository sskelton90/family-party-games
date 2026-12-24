// Is each TV page smooth on a slow TV? Add one line per new game (see CLAUDE.md).
import { speedTest } from "../support/speed.mjs";
import { tryTap, lastState } from "../support/party.mjs";

const tapAll = (sel) => async ({ phones }) => { for (const p of phones) await tryTap(p.locator(sel)); };

// games lists (backdrops only)
speedTest({ season: "halloween", game: "menu" });
speedTest({ season: "christmas", game: "menu" });

// Halloween: the busiest moments of each game
speedTest({ season: "halloween", game: "bubble", drive: tapAll("#bigbtn") });
speedTest({ season: "halloween", game: "race",
  before: async ({ phones }) => { await tryTap(phones[0].locator("#bigbtn")); },
  drive: async ({ phones }) => {
    if ((await lastState(phones[0]))?.phase === "done") await tryTap(phones[0].locator("#bigbtn"));
    for (const p of phones) await tryTap(p.locator("#bigbtn"));
  } });
speedTest({ season: "halloween", game: "knock",
  before: async ({ phones }) => { await tryTap(phones[0].locator("#actBtn")); },
  drive: tapAll("#pdoors .pdoor:not(.open):not(.knocked)") });
speedTest({ season: "halloween", game: "potion", drive: async ({ phones }) => {
  for (const p of phones) { await tryTap(p.locator("#ing-frog")); await tryTap(p.locator("#ing-star")); } } });
speedTest({ season: "halloween", game: "peek",
  before: async ({ phones }) => { await tryTap(phones[0].locator("#actBtn")); },
  drive: tapAll("#pgrid .tile:not(.peeked):not(.wiggle)") });
speedTest({ season: "halloween", game: "monster", drive: async ({ phones }) => {
  const foods = ["banana", "cheese", "beans", "sock", "doughnut"];
  for (const p of phones) await tryTap(p.locator(`#food-${foods[Math.floor(Math.random() * foods.length)]}`)); } });
speedTest({ season: "halloween", game: "count",
  before: async ({ phones }) => { for (const p of phones) await p.locator("#lvl-little").click(); },
  drive: tapAll("#answers button") });
speedTest({ season: "halloween", game: "pumpkin", drive: async ({ phones }) => {
  for (const p of phones) await p.locator("#surpriseBtn").click({ timeout: 1000 }).catch(() => {}); } });
// Christmas
// Cracker Pull: everyone pulls (two crackers at once: bangs, confetti, toys and Rudolph), and a new round starts when it ends
speedTest({ season: "christmas", game: "cracker", phones: 4, drive: tapAll("#bigbtn") });
speedTest({ season: "christmas", game: "band", phones: 4, before: async ({ phones }) => { await tryTap(phones[0].locator("#bigbtn")); }, drive: tapAll("#bigbtn") });
// Snowman Builder: four snowmen being redressed all the time (surprise = every part at once)
speedTest({ season: "christmas", game: "snowman", phones: 4, drive: tapAll("#surpriseBtn") });
// Snow Globes: four globes in a blizzard at once (each phone shakes and taps), snow swirling on the canvas
const shakeAll = async ({ phones }) => {
  for (const p of phones) {
    await p.evaluate(() => { for (let k = 0; k < 8; k++) window.dispatchEvent(new DeviceMotionEvent("devicemotion", { accelerationIncludingGravity: { x: k % 2 ? 16 : -16, y: 0, z: 9.8 }, interval: 16 })); }).catch(() => {});
    await tryTap(p.locator("#bigbtn"));
  }
};
speedTest({ season: "christmas", game: "globe", phones: 4, drive: shakeAll });
// Icing Artists: four phones icing and sprinkling their biscuits at once (the TV draws every new line)
const iceAll = async ({ phones }) => {
  for (const p of phones) {
    if (!(await p.locator("#drawui").isVisible())) { await tryTap(p.locator("#bigbtn.go")); continue; }
    const box = await p.locator("#pcv").boundingBox(); if (!box) continue;
    const y = box.y + box.height * (.3 + Math.random() * .4);
    await p.mouse.move(box.x + box.width * .3, y); await p.mouse.down();
    await p.mouse.move(box.x + box.width * .7, y + box.height * .05, { steps: 5 }); await p.mouse.up();
    await tryTap(p.locator("#sprBtn"));
  }
};
speedTest({ season: "christmas", game: "icing", phones: 4, before: async ({ phones }) => { await tryTap(phones[0].locator("#bigbtn")); }, drive: iceAll });
// Unwrap It!: four players ripping paper at once (flying strips, surprises, the Robin), and new rounds when it ends
speedTest({ season: "christmas", game: "unwrap", phones: 4, drive: tapAll("#bigbtn") });
// Sleigh Ride: four sleighs steering up and down at once, presents dropping down chimneys, and new rounds when it ends
speedTest({ season: "christmas", game: "sleigh", phones: 4, before: async ({ phones }) => { await tryTap(phones[0].locator("#bigbtn")); },
  drive: async ({ phones }) => { for (const p of phones) { if (!(await tryTap(p.locator(Math.random() < .5 ? "#upBtn" : "#downBtn")))) await tryTap(p.locator("#bigbtn")); } } });
// Light Up the Street: four streets decorated, everyone holds, then the busiest bit: the switch-on, Santa's flight and every bulb twinkling
speedTest({ season: "christmas", game: "lights", phones: 4, seconds: 7, before: async ({ phones }) => {
  const phase = async () => (await lastState(phones[0]))?.phase;
  await tryTap(phones[0].locator("#bigbtn"));
  for (let k = 0; k < 400 && (await phase()) !== "hold"; k++)
    for (const p of phones) for (const d of ["lights", "wreath", "snow"]) await tryTap(p.locator(`#dec-${d}:not(.full)`));
  for (const p of phones) await p.locator("#bigbtn").dispatchEvent("pointerdown", { isPrimary: true, button: 0, pointerType: "touch" }).catch(() => {});
  for (let k = 0; k < 100 && (await phase()) !== "lit"; k++) await phones[0].waitForTimeout(100);
} });
// Special Delivery: four sleighs flying along four streets, everyone tapping (presents down chimneys and bouncing off roofs)
speedTest({ season: "christmas", game: "chimney", phones: 4, before: async ({ phones }) => { await tryTap(phones[0].locator("#bigbtn")); },
  drive: tapAll("#bigbtn") });
// Reindeer Race: four reindeer hopping at once, Rudolph flying off with a hat and the pants blowing away; a new race when it ends
speedTest({ season: "christmas", game: "reindeer", phones: 4,
  before: async ({ phones }) => { await tryTap(phones[0].locator("#bigbtn")); },
  drive: async ({ phones }) => {
    if ((await lastState(phones[0]))?.phase === "done") await tryTap(phones[0].locator("#bigbtn"));
    await Promise.all(phones.map((p) => tryTap(p.locator("#bigbtn"))));
  } });
// Candy Cane Crush: four toys stomping at once, canes shattering and pieces flying to the giant cane
speedTest({ season: "christmas", game: "crush", phones: 4, before: async ({ phones }) => { await tryTap(phones[0].locator("#bigbtn")); },
  drive: async ({ phones }) => { for (const p of phones) await tryTap(p.locator("#bigbtn"), { times: 2, phase: "play" }); } });
// Hot Chocolate: four toys going silly at once (spinning, bouncing, glowing) in a shower of stars and sweets
speedTest({ season: "christmas", game: "cocoa", phones: 4,
  drive: async ({ phones }) => { for (const p of phones) { await tryTap(p.locator("#ing-star")); await tryTap(p.locator("#ing-sweet")); } } });
