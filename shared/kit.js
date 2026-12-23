// ===== Storybook sound kit (window.KIT): shared by every game in every season =====
// Load after the page markup and before the game script: <script src="../shared/kit.js?v=…"></script>
window.KIT = (() => {
  // ===== Storybook sound kit: warm layered voices, a small echoey room, and signature effects =====
  const AC = window.AudioContext || window.webkitAudioContext;
  let ac = null, dry = null, wet = null, nbuf = null;
  function ctx() {
    if (ac) return ac;
    try { ac = new AC(); } catch (e) { return (ac = null); }
    try {
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.25;
      const warm = ac.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = 6500; warm.Q.value = 0.4;
      warm.connect(comp); comp.connect(ac.destination);
      dry = warm;
      // a cosy little room: two echo taps, one each side, with a soft tail
      wet = ac.createGain(); wet.gain.value = 0.2;
      const d1 = ac.createDelay(1), d2 = ac.createDelay(1), fb = ac.createGain(), soft = ac.createBiquadFilter();
      d1.delayTime.value = 0.13; d2.delayTime.value = 0.21; fb.gain.value = 0.3; soft.type = "lowpass"; soft.frequency.value = 2200;
      wet.connect(d1); wet.connect(d2);
      const side = (node, p) => { if (!ac.createStereoPanner) return node; const s = ac.createStereoPanner(); s.pan.value = p; node.connect(s); return s; };
      side(d1, -0.45).connect(soft); side(d2, 0.45).connect(soft);
      soft.connect(fb); fb.connect(d1); soft.connect(warm);
      nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const ch = nbuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    } catch (e) { dry = ac.destination; wet = null; }
    return ac;
  }
  function out(node, echo, p) {
    if (p && ac.createStereoPanner) { const s = ac.createStereoPanner(); s.pan.value = p; node.connect(s); node = s; }
    node.connect(dry || ac.destination);
    if (wet && echo) { if (echo === 1) node.connect(wet); else { const g = ac.createGain(); g.gain.value = echo; node.connect(g); g.connect(wet); } }
  }
  const live = () => ac && ac.state !== "closed";

  // One note or sweep, made of a few layers so it sounds round instead of beepy.
  function tone(type, f0, f1, dur, vol, delay = 0, vib = 0, rate = 7) {
    if (!live()) return;
    const t = ac.currentTime + delay;
    dur = Math.max(0.03, dur); f0 = Math.max(20, f0); f1 = Math.max(20, f1); vol = vol * 0.85;
    const steady = f0 === f1, buzzy = type === "square" || type === "sawtooth";
    const g = ac.createGain(); let head = g;
    if (buzzy) { // tame the buzz into something rubbery
      const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 2.5;
      const c = Math.min(5000, Math.max(500, Math.max(f0, f1) * 4));
      lp.frequency.setValueAtTime(c * 1.4, t); lp.frequency.exponentialRampToValueAtTime(c * 0.6, t + dur);
      g.connect(lp); head = lp;
    }
    const oscs = [];
    const layer = (tp, mult, det, lvl) => {
      const o = ac.createOscillator(); o.type = tp; o.detune.value = det;
      o.frequency.setValueAtTime(f0 * mult, t); o.frequency.exponentialRampToValueAtTime(f1 * mult, t + dur);
      if (lvl === 1) o.connect(g); else { const lg = ac.createGain(); lg.gain.value = lvl; o.connect(lg); lg.connect(g); }
      oscs.push(o);
    };
    layer(type, 1, 0, 1);
    if (buzzy) layer(type, 1, 12, 0.5);
    else { layer("sine", 2, 4, type === "sine" ? 0.16 : 0.1); if (steady) layer("sine", 3.01, 0, 0.07); }
    if (!buzzy && Math.min(f0, f1) < 300) layer("sine", 0.5, 0, 0.22);
    if (vib) {
      const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = rate; lg.gain.value = vib;
      l.connect(lg); oscs.forEach(o => lg.connect(o.frequency)); l.start(t); l.stop(t + dur + 0.3);
    }
    g.gain.setValueAtTime(0.0001, t);
    if (steady) { // a struck bell: quick strike, gentle ring
      g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
      g.gain.exponentialRampToValueAtTime(vol * 0.4, t + dur * 0.5);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur + 0.18);
    } else {
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.setValueAtTime(vol, t + dur * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur + 0.04);
    }
    out(head, steady ? 1 : 0.6, (Math.random() - 0.5) * 0.3);
    oscs.forEach(o => { o.start(t); o.stop(t + dur + 0.25); });
  }

  // Filtered noise: pops, knocks, crunches, whooshes, splashes.
  function noise({ f0 = 1000, f1 = f0, q = 1, type = "bandpass", dur = 0.2, vol = 0.2, delay = 0, attack = 0.004, echo = 0.5, pan = 0 } = {}) {
    if (!live() || !nbuf) return;
    const t = ac.currentTime + delay;
    const s = ac.createBufferSource(); s.buffer = nbuf;
    const f = ac.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(Math.max(20, f0), t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(attack, dur * 0.9)); g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
    s.connect(f); f.connect(g); out(g, echo, pan);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }

  const PENTA = [1047, 1175, 1319, 1568, 1760, 2093];
  const fx = {
    ctx, tone, noise,
    pop(v = 0.3) { // a wet bubble bloop with a tiny click
      tone("sine", 380, 1300, 0.07, v);
      noise({ type: "highpass", f0: 2600, dur: 0.05, vol: v * 0.5, echo: 0.3 });
      tone("sine", 1600, 2300, 0.05, v * 0.25, 0.05);
    },
    boing(f, v = 0.3) { // up, then a springy wobble
      tone("sine", f, f * 2.8, 0.1, v);
      tone("sine", f * 2.8, f * 1.7, 0.38, v * 0.55, 0.09, f * 0.14, 15);
    },
    knock(v = 0.4, n = 3) { // knuckles on a wooden door
      for (let k = 0; k < n; k++) {
        tone("sine", 150, 62, 0.12, v, k * 0.15);
        noise({ f0: 750, f1: 420, q: 2.6, dur: 0.07, vol: v * 0.9, delay: k * 0.15, echo: 0.8 });
      }
    },
    chomp(v = 0.3, delay = 0) { // munch + crunch
      noise({ type: "lowpass", f0: 1800, f1: 300, q: 3, dur: 0.1, vol: v, delay });
      tone("square", 150, 70, 0.09, v * 0.6, delay);
      noise({ f0: 3200, q: 1.5, dur: 0.045, vol: v * 0.45, delay: delay + 0.05, echo: 0.2 });
    },
    sparkle(v = 0.16, n = 5, delay = 0) { // a twinkly run of little bells
      let last = -1;
      for (let i = 0; i < n; i++) {
        let k; do { k = Math.floor(Math.random() * PENTA.length); } while (k === last); last = k;
        tone("triangle", PENTA[k], PENTA[k], 0.32, v * (1 - i * 0.08), delay + i * 0.065);
      }
    },
    whoosh(v = 0.15, up = true, dur = 0.45, delay = 0) {
      noise({ f0: up ? 300 : 2400, f1: up ? 2400 : 300, q: 1.2, dur, vol: v * 1.8, attack: dur * 0.4, echo: 0.3, delay });
    },
    wind(v = 0.12) {
      noise({ f0: 250, f1: 1100, q: 2.5, dur: 0.7, vol: v * 2.5, attack: 0.35, echo: 0.4, pan: -0.4 });
      noise({ f0: 900, f1: 220, q: 2.5, dur: 0.8, vol: v * 2.5, attack: 0.3, echo: 0.4, delay: 0.5, pan: 0.4 });
    },
    rustle(v = 0.12, n = 5) { // leaves and bushes
      for (let i = 0; i < n; i++) noise({ f0: 2000 + Math.random() * 2500, q: 0.8, dur: 0.06, vol: v * (0.9 + Math.random() * 0.9), delay: i * 0.07, echo: 0.2, pan: (Math.random() - 0.5) * 0.6 });
    },
    blub(v = 0.14, n = 6, gap = 0.12) { // bubbles rising in a pot
      for (let i = 0; i < n; i++) tone("sine", 200 + Math.random() * 250, 560 + Math.random() * 420, 0.06, v, i * gap + Math.random() * 0.03);
    },
    splash(f, v = 0.25) { // something plops into the cauldron
      noise({ type: "lowpass", f0: 3600, f1: 500, q: 0.7, dur: 0.35, vol: v * 0.8, attack: 0.01 });
      tone("sine", f * 2, f * 0.6, 0.22, v);
      fx.blub(v * 0.55, 3, 0.08);
    },
    poof(v = 0.25) { // magic smoke and a twinkle
      noise({ f0: 400, f1: 3200, q: 0.8, dur: 0.38, vol: v, attack: 0.03, echo: 0.6 });
      tone("triangle", 523, 1046, 0.35, v * 0.6, 0.2);
      fx.sparkle(v * 0.55, 4, 0.25);
    },
    ding(f, v = 0.2, dur = 0.4) { // a clear bell
      tone("triangle", f, f, dur, v);
      tone("sine", f * 2.76, f * 2.76, dur * 0.5, v * 0.18);
    },
    fanfare(notes, v = 0.22, mult = 1, step = 0.1) { // a tiny brass band, with harmony, bass and a cymbal shimmer
      const last = notes.length - 1, end = last * step;
      notes.forEach((f, i) => { if (i < last) { tone("triangle", f * mult, f * mult, 0.18, v, i * step); tone("sine", f * mult * 0.75, f * mult * 0.75, 0.16, v * 0.3, i * step); } });
      const top = notes[last] * mult;
      [1, 1.26, 1.5].forEach((k, j) => tone("triangle", top * k / (j ? 2 : 1), top * k / (j ? 2 : 1), 0.85, v * (j ? 0.5 : 1), end, 4, 5.5));
      tone("sine", notes[0] * mult / 2, notes[0] * mult / 2, 0.6, v * 0.6, end);
      noise({ type: "highpass", f0: 7000, dur: 0.9, vol: v * 0.3, attack: 0.01, delay: end, echo: 1 });
      fx.sparkle(v * 0.55, 4, end + 0.12);
    },
    // ----- Christmas -----
    jingle(v = 0.18, shakes = 4, delay = 0) { // sleigh bells: each shake rattles a bunch of tiny bells
      for (let k = 0; k < shakes; k++) {
        const t = delay + k * 0.12 + (k % 2) * 0.025;            // a little swing, like a real shake
        const lvl = v * (k === shakes - 1 ? 1 : 0.75);
        for (let b = 0; b < 5; b++) {
          const f = 2400 + Math.random() * 2600;
          tone("triangle", f, f, 0.09 + Math.random() * 0.08, lvl * 0.35, t + Math.random() * 0.03);
          tone("sine", f * 2.76, f * 2.76, 0.05, lvl * 0.08, t + Math.random() * 0.03);   // the tinny, not-quite-in-tune ring
        }
        noise({ type: "highpass", f0: 6500, dur: 0.08, vol: lvl * 0.4, delay: t, echo: 0.4, pan: (Math.random() - 0.5) * 0.5 });
      }
    },
    bell(f, v = 0.2, dur = 0.9, delay = 0) { // one hand bell: a round strike with a bell's odd overtones
      tone("triangle", f, f, dur, v, delay);
      tone("sine", f * 2, f * 2, dur * 0.6, v * 0.25, delay);
      tone("sine", f * 2.76, f * 2.76, dur * 0.35, v * 0.14, delay);
      tone("sine", f * 0.5, f * 0.5, dur * 0.8, v * 0.18, delay);   // the hum underneath
    },
    bellFanfare(notes = [784, 988, 1175, 1568], v = 0.22, step = 0.15) { // a peal of bells, a ringing chord, sleigh bells and sparkles
      const last = notes.length - 1, end = last * step;
      notes.forEach((f, i) => { if (i < last) fx.bell(f, v * 0.8, 0.5, i * step); });
      [1, 0.75, 0.5].forEach((k, j) => fx.bell(notes[last] * k, v * (j ? 0.55 : 1), 1.4, end));
      fx.jingle(v * 0.8, 3, end + 0.05);
      fx.sparkle(v * 0.55, 5, end + 0.25);
    },
  };

  // ===== The TV announcer: KIT.say(text, { queue, minor, pitch, rate }) =====
  // Picks the most natural voice the device has, rather than its (often robotic) default:
  //   1. the one picked on voices.html (localStorage "kit-voice", per browser)
  //   2. SEASON.voice.prefer: name fragments, in order
  //   3. Edge's "Natural" voices, Chrome's "Google UK English", Apple's Premium/Enhanced voices
  //   4. any en-GB voice, any English voice, then the device default
  // queue: wait for the current line instead of cutting it off. minor: skip if anything is being said.
  // A queued line that would come out too late is skipped (with four players the voice fell 12 s behind); keep: say it anyway.
  // The family's jokes (SEASON.gags) are never skipped: if there's a long wait they cut in.
  // Network voices (Google, Edge Natural) can fail offline: then the line is said again with a local voice.
  const synth = window.speechSynthesis;
  const LATE_MS = 5500, GAG_LATE_MS = 7500;
  let busyUntil = 0, saidAt = 0;                                // a guess at when the voice will be free (about 14 characters a second)
  let voices = [], remoteBroken = false;
  const loadVoices = () => { try { voices = synth.getVoices() || []; } catch (e) { voices = []; } return voices; };
  if (synth) {
    loadVoices();
    try { synth.addEventListener("voiceschanged", loadVoices); } catch (e) { synth.onvoiceschanged = loadVoices; }
  }
  const settings = () => (window.SEASON && window.SEASON.voice) || {};
  function voiceScore(v, lang) {
    const n = `${v.name} ${v.voiceURI}`;
    const l = (v.lang || "").replace("_", "-");
    let s = l.toLowerCase() === lang.toLowerCase() ? 100 : /^en/i.test(l) ? 40 : -1000;
    if (/natural/i.test(n)) s += 60;                          // Edge (Windows 11): Sonia, Libby, Maisie, Ryan…
    else if (/premium/i.test(n)) s += 55;                     // Apple downloadable voices
    else if (/enhanced/i.test(n)) s += 50;
    else if (/^google/i.test(v.name)) s += 45;                // Chrome: "Google UK English Female"
    if (/female|sonia|libby|serena|kate|martha/i.test(n)) s += 3;
    if (/novelty|whisper|bad news|bells|boing|bubbles|cellos|zarvox|trinoids|albert|jester|organ|superstar/i.test(n)) s -= 500;
    if (remoteBroken && v.localService === false) s -= 300;
    return s;
  }
  function pickVoice() {
    if (!voices.length) loadVoices();
    if (!voices.length) return null;
    const cfg = settings(), lang = cfg.lang || "en-GB";
    let saved = null;
    try { saved = localStorage.getItem("kit-voice"); } catch (e) {}
    const named = (frag) => voices.find((v) => v.name === frag) || voices.find((v) => v.name.toLowerCase().includes(frag.toLowerCase()));
    if (saved) { const v = voices.find((x) => x.name === saved); if (v && !(remoteBroken && v.localService === false)) return v; }
    for (const frag of cfg.prefer || []) {
      const v = named(frag);
      if (v && !(remoteBroken && v.localService === false)) return v;
    }
    let best = null, bestScore = -Infinity;
    for (const v of voices) { const sc = voiceScore(v, lang); if (sc > bestScore) { best = v; bestScore = sc; } }
    return bestScore > 0 ? best : null;
  }
  function say(text, opts = {}) {
    try {
      if (!synth || !text) return;
      if (opts.minor && (synth.pending || synth.speaking)) return;
      const cfg = settings(), now = performance.now(), gags = (window.SEASON && window.SEASON.gags) || {};
      if (!synth.speaking && !synth.pending && now - saidAt > 1000) busyUntil = 0;      // quieter than we guessed
      let cut = !opts.queue;
      if (opts.queue && !opts.keep && !opts.retried) {
        const gag = [gags.pants, gags.hat].some((g) => g && String(text).includes(g));
        if (busyUntil - now > (gag ? GAG_LATE_MS : LATE_MS)) { if (!gag) return; cut = true; }
      }
      if (cut) { synth.cancel(); busyUntil = 0; }
      saidAt = now; busyUntil = Math.max(now, busyUntil) + 300 + String(text).length * 71 / (opts.rate || cfg.rate || 1);
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = cfg.lang || "en-GB";
      u.pitch = opts.pitch != null ? opts.pitch : (cfg.pitch || 1);
      u.rate = opts.rate != null ? opts.rate : (cfg.rate || 1);
      const v = opts.voice || pickVoice();
      if (v) { u.voice = v; u.lang = v.lang; }
      if (v && v.localService === false && !opts.retried) {
        u.onerror = (e) => {
          if (e && (e.error === "interrupted" || e.error === "canceled")) return;
          remoteBroken = true;                                 // e.g. no internet: use a voice on the device from now on
          say(text, { ...opts, queue: true, retried: true, voice: null });
        };
      }
      synth.speak(u);
    } catch (e) {}
  }
  // The game was started from a phone, so nobody has tapped the TV: some browsers then keep the sound off.
  // If so, show a small note until any tap or key on the TV turns it on.
  fx.soundCheck = () => setTimeout(() => {
    let c = null; try { c = fx.ctx(); } catch (e) {}
    if (!c || c.state === "running" || document.querySelector(".kit-sound")) return;
    const note = document.createElement("div"); note.className = "kit-sound"; note.textContent = "🔈 Press OK on the TV for sound";
    document.body.appendChild(note);
    const on = () => { try { c.resume().catch(() => {}); } catch (e) {} note.remove(); ["pointerdown", "keydown"].forEach((t) => removeEventListener(t, on, true)); };
    ["pointerdown", "keydown"].forEach((t) => addEventListener(t, on, true));
  }, 700);
  fx.say = say;
  fx.voices = () => loadVoices().slice();
  fx.voice = () => pickVoice();
  // every voice, most natural first (for voices.html)
  fx.rankVoices = () => { const lang = settings().lang || "en-GB"; return loadVoices().slice().sort((a, b) => voiceScore(b, lang) - voiceScore(a, lang)); };

  // ----- the family in-jokes, rationed: a joke every round stops being funny -----
  // The TV calls KIT.gags() once as each round starts and gets { pants, hat }: at most one joke a round.
  // Rounds are dealt from a shuffled bag kept for the whole visit (every game shares it), so each joke
  // turns up about one round in GAG_BAG.length, never two rounds running, and one round in three has none.
  // Tests set window.__gags = "both" (party.mjs) to see both jokes every round.
  const GAG_BAG = ["pants", "hat", ""], GAG_KEY = "kit-gag-bag";
  fx.gags = () => {
    if (window.__gags === "both") return { pants: true, hat: true };
    if (window.__gags === "none") return { pants: false, hat: false };
    let st = null;
    try { st = JSON.parse(sessionStorage.getItem(GAG_KEY)); } catch (e) {}
    if (!st || !Array.isArray(st.bag) || !st.bag.every((g) => GAG_BAG.includes(g))) st = { bag: [], last: "" };
    if (!st.bag.length) {
      const bag = GAG_BAG.slice();
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      if (bag[0] === st.last) bag.push(bag.shift());   // the same joke never two rounds running
      st.bag = bag;
    }
    const g = st.bag.shift(); st.last = g;
    try { sessionStorage.setItem(GAG_KEY, JSON.stringify(st)); } catch (e) {}
    return { pants: g === "pants", hat: g === "hat" };
  };
  return fx;
})();
