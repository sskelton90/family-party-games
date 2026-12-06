// The players' pictures. A season's player can be a family toy (SEASON.players[i].toy, drawn in
// shared/art/toys/ by tools/art/cutout.py) or just an emoji (SEASON.players[i].face). Games build every
// player picture with CAST.face() or CAST.set(), so a toy looks the same everywhere; text-only places
// (speech, toasts) use the player's name. Load after theme.js.
//   CAST.face(player, cls, pose)  a new <span class="cls"> showing the player
//   CAST.set(el, player, pose)    show the player in an existing element (replaces its text)
//   CAST.pose(el, pose)           "head" (smiling), "cheer" or "surprised": toys react, emoji stay as they are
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
  };
  const POSES = ["head", "cheer", "surprised"];
  const url = (toy, pose) => ART[pose === "head" ? `${toy}-head` : `${toy}-head-${pose}`] || ART[`${toy}-head`];
  const isToy = (pl) => !!(pl && pl.toy && ART[`${pl.toy}-head`]);

  function set(el, pl, pose = "head") {
    if (isToy(pl) && el.dataset.toy === pl.toy && el.querySelector("img")) { CAST.pose(el, pose); return el; }   // already showing: no flicker
    el.textContent = "";
    if (isToy(pl)) {

      el.classList.add("toyface"); el.dataset.toy = pl.toy;
      const img = document.createElement("img");
      img.alt = ""; img.draggable = false; img.decoding = "async"; img.src = url(pl.toy, POSES.includes(pose) ? pose : "head");
      el.appendChild(img);
    } else {
      el.classList.remove("toyface"); delete el.dataset.toy;
      el.textContent = pl ? pl.face : "";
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
    if (img.getAttribute("src") !== u) img.src = u;
  }
  // fetch and decode every pose up front, so a pose change never flashes on the TV
  const keep = [];
  ((window.SEASON && SEASON.players) || []).forEach((pl) => {
    if (!isToy(pl)) return;
    POSES.forEach((p) => { const i = new Image(); i.src = url(pl.toy, p); if (i.decode) i.decode().catch(() => {}); keep.push(i); });
  });
  window.CAST = { face, set, pose, isToy };
})();
