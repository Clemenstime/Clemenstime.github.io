(() => {
  const D = document, W = window, root = D.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || root.classList.contains("lite");
  const KEY = "eg:found";
  const get = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const put = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };

  const EGGS = [
    ["victory", "Victory", "An old cheat code still works here."],
    ["rwby", "Petals", "Four letters, four colors, one team."],
    ["domain", "Domain", "Expand your territory."],
    ["onepiece", "Treasure", "Is it real? Type the treasure's name."],
    ["vinland", "No enemies", "A farmer who used to be a warrior."],
    ["rarity", "Rarity", "Tap the little stars under the name, fast."],
    ["scar", "Legendary", "The gold one from the first island."],
    ["roll", "Roll", "Ask the dice."],
    ["tap", "Tapped", "What you do to a land for mana."],
    ["chat", "Chat", "Say hi to chat."],
    ["nightowl", "3 AM", "Visit when you should be asleep."],
    ["wish", "11:11", "Make a wish at the right minute."],
    ["highnoon", "High noon", "Visit at exactly twelve."],
    ["season", "Season", "Some days of the year look different."],
    ["afk", "AFK", "Walk away from the keyboard."],
    ["storm", "Storm", "Leave the tab for a while, then come back."],
    ["youdied", "You died", "Try to escape. A lot."],
    ["eye", "Watched", "Something evil has an eye on you."],
    ["osu", "Circles", "Three letters, click the circles."],
    ["creeper", "Sss", "That green thing is right behind you."],
    ["frieren", "Flower field", "An elf's favorite spell."],
    ["soon", "Soon", "Be impatient with the next thing."],
    ["ggez", "Reported", "Be a sore winner."],
    ["star", "Shooting star", "Poke the star in the corner."],
    ["terminal", "Console", "There is a hidden text box. Press ` or hold the corner star."],
    ["buddy", "Buddy", "Have a desktop buddy visit."],
  ];
  const NAME = Object.fromEntries(EGGS.map(e => [e[0], e[1]]));

  const st = D.createElement("style");
  st.textContent = `
  .eg-toast{position:fixed;left:50%;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 66px);transform:translate(-50%,20px);z-index:10001;opacity:0;pointer-events:none;
    padding:12px 18px;border-radius:16px;background:rgba(18,12,30,.94);color:#f4eefc;border:1px solid #f6c177;box-shadow:0 0 0 1px #0006,0 14px 40px #0008,0 0 26px #f6c17755;
    font:500 15px/1.35 "Jost",system-ui,sans-serif;text-align:center;max-width:min(92vw,440px);transition:opacity .3s,transform .3s}
  .eg-toast.on{opacity:1;transform:translate(-50%,0)}
  .eg-toast small{display:block;margin-top:3px;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#f6c177}
  .eg-fx{position:fixed;inset:0;z-index:10000;pointer-events:none;overflow:hidden}
  .eg-ov{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;text-align:center;cursor:pointer;animation:egIn .35s both}
  .eg-ov.out{animation:egOut .5s both}
  @keyframes egIn{from{opacity:0}}@keyframes egOut{to{opacity:0}}
  .eg-big{font:italic 600 clamp(40px,10vw,120px)/.95 "Bodoni Moda",Georgia,serif;letter-spacing:-.03em;margin:0;padding:0 4vw}
  .eg-p{position:absolute;top:0;left:0;will-change:transform}
  .eg-petal{width:14px;height:10px;border-radius:80% 0 80% 0}
  @keyframes egFly{to{transform:translate(var(--x),var(--y)) rotate(var(--r))}}
  @keyframes egFall{to{transform:translate(var(--x),110vh) rotate(var(--r))}}
  @keyframes egPop{0%{transform:translate(var(--sx),var(--sy)) scale(.2)}100%{transform:translate(var(--x),var(--y)) scale(1);opacity:0}}
  @keyframes egShake{0%,100%{transform:none}25%{transform:translate(-6px,3px)}50%{transform:translate(5px,-4px)}75%{transform:translate(-3px,-2px)}}
  .eg-shake{animation:egShake .12s linear 10}
  .eg-r1 h1{text-shadow:0 0 30px #b5b5b5aa}.eg-r2 h1{text-shadow:0 0 34px #5fd35fcc}.eg-r3 h1{text-shadow:0 0 34px #3fa7ffcc}
  .eg-r4 h1{text-shadow:0 0 38px #c25cffdd}.eg-r5 h1{text-shadow:0 0 44px #ffb52bff,0 0 90px #ffb52b88}
  .eg-chat{position:fixed;right:14px;bottom:90px;z-index:10000;width:min(260px,70vw);display:flex;flex-direction:column;gap:6px;pointer-events:none;font:500 14px/1.3 "Jost",system-ui,sans-serif}
  .eg-chat div{background:rgba(18,12,30,.85);color:#eee;padding:6px 10px;border-radius:10px;animation:egIn .25s both}
  .eg-chat b{margin-right:6px}
  .eg-circ{position:fixed;z-index:10001;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;border:4px solid #fff;background:radial-gradient(#ff66aa,#c23a7a);
    color:#fff;font:700 30px/76px "Jost",system-ui,sans-serif;text-align:center;cursor:pointer;box-shadow:0 0 0 3px #0005,0 8px 24px #0006;user-select:none;touch-action:manipulation}
  .eg-circ i{position:absolute;inset:-36px;border:3px solid #ffffffcc;border-radius:50%;animation:egAp 1.1s linear both;pointer-events:none}
  @keyframes egAp{to{inset:-2px;opacity:.9}}
  .eg-term{position:fixed;left:50%;top:22vh;transform:translateX(-50%);z-index:10002;width:min(420px,90vw);padding:14px;border-radius:16px;background:#0d0a16f2;border:1px solid #c4a7e7;
    box-shadow:0 24px 70px #000a;font:500 14px/1.4 "Jost",system-ui,sans-serif;color:#e0def4}
  .eg-term input{all:unset;box-sizing:border-box;width:100%;padding:10px 12px;border-radius:10px;background:#ffffff14;font:500 16px/1.2 ui-monospace,Consolas,monospace;color:#fff}
  .eg-term p{margin:8px 2px 0;opacity:.75;font-size:12px}
  .eg-list{max-height:60vh;overflow:auto;text-align:left;margin:10px 0 0;padding:0;list-style:none;font-size:14px}
  .eg-list li{padding:4px 0;border-bottom:1px solid #ffffff14}
  .eg-list .no{opacity:.55}
  .eg-eye{position:fixed;z-index:10000;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;background:radial-gradient(circle at 50% 50%,#fff 0 45%,#e8c9c9 70%,#a33 100%);
    box-shadow:0 0 50px #a00a;pointer-events:none;transition:left .5s ease-out,top .5s ease-out}
  .eg-eye i{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:radial-gradient(#111 0 40%,#6a1b1b 42% 100%)}
  `;
  D.head.appendChild(st);

  let toastEl, toastT;
  function toast(msg, sub) {
    if (!toastEl) { toastEl = D.createElement("div"); toastEl.className = "eg-toast"; toastEl.setAttribute("role", "status"); D.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    if (sub) { const s = D.createElement("small"); s.textContent = sub; toastEl.appendChild(s); }
    toastEl.classList.add("on"); clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("on"), 3800);
  }
  function found(id, msg) {
    const f = get(), first = !f.includes(id);
    if (first) { f.push(id); put(f); }
    root.dataset.lastEgg = id;
    W.dispatchEvent(new CustomEvent("buddies:egg", {detail: {id, name: NAME[id], first, found: f.length, total: EGGS.length}}));
    if (msg) toast(msg, first ? `Secret found · ${f.length}/${EGGS.length}` : NAME[id]);
  }
  function fx(ms = 4000) { const f = D.createElement("div"); f.className = "eg-fx"; D.body.appendChild(f); setTimeout(() => f.remove(), ms); return f; }
  function overlay(bg, html, ms = 3200) {
    const o = D.createElement("div"); o.className = "eg-ov"; o.style.background = bg; o.innerHTML = html; D.body.appendChild(o);
    const bye = () => { o.classList.add("out"); setTimeout(() => o.remove(), 500); };
    o.onclick = bye; setTimeout(bye, ms); return o;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  function burst(colors, n = 60, from) {
    const f = fx(2600), vw = innerWidth, vh = innerHeight, cx = from ? from[0] : vw / 2, cy = from ? from[1] : vh / 2;
    for (let i = 0; i < (calm ? 0 : n); i++) {
      const p = D.createElement("i"); p.className = "eg-p";
      const a = rnd(0, 6.28), d = rnd(80, Math.max(vw, vh) * .55), s = rnd(5, 11);
      p.style.cssText = `width:${s}px;height:${s * rnd(.4, 1)}px;background:${colors[i % colors.length]};--sx:${cx}px;--sy:${cy}px;--x:${cx + Math.cos(a) * d}px;--y:${cy + Math.sin(a) * d}px;animation:egPop ${rnd(1.2, 2.2)}s cubic-bezier(.1,.8,.3,1) both`;
      f.appendChild(p);
    }
  }
  function fall(make, n, ms = 6000, side) {
    if (calm) return;
    const f = fx(ms + 600);
    for (let i = 0; i < n; i++) {
      const p = make(i); p.classList.add("eg-p");
      const x0 = side ? -30 : rnd(0, innerWidth);
      p.style.transform = `translate(${x0}px,${side ? rnd(0, innerHeight) : -30}px)`;
      p.style.setProperty("--x", side ? `${innerWidth + 40}px` : `${x0 + rnd(-120, 120)}px`);
      p.style.setProperty("--y", `${rnd(-200, innerHeight)}px`);
      p.style.setProperty("--r", `${rnd(-720, 720)}deg`);
      p.style.animation = `${side ? "egFly" : "egFall"} ${rnd(ms * .45, ms * .9)}ms ${rnd(0, ms * .35)}ms linear both`;
      f.appendChild(p);
    }
  }
  let ac;
  const soundOn = () => { try { return localStorage.getItem("eg:sound") === "1"; } catch { return false; } };
  function tone(freq, at = 0, dur = .18, type = "triangle", vol = .06) {
    if (!soundOn()) return;
    try {
      ac = ac || new (W.AudioContext || W.webkitAudioContext)();
      const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (type === "sine") o.frequency.exponentialRampToValueAtTime(40, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .05);
    } catch {}
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);

  const RUN = {
    victory() {
      overlay("radial-gradient(#3b1f6acc,#0b0618f2)", `<div><p style="font:600 14px/1 Jost,sans-serif;letter-spacing:.4em;color:#ffd84d;margin:0 0 14px">#1</p><p class="eg-big" style="background:linear-gradient(#fff6b0,#ffb52b 60%,#ff7a1a);-webkit-background-clip:text;background-clip:text;color:transparent">Victory Royale</p></div>`, 3600);
      burst(["#ffd84d", "#ff7ab6", "#5fd3ff", "#9b6bff", "#fff"], 90);
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .12, .35));
      found("victory", "Up up down down... you still remember it.");
    },
    rwby() {
      const c = ["#c4161c", "#f4f4f4", "#141414", "#f6c84b"];
      fall(i => { const p = D.createElement("i"); p.className = "eg-petal"; p.style.background = c[i % 4]; return p; }, 64, 4500, true);
      found("rwby", "Team RWBY, ready. Red, white, black, yellow.");
    },
    domain() {
      const o = overlay("#000", `<div style="position:relative;display:grid;place-items:center"><i style="position:absolute;width:20px;height:20px;border-radius:50%;box-shadow:0 0 0 2px #fff4,0 0 80px 20px #6a5cff55;animation:egDom 1.6s ease-out both"></i><div><p class="eg-big" style="color:#fff;font-style:normal;letter-spacing:.08em;text-transform:uppercase;font-size:clamp(28px,7vw,84px)">Domain Expansion</p><p style="font:italic 500 clamp(18px,3vw,30px) 'Bodoni Moda',serif;color:#c4a7e7;margin:16px 0 0">Infinite Scroll</p></div></div><style>@keyframes egDom{to{transform:scale(90)}}</style>`, 3800);
      found("domain", "Sure hit. You can't dodge this one.");
    },
    onepiece() {
      const o = overlay("radial-gradient(#3a2408f0,#120a04f8)", `<p class="eg-big" style="color:#ffd84d;font-style:normal;text-transform:uppercase;letter-spacing:.02em">The One Piece<br>is real!</p>`, 3400);
      if (!calm) o.firstChild.classList.add("eg-shake");
      [0, .22, .44, .9, 1.12].forEach(t => tone(90, t, .3, "sine", .5));
      found("onepiece", "Someone finally said it.");
    },
    vinland() {
      overlay("linear-gradient(#5d6b78f2,#1d232bf2)", `<p class="eg-big" style="color:#e9eef2;font-weight:400">I have no enemies.</p>`, 4200);
      found("vinland", "Peace, after all of that.");
    },
    rarity() {
      const n = (+root.dataset.egR || 0) % 5 + 1, names = ["Common", "Uncommon", "Rare", "Epic", "Legendary"];
      root.classList.remove("eg-r1", "eg-r2", "eg-r3", "eg-r4", "eg-r5"); root.classList.add("eg-r" + n); root.dataset.egR = n;
      if (n === 5) burst(["#ffb52b", "#ffd84d", "#fff3b0"], 50);
      found("rarity", `${names[n - 1]} Clemen.` + (n < 5 ? " Keep tapping." : " Max rarity."));
    },
    scar() {
      root.classList.remove("eg-r1", "eg-r2", "eg-r3", "eg-r4"); root.classList.add("eg-r5"); root.dataset.egR = 5;
      burst(["#ffb52b", "#ffd84d", "#fff3b0"], 50);
      [392, 523, 659].forEach((f, i) => tone(f, i * .09, .3));
      found("scar", "Legendary SCAR picked up. Do not drop it for a pump.");
    },
    roll() {
      const n = 1 + Math.floor(Math.random() * 20);
      const o = overlay("#0b0618e6", `<div><svg width="170" height="170" viewBox="0 0 100 100" style="animation:egRoll .9s cubic-bezier(.2,.8,.2,1) both"><polygon points="50,3 93,27 93,73 50,97 7,73 7,27" fill="#6a3fd0" stroke="#d9c8ff" stroke-width="2"/><polygon points="50,22 76,66 24,66" fill="#8b62f0" stroke="#d9c8ff" stroke-width="1.5"/><text x="50" y="58" text-anchor="middle" font-family="Jost,sans-serif" font-weight="700" font-size="20" fill="#fff">${n}</text></svg><p style="font:500 20px/1.3 Jost,sans-serif;color:#eee;margin:14px 0 0">${n === 20 ? "Natural 20! How do you want to do this?" : n === 1 ? "Natural 1. The dice hate you today." : n + ". Roll again?"}</p></div><style>@keyframes egRoll{from{transform:rotate(-720deg) scale(.3)}}</style>`, 3600);
      if (n === 20) burst(["#ffd84d", "#d9c8ff", "#fff"], 70);
      tone(n === 20 ? 880 : n === 1 ? 110 : 440, .9, .3);
      found("roll", n === 20 ? "Crit! The table goes wild." : "The dice have spoken.");
    },
    tap() {
      const b = D.body, old = b.style.transition;
      b.style.transition = "transform .6s cubic-bezier(.3,1.4,.5,1)"; b.style.transformOrigin = "50% 30vh"; b.style.transform = "rotate(90deg) scale(.55)";
      setTimeout(() => { b.style.transform = ""; setTimeout(() => { b.style.transition = old; b.style.transformOrigin = ""; }, 700); }, 2200);
      found("tap", "Tapped. It untaps on your next turn.");
    },
    chat() {
      if (D.querySelector(".eg-chat")) return;
      const box = D.createElement("div"); box.className = "eg-chat"; box.setAttribute("aria-hidden", "true"); D.body.appendChild(box);
      const lines = ["W", "W W W", "+2", "chat is this real", "LETS GOOOO", "first", "clip it", "he's cooking", "nah that's crazy", "o7", "W streamer", "real", "who's here from the clip", "bro said hi to chat", "+1", "GG"];
      const cols = ["#ff7ab6", "#5fd3ff", "#ffd84d", "#9b6bff", "#5fd35f", "#ff9b4d"];
      let k = 0;
      const t = setInterval(() => {
        const d = D.createElement("div"), b = D.createElement("b");
        b.textContent = "viewer" + Math.floor(rnd(100, 9999)); b.style.color = cols[k % cols.length];
        d.append(b, lines[Math.floor(Math.random() * lines.length)]); box.appendChild(d);
        if (box.children.length > 7) box.firstChild.remove();
        if (++k > 18) { clearInterval(t); setTimeout(() => box.remove(), 1500); }
      }, 380);
      found("chat", "Chat says hi back.");
    },
    youdied() {
      overlay("linear-gradient(#0000 30%,#000d 42% 58%,#0000 70%)", `<p style="font:400 clamp(44px,9vw,110px)/1 'Bodoni Moda',Georgia,serif;color:#a3171a;letter-spacing:.12em;margin:0;text-transform:uppercase">You died</p>`, 3800);
      tone(70, 0, 1.4, "sine", .4);
      found("youdied", "Escaping was never an option.");
    },
    eye() {
      const e = D.createElement("div"); e.className = "eg-eye"; e.innerHTML = "<i></i>";
      e.style.left = innerWidth / 2 + "px"; e.style.top = "-100px"; D.body.appendChild(e);
      const mv = ev => { const p = ev.touches ? ev.touches[0] : ev; e.style.left = p.clientX + "px"; e.style.top = p.clientY + "px"; };
      setTimeout(() => { e.style.top = innerHeight / 3 + "px"; }, 30);
      W.addEventListener("pointermove", mv);
      setTimeout(() => { W.removeEventListener("pointermove", mv); e.style.top = "-200px"; setTimeout(() => e.remove(), 600); }, 8000);
      found("eye", "You feel an evil presence watching you...");
    },
    osu() {
      if (D.querySelector(".eg-circ")) return;
      let i = 0, score = 0;
      const next = () => {
        if (i >= 5) { found("osu", score === 1500 ? "SS. Perfect play." : `Score ${score}. Not bad.`); return; }
        const c = D.createElement("div"), born = performance.now(); c.className = "eg-circ"; c.textContent = ++i; c.appendChild(D.createElement("i"));
        c.style.left = rnd(70, innerWidth - 70) + "px"; c.style.top = rnd(90, innerHeight - 160) + "px"; D.body.appendChild(c);
        const done = pts => { if (c.done) return; c.done = 1; score += pts; c.textContent = pts ? pts : "x"; c.style.background = pts === 300 ? "#3fa7ff" : pts ? "#5fd35f" : "#a3171a"; if (pts) tone(pts === 300 ? 1200 : 900, 0, .07, "square", .04); setTimeout(() => c.remove(), 300); setTimeout(next, 250); };
        c.onpointerdown = () => { const dt = Math.abs(performance.now() - born - 1100); done(dt < 180 ? 300 : 100); };
        setTimeout(() => done(0), 1600);
      };
      toast("Click the circles when the ring closes.");
      next();
    },
    creeper() {
      const b = D.body;
      b.style.filter = "hue-rotate(60deg) saturate(1.6)";
      if (!calm) b.classList.add("eg-shake");
      setTimeout(() => {
        b.style.filter = ""; b.classList.remove("eg-shake");
        burst(["#5fd35f", "#2e8b2e", "#cfcfcf", "#555"], 80);
        tone(60, 0, .8, "sine", .5);
        found("creeper", "Sss... BOOM. Your house is fine. Probably.");
      }, 1300);
    },
    frieren() {
      const c = ["#f6a5bd", "#c4a7e7", "#ffe14d", "#9fd6ff", "#fff"];
      if (!calm) {
        const f = fx(7000);
        for (let i = 0; i < 46; i++) {
          const p = D.createElement("i"); p.className = "eg-p"; p.textContent = "✿";
          p.style.cssText = `left:${rnd(0, 100)}vw;top:auto;bottom:${rnd(-6, 14)}vh;color:${c[i % 5]};font:normal ${rnd(16, 34)}px/1 serif;transform:scale(0);transition:transform .8s ${rnd(0, 1.6)}s cubic-bezier(.3,1.6,.5,1)`;
          f.appendChild(p); requestAnimationFrame(() => requestAnimationFrame(() => { p.style.transform = "scale(1)"; }));
        }
      }
      found("frieren", "The spell to make a field of flowers. Her favorite.");
    },
    soon() { found("soon", "Soon™. Patience is a skill too."); },
    ggez() { found("ggez", "Reported. Just kidding. gg go next."); },
    star() {
      if (!calm) {
        const f = fx(1800), s = D.createElement("i"); s.className = "eg-p";
        s.style.cssText = "width:120px;height:2px;background:linear-gradient(90deg,#0000,#fff);border-radius:2px;box-shadow:0 0 12px #fff;transform:translate(-150px,8vh) rotate(18deg);transition:transform 1.4s ease-in";
        f.appendChild(s); requestAnimationFrame(() => requestAnimationFrame(() => { s.style.transform = `translate(${innerWidth + 150}px,${innerHeight * .5}px) rotate(18deg)`; }));
      }
      found("star", "A shooting star. Make it count.");
    },
    wish() { RUN.star(); found("wish", "11:11. Make a wish."); },
    terminal: openTerm,
    buddy(name) {
      const n = (name || "desktop buddy").toString().slice(0, 24);
      burst(["#f6a5bd", "#c4a7e7", "#ffe14d"], 40);
      found("buddy", `Welcome, ${n}! Buddies are always welcome here.`);
    },
  };

  function showList() {
    const f = get();
    const items = EGGS.map(([id, nm, hint]) => f.includes(id) ? `<li>✦ ${esc(nm)}</li>` : `<li class="no">? ${esc(hint)}</li>`).join("");
    overlay("#0b0618e6", `<div class="eg-term" style="position:static;transform:none;margin:auto;cursor:default" onclick="event.stopPropagation()"><b>Secrets found: ${f.length} / ${EGGS.length}</b><ul class="eg-list">${items}</ul><p>Tap outside to close.</p></div>`, 600000);
  }

  const WORDS = {rwby: "rwby", domain: "domain", expansion: "domain", onepiece: "onepiece", thorfinn: "vinland", noenemies: "vinland",
    scar: "scar", roll: "roll", nat20: "roll", tap: "tap", chat: "chat", pog: "chat", eye: "eye", osu: "osu", creeper: "creeper",
    frieren: "frieren", ggez: "ggez", sound: "_sound", eggs: "_list", secrets: "_list"};
  function said(w) {
    w = w.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (w === "sound") { const on = !soundOn(); try { localStorage.setItem("eg:sound", on ? "1" : "0"); } catch {} toast(on ? "Sound on. Tiny beeps only." : "Sound off."); return true; }
    if (w === "help") { toast("Try things Clemen loves: shows, games, cards, dice, chat. Type 'sound' for beeps.", "Type 'eggs' to see your progress"); return true; }
    const id = WORDS[w];
    if (id === "_sound") return false;
    if (!id) return false;
    id === "_list" ? showList() : RUN[id]();
    return true;
  }
  let buf = "", seq = [], escs = [];
  const KONAMI = "ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a";
  D.addEventListener("keydown", e => {
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    seq = (seq.join(" ") + " " + (e.key.length === 1 ? e.key.toLowerCase() : e.key)).trim().split(" ").slice(-10);
    if (seq.join(" ") === KONAMI) { seq = []; RUN.victory(); return; }
    if (e.key === "Escape") { const now = Date.now(); escs = escs.filter(x => now - x < 3000).concat(now); if (escs.length >= 5) { escs = []; RUN.youdied(); } return; }
    if (e.key === "`") { e.preventDefault(); openTerm(); return; }
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
    buf = (buf + e.key.toLowerCase()).slice(-12);
    for (const w in WORDS) if (buf.endsWith(w)) { buf = ""; said(w); break; }
  });

  function openTerm() {
    if (D.querySelector(".eg-term")) return;
    const box = D.createElement("div"); box.className = "eg-term";
    box.innerHTML = `<input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="say something..." aria-label="Secret box"><p>Enter to send. Esc to close. Try 'help'.</p>`;
    D.body.appendChild(box);
    const inp = box.querySelector("input"); inp.focus();
    const close = () => box.remove();
    inp.onkeydown = e => {
      if (e.key === "Escape") close();
      if (e.key === "Enter") { const v = inp.value; close(); if (!said(v)) toast("Nothing happened. Yet.", "Try 'help'"); }
    };
    setTimeout(() => D.addEventListener("pointerdown", function off(e) { if (!box.contains(e.target)) { close(); D.removeEventListener("pointerdown", off); } }), 0);
    found("terminal");
  }

  function taps(el, n, fn, win = 2500) {
    if (!el) return;
    let ts = [];
    el.addEventListener("click", () => { const now = Date.now(); ts = ts.filter(x => now - x < win).concat(now); if (ts.length >= n) { ts = []; fn(); } });
  }
  const sub = D.querySelector(".sub.twinkle");
  if (sub) { sub.removeAttribute("aria-hidden"); sub.style.cursor = "pointer"; taps(sub, 5, RUN.rarity); }
  const soon = D.querySelector(".row.soon");
  taps(soon, 3, RUN.soon);
  const corner = D.querySelector(".top .star");
  if (corner) {
    corner.style.cursor = "pointer"; corner.style.touchAction = "manipulation";
    let hold, held = false;
    corner.addEventListener("pointerdown", () => { held = false; hold = setTimeout(() => { held = true; openTerm(); }, 650); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => corner.addEventListener(ev, () => clearTimeout(hold)));
    corner.addEventListener("contextmenu", e => e.preventDefault());
    let ts = [];
    corner.addEventListener("click", () => { if (held) return; const now = Date.now(); ts = ts.filter(x => now - x < 3000).concat(now); if (ts.length >= 7) { ts = []; RUN.star(); } });
  }

  const now = new Date(), h = now.getHours(), m = now.getMinutes(), mo = now.getMonth(), d = now.getDate();
  setTimeout(() => {
    if (h === 3) found("nightowl", "3 AM. One more game? ...fine, one more.");
    else if ((h === 11 || h === 23) && m === 11) RUN.wish();
    else if (h === 12 && m === 0) found("highnoon", "It's high noon.");
  }, 2500);
  if ((mo === 11 && d >= 15) || (mo === 0 && d <= 2)) {
    const ny = mo === 0;
    setTimeout(() => {
      if (ny) { burst(["#ffd84d", "#ff7ab6", "#5fd3ff", "#fff"], 80, [innerWidth * .3, innerHeight * .35]); setTimeout(() => burst(["#9b6bff", "#5fd35f", "#fff"], 80, [innerWidth * .7, innerHeight * .3]), 700); }
      else fall(() => { const p = D.createElement("i"); p.style.cssText = `width:5px;height:5px;border-radius:50%;background:#fff;opacity:${rnd(.4, .9)}`; return p; }, 40, 9000);
      try { if (!sessionStorage.getItem("eg:season")) { sessionStorage.setItem("eg:season", 1); found("season", ny ? "New season unlocked. GG last year." : "Snow season."); } } catch {}
    }, 1200);
  }

  let idle, away = false;
  const poke = () => {
    if (away) { away = false; toast("Vote failed. Welcome back."); }
    clearTimeout(idle);
    idle = setTimeout(() => { away = true; found("afk", "AFK detected. Vote kick started... 1/4"); }, 120000);
  };
  ["pointermove", "keydown", "scroll", "touchstart"].forEach(ev => W.addEventListener(ev, poke, {passive: true}));
  poke();
  const title = D.title; let left = 0;
  D.addEventListener("visibilitychange", () => {
    if (D.hidden) { left = Date.now(); D.title = "The storm is closing in..."; }
    else { D.title = title; if (left && Date.now() - left > 30000) found("storm", "You made it back before the storm. Nice rotate."); }
  });

  W.buddies = {
    version: 1,
    manifest: "/buddies.json",
    list: () => EGGS.map(([id, name, hint]) => ({id, name, hint, found: get().includes(id)})),
    trigger: id => { if (RUN[id]) { RUN[id](); return true; } return false; },
    hello: name => RUN.buddy(name),
    say: text => { toast(String(text).slice(0, 140)); return true; },
  };
  root.dataset.buddies = "/buddies.json";
  const q = new URLSearchParams(location.search).get("buddy");
  if (q !== null) setTimeout(() => RUN.buddy(q || undefined), 2600);
  else if (navigator.webdriver) { try { if (!sessionStorage.getItem("eg:bud")) { sessionStorage.setItem("eg:bud", 1); setTimeout(() => toast("Oh hi, desktop buddy. Check /buddies.json"), 1500); } } catch {} }

  console.log("%c✦ psst.%c This page has secrets. A text box opens with the ` key. Desktop buddies: try buddies.hello('your name').",
    "color:#f6c177;font:600 16px Jost,sans-serif", "color:#c4a7e7;font:14px Jost,sans-serif");
})();
