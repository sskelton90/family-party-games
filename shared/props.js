// Drawn props with the same edge as the toys' pictures: a dark ink line, then a white sticker edge.
// They stand in for emoji (which look soft and different on every TV) and are sized like one, with font-size.
// Load after theme.js and before cast.js.
//   PROPS.put(el, text)          text, with each emoji in the MAP below shown as its drawing.
//                                In the page itself, write <span data-px>🎁</span>
//   PROPS.art(name, cls)         a new <svg> of one drawing: "robin", "rudolph", "present", "sledBack"…
//   PROPS.hat(kind, cls, color)  "santa", "bobble" or "crown" (put it on a toy with CAST.wear)
//   PROPS.sticker(el, text)      a prize: its drawing, or the emoji on a white sticker disc
//   PROPS.flip(el)               face the other way (every animal and sled is drawn facing right)
// Snow for a toy to sit in (it hides the flat bottom of the toy's picture): add the class "seat" to its element.
// Colours are season tokens (theme.css); a player's own things use var(--c). Nothing here animates.
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const CARROT = "color-mix(in srgb, var(--gold) 45%, var(--candy))", ROSY = "color-mix(in srgb, var(--candy) 60%, var(--cream))";
  // the reindeer's shapes, used once for the white edge and once drawn
  const TORSO = "M31 101 C29 87 41 82 58 84 C76 87 92 86 108 80 C122 84 126 100 117 110 C104 119 84 114 66 116 C48 119 33 114 31 101 Z";
  const TAIL = "M33 95 C24 95 17 89 17 81 C26 79 36 84 40 90 Z";
  const NECK = "M100 97 C105 85 109 72 114 61 C117 51 126 46 136 48 C145 50 151 56 159 60 C165 63 164 71 157 73 C149 75 142 74 137 76 C133 86 130 98 121 108 C113 111 102 107 100 97 Z";
  const EAR = "M118 57 C108 56 101 51 99 44 C108 42 118 46 123 53 Z";
  const ANTLERS = "M124 50 C119 38 115 30 118 17 M119 34 C112 31 108 26 107 19 M131 48 C132 36 138 29 147 22 M134 36 C133 28 134 21 138 14";
  const LEGS_FAR = "M103 106 L129 111 L145 124 M57 109 L64 126 L52 141", LEGS_NEAR = "M112 104 L124 123 L114 138 M43 107 L33 126 L14 134";
  const line = (d, color, w) => `<path class="px-l" d="${d}" stroke="var(--${color})" stroke-width="${w}"/>`;
  const thin = (d, fill, more = "") => `<path class="px-t" d="${d}" fill="${fill}" ${more}/>`;     // big drawings: the reindeer and the sled
  const ink = (d, fill) => `<path class="px-i" d="${d}" fill="${fill}"/>`;                          // emoji-sized drawings
  const flat = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
  const dot = (x, y, r, fill, cls = "") => `<circle ${cls && `class="${cls}"`} cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const edge = (...ds) => ds.map((d) => `<path class="px-e" d="${d}"/>`).join("");
  const round = (x, y, r) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
  const eye = (x, y, r = 4.6) => dot(x, y, r, "var(--ink)") + dot(x + r * .35, y - r * .35, r * .33, "var(--paper)");

  const deerBack = [TORSO, TAIL, NECK, EAR].map((d) => line(d, "paper", 8)).join("") + line(LEGS_FAR, "paper", 18) + line(LEGS_NEAR, "paper", 18) + line(ANTLERS, "paper", 13)
    + line(LEGS_FAR, "ink", 13) + line(LEGS_FAR, "fur-far", 7.6) + line("M139 119 L146 125 M56 136 L51 142", "ink", 9)
    + thin(TAIL, "var(--cream)") + line(LEGS_NEAR, "ink", 13) + thin(TORSO, "var(--fur)") + line(LEGS_NEAR, "fur", 7.6) + line("M118 132 L113 139 M21 131 L13 135", "ink", 9)
    + flat("M58 113 C76 109 94 112 108 109 C98 114 76 113 58 113 Z", "var(--cream)");
  const deerHead = line(ANTLERS, "ink", 8.6) + line(ANTLERS, "antler", 4) + thin(NECK, "var(--fur)")
    + flat("M147 66 C152 62 158 62 161 66 C161 70 158 71.5 154 71.7 C150 72 146 70 147 66 Z", "var(--cream)")
    + thin(EAR, "var(--fur)") + flat("M104 46 C110 46 115 49 118 53 C112 53 107 51 104 46 Z", "var(--cream)")
    + `<ellipse cx="160" cy="62.5" rx="4.6" ry="4" fill="var(--ink)"/>` + eye(138, 58, 3.3) + line("M147 69.5 C150 72 154 71.5 156 69", "ink", 1.8)
    + line("M107 80 C114 87 124 89 132 86", "ink", 8.4) + line("M107 80 C114 87 124 89 132 86", "candy", 4.4) + dot(124, 93, 5, "var(--gold)", "px-t");

  const SLED = "M20 74 C12 60 17 45 30 44 C41 43 44 53 38 60 C42 83 54 97 76 98 L116 98 C134 98 144 88 148 71 C157 73 161 82 159 92 C154 115 142 127 122 127 L58 127 C36 127 26 99 20 74 Z";
  const RUNNER = "M28 141 H140 C157 141 168 131 166 119 C164 110 153 111 154 120", STRUTS = "M60 127 V140 M120 127 V140";

  const TREE = "M60 8 L84 38 H75 L97 66 H86 L107 93 H13 L34 66 H23 L45 38 H36 Z", TRUNK = "M51 90 H69 V104 H51 Z";
  const tree = (extra) => edge(TREE, TRUNK) + ink(TRUNK, "var(--fur-far)") + ink(TREE, "var(--slime)")
    + flat("M60 13 L76 34 C68 39 64 30 58 36 C53 40 49 34 45 34 Z", "var(--paper)")
    + flat("M41 55 L33 64 H46 C44 60 43 57 41 55 Z M79 55 L87 64 H74 C76 60 77 57 79 55 Z M30 80 L21 90 H38 C36 86 33 83 30 80 Z M90 80 L99 90 H82 C84 86 87 83 90 80 Z", "var(--paper)") + extra;

  const SKULL = "M30 58 C28 32 42 20 60 20 C78 20 92 32 90 58 C90 74 76 84 60 84 C44 84 30 74 30 58 Z";
  const BEARD = "M27 58 C20 88 40 105 60 105 C80 105 100 88 93 58 C86 70 76 73 68 69 C63 66 57 66 52 69 C44 73 34 70 27 58 Z";
  const HATTOP = "M30 42 C34 18 56 4 78 9 C95 13 104 27 104 42 C97 34 88 34 85 42 Z", HATBAND = "M31 36 H89 A7.5 7.5 0 0 1 89 51 H31 A7.5 7.5 0 0 1 31 36 Z";
  const santaFace = ink(SKULL, "var(--cream)") + ink(BEARD, "var(--paper)") + dot(39, 65, 4.5, ROSY) + dot(81, 65, 4.5, ROSY)
    + eye(48, 58, 4) + eye(72, 58, 4) + dot(60, 65, 5.5, ROSY, "px-i") + line("M53 78 Q60 84 67 78", "ink", 3.6);

  const RBODY = "M18 62 C18 36 40 19 66 19 C90 19 104 36 102 56 C100 82 80 97 56 97 C34 97 18 84 18 62 Z", RTAIL = "M24 58 L4 46 L4 64 L24 78 Z", RBEAK = "M99 42 L117 51 L99 59 Z";
  const BOX = "M18 46 H102 V96 Q102 101 97 101 H23 Q18 101 18 96 Z", LID = "M14 30 H106 Q110 30 110 34 V47 H10 V34 Q10 30 14 30 Z";
  const BOW = "M60 31 C46 2 18 6 26 22 C31 32 48 32 60 31 C72 32 89 32 94 22 C102 6 74 2 60 31 Z";
  const WALL = "M25 50 H95 V101 H25 Z", ROOF = "M60 9 L113 56 H7 Z", CHIM = "M74 6 H100 V48 H74 Z";
  const PANTS = "M14 26 H106 L101 52 Q82 56 72 82 Q60 73 48 82 Q38 56 19 52 Z", PBAND = "M14 21 H106 Q109 21 109 24 V34 H11 V24 Q11 21 14 21 Z";
  const UNDIES = "M6 6 H94 L90 30 Q72 34 62 56 Q50 48 38 56 Q28 34 10 30 Z";      // the same pants, cropped close to wear
  const BELL = "M60 12 C82 12 88 30 89 52 C90 68 96 74 102 82 H18 C24 74 30 68 31 52 C32 30 38 12 60 12 Z";
  const DRUM = "M14 38 V80 C14 108 106 108 106 80 V38 Z", SKIN = "M14 38 a46 16 0 1 0 92 0 a46 16 0 1 0 -92 0 Z", STICKS = "M20 8 L56 34 M100 8 L64 34";
  const CHICK = "M14 54 C12 28 34 12 60 12 C86 12 104 30 102 58 C100 86 82 99 58 99 C32 99 16 82 14 54 Z", CBEAK = "M98 46 L116 54 L98 62 Z";
  const STOP = "M42 4 H78 V26 H90 V34 H30 V26 H42 Z", ARMS = "M34 70 L12 54 M86 70 L108 54";

  const HSANTA = "M10 64 C16 34 36 8 64 6 C82 5 94 18 95 34 C86 26 76 28 72 38 C69 48 74 58 82 64 Z", HFUR = "M12 56 H80 A10 10 0 0 1 80 76 H12 A10 10 0 0 1 12 56 Z";
  const HBOB = "M12 70 Q12 24 50 22 Q88 24 88 70 Z", HRIB = "M17 62 H83 A10 10 0 0 1 83 82 H17 A10 10 0 0 1 17 62 Z";
  const HCROWN = "M6 58 L4 14 L26 34 L50 4 L74 34 L96 14 L94 58 Z";
  const SEAT = "M8 30 C1 24 6 13 22 15 C32 4 52 3 62 10 C76 1 98 2 106 11 C120 5 136 9 138 18 C150 20 150 29 142 32 C110 38 38 38 8 30 Z";

  // name: [viewBox width, height, drawing]
  const ART = {
    robin: [120, 110, edge(RBODY, RTAIL, RBEAK) + line("M50 96 V106 M68 95 V105", "ink", 4.5) + ink(RTAIL, "var(--fur-far)") + ink(RBEAK, "var(--gold)") + ink(RBODY, "var(--fur)")
      + flat("M76 23 C92 25 101 38 100 56 C98 76 84 92 62 95 C50 94 46 82 54 70 C64 66 70 58 68 48 C64 38 66 28 76 23 Z", "var(--candy)")
      + flat("M32 85 C42 95 62 97 76 90 C64 90 54 84 50 76 C42 78 36 80 32 85 Z", "var(--cream)") + ink("M24 56 C32 46 52 48 58 60 C52 74 34 76 24 66 Z", "var(--fur-far)") + eye(83, 42, 5.4)],
    rudolph: [170, 160, deerBack + deerHead + dot(160, 61, 13, "var(--candy)").replace("/>", ' opacity=".35"/>') + dot(160, 61, 7, "var(--candy)", "px-t") + dot(158, 58.6, 1.9, "var(--paper)")],
    deer: [170, 160, deerBack + deerHead],
    deerBack: [170, 160, deerBack],
    deerBlanket: [170, 160, thin("M33 83 C48 92 82 93 99 82 C103 91 101 102 95 109 C80 115 52 115 38 108 C32 101 30 91 33 83 Z", "var(--c)") + line("M36 101 C52 108 82 108 98 101", "paper", 3.6)],
    deerFront: [170, 160, deerHead],
    // a sled in the player's colour, 36 x 30 units: the back goes behind the toy, the front covers the toy's flat bottom
    sledBack: [180, 150, line(SLED, "paper", 8.6) + line(RUNNER, "paper", 14) + line(STRUTS, "paper", 13) + line(STRUTS, "ink", 8.6) + line(STRUTS, "gold", 3.4)
      + thin("M36 60 C62 52 122 58 148 72 L138 104 H50 Z", "color-mix(in srgb, var(--c) 55%, var(--ink))")],
    sledFront: [180, 150, line(RUNNER, "ink", 9) + line(RUNNER, "gold", 3.8) + thin(SLED, "var(--c)") + line("M37 88 C46 107 62 114 82 115 H114 C130 114 142 107 149 92", "paper", 3.8)
      + dot(98, 115, 5.4, "var(--gold)", "px-t")],
    present: [120, 110, edge(BOX, LID, BOW) + ink(BOX, "var(--gift, var(--candy))") + flat("M51 48 H69 V99 H51 Z", "var(--gold)") + ink(LID, "var(--gift, var(--candy))") + flat("M51 32 H69 V45 H51 Z", "var(--gold)")
      + ink(BOW, "var(--gold)") + dot(60, 28, 6, "var(--gold)", "px-i")],
    house: [120, 110, edge(WALL, ROOF, CHIM) + ink(CHIM, "var(--fur)") + ink(WALL, "var(--cream)") + ink(ROOF, "var(--candy)") + flat("M60 14 L86 37 C78 44 72 34 65 40 C58 46 52 36 45 41 C41 44 37 40 34 37 Z", "var(--paper)")
      + ink("M52 101 V76 Q52 67 61 67 Q70 67 70 76 V101 Z", "var(--fur-far)") + ink("M32 65 H45 V79 H32 Z M77 65 H90 V79 H77 Z", "var(--gold)")],
    tree: [120, 110, tree("")],
    xmasTree: [120, 110, edge("M60 -4 L64 5 L74 6 L66 13 L69 22 L60 17 L51 22 L54 13 L46 6 L56 5 Z") + tree(dot(54, 47, 5, "var(--candy)", "px-t") + dot(66, 60, 5, "var(--gold)", "px-t") + dot(48, 73, 5, "var(--glow)", "px-t")
      + dot(72, 82, 5, "var(--candy)", "px-t") + ink("M60 -4 L64 5 L74 6 L66 13 L69 22 L60 17 L51 22 L54 13 L46 6 L56 5 Z", "var(--gold)"))],
    snowman: [120, 110, line(ARMS, "paper", 12) + edge(round(60, 78, 27), round(60, 42, 20), STOP) + line(ARMS, "fur-far", 4.5) + ink(round(60, 78, 27), "var(--paper)") + ink(round(60, 42, 20), "var(--paper)")
      + ink(STOP, "var(--dusk)") + ink("M42 56 Q60 66 78 56 L80 64 Q60 74 40 64 Z", "var(--candy)") + eye(52, 42, 3.4) + eye(68, 42, 3.4) + thin("M59 46 L76 51 L59 53 Z", CARROT) + dot(60, 80, 3, "var(--ink)") + dot(60, 92, 3, "var(--ink)")],
    santa: [120, 110, edge(SKULL, BEARD, HATTOP, HATBAND, round(103, 45, 8)) + santaFace + ink(HATTOP, "var(--candy)") + ink(HATBAND, "var(--paper)") + dot(103, 45, 8, "var(--paper)", "px-i")],
    baldSanta: [120, 110, edge(SKULL, BEARD) + santaFace + line("M54 24 Q58 12 66 14 M62 23 Q68 14 74 19", "ink", 3)],
    pants: [120, 110, edge(PANTS, PBAND) + ink(PANTS, "var(--candy)") + ink(PBAND, "var(--paper)") + dot(36, 46, 5.4, "var(--paper)") + dot(60, 56, 5.4, "var(--paper)") + dot(84, 46, 5.4, "var(--paper)")],
    undies: [100, 60, edge(UNDIES, "M4 2 H96 V14 H4 Z") + ink(UNDIES, "var(--candy)") + ink("M4 2 H96 V14 H4 Z", "var(--paper)") + dot(30, 28, 5, "var(--paper)") + dot(50, 36, 5, "var(--paper)") + dot(70, 28, 5, "var(--paper)")],
    bell: [120, 110, edge(BELL, round(60, 90, 10), round(60, 10, 7)) + dot(60, 90, 10, "var(--fur)", "px-i") + dot(60, 10, 6, "var(--gold)", "px-i") + ink(BELL, "var(--gold)") + line("M44 34 C40 44 41 54 38 64", "paper", 5) + line("M27 71 H93", "ink", 3)],
    drum: [120, 110, line(STICKS, "paper", 14) + edge(DRUM, SKIN) + ink(DRUM, "var(--candy)") + line("M15 58 L38 90 L60 62 L82 90 L105 58", "gold", 4) + ink(SKIN, "var(--paper)") + line(STICKS, "ink", 9) + line(STICKS, "antler", 4) + dot(57, 34, 5, "var(--antler)", "px-t") + dot(64, 33, 5, "var(--antler)", "px-t")],
    chick: [120, 110, edge(CHICK, CBEAK) + ink(CBEAK, CARROT) + ink(CHICK, "var(--gold)") + ink("M30 60 C38 50 56 54 58 66 C50 80 34 78 30 60 Z", "var(--antler)") + eye(82, 42, 5.6) + dot(76, 58, 5, ROSY) + line("M52 13 Q50 4 58 2", "ink", 4)],
    snowball: [120, 110, edge(round(60, 55, 42)) + ink(round(60, 55, 42), "var(--paper)") + line("M34 66 C42 82 66 88 82 74", "hill-back", 6)],
    hatSanta: [100, 80, edge(HSANTA, HFUR, round(94, 36, 10)) + ink(HSANTA, "var(--candy)") + ink(HFUR, "var(--paper)") + dot(94, 36, 10, "var(--paper)", "px-i")],
    hatBobble: [100, 86, edge(HBOB, HRIB, round(50, 16, 13)) + ink(HBOB, "var(--hat, var(--c))") + ink(HRIB, "var(--paper)") + dot(50, 16, 13, "var(--paper)", "px-i")],
    hatCrown: [100, 64, edge(HCROWN) + ink(HCROWN, "var(--hat, var(--c))") + flat("M9 44 H91 V51 H9 Z", "var(--paper)")],
    seat: [150, 38, edge(SEAT) + ink(SEAT, "var(--paper)") + line("M22 27 C44 32 62 26 78 28 C98 31 116 25 130 26", "hill-back", 3.4)],
  };
  // emoji that have a drawing. Games keep the emoji as data (messages, state); only the picture changes.
  const MAP = { __proto__: null, "🐦": "robin", "🦌": "rudolph", "🎁": "present", "🏠": "house", "🌲": "tree", "🎄": "xmasTree", "⛄": "snowman", "🎅": "santa", "👴": "baldSanta", "🩲": "pants",
                "🔔": "bell", "🥁": "drum", "🐤": "chick", "⚪": "snowball" };

  const SPLIT = new RegExp(`(${Object.keys(MAP).join("|")})`, "u");

  // each drawing is one <symbol>, made the first time it's needed and shared by every copy
  const defs = document.createElementNS(NS, "svg"); defs.setAttribute("aria-hidden", "true"); defs.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  document.body.prepend(defs);
  const made = new Set();
  function art(name, cls) {
    const [w, h, body] = ART[name], id = `px-${name}`;
    if (!made.has(name)) {
      made.add(name);
      const sym = document.createElementNS(NS, "symbol"); sym.id = id; sym.setAttribute("viewBox", `0 0 ${w} ${h}`); sym.setAttribute("overflow", "visible");
      sym.innerHTML = body;                    // our own drawings above, never text from a message
      defs.appendChild(sym);
    }
    const s = document.createElementNS(NS, "svg"), u = document.createElementNS(NS, "use");
    s.setAttribute("viewBox", `0 0 ${w} ${h}`); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", `px-art${cls ? ` ${cls}` : ""}`);
    u.setAttribute("href", `#${id}`); u.setAttribute("width", w); u.setAttribute("height", h);
    s.appendChild(u); return s;
  }
  function put(el, text) {
    text = text == null ? "" : String(text);
    if (el.dataset.px === text && el.textContent === text) return el;      // already showing
    el.textContent = ""; el.dataset.px = text;
    for (const bit of text.split(SPLIT)) {                                 // "🎁 4 / 10" is a drawing, then words
      if (!MAP[bit]) { if (bit) el.append(bit); continue; }
      const s = art(MAP[bit], "px"), t = document.createElementNS(NS, "desc"); t.textContent = bit;     // the emoji stays as (unseen) text
      s.prepend(t); el.appendChild(s);
    }
    return el;
  }
  function hat(kind, cls = "santa", color) {
    const s = art({ santa: "hatSanta", bobble: "hatBobble", crown: "hatCrown" }[kind] || "hatSanta", `px-hat ${cls}`);
    if (color) s.style.setProperty("--hat", color);
    return s;
  }
  // a prize: its drawing, or the emoji on a white sticker disc
  function sticker(el, text) { put(el, text); el.classList.toggle("px-disc", !MAP[text]); return el; }
  const flip = (el) => { el.classList.add("px-flip"); return el; };

  const css = document.createElement("style");
  css.textContent = `
.px-art { overflow: visible; }
.px { display: inline-block; width: 1.2em; height: 1.1em; margin-block: -.05em; vertical-align: -.2em; }
.px-flip { scale: -1 1; }
.px-hat { display: block; }
.px-e { fill: var(--paper); stroke: var(--paper); stroke-width: 13; stroke-linejoin: round; stroke-linecap: round; }
.px-i { stroke: var(--ink); stroke-width: 4.6; stroke-linejoin: round; stroke-linecap: round; }
.px-t { stroke: var(--ink); stroke-width: 2.8; stroke-linejoin: round; stroke-linecap: round; }
.px-l { fill: none; stroke-linejoin: round; stroke-linecap: round; }
.toyface > .px-seat { position: absolute; left: 50%; bottom: -.17em; width: 1.36em; height: .3em; margin-left: -.68em; }
.toyface:not([data-pose="head"]) > .px-seat { width: 1.6em; margin-left: -.8em; }   /* arms up is wider */
/* a sticker disc behind the few prizes that are still emoji */
.px-disc { display: inline-flex; align-items: center; justify-content: center; width: 1.5em; height: 1.5em; border-radius: 50%; background: var(--paper); box-shadow: 0 0 0 .05em var(--ink), 0 0 0 .1em var(--paper); line-height: 1; }`;
  document.head.appendChild(css);
  window.PROPS = { art, put, hat, flip, sticker };
  // emoji written in the page itself: <span data-px>🎁</span>
  document.querySelectorAll("[data-px]").forEach((e) => put(e, e.textContent));
})();
