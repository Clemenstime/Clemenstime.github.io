(() => {
  if (window.SFX) return;
  const me = document.currentScript, dock = document.querySelector("script[src$='dock.js'][data-page]");
  const REST = 200;
  const GAP = 90;
  const RUN = 900;
  const FADE = .014;
  const HOLD = 140;
  const NAP = 2500;
  const LOUD = -36;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches ? .6 : 1;

  function bench(rate, secs) {
    const n = Math.ceil(rate * secs), ears = [new Float32Array(n), new Float32Array(n)]; let seed = 4211; const rnd = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1;
    return {
      ears, rnd, rate,
      tone(at, hz, lev, ring, { parts = [[1, 1, 1]], dip = 0, dipT = .008, to = 1, over = 0, att = .002, hold = 0, wide = .0015, shake, ear = [1, 1] } = {}) {
        for (let e = 0; e < 2; e++) for (const [mul, a, r] of parts) {
          let ph = 0; const from = Math.round(at * rate), f = hz * mul * (e ? 1 + wide : 1 - wide); if (f > rate * .45) continue;
          for (let i = 0; from + i < n; i++) {
            const t = i / rate; let g = (t < att ? .5 - .5 * Math.cos(Math.PI * t / att) : 1) * Math.exp(-t / (ring * r)); if (hold) { if (t > hold + .004) break; if (t > hold) g *= 1 - (t - hold) / .004 } if (g < 1e-4 && t > att) break;
            if (shake) g *= 1 - shake[1] * (.5 + .5 * Math.cos(2 * Math.PI * shake[0] * t));
            ph += 2 * Math.PI * f * (1 + dip * Math.exp(-t / dipT)) * (over ? Math.pow(to, Math.min(1, t / over)) : 1) / rate; ears[e][from + i] += Math.sin(ph) * a * lev * g * ear[e];
          }
        }
      },
      air(at, dur, lev, { f, to = f, q = .8, kind = "b", peak = .15, grain = 0, wide = .6 }) {
        const from = Math.round(at * rate), m = Math.round(dur * rate), lo = [0, 0], ba = [0, 0]; let g = 1, aim = 1;
        for (let i = 0; i < m && from + i < n; i++) {
          const x = i / m, env = x < peak ? .5 - .5 * Math.cos(Math.PI * x / peak) : .5 + .5 * Math.cos(Math.PI * (x - peak) / (1 - peak)), k = 2 * Math.sin(Math.PI * Math.min(.16, f * Math.pow(to / f, x) / rate)), mid = rnd();
          if (grain) { if (rnd() * .5 + .5 < grain / rate) aim = .3 + Math.pow(rnd() * .5 + .5, 2) * 1.3; g += (aim - g) * .02 }
          for (let e = 0; e < 2; e++) { const s = mid * (1 - wide) + rnd() * wide; lo[e] += k * ba[e]; const hi = s - lo[e] - ba[e] / q; ba[e] += k * hi; ears[e][from + i] += (kind === "l" ? lo[e] : kind === "h" ? hi : ba[e]) * lev * env * g }
        }
      },
      pop(at, lev, f = 2600) { this.air(at, .005, lev, { f, q: 1.4, peak: .1, wide: .8 }) },
    };
  }
  function loudness(ears, fs) {
    let best = 0; const hop = Math.round(fs * .01), sum = new Float64Array(Math.ceil(ears[0].length / hop) + 10);
    const pass = (x, b0, b1, b2, a1, a2) => { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y } };
    for (const ear of ears) { const x = Float64Array.from(ear); let K = Math.tan(Math.PI * 1681.974 / fs), Q = .70718, V = 1.58486, W = 1.25872, a = 1 + K / Q + K * K; pass(x, (V + W * K / Q + K * K) / a, 2 * (K * K - V) / a, (V - W * K / Q + K * K) / a, 2 * (K * K - 1) / a, (1 - K / Q + K * K) / a); K = Math.tan(Math.PI * 38.1355 / fs); Q = .50033; a = 1 + K / Q + K * K; pass(x, 1, -2, 1, 2 * (K * K - 1) / a, (1 - K / Q + K * K) / a); for (let i = 0; i < x.length; i++) sum[i / hop | 0] += x[i] * x[i] / hop }
    for (let i = 0; i < sum.length; i++) { let s = 0; for (let j = Math.max(0, i - 9); j <= i; j++) s += sum[j]; best = Math.max(best, s / 10) } return -.691 + 10 * Math.log10(best + 1e-12);
  }

  const BELL = [[1, 1, 1], [2.01, .2, .6], [2.76, .2, .42], [5.4, .09, .2]], PULSE = [[1, 1, 1], [3, .34, 1], [5, .2, 1], [7, .13, 1], [9, .08, 1]], WARM = [[1, 1, 1], [2, .5, .8], [3.1, .2, .4]], MEADOW = [587.3, 659.3, 740, 880, 987.8, 1174.7];
  const kick = (d, at, lev = 1) => { d.tone(at, 92, lev, .024, { dip: 2.4, dipT: .009, parts: [[1, 1, 1], [2, .3, .6]] }); d.air(at, .004, lev * .5, { f: 5200, q: .7, peak: .05, wide: .3 }) };
  const FAMILIES = {
    home: {
      tap: [.16, d => { d.tone(0, 122, 1, .034, { parts: WARM, dip: .5, dipT: .01 }); d.pop(.03, .7); d.pop(.062, .45, 1900); d.pop(.108, .3, 3200) }],
      open: [.52, d => { d.tone(0, 104, 1, .05, { parts: WARM, dip: .6, dipT: .012 }); d.air(.02, .48, .16, { f: 1100, kind: "l", peak: .35, q: .6 }); [.05, .09, .16, .2, .27, .35, .41].forEach((t, i) => d.pop(t, [.8, .5, .7, .35, .6, .4, .3][i], [2600, 1800, 3200, 2200, 2900, 1700, 2500][i])) }],
      close: [.26, d => { d.pop(0, .9, 1500); d.tone(.012, 262, .55, .09, { parts: WARM, to: .5, over: .2, att: .01 }); d.air(.012, .2, .1, { f: 1500, to: 500, kind: "l", peak: .1 }) }],
      flip: [.2, d => { d.air(0, .008, .9, { f: 1500, q: 1.3, peak: .1 }); d.tone(0, 236, .55, .013); d.air(.07, .01, .8, { f: 900, q: 1.2, peak: .1 }); d.tone(.07, 148, 1, .03, { parts: WARM }) }],
      go: [.138, d => { const S = [[1, 1, 1], [2, .5, 1], [3, .33, 1], [4, .22, 1], [5, .15, 1]]; d.tone(0, 170, .8, .2, { parts: S, to: 3.6, over: .055, hold: .055, att: .006 }); d.tone(.064, 560, .6, .06, { parts: S, to: .3, over: .066, hold: .068, att: .005 }); d.air(0, .062, .5, { f: 700, to: 2600, q: 1.4, peak: .7 }); d.air(.064, .07, .5, { f: 2400, to: 600, q: 1.4, peak: .2 }) }],
      words: { toggle: "flip", twist: "flip" }, at: [["#sky", "flip"], [".disc,.txt button", el => /^(stop|pause)/i.test(el.getAttribute("aria-label") || el.textContent) ? "close" : "open"]] },
    simurgh: {
      tap: [.5, (d, v) => { const f = MEADOW[v]; d.tone(0, f, 1, .1, { parts: BELL, att: .004 }); d.tone(.088, f, .2, .09, { parts: BELL, att: .006, ear: v % 2 ? [1, .25] : [.25, 1] }) }, 6],
      open: [.6, d => { d.tone(0, 587.3, .8, .11, { parts: BELL, att: .004, ear: [1, .6] }); d.tone(.095, 880, .8, .13, { parts: BELL, att: .004, ear: [.6, 1] }); for (let i = 0; i < 3; i++) d.tone(.27 + i * .034, 4350, .055, .05, { hold: .016, att: .004, ear: [.2, 1] }) }],
      close: [.38, d => { d.tone(0, 880, .75, .06, { parts: BELL, att: .004, ear: [.6, 1] }); d.tone(.085, 587.3, .85, .075, { parts: BELL, att: .004, ear: [1, .6] }) }],
      cat: [.24, d => { [[0, .15, 1.62], [.13, .1, .86]].forEach(([at, len, to], k) => { const f = k ? 640 : 395; for (let h = 1; h < 9; h++) { const F = f * h, lev = (Math.exp(-(((F - 1150) / 620) ** 2)) + .55 * Math.exp(-(((F - 2700) / 700) ** 2)) + (h === 1 ? .5 : .04)); d.tone(at, F, lev * (k ? .6 : 1), .12, { to, over: len, att: .022, hold: len - .008, wide: .003, shake: k ? undefined : [31, .62] }) } }); d.air(0, .2, .05, { f: 2400, q: .7, peak: .4 }) }],
      go: [.138, d => { d.tone(0, 740, .7, .035, { parts: BELL, att: .003, ear: [1, .5] }); d.tone(.046, 1174.7, .75, .04, { parts: BELL, att: .003, ear: [.5, 1] }); d.air(0, .13, .1, { f: 1500, q: .7, peak: .5, wide: 1 }) }],
      words: { cat: "cat" }, at: [[".mark,a.go", "cat"], ["#next,#next2,#lbN", "up"], ["#prev,#prev2,#lbP", "down"]] },
    commissions: {
      tap: [.075, d => { d.air(0, .009, 1, { f: 3300, q: 1.1, peak: .06, wide: .3 }); d.tone(0, 1340, .5, .0065); d.tone(0, 690, .4, .01); d.air(.043, .006, .25, { f: 3700, q: 1.1, peak: .06 }); d.tone(.043, 1420, .11, .005) }],
      flip: [.15, d => { d.air(0, .058, 1, { f: 2700, to: 4500, q: 1.1, peak: .4, grain: 1500, wide: .25 }); d.air(.068, .072, .85, { f: 4600, to: 2900, q: 1.1, peak: .3, grain: 1500, wide: .25 }) }],
      open: [.36, d => { d.air(0, .17, .8, { f: 1500, to: 4200, q: .7, peak: .55, grain: 420, wide: .9 }); d.tone(.13, 2637, .2, .05, { att: .003, ear: [1, .4] }); d.tone(.18, 3520, .16, .055, { att: .003, ear: [.4, 1] }) }],
      close: [.2, d => { d.air(0, .12, .8, { f: 3600, to: 1300, q: .7, peak: .3, grain: 420, wide: .9 }); d.air(.105, .022, 1, { f: 900, q: .7, peak: .1, kind: "l" }) }],
      coin: [.3, d => { d.tone(0, 2349, .7, .035, { parts: [[1, 1, 1], [2.76, .12, .4]], ear: [1, .5] }); d.tone(.052, 3136, .7, .062, { parts: [[1, 1, 1], [2.76, .1, .4]], ear: [.5, 1] }) }],
      go: [.138, d => { d.air(0, .1, 1, { f: 2200, to: 5600, q: .8, peak: .6, grain: 700, wide: 1 }); d.tone(.075, 3136, .22, .03, { att: .002 }) }],
      words: { cursor: "flip", toggle: "flip", coin: "coin", item: "open" }, at: [] },
    gaming: {
      tap: [.07, d => { kick(d, 0, .75); d.tone(.002, 330, .46, .2, { parts: PULSE, hold: .034, att: .001 }) }],
      open: [.15, d => { kick(d, 0, .9); d.tone(.002, 330, .3, .2, { parts: PULSE, hold: .036, att: .001 }); d.tone(.055, 494, .34, .2, { parts: PULSE, hold: .062, att: .001 }) }],
      close: [.14, d => { d.tone(0, 494, .3, .2, { parts: PULSE, hold: .034, att: .001 }); kick(d, .05); d.tone(.052, 330, .32, .2, { parts: PULSE, hold: .045, att: .001 }) }],
      flip: [.24, d => { d.air(0, .095, .5, { f: 1100, to: 5600, q: 1.2, peak: .85, wide: .8 }); kick(d, .092, 1.1); d.tone(.092, 740, .22, .035, { parts: [[1, 1, 1], [2.41, .7, .8], [3.77, .5, .6], [5.93, .35, .4]], att: .001, wide: .004 }) }],
      go: [.135, d => { kick(d, 0, 1.1); d.tone(.004, 220, .3, .2, { parts: PULSE, hold: .11, att: .002, wide: .004 }); d.tone(.004, 330, .22, .2, { parts: PULSE, hold: .11, att: .002, wide: .004 }) }],
      words: { flip: "flip" }, at: [[".g,.pr", el => el.classList.contains("open") ? "close" : "open"]] },
    fics: {
      quiet: 6,
      tap: [.12, d => d.air(0, .1, 1, { f: 1500, to: 2300, q: .7, kind: "l", peak: .45, grain: 260, wide: .8 })],
      open: [.4, d => { d.air(0, .29, .8, { f: 900, to: 2600, q: .6, kind: "l", peak: .68, grain: 170, wide: 1 }); d.air(.27, .08, .8, { f: 520, kind: "l", peak: .15 }) }],
      close: [.26, d => { d.air(0, .1, .35, { f: 1300, to: 420, kind: "l", peak: .5 }); d.tone(.085, 98, 1, .042, { parts: WARM, att: .004 }); d.air(.085, .05, .8, { f: 520, kind: "l", peak: .08 }) }],
      go: [.24, d => { d.air(0, .09, .7, { f: 1200, to: 2400, kind: "l", peak: .6, grain: 220, wide: .8 }); d.air(.1, .11, .8, { f: 2200, to: 900, kind: "l", peak: .3, grain: 220, wide: .8 }) }],
      words: {}, at: [["a.back", "close"], ["a[target=_blank]", "go"], ["a[href^='#']", "open"], ["button,summary", "tap"]] },
  };
  let page = (me && me.dataset.page) || (dock && dock.dataset.page) || "home", mine = FAMILIES[page] || FAMILIES.home;
  const name = w => w === "off" || w === "hover" || w === "shimmer" ? "" : mine.words[w] || (w === "item" ? "open" : Array.isArray(mine[w]) || w === "up" || w === "down" ? w : "tap");
  let step = 1; const bounce = i => { const m = MEADOW.length * 2 - 2, k = ((i % m) + m) % m; return k < MEADOW.length ? k : m - k };
  function make(sound, rate, v = 0, fam = mine) {
    const [secs, build] = fam[sound], d = bench(rate, secs); build(d, v); const n = d.ears[0].length, end = Math.round(rate * .012); for (const x of d.ears) for (let i = 1; i <= end; i++) x[n - i] *= i / end;
    let peak = 0; for (const x of d.ears) for (const s of x) peak = Math.max(peak, Math.abs(s)); const g = Math.min(.2 / peak, Math.pow(10, (LOUD - (fam.quiet || 0) - loudness(d.ears, rate)) / 20));
    const b = new AudioBuffer({ numberOfChannels: 2, length: n, sampleRate: rate }); d.ears.forEach((x, e) => { const c = b.getChannelData(e); for (let i = 0; i < n; i++) c[i] = x[i] * g }); return b;
  }

  let ctx = null, now = null, muted = false, lastAt = -1e9, run = 0, nap = 0, begun = false, onBegin = null; const made = {}, played = {}, rnd = (a, b) => a + Math.random() * (b - a);
  function wake() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return Promise.reject();
    if (!ctx) { try { if (navigator.audioSession) navigator.audioSession.type = "ambient" } catch { } ctx = new AC({ latencyHint: "interactive" }) }
    clearTimeout(nap); nap = setTimeout(() => ctx.suspend(), NAP); return ctx.state === "running" ? null : ctx.resume();
  }
  const cut = (key, v) => made[key + v] = made[key + v] || make(key, ctx.sampleRate, v);
  function sound(key, v, level) {
    const buf = cut(key, v), t = ctx.currentTime; let at = t + .003;
    if (now && now.end > t) { const g = now.g.gain; g.setValueAtTime(now.level, t); g.linearRampToValueAtTime(0, t + FADE); now.s.stop(t + FADE); at = t + FADE + .001 }
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.playbackRate.value = rnd(.985, 1.015); g.gain.value = level;
    s.connect(g); g.connect(ctx.destination); s.start(at); now = { s, g, level, end: at + buf.duration / s.playbackRate.value };
  }
  function play(word = "click") {
    let key = name(word), v = 0; const t = performance.now(); if (!key || muted || document.hidden || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return false;
    if (key === "up" || key === "down") { v = key === "up" ? 1 : -1; key = "tap" } else if (mine[key][2]) v = 2 * (Math.random() < .5) - 1;
    if (t - lastAt < GAP || t - (played[key] || -1e9) < REST) return false;
    if (mine[key][2]) v = bounce(step += v); else v = 0;
    run = t - lastAt < RUN ? run + 1 : 0; lastAt = played[key] = t; const level = calm * Math.max(.3, .82 ** run) * rnd(.93, 1.07);
    begun = false; const go = () => { if (performance.now() - t < 400) { sound(key, v, level); begun = true; onBegin && onBegin() } }, r = wake(); r ? r.then(go, () => { }) : go(); return true;
  }

  const at = mine.at.map(a => a[0]).join(","), ALL = "[data-sfx],.cdock a,a[data-page]" + (at ? "," + at : "");
  const on = e => { const el = e.target.closest && e.target.closest(ALL); return el && el.dataset.sfx !== "off" ? el : null };
  const word = el => { const hit = mine.at.find(a => el.matches(a[0])); return hit ? (typeof hit[1] === "function" ? hit[1](el) : hit[1]) : el.dataset.sfx || "click" };
  function away(e) {
    const a = e.target.closest && e.target.closest("a[href]"); if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || (a.target && a.target !== "_self") || a.hasAttribute("download")) return "";
    const u = new URL(a.href, location.href); return !/^(https?|file):$/.test(u.protocol) || (u.origin === location.origin && u.pathname === location.pathname && u.search === location.search) ? "" : u.href;
  }
  let down = [0, 0];
  for (const n of ["pointerdown", "keydown"]) addEventListener(n, e => { if (n === "pointerdown") down = [e.clientX, e.clientY]; const el = !muted && on(e); if (el && navigator.userActivation && navigator.userActivation.isActive) { const r = wake(); r && r.catch(() => { }); const k = name(away(e) ? "go" : word(el)), v = k === "up" ? bounce(step + 1) : k === "down" ? bounce(step - 1) : 0; cut(mine[k] ? k : "tap", v) } }, { capture: true, passive: true });
  let sounded = false, leaving = 0;
  addEventListener("click", e => { sounded = false; if (!e.isTrusted || leaving || (e.detail && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10)) return; const el = on(e); if (el) sounded = play(away(e) ? "go" : word(el)) }, true);
  addEventListener("click", e => {
    if (leaving) { e.preventDefault(); return } const to = sounded && !e.defaultPrevented && away(e); if (!to) return;
    const leave = () => { onBegin = null; location.href = to; leaving = setTimeout(() => { leaving = 0 }, 3000) }, hold = () => { clearTimeout(leaving); leaving = setTimeout(leave, HOLD + Math.min(60, (ctx.outputLatency || 0) * 1000)) };
    e.preventDefault(); if (begun) hold(); else { onBegin = hold; leaving = setTimeout(leave, 350) }
  });
  addEventListener("pageshow", () => { clearTimeout(leaving); leaving = 0; onBegin = null });
  const as = p => { page = p; mine = FAMILIES[p]; for (const k in made) delete made[k]; for (const k in played) delete played[k] };
  const LAB = SR => { const TAU = Math.PI * 2, WOOD = [[1, 1], [2.777, .2], [7.378, .1], [15.4, .04]], finish = o => filt(o, "hp", 35);
  let seed = 1; const rnd = (a = 0, b = 1) => { seed = (seed * 1664525 + 1013904223) >>> 0; return a + seed / 4294967296 * (b - a); };
  const reseed = n => { seed = (n * 2654435761) >>> 0 || 1; for (let i = 0; i < 4; i++) rnd(); };
  const buf = s => ({ L: new Float32Array(Math.ceil(s * SR)), R: new Float32Array(Math.ceil(s * SR)) });
  const hz = m => 440 * Math.pow(2, (m - 69) / 12), db = v => Math.pow(10, v / 20), cents = c => Math.pow(2, c / 1200);
  const pan = p => [Math.cos((p + 1) * Math.PI / 4) * 1.414, Math.sin((p + 1) * Math.PI / 4) * 1.414];
  function svf() { let a = 0, b = 0; return { run(x, f, q, k) { const g = Math.tan(Math.PI * Math.min(f, 19000) / SR), r = 1 / q, h = (x - (r + g) * a - b) / (1 + r * g + g * g), bp = g * h + a, lp = g * bp + b; a = g * h + bp; b = g * bp + lp; return k === "lp" ? lp : k === "bp" ? bp * r : h; } }; }
  function strike(o, t, f0, modes, { v = 1, contact = 1, grit = 0.15, split = 3, wide = 0.6, bend = 0, bendMs = 30, jitter = 4, damp = 1 } = {}) {
    const s0 = Math.round(t * SR), c = Math.max(4, Math.round(contact / 1000 * SR)), ex = new Float32Array(c * 3); let lp = 0, e = 0;
    for (let i = 0; i < ex.length; i++) { const w = i < c ? 0.5 - 0.5 * Math.cos(TAU * i / c) : 0; lp += (rnd(-1, 1) - lp) * 0.6; ex[i] = w * (1 - grit) + lp * grit * Math.exp(-i / c * 1.6) * 1.5; e += Math.abs(ex[i]); }
    for (let i = 0; i < ex.length; i++) ex[i] /= e;
    modes.forEach(([ratio, level, t60], m) => {
      const base = f0 * ratio * cents(rnd(-jitter, jitter)); if (base > 17000) return;
      for (const side of split ? [-1, 1] : [0]) {
        const f = base * cents(side * split * (1 + m * 0.15) / 2), [pl, pr] = pan(side ? side * wide * rnd(0.5, 1) : rnd(-wide, wide) * 0.4), len = Math.min(o.L.length - s0, Math.round(t60 * damp * SR * 1.1)), r = Math.pow(10, -3 / (t60 * damp * SR)), a = v * level * (split ? 0.5 : 1);
        const w0 = TAU * f / SR; let re = 0, im = 0; const n = ex.length, bn = bend ? bendMs / 1000 * SR : 1;
        for (let i = 0; i < len; i++) { const w = bend ? w0 * cents(bend * Math.exp(-i / bn)) : w0, co = Math.cos(w) * r, si = Math.sin(w) * r, x = re * co - im * si + (i < n ? ex[i] : 0); im = re * si + im * co; re = x; const y = im * a; o.L[s0 + i] += y * pl; o.R[s0 + i] += y * pr; }
      }
    });
    return o;
  }
  const mat = (list, ring, pw = 0.8, tilt = 0) => list.map(([r, a]) => [r, a * Math.pow(r, -tilt), ring / Math.pow(r, pw)]);
  function air(o, t, dur, { v = 1, freq = () => 3000, q = 1, kind = "bp", env = x => Math.sin(Math.PI * x), wide = 1, pink = 0, grain = 0 } = {}) {
    const s0 = Math.round(t * SR), n = Math.min(Math.round(dur * SR), o.L.length - s0), F = [svf(), svf()], p = [0, 0]; let g = 1, gt = 1;
    for (let i = 0; i < n; i++) { const x = i / n, common = rnd(-1, 1), f = freq(x), e = env(x) * v; if (grain && i % 90 === 0) gt = rnd() < grain ? rnd(0, 0.25) : rnd(0.6, 1.5); g += (gt - g) * 0.02;
      for (const [k, ch] of [[0, o.L], [1, o.R]]) { let w = common * Math.sqrt(1 - wide * 0.7) + rnd(-1, 1) * Math.sqrt(wide * 0.7); if (pink) { p[k] += (w - p[k]) * 0.12; w = w * (1 - pink) + p[k] * pink * 3; } ch[s0 + i] += F[k].run(w, f, q, kind) * e * g; } }
    return o;
  }
  const tick = (o, t, { v = 1, f = 3200, ms = 4, q = 0.9, wide = 0.35, kind = "bp" } = {}) => air(o, t, ms * 6 / 1000, { v, q, kind, wide, freq: x => f * (1 - 0.35 * x), env: x => Math.min(1, x * 60) * Math.exp(-x * 6) });
  function glide(o, t, dur, { v = 1, f, e, parts = [[1, 1]], drive = 0, p = 0, wob = 0, wobHz = 5 } = {}) {
    const s0 = Math.round(t * SR), n = Math.min(Math.round(dur * SR), o.L.length - s0), [pl, pr] = pan(p); let ph = 0;
    for (let i = 0; i < n; i++) { const s = i / SR; ph += TAU * f(s) * (wob ? cents(wob * Math.sin(TAU * wobHz * s)) : 1) / SR; let y = 0; for (const [k, a] of parts) y += Math.sin(ph * k) * a; if (drive) y = Math.tanh(y * (1 + drive)) / Math.tanh(1 + drive); y *= e(s) * v; o.L[s0 + i] += y * pl; o.R[s0 + i] += y * pr; }
    return o;
  }
  const decay = (a, d) => s => Math.min(1, s / a) * Math.pow(10, -3 * Math.max(0, s - a) / d);
  function filt(o, kind, f, q = 0.71) { for (const c of [o.L, o.R]) { const s = svf(); for (let i = 0; i < c.length; i++) c[i] = s.run(c[i], typeof f === "function" ? f(i / SR) : f, q, kind); } return o; }
  function warm(o, d = 1.5) { const k = Math.tanh(d); for (const c of [o.L, o.R]) { let pr = 0, a = 0, b = 0; for (let i = 0; i < c.length; i++) { const x = c[i]; let y = 0; for (let j = 1; j <= 4; j++) { const s = Math.tanh((pr + (x - pr) * j / 4) * d) / k; a += (s - a) * 0.62; b += (a - b) * 0.62; y += b; } c[i] = y / 4; pr = x; } } return o; }
  function room(o, { mix = 0.25, size = 1, tail = 0.4, dull = 5000, early = 1, pre = 0 } = {}) {
    const n = o.L.length, inp = new Float32Array(n), W = { L: new Float32Array(n), R: new Float32Array(n) }; for (let i = 0; i < n; i++) inp[i] = (o.L[i] + o.R[i]) / 2;
    const T = { L: [3.1, 5.3, 7.9, 11.3, 14.9, 19.7, 25.1, 31.9, 39.1], R: [3.7, 6.1, 8.7, 10.1, 16.3, 21.1, 26.9, 33.7, 41.3] }, off = Math.round(pre * SR);
    for (const c of ["L", "R"]) T[c].forEach((ms, k) => { const d = Math.round(ms * size / 1000 * SR) + off, g = 0.55 * Math.pow(0.8, k) * (k % 3 === 1 ? -1 : 1) * early, a = Math.min(0.95, TAU * dull * Math.pow(0.9, k) / SR); let z = 0; for (let i = d; i < n; i++) { z += (inp[i - d] - z) * a; W[c][i] += z * g; } });
    if (tail) { const D = [1123, 1289, 1493, 1657, 1867, 2069, 2311, 2551].map(x => Math.round(x * (0.6 + 0.4 * size))), B = D.map(d => new Float32Array(d)), z = new Float64Array(8), P = new Int32Array(8), g = D.map(d => Math.pow(10, -3 * d / SR / tail)), a = Math.min(0.95, TAU * dull / SR), y = new Float64Array(8);
      for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < 8; k++) { z[k] += (B[k][P[k]] - z[k]) * a; y[k] = z[k] * g[k]; s += y[k]; } s *= 0.25; const x = i >= off ? inp[i - off] * 0.35 : 0; for (let k = 0; k < 8; k++) { B[k][P[k]] = x + y[k] - s; if (++P[k] >= D[k]) P[k] = 0; } W.L[i] += y[0] + y[2] - y[4] + y[6]; W.R[i] += y[1] - y[3] + y[5] + y[7]; } }
    for (const c of ["L", "R"]) for (let i = 0; i < n; i++) o[c][i] += W[c][i] * mix; return o;
  }
  return { reseed,
    game() { const o = buf(.36), P = [1, 2, 3, 5, 7, 9].map(k => [k, 1 / k]); tick(o, .001, { v: 2, f: 3600, ms: 2.2, q: .4 }); glide(o, .001, .08, { v: .75, f: s => 105 + 260 * Math.exp(-s / .007), e: decay(.001, .085), drive: 1.5 }); strike(o, .001, 520, [[1, 1, .05], [1.47, .8, .045], [2.09, .7, .04], [3.4, .5, .03], [5.1, .4, .025]], { contact: .3, v: 1.1, grit: .5 });
      [[64, .05, .3], [71, .056, .36]].forEach(([n, t, v]) => [-9, 8].forEach(c => glide(o, t, .09, { v: v * .5, f: s => hz(n) * cents(c - 120 * Math.exp(-s / .006)), e: s => Math.min(1, s / .0015, (.09 - s) / .02) * (1 - .35 * s / .09), parts: P, p: c / 11 }))); tick(o, .052, { v: 1.6, f: 5200, ms: 1.8, q: .5 }); strike(o, .052, 1240, [[1, 1, .06], [1.41, .7, .05], [2.3, .5, .04]], { contact: .2, v: .5, grit: .4, wide: 1 }); warm(o, 1.5); room(o, { mix: .25, size: .5, tail: .07 }); return finish(o, { lufs: -23 }); },
    home(v = 0) { const o = buf(.34), k = [1, 1.05, .96][v % 3], part = (t, f, v) => { tick(o, t, { v: v * .7, f: 1300, ms: 2.4, q: .6 }); strike(o, t, f, mat([[1, 1], [2.3, .3], [4.1, .1]], .075, .6), { contact: 1.9, v, grit: .3 }); strike(o, t + .002, f * 1.31, mat(WOOD, .05, .8), { contact: 1.6, v: v * .55, grit: .3 }); };
      part(.001, 350 * k, 1); strike(o, .001, 175 * k, mat(WOOD, .06), { contact: 2.2, v: .28 }); part(.105, 440 * k, .5); filt(o, "lp", 2600, .7); [.036, .062, .15, .195, .23].forEach((t, i) => tick(o, t + rnd(0, .008), { v: [.55, .3, .45, .3, .2][i], f: [2600, 1900, 3200, 2300, 2800][i], ms: .6, q: 1.6, wide: .9 })); room(o, { mix: .25, size: .6, tail: .08, dull: 3000 }); return finish(o, { lufs: -23 }); } } };
  const kept = (fam, key, secs, name) => { FAMILIES[fam][key] = [secs, d => { const lab = LAB(d.rate); lab.reseed(7); const o = lab[name](); [o.L, o.R].forEach((x, e) => d.ears[e].set(x.subarray(0, d.ears[e].length))) }] };
  kept("home", "tap", .34, "home");
  window.SFX = { get page() { return page }, as, play, mute: v => { muted = !!v }, set: v => { muted = !v }, enabled: () => !muted, names: () => Object.keys(mine).filter(k => Array.isArray(mine[k]) && k !== "at"), make, FAMILIES };
})();
