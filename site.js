/* Shared dock for clemenstime.github.io: back button and page links at the bottom; the page's Spotify song in the top corner.
   Added to every page by sync.py:  <script src="/site.js" data-page="simurgh" data-track="ID" data-song="Title" data-artist="Artist" defer></script>
   The Spotify player only loads when the music button is pressed (no autoplay, no Spotify calls before that). */
(() => {
  const me = document.currentScript, P = me.dataset;
  const pages = [["home", "/", "Home"], ["simurgh", "/simurgh/", "Simurgh"], ["commissions", "/commissions/", "Picks"]];
  if (P.page === "fics") pages.push(["fics", "/fics/", "My fics"]);
  const css = `
  .cdock{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:4px;padding:6px;
    border-radius:999px;background:rgba(25,23,36,.86);backdrop-filter:blur(14px) saturate(1.4);-webkit-backdrop-filter:blur(14px) saturate(1.4);
    border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 50px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.1);
    font:500 15px/1 "Jost",system-ui,sans-serif;color:#e0def4;max-width:calc(100vw - 20px)}
  .cdock a,.cdock button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:42px;padding:0 16px;border-radius:999px;cursor:pointer;white-space:nowrap;color:#e0def4;transition:background .2s,color .2s}
  .cdock a:hover,.cdock button:hover{background:rgba(255,255,255,.1)}
  .cdock a:focus-visible,.cdock button:focus-visible,.csong:focus-visible{outline:2px solid #f6a5bd;outline-offset:2px}
  .cdock a[aria-current]{background:#f6a5bd;color:#191724}
  .cdock .back{width:42px;padding:0;font-size:18px}
  .cdock .sep{width:1px;height:22px;background:rgba(255,255,255,.18);margin:0 2px}
  .csong{all:unset;box-sizing:border-box;position:fixed;top:max(14px,env(safe-area-inset-top));right:14px;z-index:9999;display:inline-flex;align-items:center;gap:9px;height:42px;padding:0 14px 0 8px;border-radius:999px;cursor:pointer;
    background:rgba(25,23,36,.86);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.14);box-shadow:0 12px 34px rgba(0,0,0,.4);
    font:500 13px/1 "Jost",system-ui,sans-serif;color:#e0def4;max-width:calc(100vw - 28px)}
  .csong i{flex:none;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle,#f6a5bd 0 18%,#191724 19% 24%,#2a2640 25% 100%);box-shadow:inset 0 0 0 2px rgba(255,255,255,.22)}
  .csong.on i{animation:cspin 2.4s linear infinite}
  .csong span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  @keyframes cspin{to{transform:rotate(360deg)}}
  .cmusic{position:fixed;top:calc(max(14px,env(safe-area-inset-top)) + 52px);right:14px;z-index:9999;width:min(360px,calc(100vw - 28px));
    padding:10px;border-radius:18px;background:rgba(25,23,36,.94);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.14);
    box-shadow:0 24px 60px rgba(0,0,0,.5);opacity:0;pointer-events:none;transform:translateY(-8px);transition:opacity .25s,transform .25s}
  .cmusic.open{opacity:1;transform:none;pointer-events:auto}
  .cmusic iframe{display:block;width:100%;height:80px;border:0;border-radius:12px;background:#1f1d2e}
  @media (max-width:420px){.cdock a:not(.back){padding:0 11px;font-size:14px}.cdock .hide-s{display:none}.csong span{display:none}.csong{padding:0 8px}}
  @media (prefers-reduced-motion:reduce){.csong.on i{animation:none}}
  body{padding-bottom:84px}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  if (!document.querySelector('link[href*="Jost"]')) {
    const f = document.createElement("link"); f.rel = "stylesheet";
    f.href = "https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600&display=swap"; document.head.appendChild(f);
  }
  const dock = document.createElement("nav"); dock.className = "cdock"; dock.setAttribute("aria-label", "Site");
  const back = P.page === "home" ? "" : `<button class="back" aria-label="Back" title="Back">←</button><span class="sep"></span>`;
  dock.innerHTML = back + pages.map(([id, href, name]) => `<a href="${href}"${id === P.page ? ' aria-current="page"' : ""}${id === "home" ? ' class="hide-s"' : ""}>${name}</a>`).join("");
  document.body.appendChild(dock);
  const b = dock.querySelector(".back");
  if (b) b.onclick = () => {
    let same = false; try { same = document.referrer && new URL(document.referrer).origin === location.origin; } catch {}
    if (same && history.length > 1) history.back(); else location.href = "/";
  };
  if (!P.track) return;
  // The song, through Spotify's official embed + its iFrame API, so our own buttons can start and stop it.
  // Front page: plays inside its record card. Other pages: a small button in the top-right corner.
  const subs = [];
  let ctl = null, ready = null, paused = true, want = false;
  function mount(el) {
    if (ready) return ready;
    ready = new Promise(res => {
      const go = API => API.createController(el, {uri: `spotify:track:${P.track}`, width: "100%", height: 80, theme: "dark"}, c => {
        ctl = c;
        c.addListener("ready", () => { res(c); if (want) c.play(); });
        c.addListener("playback_update", e => { paused = e.data.isPaused; subs.forEach(f => f(!paused)); });
      });
      if (window.SpotifyIframeApi) go(window.SpotifyIframeApi);
      else {
        window.onSpotifyIframeApiReady = API => { window.SpotifyIframeApi = API; go(API); };
        const sc = document.createElement("script"); sc.src = "https://open.spotify.com/embed/iframe-api/v1"; sc.async = true; document.head.appendChild(sc);
      }
    });
    return ready;
  }
  function toggle() {
    if (!ctl) { want = true; return; }            // still loading: start as soon as it is ready
    if (paused) ctl.play(); else ctl.pause();
  }
  window.cSong = {track: P.track, song: P.song, artist: P.artist, mount, toggle, onChange: f => subs.push(f)};
  if (P.page === "home") return;
  const btn = document.createElement("button"); btn.className = "csong"; btn.type = "button";
  btn.setAttribute("aria-expanded", "false"); btn.title = `${P.song} · ${P.artist}`;
  btn.innerHTML = `<i></i><span>${P.song.replace(/[&<>]/g, "")} · ${P.artist.replace(/[&<>]/g, "")}</span>`;
  const box = document.createElement("div"); box.className = "cmusic"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Now playing");
  const slot = document.createElement("div"); box.appendChild(slot);
  document.body.append(btn, box);
  // Load the player once the page is idle, so the first tap can play right away.
  setTimeout(() => mount(slot), 1200);
  window.cSong.onChange(on => btn.classList.toggle("on", on));
  btn.onclick = () => {
    const open = !box.classList.contains("open");
    box.classList.toggle("open", open); btn.setAttribute("aria-expanded", open);
    if (open && paused) toggle();
    else if (!open && !paused) toggle();
  };
  addEventListener("keydown", e => { if (e.key === "Escape" && box.classList.contains("open")) btn.click(); });
})();
