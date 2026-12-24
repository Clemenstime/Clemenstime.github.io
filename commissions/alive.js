window.ALIVE = async o => {
  const root = document.documentElement, q = new URLSearchParams(location.search), still = matchMedia("(prefers-reduced-motion: reduce)").matches || q.has("still") || root.classList.contains("lite") || !!o.still;
  const cv = document.createElement("canvas"); cv.id = "alive"; cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;height:100lvh;z-index:-2;pointer-events:none;opacity:0;transition:opacity 1.4s ease-out";
  await new Promise(go => requestAnimationFrame(() => setTimeout(go, 60)));
  const gl = cv.getContext("webgl2", {alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power", preserveDrawingBuffer: still, failIfMajorPerformanceCaveat: !q.has("soft")});
  if (!gl) return null;
  const born = performance.now();
  const side = gl.getExtension("KHR_parallel_shader_compile");
  const program = async (vs, fs) => {
    const p = gl.createProgram(), ss = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); return x; });
    gl.linkProgram(p); for (let i = 0; side && i < 400 && !gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR); i++) await new Promise(r => setTimeout(r, 16));
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(ss.map(s => gl.getShaderInfoLog(s)).join("\n") + gl.getProgramInfoLog(p));
    const at = {}; return {p, u: n => at[n] ??= gl.getUniformLocation(p, n)};
  };
  const S = {t: 0, y: scrollY, h: 1, w: 1, k: 1, page: 1, mx: -9999, my: -9999, mouse: 0, click: [0, 0, 99], program, frames: 0, level: 0, still};
  let main; try { main = await program(`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`, o.frag); await o.setup?.(gl, S); } catch (e) { console.error("alive:", e.message); return null; }
  const vao = gl.createVertexArray(), SCALE = [q.get("k") || o.scale || 1, .7, .5];
  const size = () => { S.w = innerWidth; S.h = cv.clientHeight || innerHeight; S.page = Math.max(1, root.scrollHeight - innerHeight);
    S.k = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt((+q.get("px") || o.pixels || 3.8e6) / (S.w * S.h))) * SCALE[S.level]; const a = Math.round(S.w * S.k), b = Math.round(S.h * S.k); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; } };
  const draw = () => { gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.useProgram(main.p); gl.bindVertexArray(vao);
    const put = (n, v) => { const l = main.u(n); if (l) typeof v === "number" ? gl.uniform1f(l, v) : gl["uniform" + v.length + "fv"](l, v); };
    put("R", [S.w, S.h]); put("K", cv.height / S.h); put("T", S.t); put("M", [S.mx, S.my, S.mouse]); put("C", S.click); for (const n in o.uniforms) put(n, o.uniforms[n](S));
    gl.drawArrays(gl.TRIANGLES, 0, 3); o.extra?.(gl, S); S.frames++; };
  const fps = +q.get("fps") || o.fps || 30;
  let raf = 0, nap = 0, beat = 0, pace = 1, last = 0, touch = performance.now(), moved = 0, dead = false, slow = 0;
  const awake = () => !document.hidden && !dead && !root.classList.contains("alive-off") && !(o.nap && root.classList.contains(o.nap));
  const front = () => { try { return top.document.hasFocus(); } catch (e) { return document.hasFocus(); } }, stay = () => (o.rest || (front() ? +q.get("away") || 43 : 6)) * 1000;
  const going = () => !(o.hold?.() || performance.now() - touch > stay());
  const ask = () => { nap = 0; raf ||= requestAnimationFrame(frame); }, rush = () => { if (nap) { clearTimeout(nap); beat++; ask(); } }, soon = (ms, step) => { if (step && window.pulse) { const me = ++beat; nap = -1; pulse(() => { if (me === beat) { nap = 0; frame(performance.now()); } }); return; } ms > 9 ? nap = setTimeout(ask, ms - 5) : ask(); };
  const frame = n => { raf = 0; if (!awake()) { last = 0; return; }
    const busy = !o.rest && n - moved < 250, step = o.beat && !busy && window.pulse, gap = step ? 60 : 1000 / (busy ? 60 : !front() ? Math.min(fps, 15) : (q.get("quiet") || o.quiet) && n - touch > 5000 ? Math.min(fps, +q.get("quiet") || o.quiet) : fps); if (last && n - last < gap - 3) return soon(gap - (n - last), step);
    const d = last ? n - last : 16; last = n; { pace += ((going() ? 1 : 0) - pace) * (1 - Math.exp(-d / 900)); if (pace < .012 && !going()) { last = 0; return; } } soon(gap, step);
    S.t += Math.min(d, 100) / 1000 * pace; S.click[2] += Math.min(d, 100) / 1000;
    S.y += (scrollY - S.y) * (Math.abs(scrollY - S.y) > S.h * 1.5 ? 1 : 1 - Math.exp(-d / 70)); if (Math.abs(scrollY - S.y) > .4) moved = n;
    S.mouse += ((S.mx > -999 ? 1 : 0) - S.mouse) * (1 - Math.exp(-d / 200)); draw();
    if (S.frames > 20 && document.hasFocus()) { slow = d > (step ? 100 : gap) * 1.9 + 12 ? slow + 1 : Math.max(0, slow - .34); if (slow > 14 && !q.has("soft")) { slow = 0; if (S.level < 2) { S.level++; size(); } else { dead = true; o.gone?.(); } } } };
  const wake = () => { touch = performance.now(); if (!raf && !nap && !still && awake() && going()) raf = requestAnimationFrame(frame); };
  size(); document.body.prepend(cv); S.ready = Math.round(performance.now() - born); draw(); requestAnimationFrame(() => cv.style.opacity = 1); root.classList.add("alive");
  new ResizeObserver(() => { size(); if (still || !(raf || nap)) draw(); }).observe(document.body); addEventListener("resize", () => { size(); if (still || !(raf || nap)) draw(); });
  cv.addEventListener("webglcontextlost", () => { dead = true; o.gone?.(); cv.remove(); root.classList.remove("alive"); });
  if (still) return S;
  if (!o.rest) addEventListener("scroll", () => { moved = performance.now(); rush(); wake(); }, {passive: true});
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") { S.mx = e.clientX; S.my = e.clientY; } wake(); }, {passive: true});
  addEventListener("pointerdown", e => { S.click = [e.clientX, e.clientY, 0]; rush(); wake(); }, {passive: true});
  root.addEventListener("pointerleave", () => { S.mx = -9999; }); for (const e of o.rest ? ["keydown", "touchstart"] : ["keydown", "focus", "touchstart"]) addEventListener(e, wake, {passive: true});
  document.addEventListener("visibilitychange", wake); let off = !awake(); new MutationObserver(() => { const was = off; off = !awake(); if (was && !off) wake(); }).observe(root, {attributeFilter: ["class"]}); /* only when a picture closes or the page's own nap ends, other classes are no touch */ wake(); return S;
};
