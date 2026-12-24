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

  // toys and prizes: cut() gives the main shapes [outline, colour] their shared white edge, then draws them in order
  const cut = (...parts) => edge(...parts.map(([d]) => d)) + parts.map(([d, fill]) => ink(d, fill)).join("");
  const turn = (deg, inner) => `<g transform="rotate(${deg} 60 55)">${inner}</g>`;
  const burst = (n, far, near) => Array.from({ length: n * 2 }, (_, k) => {
    const a = Math.PI * k / n - 1.4, r = k % 2 ? near : far * (k % 4 ? .84 : 1);
    return `${k ? "L" : "M"}${(60 + r * Math.cos(a)).toFixed(1)} ${(55 + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ") + " Z";
  const FUR = "var(--fur)", GREY = "color-mix(in srgb, var(--hill-back) 78%, var(--glow))", HAIR = "var(--hill-back)", DARKRED = "color-mix(in srgb, var(--candy) 78%, var(--ink))";
  const ROCKER = "M9 88 C32 106 88 106 111 88", HORN = "M83 17 L93 -5 L97 19 Z", HTAIL = "M28 52 C12 46 4 60 10 80 C20 78 28 70 30 60 Z";
  const HORSE = "M24 60 C22 48 32 43 46 45 H58 C66 40 68 28 74 20 C82 11 94 12 99 21 L113 35 C116 43 108 49 101 46 L93 43 C91 54 92 62 86 70 L92 94 H78 L71 75 H46 L38 94 H24 L31 73 C26 70 24 66 24 60 Z";
  const maraca = (deg, fill) => `<g transform="rotate(${deg} 60 82)">${line("M60 48 V104", "paper", 20) + line("M60 48 V104", "ink", 13) + line("M60 48 V104", "antler", 5) + cut([round(60, 24, 23), fill]) + line("M39 24 L48 30 L56 22 L64 30 L72 22 L81 28", "gold", 5)}</g>`;
  const WORM = "M16 88 C30 96 40 86 42 70 C44 50 62 50 66 66 C70 86 94 80 97 58 V30", HANDLES = "M30 18 H14 C12 38 20 48 34 50 M90 18 H106 C108 38 100 48 86 50";
  const SOCK = "M14 4 H44 V56 L58 66 C70 74 66 96 50 96 H22 C8 96 6 82 12 74 L14 70 Z";

  const MUG = "M14 30 V84 C14 104 28 113 55 113 C82 113 96 104 96 84 V30 Z", MUGTOP = "M14 30 a41 13 0 1 0 82 0 a41 13 0 1 0 -82 0 Z", MUGHANDLE = "M95 48 C124 42 124 86 92 86";
  const STAR = "M60 4 L76 36 L112 41 L86 66 L92 102 L60 85 L28 102 L34 66 L8 41 L44 36 Z", FLAKE = "M60 12 V98 M23 33 L97 77 M97 33 L23 77 M49 18 L60 28 L71 18 M49 92 L60 82 L71 92";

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
    // ----- toys: Cracker Pull, Unwrap It! and the prizes -----
    teddy: [120, 110, cut([round(38, 17, 11), FUR], [round(82, 17, 11), FUR], [round(37, 92, 12), FUR], [round(83, 92, 12), FUR], [round(27, 66, 10), FUR], [round(93, 66, 10), FUR], [round(60, 76, 26), FUR], [round(60, 35, 27), FUR])
      + dot(60, 79, 15, "var(--cream)") + dot(60, 44, 12, "var(--cream)") + eye(48, 32, 4) + eye(72, 32, 4) + flat("M54 39 H66 L60 46 Z", "var(--ink)") + ink("M60 63 L42 56 V72 Z M60 63 L78 56 V72 Z", "var(--candy)")],
    yoyo: [120, 110, line("M60 40 C60 20 78 24 76 11 C74 3 62 5 65 14", "paper", 16) + cut([round(56, 66, 37), "var(--candy)"]) + dot(56, 66, 21, "var(--gold)", "px-i") + dot(56, 66, 6, "var(--ink)")
      + line("M31 52 C35 45 40 41 45 39", "paper", 5) + line("M60 32 C61 20 78 24 76 11 C74 3 62 5 65 14", "ink", 4.6)],
    train: [120, 110, cut(["M78 20 H98 L94 46 H82 Z", "var(--gold)"], ["M44 40 H100 Q108 40 108 48 V78 H44 Z", "var(--slime)"], ["M96 78 H108 L116 92 H96 Z", "var(--gold)"], ["M14 22 H48 V80 H14 Z", "var(--candy)"], ["M8 12 H54 V24 H8 Z", "var(--gold)"], ["M23 33 H40 V50 H23 Z", "var(--cream)"],
      [round(33, 84, 15), "var(--sky)"], [round(66, 89, 10), "var(--sky)"], [round(90, 89, 10), "var(--sky)"]) + dot(33, 84, 4, "var(--ink)") + dot(66, 89, 3, "var(--ink)") + dot(90, 89, 3, "var(--ink)") + line("M64 43 V74", "ink", 3.6)],
    duck: [120, 110, cut(["M96 30 Q118 30 114 41 Q108 50 94 46 Z", CARROT], ["M8 48 C20 58 34 54 46 52 H84 C108 58 108 100 74 101 H44 C16 101 6 74 8 48 Z", "var(--gold)"], [round(75, 34, 25), "var(--gold)"])
      + flat("M56 54 C62 60 82 60 90 53 L92 60 C84 66 62 65 54 58 Z", "var(--gold)") + ink("M32 68 C42 60 62 62 68 72 C62 90 38 90 32 68 Z", "var(--antler)") + eye(82, 29, 5) + dot(74, 43, 5, ROSY)],
    dice: [120, 110, edge("M60 6 L105 28 V78 L60 104 L15 78 V28 Z") + ink("M15 28 L60 50 V104 L15 78 Z", "var(--candy)") + ink("M105 28 L60 50 V104 L105 78 Z", DARKRED) + ink("M60 6 L105 28 L60 50 L15 28 Z", ROSY)
      + `<ellipse cx="60" cy="28" rx="10" ry="6" fill="var(--paper)"/>` + dot(27, 47, 5.4, "var(--paper)") + dot(37.5, 66, 5.4, "var(--paper)") + dot(48, 85, 5.4, "var(--paper)") + dot(73, 82, 5.4, "var(--paper)") + dot(92, 52, 5.4, "var(--paper)")],
    trex: [120, 110, cut(["M56 24 C56 12 64 6 76 6 H94 C106 6 113 14 113 25 C113 38 106 43 96 43 H86 C92 58 90 74 80 82 V95 Q80 101 74 101 H64 Q59 101 59 95 V88 H50 V95 Q50 101 44 101 H34 Q29 101 29 95 V82 C14 76 6 62 5 44 C16 56 27 58 37 54 C50 49 56 40 56 24 Z", "var(--slime)"])
      + flat("M77 46 C82 60 80 72 72 80 C64 82 62 72 66 62 C70 56 74 52 77 46 Z", "var(--cream)") + line("M111 30 H92", "ink", 4) + line("M82 57 L94 59 L95 66", "ink", 4.6) + eye(82, 19, 5) + dot(104, 17, 2, "var(--ink)")
      + line("M38 66 L43 72 M26 66 L31 72 M50 60 L54 66", "ink", 5)],
    dino: [120, 110, cut(["M4 84 C16 84 20 72 27 64 C38 50 60 50 72 54 C78 50 78 42 78 32 C78 14 87 6 98 6 C109 6 115 13 115 22 C115 31 108 34 99 33 C98 40 99 48 97 58 C95 70 92 78 86 84 V95 Q86 101 80 101 H72 Q67 101 67 95 V88 H50 V95 Q50 101 44 101 H36 Q31 101 31 95 V88 C22 94 10 92 4 84 Z", "var(--plum)"])
      + dot(40, 66, 5, "var(--gold)") + dot(56, 63, 5.6, "var(--gold)") + dot(72, 68, 5, "var(--gold)") + eye(97, 17, 4.4) + line("M112 24 Q107 28 102 26", "ink", 3.2) + flat("M36 86 C52 92 70 88 82 82 C72 82 52 84 36 86 Z", "var(--cream)")],
    octopus: [120, 110, cut(["M25 48 C25 22 40 7 60 7 C80 7 95 22 95 48 C95 62 99 70 109 73 C117 77 113 90 102 90 C96 90 92 88 88 84 C91 94 84 103 76 101 C71 99 69 94 69 88 C68 96 66 102 60 102 C54 102 52 96 51 88 C51 94 49 99 44 101 C36 103 29 94 32 84 C28 88 24 90 18 90 C7 90 3 77 11 73 C21 70 25 62 25 48 Z", "var(--plum)"])
      + eye(48, 46, 6) + eye(72, 46, 6) + line("M52 60 Q60 68 68 60", "ink", 4) + dot(38, 58, 5, ROSY) + dot(82, 58, 5, ROSY) + line("M42 22 Q48 16 55 15", "paper", 4.4)],
    kite: [120, 110, line("M58 82 C52 100 38 86 28 96 C22 101 14 98 10 92", "paper", 14) + edge("M80 5 L111 41 L58 82 L41 26 Z") + line("M58 82 C52 100 38 86 28 96 C22 101 14 98 10 92", "ink", 4.6)
      + flat("M80 5 L71 32.5 L41 26 Z M111 41 L58 82 L71 32.5 Z", "var(--gold)") + flat("M80 5 L111 41 L71 32.5 Z M41 26 L71 32.5 L58 82 Z", "var(--candy)") + ink("M80 5 L111 41 L58 82 L41 26 Z", "none") + line("M80 5 L58 82 M41 26 L111 41", "ink", 3.4)
      + thin("M39 91 L32 82 L46 82 Z M39 91 L33 101 L47 100 Z M20 98 L10 103 L12 90 Z", "var(--sky)")],
    balloon: [120, 110, line("M60 84 C50 92 70 96 58 106", "paper", 14) + cut(["M60 78 L51 88 H69 Z", "var(--candy)"], ["M60 4 C82 4 95 21 95 40 C95 62 76 79 60 81 C44 79 25 62 25 40 C25 21 38 4 60 4 Z", "var(--candy)"]) + line("M60 88 C52 93 68 98 58 106", "ink", 4) + line("M39 38 C39 28 44 21 51 18", "paper", 6)],
    puzzle: [120, 110, cut(["M20 32 H44 C36 20 43 6 56 6 C69 6 76 20 68 32 H92 V52 C102 44 114 52 114 65 C114 78 102 86 92 78 V101 H20 V78 C32 84 42 77 42 65 C42 53 32 46 20 52 Z", "var(--sky)"]) + line("M30 41 H42 M57 15 Q63 15 64 21", "paper", 5)],
    frog: [120, 110, cut([round(35, 25, 17), "var(--slime)"], [round(85, 25, 17), "var(--slime)"], ["M10 64 C10 42 32 30 60 30 C88 30 110 42 110 64 C110 86 88 100 60 100 C32 100 10 86 10 64 Z", "var(--slime)"]) + flat("M23 34 H97 L88 42 H32 Z", "var(--slime)")
      + dot(35, 25, 10.5, "var(--paper)", "px-t") + dot(85, 25, 10.5, "var(--paper)", "px-t") + dot(37, 26, 5.4, "var(--ink)") + dot(83, 26, 5.4, "var(--ink)") + line("M30 62 Q60 92 90 62", "ink", 4.6) + dot(23, 66, 6, ROSY) + dot(97, 66, 6, ROSY) + dot(54, 53, 2.2, "var(--ink)") + dot(66, 53, 2.2, "var(--ink)")],
    rocket: [120, 110, turn(35, cut(["M49 82 H71 L66 96 L60 108 L54 96 Z", "var(--gold)"], ["M42 48 C28 56 23 70 25 86 L44 78 Z", "var(--candy)"], ["M78 48 C92 56 97 70 95 86 L76 78 Z", "var(--candy)"], ["M60 0 C78 14 84 48 76 83 H44 C36 48 42 14 60 0 Z", "var(--paper)"])
      + ink("M60 0 C69 7 75 18 78 31 H42 C45 18 51 7 60 0 Z", "var(--candy)") + dot(60, 49, 10, "var(--sky)", "px-i") + line("M60 66 V76", "ink", 4))],
    // a white rocking horse with a gold horn: nobody mixes it up with Fluffhorn
    unicorn: [120, 110, line(ROCKER, "paper", 19) + edge(HORSE, HORN, HTAIL) + line(ROCKER, "ink", 13) + line(ROCKER, "candy", 5) + ink(HTAIL, "var(--sky)") + ink(HORN, "var(--gold)") + ink(HORSE, "var(--paper)")
      + ink("M82 14 C68 12 57 24 54 44 C61 48 68 44 71 36 C78 34 80 26 86 22 Z", "var(--sky)") + ink("M38 45 H58 L60 62 Q48 68 36 62 Z", "var(--candy)") + eye(92, 29, 4) + dot(106, 39, 2, "var(--ink)")],
    whale: [120, 110, line("M72 38 V24 C72 12 58 10 56 20 M72 24 C72 12 86 10 88 20", "paper", 17) + cut(["M111 66 C111 88 92 101 64 101 C36 101 19 86 17 62 C7 58 2 48 5 34 C15 33 21 37 25 43 C30 35 38 32 47 35 C48 47 41 55 32 59 C42 62 52 40 76 40 C98 40 111 50 111 66 Z", "var(--sky)"])
      + flat("M107 77 C98 92 80 99 62 98 C48 97 38 92 32 85 C54 92 86 90 107 77 Z", "var(--paper)") + line("M72 37 V24 C72 12 58 10 56 20 M72 24 C72 12 86 10 88 20", "ink", 11) + line("M72 37 V24 C72 12 58 10 56 20 M72 24 C72 12 86 10 88 20", "sky", 4) + eye(90, 62, 5) + dot(80, 72, 5, ROSY) + line("M108 72 Q100 76 95 71", "ink", 3.6)],
    maracas: [120, 110, maraca(-33, "var(--slime)") + maraca(33, "var(--candy)")],
    car: [120, 110, cut(["M6 78 V62 Q6 53 15 51 L29 48 L39 26 Q42 20 49 20 H72 Q79 20 83 26 L95 48 L105 51 Q114 54 114 64 V78 Q114 84 108 84 H12 Q6 84 6 78 Z", "var(--candy)"], [round(32, 84, 15), "var(--ink)"], [round(88, 84, 15), "var(--ink)"])
      + thin("M42 46 L49 31 H58 V46 Z M66 31 H73 L83 46 H66 Z", "var(--sky)") + dot(32, 84, 7, "var(--paper)") + dot(88, 84, 7, "var(--paper)") + dot(107, 63, 5, "var(--gold)", "px-t") + line("M62 58 H69", "ink", 4)],
    football: [120, 110, cut([round(60, 55, 46), "var(--paper)"]) + flat("M60 38 L76 50 L70 69 H50 L44 50 Z", "var(--ink)")
      + [0, 72, 144, 216, 288].map((a) => turn(a, line("M60 38 V24", "ink", 4) + flat("M45 13 Q60 6 75 13 L69 24 H51 Z", "var(--ink)"))).join("")],
    // ----- one-offs -----
    bang: [120, 110, edge(burst(12, 55, 34)) + ink(burst(12, 55, 34), "var(--candy)") + flat(burst(12, 40, 25), "var(--gold)") + flat(burst(12, 24, 14), "var(--paper)")],
    worm: [120, 110, line(WORM, "paper", 37) + edge(round(97, 28, 19)) + line(WORM, "ink", 28) + dot(97, 28, 19, "var(--blush)", "px-i") + line(WORM, "blush", 19) + line("M24 80 L20 92 M43 77 L54 80 M42 53 L52 60 M67 55 L58 61 M69 72 L79 67", "ink", 3) + eye(91, 24, 4.6) + eye(106, 24, 4.6) + line("M91 34 Q99 42 107 34", "ink", 3.6)],
    snail: [120, 110, line("M92 56 L86 30 M102 56 L108 32", "paper", 17) + edge(round(84, 27, 8.5), round(108, 29, 8.5)) + line("M92 56 L86 30 M102 56 L108 32", "ink", 6) + cut(["M6 99 C10 84 26 82 50 82 C72 82 80 74 82 60 C85 44 110 44 112 62 C114 86 104 101 86 101 H10 Q5 101 6 99 Z", "var(--cream)"], [round(48, 55, 35), CARROT])
      + line("M48 58 C44 50 56 46 60 55 C64 68 42 74 34 62 C26 44 46 30 62 36", "ink", 5) + dot(84, 27, 8.5, "var(--paper)", "px-t") + dot(108, 29, 8.5, "var(--paper)", "px-t") + dot(86, 28, 4.2, "var(--ink)") + dot(110, 30, 4.2, "var(--ink)") + line("M108 74 Q102 81 95 77", "ink", 3.6) + dot(92, 68, 4.4, ROSY)],
    // ----- prizes -----
    cookie: [120, 110, cut(["M75.7 11.8 A46 46 0 1 0 104.4 43 C94 47 86 42 86 34 C77 35 71 28 76 21 C73 19 73 15 75.7 11.8 Z", "var(--antler)"]) + [[42, 34], [36, 62], [60, 52], [58, 80], [84, 66]].map(([x, y]) => dot(x, y, 6.4, "var(--fur-far)", "px-t")).join("")],
    lolly: [120, 110, line("M60 70 V104", "paper", 18) + line("M60 70 V104", "ink", 11) + line("M60 70 V104", "paper", 4) + cut([round(60, 40, 36), "var(--candy)"]) + line("M60 41 C54 36 62 28 69 35 C78 46 64 58 52 53 C36 46 42 22 60 18 C76 16 86 28 87 40", "paper", 7)],
    sweet: [120, 110, turn(-18, cut(["M40 55 L8 32 Q15 55 8 78 Z", "var(--gold)"], ["M80 55 L112 32 Q105 55 112 78 Z", "var(--gold)"], [round(60, 55, 29), "var(--candy)"]) + line("M47 34 Q58 54 49 76 M66 30 Q77 54 68 80", "paper", 7))],
    trophy: [120, 110, line(HANDLES, "paper", 19) + line(HANDLES, "ink", 12) + line(HANDLES, "gold", 4) + cut(["M52 62 H68 V86 H52 Z", "var(--gold)"], ["M36 84 H84 V101 H36 Z", "var(--fur-far)"], ["M28 8 H92 V32 C92 56 78 68 60 68 C42 68 28 56 28 32 Z", "var(--gold)"])
      + flat("M60 18 L65 29 L77 30 L68 38 L71 50 L60 43 L49 50 L52 38 L43 30 L55 29 Z", "var(--paper)")],
    carrot: [120, 110, turn(40, cut(["M60 34 C44 28 38 12 44 4 C52 6 56 12 58 18 C57 8 61 0 66 -2 C72 4 71 12 67 20 C73 12 80 10 86 12 C86 24 74 34 60 34 Z", "var(--slime)"], ["M38 42 C42 26 78 26 82 42 C82 66 72 92 60 110 C48 92 38 66 38 42 Z", CARROT]) + line("M41 52 H54 M79 62 H66 M49 78 H58", "ink", 4))],
    sock: [70, 100, edge(SOCK) + flat(SOCK, "var(--paper)") + flat("M14 24 H44 V32 H14 Z M14 41 H44 V49 H14 Z M50 96 C66 96 70 74 58 66 L50 61 C44 74 44 86 50 96 Z", "var(--candy)") + ink(SOCK, "none") + ink("M10 4 H48 V18 H10 Z", "var(--slime)")],
    // ----- Special Delivery's street: what they wish for, then who lives there -----
    scarf: [120, 110, cut(["M34 46 L58 50 L50 101 L24 97 Z", "var(--candy)"], ["M62 48 L88 42 L100 88 L74 95 Z", "var(--candy)"], ["M18 32 C18 14 38 8 60 8 C82 8 102 14 102 32 C102 50 82 60 60 60 C38 60 18 50 18 32 Z", "var(--candy)"])
      + ink("M36 26 C40 19 80 19 84 26 C80 35 40 35 36 26 Z", "var(--ink)") + line("M31 68 L53 72 M28 82 L50 86 M71 68 L91 62 M75 82 L95 75", "paper", 6) + line("M44 42 L41 54 M60 43 V56 M76 42 L79 54", "paper", 6)],
    fish: [120, 110, cut(["M36 55 L8 26 Q17 55 8 84 Z", "var(--gold)"], ["M48 32 Q62 8 82 20 L78 36 Z", "var(--gold)"], ["M28 55 C42 24 88 18 113 54 C88 92 42 86 28 55 Z", CARROT]) + line("M76 36 Q66 55 76 74", "ink", 3.8) + line("M48 48 Q54 55 48 62 M59 43 Q66 55 59 67", "gold", 4) + eye(91, 47, 5.4) + line("M108 60 Q102 65 97 62", "ink", 3.4)],
    honey: [120, 110, cut(["M24 34 H96 C110 54 108 86 90 101 H30 C12 86 10 54 24 34 Z", "var(--fur)"], ["M20 14 H100 Q106 14 106 24 Q106 34 100 34 C98 34 97 38 97 44 C97 54 84 54 84 44 C84 36 78 36 77 44 V58 C77 70 62 70 62 58 V46 C62 38 55 38 54 45 C53 54 40 54 40 44 C40 38 36 34 20 34 Q14 34 14 24 Q14 14 20 14 Z", "var(--gold)"])
      + line("M26 23 H46", "paper", 5) + line("M34 84 H86", "antler", 6)],
    cheese: [120, 110, cut(["M8 54 L76 14 Q108 20 112 54 Z", "var(--cream)"], ["M8 54 H112 V96 H8 Z", "var(--gold)"]) + [[32, 76, 9], [62, 68, 6.5], [88, 80, 9.5]].map(([x, y, r]) => dot(x, y, r, "var(--antler)", "px-t")).join("") + `<ellipse cx="76" cy="37" rx="9" ry="5.4" fill="var(--antler)" class="px-t"/>`],
    apple: [120, 110, line("M60 34 Q58 18 66 8", "paper", 17) + cut(["M66 24 C70 8 88 4 100 8 C98 22 82 30 66 24 Z", "var(--slime)"], ["M60 34 C46 20 14 26 14 58 C14 84 34 106 52 102 Q60 99 68 102 C86 106 106 84 106 58 C106 26 74 20 60 34 Z", "var(--candy)"]) + line("M60 38 Q58 20 66 8", "ink", 6) + line("M28 60 C28 50 32 44 39 41", "paper", 6)],
    yarn: [120, 110, line("M70 97 C88 106 100 90 112 99", "paper", 17) + line("M70 97 C88 106 100 90 112 99", "ink", 11) + line("M70 97 C88 106 100 90 112 99", "plum", 4) + cut([round(54, 52, 44), "var(--plum)"]) + line("M18 36 C38 26 66 38 84 80 M12 54 C32 44 56 58 68 92 M32 15 C58 18 82 38 94 62 M20 76 C34 48 62 20 86 24", "ink", 3.6)],
    penguin: [120, 110, cut(["M34 96 H56 V103 H28 Z M64 96 H86 L92 103 H64 Z", CARROT], ["M22 60 L6 82 L26 80 Z", "var(--glow)"], ["M98 60 L114 82 L94 80 Z", "var(--glow)"], ["M20 62 C20 26 36 7 60 7 C84 7 100 26 100 62 C100 88 84 101 60 101 C36 101 20 88 20 62 Z", "var(--glow)"])
      + flat("M60 32 C52 22 32 26 32 44 C32 52 36 56 34 66 C34 86 46 95 60 95 C74 95 86 86 86 66 C84 56 88 52 88 44 C88 26 68 22 60 32 Z", "var(--paper)") + eye(46, 42, 5) + eye(74, 42, 5) + ink("M49 51 H71 L60 63 Z", CARROT) + dot(40, 55, 4.6, ROSY) + dot(80, 55, 4.6, ROSY)],
    bear: [120, 110, cut([round(27, 26, 17), "var(--fur-far)"], [round(93, 26, 17), "var(--fur-far)"], ["M12 60 C12 32 32 15 60 15 C88 15 108 32 108 60 C108 86 88 101 60 101 C32 101 12 86 12 60 Z", "var(--fur-far)"]) + dot(23, 22, 7, "var(--antler)") + dot(97, 22, 7, "var(--antler)")
      + `<ellipse cx="60" cy="73" rx="24" ry="19" fill="var(--cream)"/>` + eye(40, 50, 5.4) + eye(80, 50, 5.4) + flat("M50 61 H70 Q70 71 60 73 Q50 71 50 61 Z", "var(--ink)") + line("M60 72 V78 M50 79 Q60 88 70 79", "ink", 4)],
    bunny: [120, 110, cut(["M46 50 C28 38 24 4 38 2 C52 2 58 28 57 46 Z", "var(--paper)"], ["M74 50 C92 38 96 4 82 2 C68 2 62 28 63 46 Z", "var(--paper)"], ["M18 72 C18 50 36 38 60 38 C84 38 102 50 102 72 C102 92 84 102 60 102 C36 102 18 92 18 72 Z", "var(--paper)"])
      + line("M40 14 Q43 26 47 34 M80 14 Q77 26 73 34", "blush", 7) + eye(42, 65, 5.4) + eye(78, 65, 5.4) + ink("M54 74 H66 L60 81 Z", "var(--blush)") + thin("M53 87 H67 V97 H53 Z M60 87 V97", "var(--paper)") + line("M60 81 V86 M48 85 Q55 89 60 86 Q65 89 72 85", "ink", 3.4) + dot(31, 77, 5.4, ROSY) + dot(89, 77, 5.4, ROSY)],
    mouse: [120, 110, cut([round(26, 32, 23), GREY], [round(94, 32, 23), GREY], ["M20 64 C20 42 38 30 60 30 C82 30 100 42 100 64 C98 84 76 102 60 102 C44 102 22 84 20 64 Z", GREY]) + dot(26, 32, 12, "var(--blush)") + dot(94, 32, 12, "var(--blush)") + eye(44, 60, 5.2) + eye(76, 60, 5.2)
      + line("M28 76 L10 72 M30 83 L13 87 M92 76 L110 72 M90 83 L107 87", "ink", 3.2) + dot(60, 77, 7, "var(--blush)", "px-i") + line("M52 89 Q60 95 68 89", "ink", 3.6)],
    hedgehog: [120, 110, cut(["M34 99 L16 98 L20 84 L4 78 L15 65 L4 51 L19 45 L16 28 L33 30 L38 12 L53 22 L66 7 L75 22 L92 18 L90 40 L80 99 Z", "var(--fur-far)"], ["M66 50 C78 38 94 46 100 60 L113 70 C114 78 106 82 98 82 C94 94 86 101 72 101 H34 C52 92 56 64 66 50 Z", "var(--cream)"])
      + dot(112, 71, 5.4, "var(--ink)") + eye(88, 62, 5) + dot(78, 74, 5, ROSY) + line("M102 79 Q97 84 92 80", "ink", 3.4) + line("M34 46 L42 52 M50 36 L56 44 M28 66 L38 69 M44 64 L52 68 M34 82 L43 82", "antler", 4.4)],
    cat: [120, 110, cut(["M16 62 C14 40 16 20 22 6 L48 24 Q60 21 72 24 L98 6 C104 20 106 40 104 62 C102 86 84 101 60 101 C36 101 18 86 16 62 Z", CARROT]) + flat("M26 17 L40 27 L27 38 Z M94 17 L80 27 L93 38 Z", "var(--blush)") + line("M60 26 V39 M49 28 L51 37 M71 28 L69 37", "ink", 4.4)
      + `<ellipse cx="60" cy="77" rx="19" ry="14" fill="var(--cream)"/>` + eye(41, 56, 5.8) + eye(79, 56, 5.8) + ink("M55 68 H65 L60 74 Z", "var(--blush)") + line("M60 75 V79 M50 81 Q56 86 60 80 Q64 86 70 81", "ink", 3.6) + line("M28 72 L8 68 M28 80 L10 84 M92 72 L112 68 M92 80 L110 84", "ink", 3.2)],
    granny: [120, 110, cut([round(60, 14, 13), HAIR], ["M14 60 C8 32 32 17 60 17 C88 17 112 32 106 60 C104 74 90 80 84 74 H36 C30 80 16 74 14 60 Z", HAIR], ["M27 58 C27 40 42 34 60 32 C78 34 93 40 93 58 C93 84 78 101 60 101 C42 101 27 84 27 58 Z", "var(--cream)"])
      + ink("M60 25 C44 27 28 38 26 58 C40 54 54 44 60 34 C66 44 80 54 94 58 C92 38 76 27 60 25 Z", HAIR) + dot(44, 64, 11, "var(--paper)", "px-i") + dot(76, 64, 11, "var(--paper)", "px-i") + line("M55 63 Q60 59 65 63", "ink", 4) + eye(44, 64, 4.4) + eye(76, 64, 4.4) + dot(37, 81, 5, ROSY) + dot(83, 81, 5, ROSY) + line("M49 83 Q60 94 71 83", "ink", 4)],
    owl: [120, 110, cut(["M16 60 C14 38 14 18 20 5 C32 15 44 18 60 18 C76 18 88 15 100 5 C106 18 106 38 104 60 C104 86 86 102 60 102 C34 102 16 86 16 60 Z", "var(--fur)"]) + flat("M36 74 C44 66 76 66 84 74 C82 90 74 98 60 98 C46 98 38 90 36 74 Z", "var(--cream)") + line("M48 80 L52 85 L56 80 M64 80 L68 85 L72 80 M56 90 L60 95 L64 90", "fur-far", 3.6)
      + ink("M18 58 C30 64 34 80 28 90 C18 82 14 70 18 58 Z M102 58 C90 64 86 80 92 90 C102 82 106 70 102 58 Z", "var(--fur-far)") + dot(41, 46, 17, "var(--paper)", "px-i") + dot(79, 46, 17, "var(--paper)", "px-i") + eye(43, 46, 8) + eye(77, 46, 8) + ink("M53 56 H67 L60 70 Z", "var(--gold)")],
    // ----- Hot Chocolate: the mug (var(--c); what's in it is var(--liquid)), what goes in, and what comes out -----
    mug: [130, 120, line(MUGHANDLE, "paper", 30) + edge(MUG, MUGTOP) + line(MUGHANDLE, "ink", 21) + line(MUGHANDLE, "c", 12) + ink(MUG, "var(--c)") + flat("M17 80 C36 90 74 90 93 80 V86 C92 90 91 93 89 96 C72 104 38 104 21 96 C19 93 18 90 17 86 Z", "var(--paper)")
      + flat("M55 75 C28 59 38 43 55 55 C72 43 82 59 55 75 Z", "var(--paper)") + ink(MUGTOP, "color-mix(in srgb, var(--c) 60%, var(--ink))") + `<ellipse class="px-t" cx="55" cy="31" rx="34" ry="8.5" fill="var(--liquid, var(--fur))"/>` + line("M34 30 Q42 25 54 26", "cream", 3.6)],
    star: [120, 110, cut([STAR, "var(--gold)"]) + line("M44 47 L52 45 L56 36", "paper", 5) + eye(51, 58, 4.4) + eye(71, 58, 4.4) + line("M54 68 Q61 75 68 68", "ink", 3.6)],
    snowflake: [120, 110, line(FLAKE, "paper", 24) + line(FLAKE, "ink", 15) + line(FLAKE, "sky", 7)],
    steam: [120, 110, cut(["M28 88 C6 88 4 60 24 56 C20 32 48 20 60 36 C76 18 104 32 96 56 C116 60 114 88 92 88 Z", "var(--paper)"]) + line("M30 76 C44 82 60 80 72 74", "hill-back", 5)],
    chilli: [120, 110, line("M46 26 C44 14 34 12 28 6", "paper", 20) + cut(["M30 36 C40 18 74 18 88 40 C104 66 92 92 60 106 C66 92 66 78 56 68 C44 58 26 56 30 36 Z", "var(--candy)"]) + line("M46 26 C44 14 34 12 28 6", "ink", 13) + line("M46 26 C44 14 34 12 28 6", "slime", 5) + ink("M28 38 C32 22 58 18 70 28 C62 32 58 40 50 34 C44 44 36 36 28 38 Z", "var(--slime)")
      + line("M84 54 C88 66 86 76 80 84", "paper", 5)],
    rainbow: [120, 110, line("M19.5 86 A40.5 40.5 0 0 1 100.5 86", "paper", 54) + line("M19.5 86 A40.5 40.5 0 0 1 100.5 86", "ink", 45).replace('px-l"', 'px-l" style="stroke-linecap:butt"') + [[54, "candy"], [45, "gold"], [36, "slime"], [27, "sky"]].map(([r, c]) => `<path d="M${60 - r} 86 A${r} ${r} 0 0 1 ${60 + r} 86" fill="none" stroke="var(--${c})" stroke-width="9.4"/>`).join("")
      + cut(["M6 104 C-8 102 -6 84 6 84 C8 72 26 70 32 80 C44 78 48 102 34 104 Z", "var(--paper)"], ["M86 104 C72 102 76 78 88 80 C94 70 112 72 114 84 C126 84 128 102 114 104 Z", "var(--paper)"])],
    marshmallow: [120, 110, cut(["M20 32 C20 12 100 12 100 32 V80 C100 102 20 102 20 80 Z", "var(--paper)"]) + `<ellipse cx="60" cy="30" rx="35" ry="10" fill="var(--blush)" opacity=".55"/>` + eye(44, 60, 5.4) + eye(76, 60, 5.4) + line("M52 70 Q60 79 68 70", "ink", 4) + dot(33, 70, 6, "var(--blush)") + dot(87, 70, 6, "var(--blush)")],
    butterfly: [120, 110, line("M58 32 C54 18 46 12 40 12 M62 32 C66 18 74 12 80 12", "paper", 13) + cut(["M57 52 C44 18 6 16 8 42 C10 62 34 66 57 58 Z", "var(--plum)"], ["M63 52 C76 18 114 16 112 42 C110 62 86 66 63 58 Z", "var(--plum)"], ["M57 58 C34 58 16 74 28 92 C42 106 56 84 57 66 Z", "var(--blush)"], ["M63 58 C86 58 104 74 92 92 C78 106 64 84 63 66 Z", "var(--blush)"], ["M52 38 C52 26 68 26 68 38 V84 C68 98 52 98 52 84 Z", "var(--gold)"])
      + dot(30, 42, 7, "var(--gold)", "px-t") + dot(90, 42, 7, "var(--gold)", "px-t") + dot(40, 82, 5, "var(--paper)") + dot(80, 82, 5, "var(--paper)") + line("M58 30 C54 18 46 12 40 12 M62 30 C66 18 74 12 80 12", "ink", 4) + dot(56, 40, 2.6, "var(--ink)") + dot(64, 40, 2.6, "var(--ink)") + line("M53 60 H67 M53 73 H67", "ink", 4)],
    iceCream: [120, 110, cut(["M34 56 H86 L60 110 Z", "var(--antler)"], ["M26 50 C22 18 42 8 60 8 C78 8 98 18 94 50 C96 62 82 66 77 57 C71 68 60 66 58 57 C52 68 41 66 40 57 C33 66 24 60 26 50 Z", "var(--blush)"], [round(62, 4, 9), "var(--candy)"]) + line("M47 74 L58 96 M73 74 L62 96", "fur", 3.6) + line("M38 34 C40 26 46 21 53 20", "paper", 5) + line("M70 24 L76 28 M80 40 L74 44 M56 38 L62 42", "gold", 5)],
    discoBall: [120, 110, line("M60 -8 V16", "paper", 15) + line("M60 -8 V16", "ink", 5) + cut(["M50 8 H70 V20 H50 Z", "var(--gold)"], [round(60, 62, 44), "var(--sky)"]) + flat("M32 32 L48 26 V44 H26 Z", "var(--paper)") + flat("M62 45 H82 V62 H62 Z", "var(--blush)") + flat("M34 63 H48 V82 H36 Z", "var(--gold)") + flat("M84 63 H102 C102 70 100 76 96 81 H82 Z", "var(--paper)")
      + line("M20 44 H100 M16 62 H104 M21 81 H99 M60 18 V106 M44 21 C30 44 30 80 44 103 M76 21 C90 44 90 80 76 103", "ink", 3)],
    basket: [120, 110, cut(["M20 50 C24 24 44 18 54 32 C64 14 98 20 100 50 Z", "var(--candy)"], ["M8 46 H112 L100 101 H20 Z", "var(--antler)"]) + ink("M58 48 C58 30 66 24 78 26 V48 Z", "var(--sky)") + dot(36, 38, 5, "var(--paper)") + ink("M4 44 H116 V56 H4 Z", "var(--antler)") + line("M17 72 H103 M20 87 H100 M38 60 L42 98 M60 60 V98 M82 60 L78 98", "fur-far", 3.6)],
    bulb: [120, 110, cut(["M46 78 H74 V94 Q74 104 60 104 Q46 104 46 94 Z", GREY], ["M60 4 C86 4 98 22 96 40 C94 58 78 64 76 80 H44 C42 64 26 58 24 40 C22 22 34 4 60 4 Z", "var(--gold)"]) + line("M40 34 C41 26 46 21 53 19", "paper", 6) + line("M52 78 L50 52 L60 60 L70 52 L68 78 M47 91 H73", "ink", 3.6)],
    hatSanta: [100, 80, edge(HSANTA, HFUR, round(94, 36, 10)) + ink(HSANTA, "var(--candy)") + ink(HFUR, "var(--paper)") + dot(94, 36, 10, "var(--paper)", "px-i")],
    hatBobble: [100, 86, edge(HBOB, HRIB, round(50, 16, 13)) + ink(HBOB, "var(--hat, var(--c))") + ink(HRIB, "var(--paper)") + dot(50, 16, 13, "var(--paper)", "px-i")],
    hatCrown: [100, 64, edge(HCROWN) + ink(HCROWN, "var(--hat, var(--c))") + flat("M9 44 H91 V51 H9 Z", "var(--paper)")],
    seat: [150, 38, edge(SEAT) + ink(SEAT, "var(--paper)") + line("M22 27 C44 32 62 26 78 28 C98 31 116 25 130 26", "hill-back", 3.4)],
  };
  // emoji that have a drawing. Games keep the emoji as data (messages, state); only the picture changes.
  const MAP = { __proto__: null, "🐦": "robin", "🦌": "rudolph", "🎁": "present", "🏠": "house", "🌲": "tree", "🎄": "xmasTree", "⛄": "snowman", "🎅": "santa", "👴": "baldSanta", "🩲": "pants",
                "🔔": "bell", "🥁": "drum", "🐤": "chick", "⚪": "snowball",
                "🧸": "teddy", "🪀": "yoyo", "🚂": "train", "🦆": "duck", "🎲": "dice", "🦖": "trex", "🦕": "dino", "🐙": "octopus", "🪁": "kite", "🎈": "balloon", "🧩": "puzzle", "🐸": "frog",
                "🚀": "rocket", "🦄": "unicorn", "🐳": "whale", "🪇": "maracas", "🚗": "car", "⚽": "football", "💥": "bang", "🪱": "worm", "🐌": "snail",
                "🍪": "cookie", "🍭": "lolly", "🍬": "sweet", "🏆": "trophy", "🥕": "carrot", "🧦": "sock", "🧣": "scarf", "🐟": "fish", "🍯": "honey", "🧀": "cheese", "🍎": "apple", "🧶": "yarn",
                "🐧": "penguin", "🐻": "bear", "🐰": "bunny", "🐭": "mouse", "🦔": "hedgehog", "🐱": "cat", "👵": "granny", "🦉": "owl",
                "☕": "mug", "🌶️": "chilli", "🌈": "rainbow", "🍡": "marshmallow", "🦋": "butterfly", "🍦": "iceCream", "🪩": "discoBall", "🧺": "basket" };
  // drawn, but not in the MAP because other games still show the emoji: PROPS.art("star"), "snowflake", "steam", "bulb"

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
/* a sticker disc behind a prize that has no drawing */
.px-disc { display: inline-flex; align-items: center; justify-content: center; width: 1.5em; height: 1.5em; border-radius: 50%; background: var(--paper); box-shadow: 0 0 0 .05em var(--ink), 0 0 0 .1em var(--paper); line-height: 1; }`;
  document.head.appendChild(css);
  window.PROPS = { art, put, hat, flip, sticker };
  // emoji written in the page itself: <span data-px>🎁</span>
  document.querySelectorAll("[data-px]").forEach((e) => put(e, e.textContent));
})();
