// The players' pictures. A season's player can be a family toy (SEASON.players[i].toy, drawn in
// shared/art/toys/ by tools/art/cutout.py) or just an emoji (SEASON.players[i].face). Games build every
// player picture with CAST.face() or CAST.set(), so a toy looks the same everywhere; text-only places
// (speech, toasts) use the player's name. Load after theme.js.
//   CAST.face(player, cls, pose)  a new <span class="cls"> showing the player
//   CAST.set(el, player, pose)    show the player in an existing element (replaces its text)
//   CAST.pose(el, pose)           "head" (smiling), "cheer" or "surprised": toys react, emoji stay as they are
//   CAST.wear(el, kind, cls, color)  put a hat on ("santa", "bobble" or "crown", drawn by props.js) and return it.
//                                 It sits right for each toy and pose; the game may still fade or animate it.
// An element with the class "seat" sits its toy in a little pile of snow.
// A toy picture is 1em tall in a 1.15em-wide box, so it drops in where an emoji was: size it with font-size.
// Its poses are wider (arms up) and spill sideways out of the box, so changing pose never moves the layout.
(() => {
  // every ?v= here is a content hash, kept up to date by `npm run stamp`
  const ART = {
    "doggy-head": "../shared/art/toys/doggy-head.webp?v=f8b366e8",
    "doggy-head-cheer": "../shared/art/toys/doggy-head-cheer.webp?v=8456bb8c",
    "doggy-head-surprised": "../shared/art/toys/doggy-head-surprised.webp?v=70012762",
    "fluffhorn-head": "../shared/art/toys/fluffhorn-head.webp?v=a0d6c5c7",
    "fluffhorn-head-cheer": "../shared/art/toys/fluffhorn-head-cheer.webp?v=275a0c14",
    "fluffhorn-head-surprised": "../shared/art/toys/fluffhorn-head-surprised.webp?v=5856e56e",
    "wendy-head": "../shared/art/toys/wendy-head.webp?v=ca001822",
    "wendy-head-cheer": "../shared/art/toys/wendy-head-cheer.webp?v=1ea30047",
    "wendy-head-surprised": "../shared/art/toys/wendy-head-surprised.webp?v=bc1a8f26",
    "phil-head": "../shared/art/toys/phil-head.webp?v=410faee9",
    "phil-head-cheer": "../shared/art/toys/phil-head-cheer.webp?v=a82ec38e",
    "phil-head-surprised": "../shared/art/toys/phil-head-surprised.webp?v=6be0c0e8",
    "capy-head": "../shared/art/toys/capy-head.webp?v=caa885dc",
    "capy-head-cheer": "../shared/art/toys/capy-head-cheer.webp?v=f48c4e20",
    "capy-head-surprised": "../shared/art/toys/capy-head-surprised.webp?v=f8239921",
    "marshall-head": "../shared/art/toys/marshall-head.webp?v=ef64eb16",
    "marshall-head-cheer": "../shared/art/toys/marshall-head-cheer.webp?v=9a72e1b0",
    "marshall-head-surprised": "../shared/art/toys/marshall-head-surprised.webp?v=7fa5ee4e",
  };
  const POSES = ["head", "cheer", "surprised"];
  const url = (toy, pose) => ART[pose === "head" ? `${toy}-head` : `${toy}-head-${pose}`] || ART[`${toy}-head`];
  const isToy = (pl) => !!(pl && pl.toy && ART[`${pl.toy}-head`]);

  function set(el, pl, pose = "head") {
    if (isToy(pl) && el.dataset.toy === pl.toy && el.querySelector("img")) { CAST.pose(el, pose); return el; }   // already showing: no flicker
    el.textContent = "";
    if (isToy(pl)) {
      el.classList.add("toyface"); el.dataset.toy = pl.toy; el.dataset.pose = pose; delete el.dataset.px;
      const img = document.createElement("img");
      img.alt = ""; img.draggable = false; img.decoding = "async"; img.src = url(pl.toy, POSES.includes(pose) ? pose : "head");
      el.appendChild(img);
      if (window.PROPS && el.classList.contains("seat")) el.appendChild(PROPS.art("seat", "px-seat"));
    } else {
      el.classList.remove("toyface"); delete el.dataset.toy;
      const text = pl ? pl.face : "";
      if (window.PROPS) PROPS.put(el, text); else el.textContent = text;
    }
    return el;
  }
  function face(pl, cls = "face", pose = "head") {
    const el = document.createElement("span"); if (cls) el.className = cls;
    return set(el, pl, pose);
  }
  function pose(el, p) {
    const img = el && el.dataset.toy && el.querySelector("img"); if (!img) return;
    const u = url(el.dataset.toy, POSES.includes(p) ? p : "head");
    el.dataset.pose = p;
    if (img.getAttribute("src") !== u) img.src = u;
  }
  function wear(el, kind = "santa", cls = kind, color) {
    const h = PROPS.hat(kind, `${cls} worn`, color); h.dataset.kind = kind;
    el.classList.add("wears"); el.appendChild(h); return h;
  }
  // where each toy's hat goes: middle x, bottom y (em, from the face's box), tilt, size. "head" is the smiling picture.
  const HATS = {
    doggy: { head: [0, .25, -10, 1] },
    wendy: { head: [-.02, .28, -10, 1.06] },
    phil: { head: [-.02, .24, -10, 1.02] },
    fluffhorn: { head: [-.27, .33, -24, .84], cheer: [-.27, .36, -24, .84], surprised: [-.27, .36, -24, .84] },   // over one ear, so the horn shows
    capy: { head: [0, .2, -8, 1] },
    marshall: { head: [0, .36, -6, 1.1] },   // his own bobble hat is part of his picture: this one goes on top of it
  };
  if (window.PROPS) {
    const css = document.createElement("style");
    css.textContent = `
:where(.toyface.wears, .toyface.seat) { position: relative; }
.toyface.toyface > .worn.worn { position: absolute; left: calc(50% + var(--hx, 0) * 1em - var(--hw) / 2); bottom: calc(1em - var(--hy, .2) * 1em); top: auto; right: auto; margin: 0;
  width: var(--hw); height: calc(var(--hw) * var(--hr)); --hw: calc(.6em * var(--hs, 1)); --hr: .8; rotate: calc(var(--ht, 0) * 1deg); transform-origin: 50% 90%; }
.toyface > .worn[data-kind="bobble"] { --hr: .86; } .toyface > .worn[data-kind="crown"] { --hr: .64; }
` + Object.entries(HATS).map(([toy, poses]) => Object.entries(poses).map(([p, [x, y, t, z]]) =>
      `.toyface[data-toy="${toy}"]${p === "head" ? "" : `[data-pose="${p}"]`} { --hx: ${x}; --hy: ${y}; --ht: ${t}; --hs: ${z}; }`).join("\n")).join("\n");
    document.head.appendChild(css);
  }
  // fetch and decode every pose up front, so a pose change never flashes on the TV
  const keep = [];
  ((window.SEASON && SEASON.players) || []).forEach((pl) => {
    if (!isToy(pl)) return;
    POSES.forEach((p) => { const i = new Image(); i.src = url(pl.toy, p); if (i.decode) i.decode().catch(() => {}); keep.push(i); });
  });
  window.CAST = { face, set, pose, wear, isToy };
})();
