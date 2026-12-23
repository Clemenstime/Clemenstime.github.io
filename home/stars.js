window.Stars = canvas => {
  const S = SITE.stars, N = S.n, gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" }); if (!gl) return null;
  const COL = { Angry: "#ff4a3d", Hype: "#ff9440", Happy: "#ffe07a", "Late night": "#a48bea", Chill: "#7fd6a4", Dreamy: "#f49ac6", Focus: "#f3efe4", Sad: "#5fa0ff" };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), bytes = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
  const P = Float32Array.from(new Int16Array(bytes(S.p).buffer), v => v / 100), M = bytes(S.m), Z = Float32Array.from(bytes(S.s), v => v / 100), C3 = S.moods.map(m => hex(COL[m]));
  const col = new Float32Array(N * 3); for (let i = 0; i < N; i++) col.set(C3[M[i]], i * 3);
  const PV = `attribute vec3 aP,aC;attribute float aS;uniform mat4 uM;uniform vec4 uT;uniform vec3 uF;uniform float uPx,uD,uMax,uA;varying vec3 vC;varying float vA,vK;
void main(){gl_Position=uM*vec4(aP,1.);float z=max(gl_Position.w,.01),core=aS*uPx/z,lo=1.5*uD,dim=clamp(core/lo,.42,1.),knee=5.*uD;
core=max(core,lo);if(core>knee)core=knee+(min(core,40.*uD)-knee)*.32;float size=min(core*5.,uMax);gl_PointSize=size;vK=min(core/size,.6);
vA=uA*dim*smoothstep(.4,3.,z)*clamp(1.4-z/330.,.35,1.);vA*=mix(uF.z,1.,smoothstep(uF.x,uF.y,gl_Position.y/z));vC=mix(aC,uT.rgb*(.55+.6*dot(aC,vec3(.3,.5,.2))),uT.a);}`;
  const PF = `precision mediump float;varying vec3 vC;varying float vA,vK;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;
float core=1.-smoothstep(vK*.78,vK*1.12,d),h=pow(1.-d,3.2)*.26;vec3 c=mix(vec3(1.,.98,.94),vC,smoothstep(0.,vK*.95,d)*.75+.25);gl_FragColor=vec4((c*core+vC*h*(1.-core))*vA,core*vA);}`;
  const FV = `attribute vec3 aP,aC;attribute float aS;uniform mat4 uM;uniform vec4 uT;uniform vec3 uF;uniform float uPx,uD,uMax,uA;varying vec3 vC;varying float vA;
void main(){gl_Position=uM*vec4(aP,1.);float z=max(gl_Position.w,.01),s=aS*uPx/z;gl_PointSize=min(s,uMax);vC=mix(aC,uT.rgb,uT.a);vA=uA*.055*min(1.,uMax/s)*smoothstep(aS*.35,aS*1.4,z);vA*=mix(uF.z,1.,smoothstep(uF.x,uF.y,gl_Position.y/z));}`;
  const FF = `precision highp float;varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float g=1.-d;g=g*g*(3.-2.*g);
float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=vec4(vC*g*vA+n*.0035*g,0.);}`;
  const LV = `attribute vec3 aP;uniform mat4 uM;uniform vec3 uF;uniform float uA;varying float vA;void main(){gl_Position=uM*vec4(aP,1.);float z=max(gl_Position.w,.01);vA=uA*.2*smoothstep(2.,14.,z);vA*=mix(uF.z,1.,smoothstep(uF.x,uF.y,gl_Position.y/z));}`;
  const LF = `precision mediump float;varying float vA;void main(){gl_FragColor=vec4(vec3(.8,.84,.95)*vA,0.);}`;
  const make = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o) } gl.linkProgram(p); return p };
  const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b };
  const pick = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], F = [], FC = [], FS = [];
  for (let k = 0; k < S.fog.length; k += 2) { F.push(...pick(S.fog[k])); FC.push(...C3[M[S.fog[k]]]); FS.push(9 + 3.4 * Math.sqrt(S.fog[k + 1])) }
  const sets = [
    { p: make(FV, FF), n: FS.length, mode: gl.POINTS, b: { aP: [buf(new Float32Array(F)), 3], aC: [buf(new Float32Array(FC)), 3], aS: [buf(new Float32Array(FS)), 1] } },
    { p: make(LV, LF), n: S.lines.length, mode: gl.LINES, b: { aP: [buf(new Float32Array(S.lines.flatMap(pick))), 3] } },
    { p: make(PV, PF), n: N, mode: gl.POINTS, b: { aP: [buf(P), 3], aC: [buf(col), 3], aS: [buf(Z), 1] } }];
  for (const x of sets) { x.u = {}; x.a = {} } gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  const maxPt = Math.min(gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1], 900), FOV = 46 * Math.PI / 180, m = new Float32Array(16); let W = 0, H = 0, dpr = 1, eye, r, u, f, foc, sh = [0, 0];
  const api = {
    drawn: 0, alpha: 1, fade: [-9, -8, 1], plain: false, tint: [1, 1, 1, 0],
    size() { W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2); const w = Math.round(W * dpr), h = Math.round(H * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h } gl.viewport(0, 0, w, h) },
    look(c) {
      const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), sy = Math.sin(c.yaw), cy = Math.cos(c.yaw); f = [cp * sy, -sp, cp * cy]; r = [cy, 0, -sy]; u = [sp * sy, cp, sp * cy];
      eye = [c.x - f[0] * c.dist, c.y - f[1] * c.dist, c.z - f[2] * c.dist]; sh = [c.sx || 0, c.sy || 0];
      foc = 1 / Math.tan(FOV / 2); const a = foc * H / W, d = v => v[0] * eye[0] + v[1] * eye[1] + v[2] * eye[2], n = .2, k = (n + 900) / (n - 900), q = 2 * 900 * n / (n - 900);
      for (let i = 0; i < 3; i++) { m[i * 4] = a * r[i] + sh[0] * 2 * f[i]; m[i * 4 + 1] = foc * u[i] + sh[1] * 2 * f[i]; m[i * 4 + 2] = -k * f[i]; m[i * 4 + 3] = f[i] }
      m[12] = -a * d(r) - sh[0] * 2 * d(f); m[13] = -foc * d(u) - sh[1] * 2 * d(f); m[14] = k * d(f) + q; m[15] = -d(f);
    },
    at(p) { const v = i => m[i] * p[0] + m[i + 4] * p[1] + m[i + 8] * p[2] + m[i + 12], w = v(3); return [(v(0) / w + 1) / 2 * W, (1 - v(1) / w) / 2 * H, w] },
    draw() {
      gl.clear(gl.COLOR_BUFFER_BIT); api.drawn++; if (api.alpha < .01) return;
      for (const s of api.plain ? sets.slice(2) : sets) { gl.useProgram(s.p); const U = n => n in s.u ? s.u[n] : s.u[n] = gl.getUniformLocation(s.p, n);
        for (const [n, [b, k]] of Object.entries(s.b)) { const a = n in s.a ? s.a[n] : s.a[n] = gl.getAttribLocation(s.p, n); if (a < 0) continue; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, k, gl.FLOAT, false, 0, 0) }
        gl.uniformMatrix4fv(U("uM"), false, m); gl.uniform1f(U("uPx"), foc * H * dpr / 2); gl.uniform1f(U("uD"), dpr); gl.uniform1f(U("uMax"), maxPt); gl.uniform1f(U("uA"), api.alpha); gl.uniform4f(U("uT"), ...api.tint); gl.uniform3f(U("uF"), ...api.fade); gl.drawArrays(s.mode, 0, s.n) }
    }
  };
  api.size(); return api;
};
