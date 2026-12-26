# Family Party Games

Phone-as-controller party games for the TV, made for two children (aged 2 and 5) and their family.
The TV shows the game; each player's phone is the controller. There's one set of games per season,
Halloween and Christmas so far. It's a static site with no build step, served by GitHub Pages at
https://stevenskelton.co.uk (the custom domain belongs to this repo; see `CNAME`).

- `/` sends visitors to the current season (date rules in the root `index.html`; `?season=halloween` picks one by hand)
- `/halloween-game/`: Halloween 2026, finished (tag `halloween-2026` is the version before the move into folders)
- `/christmas-game/`: Christmas 2026, built one game at a time from GitHub issues (milestone "Christmas 2026")

## The rules (every season, every game)

**A 2-year-old can play it**
- Huge tap targets, nothing to read, no way to lose.
- The TV announces things out loud (speechSynthesis, `lang = "en-GB"`).

**Fair, so the kids don't argue**
- Each player has their own space on the TV and their own things to tap.
- Equal treats for everyone (same jar size, same number of layers, same number of doors…).
- Everyone gets a prize at the end.
- Races have catch-up: players behind get bigger hops (see Spooky Derby), and a slow snail joins a lone racer.
- Team games share one score.

**Comically silly, never scary.** Every season has the family in-jokes as gags:
- "Where are my pants?!": pants blow away and come back.
- "I want my hat back!": a cheeky character steals a hat and gives it back.

The phrases are in `SEASON.gags`. The thief is always an extra character, never one of the players.
A joke every round stops being funny, so the jokes are rationed: the TV calls `KIT.gags()` as each round starts
and gets `{ pants, hat }`. At most one joke a round, each about one round in three, never the same one twice running
(a shuffled bag in sessionStorage, shared by every game in the visit). A round without a joke counts it as done.

**Names and players**
- Place names use alliteration (`SEASON.places`).
- Up to 4 players, each with a character and a colour (`SEASON.players`). Christmas has 6 characters to pick from, but still at most 4 play at once (`MAX_PLAYERS`).
  The TV gives out the places and sends them as `seats` in every state. When all 4 are taken, the picker greys out the characters nobody is playing;
  an extra phone shares a character. A phone that asks for one anyway gets `{t:"full"}` and chooses again (`tests/games/christmas/players.spec.mjs`).

**The TV may be weak** (a Chromecast with Google TV running TV Bro, or an iPad over HDMI)
- Animate only `transform` and `opacity`, and use no filters on moving things. `npm run check` enforces this for `@keyframes`.
- Canvas games: draw pictures once into a sprite cache, drop quality automatically when fps falls, and cap the frame step (see Bubble Pop).
- When the TV struggles, add `body.kit-calm`; the backdrop then holds still.
- **The TV start never waits on fullscreen or wake-lock promises**, because some TV browsers never settle them. Fire and forget: `navigator.wakeLock.request("screen").catch(() => {})`.
- Phones can start rounds (they send `{a:"start"}`), even while the TV's Start overlay is up: the game presses Start itself and calls
  `KIT.soundCheck()`, which shows a small "Press OK on the TV for sound" note if the browser kept the sound locked.

**Toddlers mash, and wander off** (`tests/games/christmas/toddlers.spec.mjs`)
- Prizes stay up at least 5 seconds: `begin()` ignores taps until `SHOW_MS` after the round ended.
- A phone that's been put down never holds up a round: a timer, auto-play or the Robin finishes for it.
- Queues of taps have a limit (Snowman Builder keeps one waiting change per part).
- The phone's 🎮 button needs a hold (`SEASON.menuHold`), and phones keep their screens awake (both in `net.js`).

**Safe messages**
- Validate everything from a phone against fixed lists (player number, action name, item keys) before using it.
- Never put message text into `innerHTML`; build elements and use `textContent`.

**Phones:** iPhone, Pixel and iPad, in both orientations. Use `dvh` and the `env(safe-area-inset-*)` insets. Test portrait 390×844 and a landscape phone.

## Layout

```
index.html                 season switch (root); bubble.html etc. are stubs forwarding old Halloween links
halloween-game/            8 games + index.html (games list) + theme.js + theme.css
christmas-game/            index.html (games list) + theme.js + theme.css + voices.html (pick the TV voice); games get added here
shared/
  net.js                   connection layer (PeerJS); season-aware via window.SEASON
  kit.js                   window.KIT sound kit
  props.js                 window.PROPS: drawn props with a sticker edge (Robin, Rudolph, sled, hats, presents…)
  cast.js                  window.CAST: draws the players (toy pictures or emoji) and puts hats on them
  art/toys/                the toys' pictures: <toy>-{stand,wave,cheer,surprised}.webp and head crops
  kit.css                  storybook look: sky, stars, hills, fog, snow, moon, sticker buttons, join card
  menu.css                 games-list page layout
  menu.js                  games list on a big screen: sizes the cards so every game fits, below the QR card
  oops.js                  "Oops, part of the game didn't load" catcher (load first in <head>)
  vendor/                  peerjs.min.js (1.5.4), qrcode.js (qrcode-generator 1.4.4)
templates/                 game.html + game.spec.mjs, used by `npm run new-game`
tests/                     Playwright: games/<season>/<id>.spec.mjs, site/, speed/, visual/, support/
tools/                     serve.mjs, stamp.mjs, lint-motion.mjs, new-game.mjs, art/christmas.py
.github/                   workflows (tests, deploy) and the game issue template
```

Each game is **one self-contained HTML file**: its own `<style>` and `<script>`, plus the shared files.
The page order matters:

```html
<html lang="en" data-season="christmas">
<head> … <script src="../shared/oops.js?v=…"></script> … fonts …
  <style>/* the game's own CSS */</style>
  <link rel="stylesheet" href="../shared/kit.css?v=…">
  <link rel="stylesheet" href="theme.css?v=…">
  <style>/* this game only */ :root { --hill: 13vh; }</style>
</head>
<body>
  backdrop layers (.sky, .kit-stars, .kit-land, .kit-snow or .kit-fog, .moon)
  <script src="../shared/kit.js?v=…"></script>
  #home, #screen (TV), #pad (phone) sections …
  <script src="../shared/vendor/peerjs.min.js?v=…"></script>
  <script src="../shared/vendor/qrcode.js?v=…"></script>
  <script src="theme.js?v=…"></script>        <!-- window.SEASON: before net.js -->
  <script src="../shared/props.js?v=…"></script> <!-- window.PROPS: after theme.js, before cast.js -->
  <script src="../shared/cast.js?v=…"></script>  <!-- window.CAST: after props.js -->
  <script src="../shared/net.js?v=…"></script>
  <script>/* the game */</script>
```

Every `?v=` is a content hash. **Run `npm run stamp` after changing any shared or theme file**; CI fails if a hash is stale.
`npm run stamp` also stamps picture paths written as `"../shared/….webp?v=…"` inside scripts (as in `shared/cast.js`).

## Shared pieces

### `Net` (shared/net.js)
- **How a game connects:**
  - The TV page (`?tv=1`) hosts PeerJS id `{SEASON.prefix}-{game}-{CODE}`. Halloween's prefix is `familyparty`, Christmas's is `familyxmas`, so the seasons can't cross-connect.
  - The 4-letter code is kept in sessionStorage (`{prefix}-tv-code`) for the whole visit.
  - Phones open `game.html?join=CODE`.
- **Moving between pages:**
  - `tv.goto("menu" | game)` sends `{t:"goto"}` to every phone; they follow, and so does the TV.
  - Only `"menu"` and ids in `SEASON.games` are allowed.
  - A phone's 🎮 button sends `{t:"menu"}`.
- **TV API:** `Net.host(game, { onReady(code), onJoin(c), onLeave(c), onMessage(m, c), onProblem })` returns `{ broadcast, send, count, goto }`.
- **Phone API:** `Net.join(game, code, { onStatus, onMessage })` returns `{ send, isOpen, menu }`.
- **Helpers:** `joinCard(code)` (QR card; goes compact once phones join), `setCount(n)`, `tvMenuButton()` (needs a `.topbar`), `padMenuButton(link)` (needs a `.pad-top`), `askCode(cb)`, `codeFromUrl()`, `tvFromUrl()`, `isTv()`.
- **Built in:** connection help messages, a retry when a link stalls (15 s), STUN/TURN servers.
- **Games use the "connection START/END" block** (copy it from the template): the TV broadcasts `{t:"state", …}`, and phones send `{t:"hello", p}` and `{t:"act", p, a: "…", …}`.

### `CAST` (shared/cast.js)
Every player picture goes through `CAST`, never `textContent = pl.face`, so a toy looks the same in every game.
- `CAST.face(pl, cls, pose)` makes a `<span>`; `CAST.set(el, pl, pose)` fills an existing element (calling it again only changes the pose, so there's no flicker).
- `CAST.pose(el, pose)`: `"head"` (smiling), `"cheer"` (finished, prizes) or `"surprised"` (hat stolen, pants gone). Emoji players ignore it.
- A toy picture is 1em tall in a 1.15em box, so size it with `font-size` like an emoji. The wider poses (arms up) spill sideways, so a pose change never moves the layout.
- `CAST.wear(el, kind, cls, color)` puts on a hat (`"santa"`, `"bobble"` or `"crown"`) and returns it, so the game can fade or animate it.
  Where it sits, per toy and pose, is the `HATS` table in `cast.js`. Fluffhorn's goes over one ear, so the horn shows.
- Give the element the class `seat` and the toy sits in a little pile of snow, which hides the flat bottom of its picture.
  Leave it out when something else covers the bottom (a sled, a reindeer's blanket, pants).
- The player art has no clothes, so it works in every season.
  Put the face and its hat (and pants) in one wrapper and animate the wrapper, so the hat stays on during a bounce or wiggle.
- Text-only places (speech, toasts) use `pl.name`; `pl.face` (an emoji) is only the stand-in for players without a toy.

### `PROPS` (shared/props.js, Christmas games only)
Drawn props with the same edge as the toys' pictures: a dark ink line, then a white sticker edge. Emoji look soft next to the toys, and differ on every TV.
- `PROPS.put(el, text)` writes text, with each emoji in its `MAP` shown as its drawing (🐦 Robin, 🦌 Rudolph, 🎁 🩲 🎅 🏠 🎄 ⛄ 🔔…, every toy and prize, and Special Delivery's neighbours and their wishes).
  Use it instead of `textContent` for anything that may hold one; the games' `el(tag, cls, text)` does. In the page itself, write `<span data-px>🎁</span>`.
  The emoji is still the data (messages, state, tests): only the picture changes. Size it with `font-size`, like an emoji.
- A few drawings are not in `MAP`, because other games still show the emoji: use `PROPS.art("star")`, `"snowflake"`, `"steam"` or `"bulb"`. The mug's drink colour is `var(--liquid)`.
- `PROPS.sticker(el, text)` is for prizes: the drawing, or the emoji on a white sticker disc.
- `PROPS.art(name, cls)` makes one drawing as an `<svg>`. The sled and the reindeer come in a back and a front (`sledBack`, `sledFront`, `deerBack`, `deerBlanket`, `deerFront`), with the toy between them.
- `PROPS.hat(kind, cls, color)` is a hat on its own (what a thief carries). `PROPS.flip(el)` turns something round: everything is drawn facing right.
- Colours are tokens; `var(--c)` is the player's. The drawings also need `--fur --fur-far --cream --antler --sky --plum --blush` in the season's `theme.css`.
- Halloween doesn't load it. Adding a drawing: one line in `ART` (`cut([outline, colour], …)` draws the main shapes with their white edge; add the details after it), and its emoji in `MAP`.

### `KIT` (shared/kit.js)
Web Audio with layered tones, a small echo room and filtered noise. Call `KIT.ctx()` from a tap to unlock sound.
- **Building blocks:** `tone(type, f0, f1, dur, vol, delay, vib, rate)`, `noise({f0, f1, q, type, dur, vol, delay, attack, echo, pan})`
- **Effects:** `pop`, `boing(f)`, `knock`, `chomp`, `sparkle`, `whoosh`, `wind`, `rustle`, `blub`, `splash(f)`, `poof`, `ding(f)`, `fanfare(notes)`
- **Christmas:** `jingle(v, shakes, delay)` (sleigh bells), `bell(f, v, dur, delay)`, `bellFanfare(notes, v, step)`
- **The in-jokes:** `gags()` says which joke (if any) this round has; see "Comically silly" above.
- **The announcer:** `say(text, { queue, minor, pitch, rate })`. Christmas games and the template speak only through it.
  - It picks the most natural voice the device has: the one picked on `<season>/voices.html` (localStorage `kit-voice`), then `SEASON.voice.prefer`, then Edge's "Natural" voices, Chrome's "Google UK English", Apple's Premium/Enhanced voices, then any en-GB voice.
  - If an online voice fails (no internet), the line is said again with a voice on the device.
  - Queued lines that would come out over 5.5 seconds late are skipped, except the in-jokes, which cut in; `keep: true` says a line anyway.
  - Keep the pitch near 1 (`SEASON.voice.pitch`): a high pitch makes synthetic voices sound robotic.
  - Halloween games still have their own `speak()`.

### Look (shared/kit.css + `<season>/theme.css`)
- **Tokens:**
  - colours: `--night --dusk --glow --moon --ink --text --paper --glass --glass-line`
  - accents: `--candy` (main: orange at Halloween, berry red at Christmas) and `--slime` (second: green)
  - Christmas also has `--plate` (dark, behind names and messages on the TV), `--lane` (behind race lanes) and `--safe-x --safe-y` (the TV's safe area)
  - fonts: `--display` (title font)
  - sizes and shapes: `--hill` (height of the hills; set per game), `--wobble`, `--outline`
- **Use tokens, not raw colours**, so a reskin is a theme swap.
- **Sticker styling comes for free** on these classes: `.choice`, `.pick`, `.bigbtn`, `.card`, `.start`, and pad buttons.
- **Backdrops:**
  - Halloween: `.kit-fog`
  - Christmas: `.kit-snow` with 2 `<i>` (a 3rd is supported, but costs a weak TV more), plus snowy hills with cottages whose windows flicker
- **Changing the Christmas art:** edit and re-run `python3 tools/art/christmas.py` (it rewrites the SVG data in place).

### Seasons (`<season>/theme.js` → `window.SEASON`)
- **Fields:** `id`, `name`, `prefix` (unique per season), `games` (ids allowed for `goto`), `players` (`name, toy, face, color, glow`), `places`, `gags`, `voice` (`lang, pitch, rate, prefer`).
- **Christmas cast: the children's own toys.** Doggy (light blue) and Fluffhorn (pink) belong to the 5-year-old; Wendy (yellow) and Phil (green) to the 2-year-old. Capy (lilac) and Marshall (red) joined later.
  - Their pictures were made from photos in an image tool (one 2×2 character sheet per toy: stand, wave, cheer, surprised; no clothes or hats; Capy's scarf and Marshall's bobble hat are part of their pictures, so game hats go on top), then cut out with `tools/art/cutout.py sheet.jpg shared/art/toys/<toy> stand wave cheer surprised --head=stand,cheer,surprised` (`--cut=.5` for Capy's big head). **Never commit the photos.**
  - The thieves are a 🐦 Robin and Rudolph (a red nose and a name tag), both drawn in `shared/props.js`.

- **Christmas places:** Tinsel Terrace, Candy Cane Close, Snowball Street, Jingle Junction, Gingerbread Grove, Frosty Fields, Mistletoe Meadow, Pudding Parade.
- **Adding a season:** copy `christmas-game/` (theme.js with a new prefix, theme.css, index.html) and add it to `SEASONS` in the root `index.html`. Also add its error emoji in `shared/oops.js`, and its fonts and backdrop in `tools/new-game.mjs`.

## Making a new game

1. `npm run new-game -- christmas cracker "Cracker Pull" "🎉🎩🃏" "Pull a cracker together. BANG!"`
   This creates:
   - `christmas-game/cracker.html`: a working "tap to fill your jar, everyone wins" game with the full frame
   - `tests/games/christmas/cracker.spec.mjs`
   - a speed-check line
   - the id in `SEASON.games` and a card on the games list
2. Replace the mechanics in the TV section (`startScreen`) and the phone section (`startPad`). Keep:
   - the home screen
   - the Start overlay (no awaits)
   - the "Who are you?" picker (remembered in localStorage as `{season}-{game}-player`)
   - the 🎮 and ← Games buttons
   - the connection block
   - keyboard play on the TV (1–6 for players, up to 4 at once, Space to start)
3. Write the test (below), then run `npm test -- cracker`, `npm run test:speed:changed` and `npm run check`.
4. Try it locally: `npm run serve -- --fake-peer`, then open `http://localhost:8123/christmas-game/cracker.html?tv=1` in one tab, and `…?join=CODE` in two more.

### Checklist for every game
- [ ] Works with 1, 2, 3 and 4 phones. Each player gets their own space on the TV, and everyone gets the same amount.
- [ ] Nothing to read on the phone. One or two big buttons, with pictures not words; at least 25% of the screen width each.
- [ ] No losing. Everyone ends with a prize or a cheer, nobody is "out", and nobody waits long (pair players or take turns).
- [ ] Pants gag and hat gag included, in this season's clothes. The thief gives the hat back.
  Each round asks `KIT.gags()` whether it has them; the game must still finish when it has neither.
- [ ] The TV says the important things out loud (en-GB), in short sentences.
- [ ] Sounds come from `KIT`. Each player gets their own pitch, and a fanfare (or `bellFanfare`) plays for the big moment.
- [ ] Props that have a drawing use it (`PROPS`), hats go on with `CAST.wear`, and no toy shows the flat bottom of its picture (`seat`).
- [ ] Animations use only transform and opacity; no filters on moving things. A canvas uses a sprite cache and a capped `dt`.
- [ ] The TV Start doesn't wait on wake-lock or fullscreen. Phones can start or restart rounds.
- [ ] Phone messages are checked against fixed lists. Text goes into `textContent`, never `innerHTML`.
- [ ] Phone layout works portrait and landscape on iPhone, Pixel and iPad (`dvh`, safe-area insets).
- [ ] Network delay is tolerated. Timing windows are generous (≥250 ms) and the TV, not the phone, decides what happened.
- [ ] Added to `SEASON.games` and the games-list card (done by `new-game`), and `npm run stamp` run.
  The card has exactly 3 emoji, a set no other game uses: on the TV the kids pick by picture and name (the description shows on phones only).
- [ ] The e2e test passes, the speed check reports similar or better fps than the Halloween games, and screenshots are attached to the PR.

## Testing

```
npm ci && npx playwright install --with-deps chromium     # once
npm test                  # every game (TV + 2 phones each) and site test
npm test -- cracker       # one game
WORKERS=6 npm test        # quicker, but maxes out the computer (the default is at most 3 at once)
npm run test:speed        # TV frame rate at 5x CPU throttle (report-only; fails below 15 fps)
npm run test:speed -- -g cracker   # one game (all speed checks share one file, so use -g)
npm run test:speed:changed         # only the pages changed since main (what pull requests run)
npm run check             # ?v= stamps up to date + motion rule
npm run test:visual -- --update-snapshots   # record page screenshots before a big refactor…
npm run test:visual                         # …and compare after (not in CI; fonts differ per machine)
SCREENSHOTS=docs/screenshots npm test -- cracker   # save tv.png / phone0.png / phone1.png for a PR
```

**How the tests link the TV and phones**
- `tests/support/fake-peer.js` replaces PeerJS in tests. It links pages over BroadcastChannel, with no internet or WebRTC needed.
- Every message is logged in `window.__fakePeer`; for example, `lastIn("state")` returns the latest state a page received.
- `window.__fakePeerLatency = 150` adds network delay. Use it for rhythm games.
- The tests hold the backdrop (stars, snow, fog, firelight) still, like `body.kit-calm`: without a GPU, drawing it on every page took most of the test time. The speed check keeps it moving.
- The speed check uses `makeBridge()`, which puts each phone in its own browser process.

**Writing a game test (`tests/games/<season>/<id>.spec.mjs`)**
- `gameTest({ season, game, play })` opens the TV and two phones, picks players 0 and 1, and taps Start on the TV.
- Game tests see both jokes every round (`window.__gags = "both"`, set by `newPartyContext`; pass `gags: ""` for the real ration).
- `speed: 8` fast-forwards the game's own waits (shows, cut-scenes, helpers). The game must support it: divide its timer delays by `window.__testSpeed` (see Cracker Pull's `FAST`). Use it for games with long shows between taps.
- Then it calls `play({ tv, phones })`, takes screenshots, and checks that everyone follows 🎮 back to the games list and that no page threw an error.
- **Helpers:**
  - `tap(locator)` presses a button (pointerdown, pointerup, click in one round trip). Games listen for `pointerdown`, and wobbling buttons never count as "stable" for Playwright's `click()`.
  - `tryTap(locator, { times, phase, glow })` is the same, inside loops. `times: 3` mashes in one round trip.
    **Loops that tap until the round ends must pass `phase: "play"`** (the game's playing phase): otherwise a tap that lands just after the end hits "play again" and starts a new round (this was the Unwrap It! flake in #32).
    `glow: i` taps only while player i's target glows (timed taps, as in Special Delivery).
  - `until(what, done, step)` repeats `step` until `done`, pausing 80 ms between steps. Tap the phones in parallel (`Promise.all`), not one after another.
  - `lastState(phone)` returns the TV's latest broadcast.
- **Keep tests quick** (under 30 s on their own, and well under the 90 s limit when several run at once): put every wait in the game through `FAST`, then use the highest `speed` the test still passes reliably at (8 for most Christmas games).
- **What to check:** what the TV did, from its state broadcasts and what's on screen, not just that the phone sent something.

**Speed check:** add one `speedTest({ season, game, before, drive })` line in `tests/speed/tv-speed.spec.mjs`. `drive` should recreate the game's busiest moment.
- Reference numbers on this machine at 5x: Halloween games 39–60 fps, Cracker Pull 50–52, Jingle Band 34–35, menus 52–60.
- The speed check runs without Playwright tracing (`trace: "off"` in its project). With tracing on, Playwright snapshotted the whole TV page for every relayed phone message, and that halved the numbers.
- These are headless with no GPU, so compare games against each other rather than treating them as absolute.

**Running Playwright in a sandbox with no sudo:** Chromium needs `libnss3`, `libnspr4` and `libasound2`.
- `apt-get download` them and `dpkg-deb -x` them into `~/.local/chromelibs`.
- Then run with `LD_LIBRARY_PATH=~/.local/chromelibs/usr/lib/x86_64-linux-gnu`.

## Workflow: one GitHub issue per game

Planning lives in GitHub issues on `sskelton90/family-party-games`:
- **Milestone:** "Christmas 2026".
- **Labels:** `new-game`, `reskin`, `foundation`, `bug`, `polish`.
- **Template:** new game ideas use `.github/ISSUE_TEMPLATE/game.md` (Idea, Fairness, In-jokes, Sounds, Done when).

To work on issue #N:
1. Read the issue: `gh issue view N --comments`.
2. Create a branch named after it from an up-to-date `main`: `git checkout -b N-short-name` (for example `12-cracker-pull`).
3. Build it with `npm run new-game`, then this file's rules and checklist.
4. Test it: `npm test`, `npm run test:speed:changed` and `npm run check` must all pass.
5. Add screenshots of the TV and a phone:
   - Save them: `SCREENSHOTS=docs/screenshots npm test -- <id>`, then commit `docs/screenshots/<season>/<id>/`.
   - In the PR, link them with the commit SHA so the links survive branch deletion: `https://github.com/sskelton90/family-party-games/raw/<sha>/docs/screenshots/…/tv.png`.
6. Open a pull request with `gh pr create`:
   - A body with "Closes #N", what the game does on the TV and the phone, the fps from the speed check, and the screenshots.
   - End PR bodies with the attribution line the harness asks for.
7. Comment on the issue with anything left over: ideas not done, doubts, things to check on the real TV (`gh issue comment N`).
8. **Don't merge.** The user merges after trying it on the real TV. Merging to `main` deploys.

## Deploying
- `.github/workflows/ci.yml` runs the checks, the e2e tests and the speed report on every pull request.
  Pull requests measure only the pages they change (`tools/speed-changed.mjs`; everything if a shared file changed).
  `main` measures every page.
- The tests run inside Playwright's container image (`mcr.microsoft.com/playwright:v1.49.1-noble`), which already has Chromium and its libraries. Its tag must match `@playwright/test` in `package.json`: update both together.
- `.github/workflows/deploy.yml` runs the same tests on `main`, then publishes only the site files to Pages.
- Pages must be set to **Source: GitHub Actions** (Settings → Pages).
- Pushing workflow files needs a token with `workflow` scope (`gh auth refresh -s workflow`).
- Never change `CNAME` or the Pages domain without asking.

## Known quirks
- Christmas **Hot Chocolate** (`cocoa`, the Potion Pot reskin) has no rounds or prizes, so it doesn't call `KIT.gags()`: the pants and hat jokes are two of its 20 secret recipes, and only happen when a child mixes them.
- Halloween **Pumpkin Decorator** has its own cast (Ghost, Owl, Cat, Frog), because you can't decorate a pumpkin while playing one. The other Halloween games use `SEASON.players`.
- Halloween **Potion Pot** has two old animations that break the motion rule (`t-rainbow` animates a filter, `disco` a background). They're allow-listed in `tools/lint-motion.mjs` and are candidates for a `polish` issue.
- `shared/menu.css` makes every direct child of `body` `position: relative`, except the backdrop layers. Add any new backdrop layer to that list.
- Never put a pseudo-element inside `:is()`. It invalidates the whole rule, so write separate rules.
- In SVG `data:` URLs, write `#` as `%23` once only. Double-encoding gave black snowflakes once.
- `[hidden]` is forced to `display: none !important` in kit.css, because otherwise `display: flex` beats it.
- Don't change Halloween gameplay unless asked. It's finished, and the tests and screenshots guard it.
