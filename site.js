(() => {
  const me = document.currentScript, P = me.dataset, root = document.documentElement;
  const store = {get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }};

  function softwareOnly() {
    try {
      const c = document.createElement("canvas"), g = c.getContext("webgl") || c.getContext("experimental-webgl");
      if (!g) return true;
      const ext = g.getExtension("WEBGL_debug_renderer_info");
      const r = ext ? String(g.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "";
      return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(r);
    } catch { return true; }
  }
  if (/[?&]lite\b/.test(location.search) || softwareOnly()) root.classList.add("lite");

  const pages = [["home", "/", "Home"], ["simurgh", "/simurgh/", "Simurgh"], ["commissions", "/commissions/", "Picks"], ["gaming", "/gaming/", "Gaming"]];
  if (P.page === "fics") pages.push(["fics", "/fics/", "My fics"]);
  const css = `
  .cdock{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:4px;padding:6px;
    border-radius:999px;background:rgba(25,23,36,.88);backdrop-filter:blur(14px) saturate(1.4);-webkit-backdrop-filter:blur(14px) saturate(1.4);
    border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 50px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.1);
    font:500 15px/1 "Jost",system-ui,sans-serif;color:#e0def4;max-width:calc(100vw - 20px)}
  .cdock a,.cdock button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:42px;padding:0 16px;border-radius:999px;cursor:pointer;white-space:nowrap;color:#e0def4;transition:background .2s,color .2s}
  .cdock a:hover,.cdock button:hover{background:rgba(255,255,255,.1)}
  .cdock a:focus-visible,.cdock button:focus-visible,.csong:focus-visible,.cvol input:focus-visible,.lbt button:focus-visible{outline:2px solid #f6a5bd;outline-offset:2px}
  .cdock a[aria-current]{background:#f6a5bd;color:#191724}
  .cdock .back{width:42px;padding:0;font-size:18px}
  .cdock .sep{width:1px;height:22px;background:rgba(255,255,255,.18);margin:0 2px}
  .csong{all:unset;box-sizing:border-box;position:fixed;top:max(14px,env(safe-area-inset-top));right:14px;z-index:9999;display:inline-flex;align-items:center;gap:9px;height:42px;padding:0 14px 0 8px;border-radius:999px;cursor:pointer;
    background:rgba(25,23,36,.88);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.14);box-shadow:0 12px 34px rgba(0,0,0,.4);
    font:500 13px/1 "Jost",system-ui,sans-serif;color:#e0def4;max-width:calc(100vw - 28px)}
  .csong i{flex:none;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle,#f6a5bd 0 18%,#191724 19% 24%,#2a2640 25% 100%);box-shadow:inset 0 0 0 2px rgba(255,255,255,.22)}
  .csong.on i{animation:cspin 2.4s linear infinite}
  .csong span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .csong.mini span{display:none}.csong.mini{padding:0 8px}
  @keyframes cspin{to{transform:rotate(360deg)}}
  .cmusic{position:fixed;top:calc(max(14px,env(safe-area-inset-top)) + 52px);right:14px;z-index:9999;width:min(340px,calc(100vw - 28px));
    padding:10px;border-radius:18px;background:rgba(25,23,36,.96);border:1px solid rgba(255,255,255,.14);
    box-shadow:0 24px 60px rgba(0,0,0,.5);opacity:0;pointer-events:none;transform:translateY(-8px);transition:opacity .25s,transform .25s;color:#e0def4;font:500 13px/1.3 "Jost",system-ui,sans-serif}
  .cmusic.open{opacity:1;transform:none;pointer-events:auto}
  .yt{width:100%;height:200px;border-radius:12px;overflow:hidden;background:#000}
  .yt iframe{display:block;width:100%;height:100%;border:0}
  .cvol{display:flex;align-items:center;gap:10px;padding:10px 4px 2px}
  .cvol span{flex:none;width:18px;text-align:center;font-size:15px}
  .cvol b{flex:none;width:38px;text-align:right;font-weight:500;font-variant-numeric:tabular-nums}
  .cvol input{flex:1;accent-color:#f6a5bd;height:28px;margin:0;cursor:pointer}
  .cdock .home svg{width:19px;height:19px;flex:none}
  .cdock .home em{font-style:normal}
  .cvol .mute{all:unset;box-sizing:border-box;flex:none;height:36px;padding:0 14px;border-radius:999px;background:rgba(255,255,255,.12);cursor:pointer;font:500 13px/1 "Jost",system-ui,sans-serif}
  .cvol .mute[aria-pressed=true]{background:#f6a5bd;color:#191724}
  .cvol small{font-size:12px;opacity:.75;line-height:1.3}
  @media (max-width:420px){.cdock a:not(.back){padding:0 11px;font-size:14px}.cdock .home{padding:0 12px}.cdock .home em{display:none}.csong span{display:none}.csong{padding:0 8px}}
  @media (prefers-reduced-motion:reduce){.csong.on i{animation:none}}
  body{padding-bottom:84px}

  dialog#lbx figure{overflow:hidden}
  dialog#lbx.tools figcaption{position:relative;z-index:1;width:100%;background:linear-gradient(#0000,rgba(5,10,28,.85) 35%);padding-top:22px}
  dialog#lbx.tools #lbImg{touch-action:none;transform-origin:center;user-select:none;-webkit-user-drag:none;transition:transform .18s ease-out}
  dialog#lbx #lbImg.zoomed{cursor:grab}
  dialog#lbx #lbImg.drag{cursor:grabbing;transition:none}
  dialog#lbx.picking #lbImg{cursor:crosshair}
  .lbt{position:fixed;left:12px;top:12px;z-index:2;display:flex;align-items:center;gap:6px;flex-wrap:wrap;max-width:calc(100vw - 90px)}
  .lbt button{all:unset;box-sizing:border-box;display:inline-grid;place-items:center;min-width:44px;height:44px;padding:0 10px;border-radius:999px;background:rgba(255,255,255,.14);color:#fff;font:600 18px/1 system-ui,sans-serif;cursor:pointer}
  .lbt button:hover{background:rgba(255,255,255,.26)}
  .lbt button[aria-pressed=true]{background:#f6a5bd;color:#191724}
  .lbt svg{width:20px;height:20px}
  .lbt .zl{min-width:52px;text-align:center;color:#fff;font:600 13px/1 system-ui,sans-serif;opacity:.8}
  .lbt .hex{display:none;align-items:center;gap:8px;height:44px;padding:0 6px;border-radius:999px;background:rgba(0,0,0,.55);color:#fff;font:600 14px/1 ui-monospace,Consolas,monospace}
  .lbt .hex.on{display:inline-flex}
  .lbt .hex i{width:32px;height:32px;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(255,255,255,.5)}
  .lbt .hex button{height:32px;min-width:0;font:600 12px/1 system-ui,sans-serif;padding:0 10px}
  .lbt .msg{color:#fff;font:500 13px/1.2 system-ui,sans-serif;opacity:.85;max-width:240px}

  html.lite *,html.lite *::before,html.lite *::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
  html.lite .bk,html.lite .peek .pic::before{filter:none!important;opacity:.35}
  html.lite body::after{display:none!important}
  html.lite .bgimg,html.lite .track{animation:none!important}
  html.lite .heroA *{animation-duration:0s!important;filter:none!important}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  if (!document.querySelector('link[href*="Jost"],link[href*="fonts.css"]')) {
    const f = document.createElement("link"); f.rel = "stylesheet";
    f.href = "/fonts/fonts.css"; document.head.appendChild(f);
  }

  const dock = document.createElement("nav"); dock.className = "cdock"; dock.setAttribute("aria-label", "Site");
  const back = P.page === "home" ? "" : `<button class="back" aria-label="Back" title="Back">←</button><span class="sep"></span>`;
  const house = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/></svg>`;
  dock.innerHTML = back + pages.map(([id, href, name]) => id === "home"
    ? `<a class="home" href="${href}" aria-label="Home"${id === P.page ? ' aria-current="page"' : ""}>${house}<em>${name}</em></a>`
    : `<a href="${href}"${id === P.page ? ' aria-current="page"' : ""}>${name}</a>`).join("");
  document.body.appendChild(dock);
  const b = dock.querySelector(".back");
  if (b) b.onclick = () => {
    let same = false; try { same = document.referrer && new URL(document.referrer).origin === location.origin; } catch {}
    if (same && history.length > 1) history.back(); else location.href = "/";
  };

  const dlg = document.getElementById("lbx"), img = document.getElementById("lbImg");
  if (P.page === "simurgh" && P.viewer !== "own" && dlg && img) viewer(dlg, img);

  function viewer(dlg, img) {
    dlg.classList.add("tools");
    const bar = document.createElement("div"); bar.className = "lbt";
    const drop = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg>`;
    bar.innerHTML = `<button type="button" data-z="out" aria-label="Zoom out">−</button><span class="zl" aria-live="polite">100%</span><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="fit" aria-label="Fit picture" title="Fit picture">⤢</button><button type="button" class="dp" aria-pressed="false" aria-label="Colour dropper: pick a colour from the picture" title="Colour dropper">${drop}</button><span class="hex" aria-live="polite"><i></i><span></span><button type="button">Copy</button></span><span class="msg"></span>`;
    dlg.appendChild(bar);
    const zl = bar.querySelector(".zl"), dp = bar.querySelector(".dp"), hex = bar.querySelector(".hex"), msg = bar.querySelector(".msg");
    let s = 1, x = 0, y = 0;
    const MAX = 8;
    const apply = () => {
      if (s <= 1.001) { s = 1; x = 0; y = 0; }
      img.style.transform = s === 1 ? "" : `translate(${x}px,${y}px) scale(${s})`;
      img.classList.toggle("zoomed", s > 1);
      zl.textContent = Math.round(s * 100) + "%";
    };
    const reset = () => { s = 1; apply(); };
    function zoomTo(ns, cx, cy) {
      ns = Math.min(MAX, Math.max(1, ns));
      const r = img.getBoundingClientRect();
      const bx = r.left + r.width / 2 - x, by = r.top + r.height / 2 - y;
      if (cx == null) { cx = bx + x; cy = by + y; }
      const Cx = cx - bx, Cy = cy - by;
      x = Cx - ns * (Cx - x) / s; y = Cy - ns * (Cy - y) / s; s = ns;
      apply();
    }
    bar.addEventListener("click", e => {
      e.stopPropagation();
      const z = e.target.closest("[data-z]"); if (!z) return;
      if (z.dataset.z === "in") zoomTo(s * 1.5); else if (z.dataset.z === "out") zoomTo(s / 1.5); else reset();
    });
    img.addEventListener("wheel", e => { e.preventDefault(); zoomTo(s * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX, e.clientY); }, {passive: false});
    img.addEventListener("dblclick", e => { if (dlg.classList.contains("picking")) return; s > 1 ? reset() : zoomTo(2.5, e.clientX, e.clientY); });
    const pts = new Map(); let last = null, pinch = null, moved = false;
    img.addEventListener("pointerdown", e => {
      if (dlg.classList.contains("picking")) return;
      pts.set(e.pointerId, {x: e.clientX, y: e.clientY}); moved = false;
      try { img.setPointerCapture(e.pointerId); } catch {}
      if (pts.size === 2) { const [a, c] = [...pts.values()]; pinch = {d: Math.hypot(a.x - c.x, a.y - c.y) || 1, s}; }
      else last = {x: e.clientX, y: e.clientY};
    });
    img.addEventListener("pointermove", e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, {x: e.clientX, y: e.clientY});
      if (pts.size === 2 && pinch) {
        const [a, c] = [...pts.values()];
        zoomTo(pinch.s * Math.hypot(a.x - c.x, a.y - c.y) / pinch.d, (a.x + c.x) / 2, (a.y + c.y) / 2); moved = true;
      } else if (s > 1 && last) {
        x += e.clientX - last.x; y += e.clientY - last.y; last = {x: e.clientX, y: e.clientY};
        img.classList.add("drag"); apply(); moved = true;
      }
    });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { last = null; img.classList.remove("drag"); } };
    img.addEventListener("pointerup", up); img.addEventListener("pointercancel", up);
    img.addEventListener("touchstart", e => { if (s > 1 || e.touches.length > 1) e.stopPropagation(); }, {passive: true});
    img.addEventListener("touchend", e => { if (s > 1 || moved) e.stopPropagation(); });
    new MutationObserver(() => { reset(); setPick(false); }).observe(img, {attributes: true, attributeFilter: ["src"]});
    dlg.addEventListener("close", () => { reset(); setPick(false); hex.classList.remove("on"); msg.textContent = ""; });
    addEventListener("keydown", e => {
      if (!dlg.open) return;
      if (e.key === "+" || e.key === "=") zoomTo(s * 1.5); else if (e.key === "-") zoomTo(s / 1.5); else if (e.key === "0") reset();
    });

    function showHex(h) {
      h = h.toUpperCase();
      hex.querySelector("i").style.background = h; hex.querySelector("span").textContent = h; hex.classList.add("on"); msg.textContent = "";
      copy(h);
    }
    function copy(h) {
      const btn = hex.querySelector("button"); btn.textContent = "Copy";
      try { navigator.clipboard.writeText(h).then(() => { btn.textContent = "Copied"; }, () => {}); } catch {}
    }
    hex.querySelector("button").addEventListener("click", () => copy(hex.querySelector("span").textContent));
    function setPick(on) {
      dlg.classList.toggle("picking", on); dp.setAttribute("aria-pressed", on);
      if (on) msg.textContent = "Tap the picture to pick a colour"; else if (msg.textContent.startsWith("Tap")) msg.textContent = "";
    }
    dp.addEventListener("click", async () => {
      if (window.EyeDropper) {
        try { const r = await new EyeDropper().open(); showHex(/^#/.test(r.sRGBHex) ? r.sRGBHex : rgbToHex(r.sRGBHex)); } catch {}
        return;
      }
      setPick(!dlg.classList.contains("picking"));
    });
    img.addEventListener("click", async e => {
      if (!dlg.classList.contains("picking")) return;
      e.stopPropagation();
      const r = img.getBoundingClientRect();
      const nx = Math.floor((e.clientX - r.left) / r.width * img.naturalWidth), ny = Math.floor((e.clientY - r.top) / r.height * img.naturalHeight);
      try {
        const c = document.createElement("canvas"); c.width = 1; c.height = 1;
        const g = c.getContext("2d"); g.drawImage(await createImageBitmap(await (await fetch(img.currentSrc || img.src)).blob(), {colorSpaceConversion: "none"}), nx, ny, 1, 1, 0, 0, 1, 1);
        const d = g.getImageData(0, 0, 1, 1).data;
        showHex("#" + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, "0")).join(""));
      } catch { msg.textContent = "Couldn't read that colour."; }
      setPick(false);
    });
    function rgbToHex(t) { const m = t.match(/\d+/g) || []; return "#" + m.slice(0, 3).map(v => (+v).toString(16).padStart(2, "0")).join(""); }
  }

  if (!P.track) return;
  const subs = [];
  let vol = +(store.get("vol") ?? 25);
  if (!Number.isFinite(vol)) vol = 25;
  vol = Math.min(100, Math.max(0, vol));
  let player = null, ready = false, want = false, playing = false, apiP = null;
  function api() {
    if (apiP) return apiP;
    apiP = new Promise(res => {
      if (window.YT && YT.Player) return res();
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev && prev(); res(); };
      const sc = document.createElement("script"); sc.src = "https://www.youtube.com/iframe_api"; sc.async = true; document.head.appendChild(sc);
    });
    return apiP;
  }
  setTimeout(api, 1500);
  async function mount(slot) {
    if (player) return;
    player = {};
    await api();
    const box = document.createElement("div"); box.className = "yt"; const el = document.createElement("div"); box.appendChild(el); slot.appendChild(box);
    player = new YT.Player(el, {
      videoId: P.track, width: "100%", height: "200", host: "https://www.youtube-nocookie.com",
      playerVars: {playsinline: 1, rel: 0},
      events: {
        onReady: e => { ready = true; e.target.setVolume(vol); if (muted) e.target.mute(); if (want) e.target.playVideo(); },
        onStateChange: e => { playing = e.data === 1; if (playing) e.target.setVolume(vol); subs.forEach(f => f(playing)); }
      }
    });
  }
  function play(slot) { want = true; if (!player) mount(slot); else if (ready) { player.setVolume(vol); player.playVideo(); } }
  function pause() { want = false; if (ready) player.pauseVideo(); }
  function setVol(v) {
    vol = Math.round(+v); store.set("vol", vol);
    if (ready) player.setVolume(vol);
    document.querySelectorAll(".cvol").forEach(r => { r.querySelector("input").value = vol; r.querySelector("b").textContent = vol + "%"; });
  }
  const fixedVol = (() => { try { const a = new Audio(); a.volume = 0.5; return a.volume !== 0.5; } catch { return false; } })();
  let muted = false;
  function setMute(m) {
    muted = m; if (ready) m ? player.mute() : player.unMute();
    document.querySelectorAll(".cvol .mute").forEach(b => { b.setAttribute("aria-pressed", m); b.textContent = m ? "🔇 Muted" : "🔊 Mute"; });
  }
  function slider() {
    if (fixedVol) {
      const row = document.createElement("div"); row.className = "cvol";
      row.innerHTML = `<button type="button" class="mute" aria-pressed="${muted}">${muted ? "🔇 Muted" : "🔊 Mute"}</button><small>Use your phone's volume buttons. iPhones don't let websites set the volume.</small>`;
      row.querySelector(".mute").addEventListener("click", () => setMute(!muted));
      return row;
    }
    const row = document.createElement("label"); row.className = "cvol";
    row.innerHTML = `<span aria-hidden="true">🔈</span><input type="range" min="0" max="100" step="1" value="${vol}" aria-label="Volume"><b>${vol}%</b>`;
    row.querySelector("input").addEventListener("input", e => setVol(e.target.value));
    return row;
  }
  window.cSong = {track: P.track, song: P.song, artist: P.artist, play, pause, slider, isPlaying: () => playing, volume: () => (ready ? player.getVolume() : null), onChange: f => subs.push(f)};
  if (P.page === "home") return;
  const btn = document.createElement("button"); btn.className = "csong"; btn.type = "button";
  btn.setAttribute("aria-expanded", "false"); btn.title = `${P.song} · ${P.artist}`;
  btn.innerHTML = `<i></i><span>${P.song.replace(/[&<>]/g, "")} · ${P.artist.replace(/[&<>]/g, "")}</span>`;
  const box = document.createElement("div"); box.className = "cmusic"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Now playing");
  const slot = document.createElement("div"); box.append(slot, slider());
  document.body.append(btn, box);
  window.cSong.onChange(on => btn.classList.toggle("on", on));
  const mini = () => btn.classList.toggle("mini", scrollY > 120 && !box.classList.contains("open"));
  addEventListener("scroll", mini, {passive: true}); mini();
  btn.onclick = () => {
    const open = !box.classList.contains("open");
    box.classList.toggle("open", open); btn.setAttribute("aria-expanded", open); mini();
    if (open) play(slot); else pause();
  };
  addEventListener("keydown", e => { if (e.key === "Escape" && box.classList.contains("open")) btn.click(); });
})();

(() => {
  const page = document.currentScript && document.currentScript.dataset.page; if (page !== "home" && page !== "commissions") return;
  if (matchMedia("(prefers-reduced-motion:reduce)").matches || !document.getAnimations) return;
  let own = [], was = performance.now(), n = 0, used = was;
  for (const e of ["pointermove", "pointerdown", "scroll", "keydown", "touchstart"]) addEventListener(e, () => used = performance.now(), {passive: true}); /* the front page untouched for 6 seconds: 30 times a second too */
  const goes = a => { const e = a.effect; if (!e || !e.target || !e.target.isConnected) return false; return a.animationName ? getComputedStyle(e.target, e.pseudoElement).animationPlayState === "running" : !document.body.classList.contains("nap") }; /* nap: the front page asks its band to stand still */
  const find = () => { own = own.filter(a => a.playState === "paused" && a.effect && a.effect.target && a.effect.target.isConnected); for (const a of document.getAnimations()) if (a.playState === "running" && a.effect.getTiming().iterations === Infinity && (a.animationName || a.effect.getTiming().duration > 5000)) /* the record turns fast, it keeps the full speed */ { a.pause(); own.push(a) } };
  let due = []; window.pulse = f => due.push([f, n + 2]); /* the stars of the front page draw in the same step as its band, every second time: one new page instead of two */
  const tick = () => {
    const now = performance.now(), d = Math.min(200, now - was); was = now;
    if (!document.hidden) { if (n++ % 30 === 0) find(); for (const a of own) if (goes(a)) a.currentTime += d; const go = due.filter(x => x[1] <= n); if (go.length) { due = due.filter(x => x[1] > n); for (const x of go) x[0]() } }
    setTimeout(tick, page === "home" && now - used < 6000 ? 16 : 32);
  };
  tick();
})();
