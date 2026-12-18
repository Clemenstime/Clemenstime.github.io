/* Shared dock for clemenstime.github.io: back button, page links and a Spotify song per page.
   Added to every page by sync.py:  <script src="/site.js" data-page="simurgh" data-track="ID" data-song="Title" data-artist="Artist" defer></script>
   The Spotify player only loads when the music button is pressed (no autoplay, no Spotify calls before that). */
(() => {
  const me = document.currentScript, P = me.dataset;
  const pages = [["home", "/", "Home"], ["simurgh", "/simurgh/", "Simurgh"], ["commissions", "/commissions/", "Picks"]];
  if (P.page === "fics") pages.push(["fics", "/fics/", "My fics"]);
  const css = `
  .cdock{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:4px;padding:6px;
    border-radius:999px;background:rgba(13,11,26,.78);backdrop-filter:blur(14px) saturate(1.4);-webkit-backdrop-filter:blur(14px) saturate(1.4);
    border:1px solid rgba(255,255,255,.16);box-shadow:0 18px 50px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.12);
    font:600 14px/1 "Space Grotesk",system-ui,sans-serif;color:#fff4e8;max-width:calc(100vw - 20px)}
  .cdock a,.cdock button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:42px;padding:0 14px;border-radius:999px;cursor:pointer;white-space:nowrap;color:#fff4e8;transition:background .2s,color .2s}
  .cdock a:hover,.cdock button:hover{background:rgba(255,255,255,.12)}
  .cdock a:focus-visible,.cdock button:focus-visible{outline:2px solid #7fe3c8;outline-offset:2px}
  .cdock a[aria-current]{background:linear-gradient(135deg,#ff4f8b,#b69cff);color:#0d0b1a}
  .cdock .back{width:42px;padding:0;font-size:18px}
  .cdock .sep{width:1px;height:22px;background:rgba(255,255,255,.18);margin:0 2px}
  .cdock .disc{width:42px;padding:0}
  .cdock .disc i{width:26px;height:26px;border-radius:50%;background:radial-gradient(circle,#ff4f8b 0 18%,#0d0b1a 19% 24%,#2a2540 25% 100%);
    box-shadow:inset 0 0 0 2px rgba(255,255,255,.25),0 0 0 2px rgba(255,79,139,.35);display:block}
  .cdock .disc.on i{animation:cspin 2.4s linear infinite;box-shadow:inset 0 0 0 2px rgba(255,255,255,.35),0 0 16px #ff4f8b}
  @keyframes cspin{to{transform:rotate(360deg)}}
  .cmusic{position:fixed;left:50%;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 64px);transform:translate(-50%,12px);z-index:9999;width:min(380px,calc(100vw - 20px));
    padding:12px;border-radius:20px;background:rgba(13,11,26,.88);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.16);
    box-shadow:0 24px 60px rgba(0,0,0,.5);color:#fff4e8;font:500 13px/1.35 "Space Grotesk",system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s}
  .cmusic.open{opacity:1;transform:translate(-50%,0);pointer-events:auto}
  .cmusic b{display:block;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#7fe3c8;margin:0 0 8px 4px}
  .cmusic iframe{display:block;width:100%;height:80px;border:0;border-radius:12px;background:#1a1730}
  @media (max-width:420px){.cdock a:not(.back){padding:0 10px;font-size:13px}.cdock .hide-s{display:none}}
  @media (prefers-reduced-motion:reduce){.cdock .disc.on i{animation:none}}
  body{padding-bottom:84px}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  if (!document.querySelector('link[href*="Space+Grotesk"]')) {
    const f = document.createElement("link"); f.rel = "stylesheet";
    f.href = "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&display=swap"; document.head.appendChild(f);
  }
  const dock = document.createElement("nav"); dock.className = "cdock"; dock.setAttribute("aria-label", "Site");
  const back = P.page === "home" ? "" : `<button class="back" aria-label="Back" title="Back">←</button><span class="sep"></span>`;
  dock.innerHTML = back + pages.map(([id, href, name]) => `<a href="${href}"${id === P.page ? ' aria-current="page"' : ""}${id === "home" ? ' class="hide-s"' : ""}>${name}</a>`).join("")
    + (P.track ? `<span class="sep"></span><button class="disc" aria-label="Play this page's song: ${P.song} by ${P.artist}" aria-expanded="false" title="${P.song} · ${P.artist}"><i></i></button>` : "");
  document.body.appendChild(dock);
  const b = dock.querySelector(".back");
  if (b) b.onclick = () => {
    let same = false; try { same = document.referrer && new URL(document.referrer).origin === location.origin; } catch {}
    if (same && history.length > 1) history.back(); else location.href = "/";
  };
  if (!P.track) return;
  const box = document.createElement("div"); box.className = "cmusic"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Now playing");
  box.innerHTML = `<b>This page's song</b>`; document.body.appendChild(box);
  const disc = dock.querySelector(".disc");
  disc.onclick = () => {
    const open = !box.classList.contains("open");
    if (open && !box.querySelector("iframe")) {
      const fr = document.createElement("iframe");
      fr.src = `https://open.spotify.com/embed/track/${P.track}?utm_source=generator&theme=0`;
      fr.title = `${P.song} by ${P.artist} on Spotify`; fr.loading = "lazy";
      fr.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
      box.appendChild(fr);
    }
    box.classList.toggle("open", open); disc.classList.toggle("on", open); disc.setAttribute("aria-expanded", open);
  };
  addEventListener("keydown", e => { if (e.key === "Escape" && box.classList.contains("open")) disc.click(); });
})();
