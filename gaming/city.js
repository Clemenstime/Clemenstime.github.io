(async () => {
for (let i = 0; i < 200 && !document.documentElement.classList.contains("ready"); i++) await new Promise(r => setTimeout(r, 50));
const HUE = {y: [1, .58, .24], c: [.10, .72, 1], r: [1, .23, .30], a: [1, .50, .20], n: [.42, .55, .86]};
const TONE = {games: "y", sRanks: "c", sRecent: "a", sObs: "r", sBack: "c", sNiche: "r", sMonth: "y", sHabits: "n", sReplay: "c", every: "n", sShare: "y"};
const wrap = document.querySelector(".wrap"), mix = (a, b, t) => a + (b - a) * t;
let stops = [], edge = [0, 0], obs = null;
const measure = () => { stops = [{y: 0, c: HUE.a}]; for (const id in TONE) { const e = document.getElementById(id); if (e && e.offsetParent) stops.push({y: e.getBoundingClientRect().top + scrollY, c: HUE[TONE[id]]}); }
  const r = wrap.getBoundingClientRect(), p = parseFloat(getComputedStyle(wrap).paddingLeft) * (r.width / wrap.offsetWidth); edge = [r.left + p, r.right - p];
  const o = document.getElementById("sObs"), b = o && o.offsetParent && o.getBoundingClientRect(); obs = b ? [b.top + scrollY, b.bottom + scrollY] : null; };
const tone = S => { const y = S.y + S.h * .55; let i = 0; while (i < stops.length - 1 && stops[i + 1].y < y) i++; const a = stops[i], b = stops[i + 1]; if (!b) return a.c; const t = Math.max(0, Math.min(1, (y - b.y) / (S.h * .7) + 1)); return a.c.map((v, k) => mix(v, b.c[k], t)); };
const side = () => edge;

const frag = `#version 300 es
precision highp float; out vec4 o; uniform vec2 R, W; uniform float K, T, P, E; uniform vec3 M, C, A;
float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float U;
vec3 row(vec3 c,vec2 p,float d,float w,float tall,float y0,vec2 cell,float seed,vec3 fog){
  float x=p.x-R.x*.5+seed*317., i=floor(x/w), r=h1(i+seed*7.), f=x-i*w, ww=w*(.70+.28*h1(i*3.+seed)); float top=y0-tall*(.45+.55*r);
  float cut=min(ww*.22,26.*U); float roof=top+max(0.,cut-f)+ (f>ww-cut*.0?0.:0.);
  float s2=step(.45,h1(i*5.+seed)); float in2=step(ww*.28,f)*step(f,ww*.72)*s2; roof=min(roof,mix(1e6,top-tall*.10*(.4+h1(i+9.)),in2));
  float mast=step(.62,h1(i*11.+seed)); float mx=abs(f-ww*.5); float mt=roof-tall*.09;
  if(mast>0.&&mx<.9+.6*d&&p.y>mt&&p.y<roof) c=mix(c,fog*.55,.8);
  float bl=mast*step(.55,fract(T*.35+r))*exp(-dot(vec2(f-ww*.5,p.y-mt),vec2(f-ww*.5,p.y-mt))/(9.+30.*d)); c+=vec3(1.,.16,.18)*bl*.8;
  if(f>ww||p.y<roof) return c;
  float deep=(p.y-top)/max(y0-top,1.);
  vec3 wall=mix(vec3(.018,.024,.040),vec3(.008,.011,.019),d); wall=mix(wall,fog,(1.-d)*.52+.16*smoothstep(.3,1.,deep));
  wall+=A*.05*smoothstep(4.*U,0.,p.y-roof)*(.6+d);
  vec2 g=vec2(f-ww*.07,p.y-top-20.*U)/cell, id=floor(g), q=fract(g); float in_=step(0.,g.x)*step(g.x,floor(ww*.86/cell.x))*step(0.,g.y);
  float gone=h2(vec2(i,floor(id.y/ (5.+floor(h1(i)*7.)))+seed));
  float a=h2(id+vec2(i*31.,seed*77.)), sw=floor(T*.045+a*17.), on=step(.60+.26*step(.62,gone),h2(id*1.7+vec2(i*13.+sw*.37,seed*3.+sw)));
  vec2 mc=p-M.xy; float near=exp(-dot(mc,mc)/(26000.*U*U))*M.z; on=max(on,step(1.-near*.85,a));
  float cd=length(p-C.xy)-C.z*900.*U; on=max(on,step(.45,a)*exp(-cd*cd/(3200.*U*U))*exp(-C.z*1.3));
  vec2 e=vec2(.5)-abs(q-.5); float px=1.2/cell.x; float pane=smoothstep(.16-px,.16+px,e.x)*smoothstep(.20-px,.20+px,e.y);
  float k=h2(id*2.3+i); vec3 lc=k<.62?vec3(1.,.78,.45):k<.86?vec3(.60,.78,1.):k<.93?vec3(.99,.93,.10):k<.97?vec3(.10,.85,1.):vec3(1.,.25,.32);
  wall+=lc*pane*on*in_*(.16+.34*h2(id+5.)+near*.45)*mix(1.25,1.,d)*(.62+.55*q.y)*(1.-.45*d*smoothstep(.06,.03,abs(q.x-.5)));
  return mix(c,wall,1.);
}
vec3 lane(vec2 p,float y,float v,float gap,float sd,vec3 col){float x=p.x-T*v,i=floor(x/gap),on=step(.42,h1(i+sd)),f=fract(x/gap)-.5-(h1(i*3.+sd)-.5)*.5; vec2 q=vec2(f*gap*sign(v),p.y-y-sin(i*2.+T*.4)*3.*U);
  float hd=exp(-dot(q,q)/(3.2*U*U)), tr=step(q.x,0.)*exp(q.x/(54.*U))*exp(-q.y*q.y/(1.6*U*U)); return col*on*(hd*1.1+tr*.42);}
vec3 city(vec2 p){
  float up=1.-P; vec3 fog=mix(vec3(.030,.056,.128),A*vec3(.23,.17,.22),.50); float sy=p.y/R.y;
  float cl=n2(vec2(p.x*.0016+T*.012,(p.y+up*-260.*U)*.0042))*.65+.35*n2(vec2(p.x*.0051-T*.020,p.y*.0100+T*.01));
  vec3 c=mix(vec3(.010,.013,.026),fog,smoothstep(-.1,1.05,sy+.25*P)*(.34+1.0*cl));
  for(int i=0;i<2;i++){float s=float(i); vec2 b=vec2(R.x*(.16+.70*s),R.y*(1.02+up*.45)); vec2 d=p-b; float an=atan(d.x,-d.y)-(.34*sin(T*(.10+.03*s)+s*2.4)+(s<.5?.22:-.22)); c+=mix(A,vec3(.6,.75,1.),.5)*exp(-an*an*1900.)*.12*smoothstep(1.35,.15,length(d)/R.y)*(.55+.45*cl);}
  for(int k=0;k<3;k++){ float d=k==0?0.:k==1?.35:.72; float l=k==0?R.y*.92+up*430.*U:k==1?R.y*.94+up*1000.*U:R.y*.965+up*2050.*U;
    c=row(c,p,d,(k==0?86.:k==1?150.:268.)*U,(k==0?620.:k==1?1050.:1750.)*U,l,(k==0?vec2(7.,10.):k==1?vec2(11.,15.):vec2(19.,25.))*U,float(k+1),fog*(k==0?.95:k==1?.75:.5));
    if(k<2)for(int j=0;j<3;j++){ if(k==0&&j>0)break; float s=float(j); bool b=j==1; c+=lane(p,l-(k==0?470.:240.+430.*s)*U,(k==0?46.:(b?1.:-1.)*(78.+14.*s))*U,(k==0?260.:420.)*U,k==0?3.:11.+s,k==0?vec3(1.,.72,.38):b?vec3(.75,.88,1.):vec3(1.,.24,.28))*(k==0?.55:.8); } }
  return c;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y*K-gl_FragCoord.y)/K; U=clamp(R.y/1080.,.6,1.6); if(R.x<700.)U*=.72;
  float st=R.y*.965-R.y*.13*smoothstep(.90,1.,P); vec3 c=vec3(0); float below=p.y-st; bool wet=P>.88&&below>0.;
  float z=below/max(R.y-st,1.), wob=wet?(n2(vec2(p.x*.006,below*.16/U-T*.8))-.5)*(5.+30.*z)*U:0.; int n=wet?4:1;
  for(int i=0;i<4;i++){ if(i>=n)break; float s=float(i); c+=city(wet?vec2(p.x+wob*(.5+.4*s),st-below*(1.7+.55*s)-4.*U*s):p); }
  if(wet){ c=c*.25*(1.05-.45*z)+A*.016+vec3(.6,.75,1.)*.05*exp(-below*below/(6.*U*U));
    vec2 g=vec2(p.x/(64.*U),below/(13.*U)), id=floor(g); float a=h2(id),t=fract(T*.9+a*9.); vec2 f=(fract(g)-.5)*vec2(64.,30.)*U; float rr=length(f)-t*13.*U; c+=vec3(.5,.62,.8)*step(.6,h2(id+floor(T*.9+a*9.)))*exp(-rr*rr/(1.4*U))*(1.-t)*.16; }
  for(int i=0;i<2;i++){float s=float(i), z=mix(1.,1.9,s); vec2 q=vec2(p.x+p.y*.21,p.y)/U; q.x+=s*77.; float cw=9.*z, col=floor(q.x/cw), r=h1(col+s*50.), len=170.*z, y=q.y/len-T*(3.1+1.2*r)*mix(.8,1.,s)*.75+r*31.; float id=floor(y), f=fract(y); float on=step(.80,h2(vec2(col,id+s*9.)));
    float x=abs(fract(q.x/cw)-.5)*cw; c+=mix(vec3(.55,.68,.9),A,.25)*on*smoothstep(.0,.30,f)*smoothstep(.34,.30,f)*(1.-smoothstep(.2,.95,x))*mix(.13,.22,s);}
  if(E>.01)for(int i=0;i<2;i++){float s=float(i); vec2 q=p/U; q.y+=T*(34.+22.*s); q.x+=sin(q.y*.011+s*3.)*22.; vec2 g=q/(92.+34.*s), id=floor(g); vec2 f=(fract(g)-.2-.6*vec2(h2(id+s),h2(id+7.+s)))*(92.+34.*s); float b=step(.55,h2(id*1.3+s))*(.55+.45*sin(T*5.+h2(id)*40.)); c+=vec3(1.,.42,.16)*b*E*(exp(-dot(f,f)/2.2)+.16*exp(-dot(f,f)/60.));}
  float in_=smoothstep(W.x-70.*U,W.x+50.*U,p.x)*(1.-smoothstep(W.y-50.*U,W.y+70.*U,p.x)); c*=mix(1.,(R.x<700.?.46:.60)-.30*smoothstep(.35,.95,P),in_);
  c=c/(1.+c*.22); c+=(h2(gl_FragCoord.xy+fract(T)*61.)-.5)/255.*1.5; o=vec4(max(c,0.),1.);
}`;

const SV = `#version 300 es
uniform vec2 R; uniform vec4 B, Q; out vec2 u; void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1); u=Q.xy+k*Q.zw; vec2 p=B.xy+k*B.zw; gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0,1);}`;
const SF = `#version 300 es
precision mediump float; in vec2 u; out vec4 o; uniform sampler2D S; uniform float G; void main(){vec4 c=texture(S,u); float lit=max(max(c.r,c.g),c.b); o=vec4(c.rgb*mix(1.,G,smoothstep(.12,.4,lit)),c.a);}`;
let sign, tex, list = [], vao;
const read = () => {
  const out = [], one = document.querySelector("#games .no1"); if (one) out.push([one.querySelector("h3")?.textContent, one.querySelector("p")?.textContent]);
  document.querySelectorAll("#games .grid .g").forEach(g => out.push([g.querySelector("h4")?.textContent, (g.getAttribute("aria-label") || "").split(": ").pop()]));
  return out.filter(x => x[0]).map(([n, h]) => ({n: n.trim().toUpperCase(), h: parseFloat((h || "0").replace(/[^\d.]/g, "")) || 1})).slice(0, 10); };
async function signs(gl, S) {
  sign = await S.program(SV, SF); const g = read(); if (!g.length) return; await document.fonts.load('italic 700 60px "Chakra Petch"').catch(() => {});
  const CW = 200, H = 1100, c = document.createElement("canvas"); c.width = CW * g.length; c.height = H; const x = c.getContext("2d"), most = Math.max(...g.map(v => v.h)), ink = ["#fcee09", "#19e3ff", "#ff3b4e", "#f5a524"];
  g.forEach((v, i) => { const col = ink[i % 4], tall = 430 + 590 * Math.sqrt(v.h / most), L = CW * i + 40, T = 40, w = 120, cut = 26;
    const box = d => { x.beginPath(); x.moveTo(L + cut + d, T + d); x.lineTo(L + w - d, T + d); x.lineTo(L + w - d, T + tall - cut - d); x.lineTo(L + w - cut - d, T + tall - d); x.lineTo(L + d, T + tall - d); x.lineTo(L + d, T + cut + d); x.closePath(); };
    x.fillStyle = "#1b2436"; for (const y of [.16, .84]) x.fillRect(i % 2 ? L + w - 4 : L - 36, T + tall * y, 40, 9);
    x.save(); x.shadowColor = col; x.shadowBlur = 34; x.fillStyle = "#090c14"; box(0); x.fill(); x.shadowBlur = 16; x.strokeStyle = col; x.lineWidth = 4; box(6); x.stroke(); x.shadowBlur = 0; x.strokeStyle = "#ffffffb0"; x.lineWidth = 1.2; x.stroke();
    x.translate(L + w / 2, T + tall / 2); x.rotate(Math.PI / 2); x.textAlign = "center"; x.textBaseline = "middle"; let f = 78; do { f -= 2; x.font = `italic 700 ${f}px "Chakra Petch",sans-serif`; } while (x.measureText(v.n).width > tall - 90);
    x.shadowColor = col; x.shadowBlur = 20; x.fillStyle = col; x.fillText(v.n, 0, 4); x.shadowBlur = 0; x.globalAlpha = .45; x.fillStyle = "#fff"; x.lineWidth = 1; x.fillText(v.n, 0, 4); x.globalAlpha = 1; x.restore();
    list.push({x: i, tall: tall + 80}); });
  tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); vao = gl.createVertexArray(); list.n = g.length;
}
function hang(gl, S) {
  const [l, r] = side(S), room = Math.min(l, S.w - r); if (!list.length || room < 120) return;
  const k = Math.min(1, room / 230) * Math.min(1.25, S.h / 1080 + .1), gap = (S.page * .62 + S.h * .2) / list.length;
  gl.useProgram(sign.p); gl.bindVertexArray(vao); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(sign.u("S"), 0); gl.uniform2f(sign.u("R"), S.w, S.h);
  list.forEach((s, i) => { const h = s.tall * k * .82, w = 200 * k * .82, y = S.h * 1.02 + i * gap - S.y * .62; if (y > S.h || y + h < 0) return;
    const x = i % 2 ? r + (S.w - r - w) * .56 : (l - w) * .44, n = S.t * 1.0 + i * 7.3, bad = i % 4 === 2 && !S.still && Math.sin(n * .7) > .93 ? (Math.sin(n * 14) > 0 ? .35 : 1) : 1;
    gl.uniform4f(sign.u("B"), x, y, w, h); gl.uniform4f(sign.u("Q"), s.x / list.n, 0, 1 / list.n, s.tall / 1100); gl.uniform1f(sign.u("G"), (1.06 + .07 * Math.sin(n * 1.7)) * bad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
}
measure(); new ResizeObserver(measure).observe(wrap); addEventListener("resize", measure);
window.CITY = await ALIVE({frag, fps: 24, quiet: 12, pixels: 1.7e6, setup: signs, extra: hang, uniforms: {W: side, P: S => Math.max(0, Math.min(1, S.y / S.page)), A: tone, E: S => { if (!obs) return 0; const a = obs[0] - scrollY, b = obs[1] - scrollY; return Math.max(0, Math.min(1, (S.h - a) / (S.h * .6))) * Math.max(0, Math.min(1, b / (S.h * .5))); }}});
})();
