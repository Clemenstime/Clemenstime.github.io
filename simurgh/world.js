(async () => {
const $ = s => document.querySelector(s), root = document.documentElement;
const cv = document.createElement("canvas"); cv.id = "world"; cv.setAttribute("aria-hidden", "true");
if (!window.WebGL2RenderingContext || root.classList.contains("lite") || /[?&]lite\b/.test(location.search)) return;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const {min, max, sin, cos, abs, floor, exp, hypot, PI, random: rnd} = Math, clamp = (v, a, b) => max(a, min(b, v));

root.classList.add("field");
const plain = () => { root.classList.remove("world", "field"); cv.remove(); };
await new Promise(go => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(go, 30))));
const OPT = {alpha: true, antialias: true, depth: false, stencil: false};
let gl = cv.getContext("webgl2", {...OPT, failIfMajorPerformanceCaveat: true}); const weak = !gl;
if (!gl) gl = cv.getContext("webgl2", OPT);
if (!gl) return plain();

const HEAD = `#version 300 es
precision highp float;
uniform vec2 R; uniform float Y, T, K, D, V, P; uniform vec4 I, B; uniform vec3 M;
float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+17.1;a*=.5;}return s;}
float hill(float x){float y=mix(.235,.27,smoothstep(.02,.1,x));y=mix(y,.345,smoothstep(.1,.2,x));y=mix(y,.40,smoothstep(.2,.3,x));y=mix(y,.47,smoothstep(.44,.56,x));return y;}
vec4 lit(vec4 o){o.rgb=min(o.rgb,1.);o.a=max(o.a,max(o.r,max(o.g,o.b)));return o;}
float sky(vec2 q){return (1.-smoothstep(hill(q.x)-.06,hill(q.x)-.005,q.y))*(1.-smoothstep(.60,.70,q.x))*(1.-smoothstep(.50,.56,q.x)*(1.-smoothstep(.02,.09,q.y)));}
`;
const FULL = `#version 300 es
out vec2 v; void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=p;gl_Position=vec4(p*2.-1.,0,1);}`;

const SOFT = HEAD + `in vec2 v; out vec4 o;
void main(){
  vec2 p=vec2(v.x,1.-v.y)*R; float y=p.y+Y, vh=min(V,1250.);
  float a=smoothstep(B.x-.16*vh,B.x+.02*vh,y);
  vec3 c=vec3(0);
  if(a<1.){
    vec2 q=(vec2(p.x,y)-I.xy)/I.zw, asp=vec2(1.,I.w/I.z), md=(q-vec2(.622,.112))*asp; float d=length(md), S=sky(q);
    float w=fbm(vec2(q.x*2.6-T*.030,q.y*6.5+T*.006)), cl=smoothstep(.40,.80,fbm(vec2(q.x*4.2-T*.055+w*1.3,q.y*10.+w*1.6)));
    float rim=smoothstep(.069,.088,d); vec3 l=vec3(.42,.62,.95)*cl*S*rim*(.13+.55*exp(-d*5.));
    float cur=n2(vec2(q.x*7.+2.4*n2(vec2(q.y*3.+T*.11,T*.09))+T*.10,T*.07)); cur=pow(cur,2.6)*smoothstep(-.02,.16,q.y)*(1.-smoothstep(hill(q.x)-.12,hill(q.x),q.y));
    l+=mix(vec3(.10,.75,.62),vec3(.55,.30,.95),clamp(1.15-q.y*3.6+.5*sin(q.x*8.+T*.3),0.,1.))*cur*(1.-smoothstep(.50,.62,q.x))*.62*rim;
    float an=atan(md.x,md.y), ray=n1(an*8.+T*.13+40.)*n1(an*19.-T*.21+90.);
    float him=(1.-smoothstep(.695,.735,q.x))*(1.-smoothstep(.56,.68,q.x)*(1.-smoothstep(.01,.07,q.y)));
    l+=vec3(.50,.74,1.)*rim*him*(ray*.62*exp(-d*3.6)*smoothstep(.07,.16,d)*(1.-smoothstep(.40,.62,q.y))+exp(-(d-.066)*17.)*(.20+.12*sin(T*.9)));
    float ms=smoothstep(.45,.85,fbm(vec2(q.x*3.-T*.045,q.y*12.)))*exp(-pow((q.y-.47)/.055,2.));
    l+=vec3(.30,.62,.68)*ms*.42*(1.-smoothstep(.62,.72,q.x));
    c+=min(l,1.)*(1.-a);
  }
  if(a>0.){
    float f1=smoothstep(B.y-.12*vh,B.y+.34*vh,y), f2=smoothstep(B.z-.24*vh,B.z+.20*vh,y), f3=smoothstep(B.w-.20*vh,B.w+.30*vh,y); vec3 w=vec3(.043,.063,.149);
    if(f1<1.){ vec3 s=mix(w,vec3(.028,.128,.175),smoothstep(B.x,B.y-.2*vh,y));
      float m=fbm(vec2(p.x*.0021-T*.060,y*.0050+T*.012)); w=s+vec3(.05,.21,.22)*smoothstep(.40,.86,m)*.85; }
    if(f1>0.&&f2<1.){ float b=fbm(vec2(p.x*.00115+T*.035,y*.0016-T*.028)), e=fbm(vec2(p.x*.0019-T*.03,y*.0021+T*.02)+9.);
      vec3 l=mix(vec3(.085,.045,.165),vec3(.135,.050,.175),smoothstep(B.y,B.z,y))+vec3(.46,.12,.31)*pow(b,2.4)*1.05+vec3(.16,.10,.42)*pow(e,2.6)*.8;
      w=mix(w,l,f1); }
    if(f2>0.&&f3<1.){ vec2 r=vec2(p.x,y)-vec2(R.x*(.84+.04*sin(T*.07)+(M.x/R.x-.5)*.06*M.z),B.z-.42*vh); float an=atan(r.x,r.y), d=length(r)/vh;
      float ray=pow(n1(an*11.+T*.10+30.),1.6)*(.45+.75*n1(an*29.-T*.17+70.));
      vec3 g=vec3(.014,.020,.050)+vec3(.30,.46,.86)*ray*smoothstep(2.3,.25,d)*.50+vec3(.05,.08,.20)*smoothstep(1.5,.2,d);
      w=mix(w,g,f2); }
    if(f3>0.){ float k=smoothstep(B.w,D,y), m=fbm(vec2(p.x*.0019-T*.05,y*.0060)); vec3 e=mix(vec3(.022,.036,.092),vec3(.030,.150,.185),k*k);
      e+=vec3(.05,.24,.25)*smoothstep(.42,.86,m)*k*.9+vec3(.42,.52,.34)*exp(-pow((y-(D-.30*vh))/(.20*vh),2.))*exp(-pow((p.x/R.x-.5)*1.7,2.))*.16;
      w=mix(w,e,f3); }
    c+=w*a;
  }
  o=vec4(c,a);
}`;
const MAIN = HEAD + `in vec2 v; out vec4 o; uniform sampler2D S;
float pines(float x,float g,float s,float H,float seed){float c=0.;for(int k=0;k<3;k++){float fk=float(k),w=s*(1.+.31*fk),u=x/w+fk*.41,i=floor(u),q=h1(i*1.7+seed+fk*57.),f=(fract(u)-.5-(h1(i*3.1+seed)-.5)*.2)*w,h=H*(.40+.60*q*q),y=1.-g/h;
  if(y>-.02&&y<1.3){float t=fract(y*(5.+floor(q*4.))+.1),hw=min(h*.21,w*.36)*(.03+.97*min(y,1.))*(.46+.64*t); c=max(c,(1.-smoothstep(-.9,.9,abs(f)-hw))*smoothstep(-.01,.01,y));}}return c;}
void main(){
  vec4 c=texture(S,v); vec2 p=vec2(v.x,1.-v.y)*R; float y=p.y+Y, vh=min(V,min(1250.,(B.y-B.x)*1.25));
  float g=B.y-y;
  if(g<.68*vh&&g>-.36*vh){
    float s=clamp((P-(B.y-V))/V,-1.,1.), x=p.x, u=(1.-smoothstep(-.34*vh,.02*vh,-g))*c.a, pw=max(vh/1080.,.62);
    float mist=n2(vec2(x*.0024-T*.055,y*.006))*.7+.3*n2(vec2(x*.006+T*.04,y*.013));
    float r0=vh*(.40+.15*n1(x*.0019+3.)+.030*n1(x*.008)+s*.10), r1=vh*(.225+.10*n1(x*.0028+19.)+s*.05), r2=vh*(.055+.07*n1(x*.0022+47.));
    float m0=smoothstep(-.8,.8,r0-g), m1=smoothstep(-.8,.8,r1-g), m2=smoothstep(-.8,.8,r2-g);
    if(m1<1.&&g<r1+92.*pw)m1=max(m1,pines(x+31.,g-r1+5.,40.*pw,92.*pw,5.));
    if(m2<1.&&g<r2+205.*pw)m2=max(m2,pines(x,g-r2+9.,78.*pw,205.*pw,11.));
    vec3 fog=vec3(.070,.245,.285);
    c.rgb=mix(c.rgb,mix(vec3(.030,.120,.170),fog,smoothstep(0.,.26*vh,r0-g)*(.35+.65*mist)),m0*u);
    c.rgb=mix(c.rgb,mix(vec3(.014,.072,.108),fog*.86,smoothstep(-.03*vh,.20*vh,r1-g)*(.25+.75*mist)),m1*u);
    c.rgb=mix(c.rgb,mix(vec3(.007,.028,.052),vec3(.060,.030,.110),smoothstep(-.02*vh,.24*vh,r2-g)),m2*u);
  }
  c.rgb+=(h2(gl_FragCoord.xy+fract(T)*61.)-.5)/255.*1.6*max(c.a,step(.004,c.r+c.g+c.b));
  o=lit(vec4(max(c.rgb,0.),c.a));
}`;
const SPV = HEAD + `layout(location=0) in vec4 A; layout(location=1) in vec4 C; layout(location=2) in vec4 E; out vec2 u; out vec4 c; flat out vec4 e;
void main(){u=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vec2 q=u*A.zw; float s=sin(E.x),k=cos(E.x); q=vec2(q.x*k-q.y*s,q.x*s+q.y*k)+A.xy; c=C; e=E; gl_Position=vec4(q.x/R.x*2.-1.,1.-q.y/R.y*2.,0,1);}`;
const SPF = HEAD + `in vec2 u; in vec4 c; flat in vec4 e; out vec4 o;
void main(){
  float r=length(u); int k=int(e.y+.5);
  if(k==0){ float g=exp(-r*r*4.2)*.50*(1.-smoothstep(.7,1.,r)), b=exp(-r*r*170.); o=vec4((c.rgb*g+mix(c.rgb,vec3(1),.75)*b)*c.a,0); }
  else if(k==1){ float s=exp(-abs(u.x)*30.)*exp(-abs(u.y)*4.6)+exp(-abs(u.y)*30.)*exp(-abs(u.x)*4.6)+exp(-r*r*70.)+exp(-r*r*7.)*.10; o=vec4(c.rgb*s*c.a*(1.-smoothstep(.8,1.,r)),0); }
  else if(k==2){ float t=(1.-u.y)*.5, w=.86*pow(sin(3.1416*pow(clamp(t,0.,1.),.62)),.72), top=.965-.13*exp(-u.x*u.x*16.); float s=e.z, a=smoothstep(0.,s,w-abs(u.x))*smoothstep(0.,s*.5,top-t)*smoothstep(0.,s*.5,t);
    float vn=.05*sin(u.x*24./(.4+t))*t; vec3 q=mix(vec3(1.,.90,.90),c.rgb,smoothstep(.05,.75,t))*(.92+.18*t+vn)*e.w; a*=c.a; o=vec4(q*a,a); }
  else if(k==3){ float g=exp(-r*r*4.5)*(1.-smoothstep(.75,1.,r)); o=vec4(c.rgb*g*c.a,0); }
  else if(k==4){ vec2 p=vec2(gl_FragCoord.x/K,R.y-gl_FragCoord.y/K+Y); float t=u.x*.5+.5, m=sky((p-I.xy)/I.zw), b=exp(-u.y*u.y*mix(900.,130.,t*t))*pow(t,2.2)*step(t,.965);
    vec2 h=vec2((u.x-.93)*e.z,u.y); float s=exp(-dot(h,h)*46.)*1.5+exp(-abs(h.x)*26.)*exp(-abs(h.y)*4.)+exp(-abs(h.y)*26.)*exp(-abs(h.x)*4.); o=vec4((mix(c.rgb,vec3(1),t*t)*b+vec3(1)*s)*c.a*m,0); }
  else if(k==6){ vec2 q=u*vec2(1.12,1.); q.x=abs(q.x); float hd=length((q-vec2(0,.42))*vec2(1.,1.28))-.80; vec2 a=q-vec2(.60,-.18); a=vec2(a.x*.94+a.y*.34,a.y*.94-a.x*.34); float ear=max(abs(a.x)*2.15+ -(a.y+.62)*1.0,a.y-.45), in_=max(abs(a.x)*3.1-(a.y+.40)*1.0,a.y-.35);
    float m=1.-smoothstep(-.012,.012,min(hd,ear)), rm=smoothstep(-.09,.0,min(hd,ear))*smoothstep(.45,-.7,u.y); vec3 g=mix(vec3(.010,.022,.038),vec3(.085,.255,.270),rm*.75)+vec3(.20,.06,.11)*(1.-smoothstep(-.10,.04,in_)); m*=c.a*(1.-smoothstep(.50,.98,u.y)); o=vec4(g*m,m); }
  else { float op=c.a, x=u.x, L=op*.74*pow(1.-x*x,.72), y=u.y+.10*x*e.w, in_=smoothstep(0.,.07,L-abs(y)); vec2 q=vec2(x,y)-c.xy*vec2(.34,.20); float rr=length(q*vec2(1.,.95));
    vec3 g=mix(vec3(.98,.92,.42),vec3(.93,.52,.14),smoothstep(.10,.75,rr))*(.72+.28*smoothstep(-.4,.4,-y)); float sl=length(q*vec2(1./(.10+.26*c.z),1./.50)); g*=smoothstep(.82,1.,sl); g+=vec3(1)*exp(-dot(q-vec2(-.14,-.17),q-vec2(-.14,-.17))*190.)*.9;
    float gl=exp(-r*r*2.6)*.16*op*(1.-smoothstep(.75,1.,r)); o=vec4(g*in_+vec3(1.,.68,.25)*gl*(1.-in_),in_); }
  o=lit(o);
}`;
const GRV = HEAD + `layout(location=0) in vec4 A; layout(location=1) in vec4 C; out vec3 c;
void main(){
  float t=float(gl_VertexID>>1)/7., sd=float(gl_VertexID&1)*2.-1., x=A.x*(R.x+80.)-40., H=A.y;
  float wd=sin(x*.0042-T*1.15+C.x*.7)*.50+sin(x*.0125-T*1.9+C.x*5.)*.17+sin(T*2.6+C.x*40.)*.05+.14;
  float dx=x-M.x, base=D-Y+8., near=exp(-dx*dx/26000.)*M.z*smoothstep(base-H*2.4,base-H*.7,M.y);
  float b=C.y+wd*.40+(dx<0.?-1.:1.)*near*.95; float k=pow(t,1.75);
  vec2 p=vec2(x+H*b*k,base-H*t*(1.-.20*b*b*t)); p.x+=sd*A.z*pow(1.-t,.75);
  vec3 lo=mix(vec3(.016,.090,.105),vec3(.004,.018,.034),C.w), hi=mix(vec3(.170,.560,.500),vec3(.040,.190,.215),C.w);
  c=mix(lo,hi,pow(t,1.5)*(.55+.6*C.z))+vec3(.16,.22,.12)*near*t*.5+vec3(.10,.30,.24)*max(wd-.30,0.)*t*t;
  gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0,1);
}`;
const GRF = `#version 300 es
precision mediump float; in vec3 c; out vec4 o; void main(){o=vec4(c,1);}`;

const U = ["R", "Y", "T", "K", "D", "I", "B", "M", "S", "V", "P"];
const side = gl.getExtension("KHR_parallel_shader_compile");
function build(vs, fs) {
  const p = gl.createProgram(); p.ss = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); return s; });
  gl.linkProgram(p); return p;
}
async function ready(p) {
  for (let i = 0; side && i < 600 && !gl.isContextLost() && !gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR); i++) await new Promise(r => setTimeout(r, 16));
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(p.ss.map(s => gl.getShaderInfoLog(s)).join("\n") + gl.getProgramInfoLog(p));
  p.u = {}; U.forEach(n => p.u[n] = gl.getUniformLocation(p, n));
}
const pSoft = build(FULL, SOFT), pMain = build(FULL, MAIN), pSpr = build(SPV, SPF), pGr = build(GRV, GRF);
try { for (const p of [pSoft, pMain, pSpr, pGr]) await ready(p); } catch (e) { console.error("world:", e.message); return plain(); }

const MAXS = 900, sp = new Float32Array(MAXS * 12); let ns = 0;
const vaoE = gl.createVertexArray(), vaoS = gl.createVertexArray(), vaoG = gl.createVertexArray(), bufS = gl.createBuffer(), bufG = gl.createBuffer();
gl.bindVertexArray(vaoS); gl.bindBuffer(gl.ARRAY_BUFFER, bufS); gl.bufferData(gl.ARRAY_BUFFER, sp.byteLength, gl.DYNAMIC_DRAW);
for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i, 1); }
gl.bindVertexArray(vaoG); gl.bindBuffer(gl.ARRAY_BUFFER, bufG);
for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1); }
const tex = gl.createTexture(), fbo = gl.createFramebuffer();
function put(x, y, w, h, r, g, b, a, rot, kind, e1, e2) { if (ns >= MAXS) return; const o = ns++ * 12; sp[o] = x; sp[o + 1] = y; sp[o + 2] = w; sp[o + 3] = h; sp[o + 4] = r; sp[o + 5] = g; sp[o + 6] = b; sp[o + 7] = a; sp[o + 8] = rot; sp[o + 9] = kind; sp[o + 10] = e1; sp[o + 11] = e2; }

const LV = [{k: 1, gap: 0, few: 1.1}, {k: 1, gap: 40, few: 1.1}, {k: .75, gap: 50, few: .8}, {k: .5, gap: 66, few: .6}], HOLD = 5000;
const day = floor(Date.now() / 864e5), kept = () => { try { const [l, d] = (localStorage.getItem("night") || "0 0").split(" ").map(Number); return l ? max(0, l - (day > d ? 1 : 0)) : 0; } catch (e) { return 0; } };
let cam = 0, CH = 1, few = 1.1, slide = 1;
const thin = i => clamp((few - (i * .618034) % 1) * 40, 0, 1);

let W = 1, H = 1, K = 1, lw = 1, lh = 1, DH = 1, B = [1, 2, 3, 4], IMG = [0, 0, 1, 1], grassH = 300, nBack = 0, nFront = 0, level = 0, fixed = +(location.search.match(/[?&]night=(\d)/) || [, -1])[1], quiet = [];
const hero = $("#top"), bg = $("#heroBg"), pic = bg.querySelector("img"), reel = $("#reel"), foot = $("footer");
const parallax = () => fine && !still ? min(scrollY, H * 1.2) * .3 * slide : 0;
const edge = () => level > 0 && (scrollY - cam < H * .1 && cam > 0 || cam + CH - scrollY - H < H * .1 && cam + CH < DH - 1);
function aim() {
  if (!level) { cam = scrollY; return; }
  if (cam >= 0 && !edge()) return;
  const c = clamp(Math.round(scrollY - (CH - H) * (way < 0 ? .8 : .2)), 0, max(0, DH - CH)); if (c !== cam) { cam = c; cv.style.transform = `translateY(${cam}px)`; }
}
function layout() {
  const w = root.clientWidth, h = max(innerHeight, fine ? 0 : !level ? cv.offsetHeight : w === W ? H : 0), k = min(devicePixelRatio || 1, 1.5) * LV[level].k, tall = level ? Math.round(foot.getBoundingClientRect().bottom + scrollY) : root.scrollHeight;
  const top = s => { const r = $(s).getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY]; };
  B = [top("#top")[1], top("#who")[1], top("#look")[1], top("#gallery")[1]]; DH = tall;
  quiet = [...document.querySelectorAll("blockquote,.cite,.facts,.use,.traits,.refcap,.lede,footer span,footer b")].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top + scrollY, r.right, r.bottom + scrollY]; });
  const bw = bg.offsetWidth, bh = bg.offsetHeight, s = max(bw / 1738, bh / 1345) * 1.045, [ox, oy] = getComputedStyle(pic).objectPosition.split(" ").map(parseFloat);
  const iw = 1738 * s, ih = 1345 * s, cx = (bw - iw / 1.045) * ox / 100, cy = (bh - ih / 1.045) * oy / 100;
  IMG = [bw / 2 + (cx - bw / 2) * 1.045, bg.offsetTop + bh / 2 + (cy - bh / 2) * 1.045, iw, ih];
  const ch = level ? min(tall, Math.round(h * 1.7)) : h; if (w === W && h === H && k === K && ch === CH) return;
  const grow = w !== W || h !== H; W = w; H = h; K = k; CH = ch; cam = -1e9;
  cv.classList.toggle("trav", level > 0); cv.style.height = level ? CH + "px" : ""; if (!level) cv.style.transform = "";
  cv.width = Math.round(W * K); cv.height = Math.round(CH * K); lw = max(2, Math.round(W / 4)); lh = max(2, Math.round(CH / 4));
  gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, lw, lh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (grow) { seedGrass(); seedPetals(); seedFlies(); seedDust(); }
}
function seedGrass() {
  grassH = parseFloat(getComputedStyle(root).getPropertyValue("--grass")) || clamp(H * .30, 170, 330); nBack = floor(W / 4.6); nFront = floor(W / 6.5);
  const a = new Float32Array((nBack + nFront) * 8);
  for (let i = 0; i < nBack + nFront; i++) { const f = i >= nBack, n = f ? nFront : nBack, j = f ? i - nBack : i, o = i * 8, tuft = .72 + .28 * sin(j * .11) * sin(j * .037 + 2);
    a[o] = (j + rnd()) / n; a[o + 1] = grassH * (f ? .38 + rnd() * .42 : .56 + rnd() * .50) * tuft; a[o + 2] = (f ? 4.2 : 2.9) + rnd() * 2; a[o + 4] = rnd() * 6.3; a[o + 5] = (rnd() - .5) * .42; a[o + 6] = rnd(); a[o + 7] = f ? 1 : 0; }
  gl.bindBuffer(gl.ARRAY_BUFFER, bufG); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW);
}

let mx = -999, my = -999, hy = -999, ma = 0, mt = -1e9, mvx = 0, mvy = 0, stream = 0, sv = 0;
const hand = e => { const t = e.touches ? e.touches[0] : e; if (!t) return; const n = performance.now(); if (n - mt < 120) { mvx += (t.clientX - mx) * .5; mvy += (t.clientY - my) * .5; } mx = t.clientX; my = t.clientY; mt = n; };
if (!still) {
  addEventListener("pointermove", hand, {passive: true}); addEventListener("pointerdown", hand, {passive: true}); addEventListener("touchmove", hand, {passive: true});
  document.addEventListener("pointerleave", () => mt = -1e9);
  hero.addEventListener("click", e => { if (!e.target.closest("a,button")) shoot((e.clientX - IMG[0]) / IMG[2], (e.clientY + scrollY - IMG[1] - parallax()) / IMG[3], 1.25); });
}

const hillY = x => { const s = (a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }; let y = .235 + .035 * s(.02, .1); y += (.345 - y) * s(.1, .2); y += (.40 - y) * s(.2, .3); return y + (.47 - y) * s(.44, .56); };
const stars = []; for (let g = 0; stars.length < 84 && g < 4000; g++) { const x = rnd() * .69, y = .01 + rnd() * .42; if (y > hillY(x) - .03 || hypot(x - .622, (y - .112) * .774) < .085 || (x > .5 && y < .10)) continue; stars.push({x, y, s: rnd() < .22 ? 15 + rnd() * 13 : 5 + rnd() * 6, p: rnd() * 6.3, v: .7 + rnd() * 1.8, c: rnd()}); }
const shots = []; let nextShot = .35;
function shoot(x, y, big = 1) { if (shots.length > 5) shots.shift(); shots.push({x, y, t: 0, d: .85 + rnd() * .5, l: (.17 + rnd() * .12) * big, go: (.20 + rnd() * .14) * big, c: rnd()}); }

let flies = [];
function seedFlies() {
  const n = fine ? [30, 40, 16] : [14, 18, 9]; flies = [];
  n.forEach((c, z) => { for (let i = 0; i < c; i++) flies.push({z, hx: rnd(), hy: rnd(), x: 0, y: 0, vx: 0, vy: 0, on: 0, s: (.7 + rnd() * rnd() * 1.5), p: rnd() * 6.3, q: rnd() * 6.3, v: .5 + rnd() * .9, near: rnd()}); });
}
const shy = fine ? .16 : .45, calm = (x, y) => { let k = 1; for (const [l, t, r, b] of quiet) { const d = hypot(max(l - x, 0, x - r), max(t - y, 0, y - b)); if (d < 60) k = min(k, shy + d / 60 * (1 - shy)); } return k; };
const zone = z => z === 0 ? [IMG[1] + IMG[3] * .43, B[0] - 20] : z === 1 ? [B[0], B[1] - 40] : [max(B[3], DH - H * 1.1), DH - grassH * .35];

let petals = [];
function seedPetals() { petals = []; const n = fine ? floor(clamp(W / 30, 34, 90)) : 26; for (let i = 0; i < n; i++) { const d = i / n; petals.push({x: rnd() * W, y: rnd(), d, s: d > .93 ? 30 + rnd() * 16 : 8 + d * 13, r: rnd() * 6.3, vr: (rnd() - .5) * 1.5, f: rnd() * 6.3, vf: .8 + rnd() * 1.6, vx: 0, vy: 0, p: rnd() * 6.3, c: rnd()}); } }

let dust = [];
function seedDust() { dust = []; const n = fine ? floor(clamp(W / 6, 160, 420)) : 110; for (let i = 0; i < n; i++) dust.push({x: rnd(), y: rnd(), d: .15 + rnd() * rnd() * .95, p: rnd() * 6.3, v: .4 + rnd()}); }

const eye = {x: .78, open: 0, want: 0, t: .8, lx: 0, ly: 0, dil: .3, blink: 0, up: 0};
function eyes(dt, T) {
  eye.t -= dt;
  if (eye.t < 0) { if (eye.want) { eye.want = 0; eye.t = 2.2 + rnd() * 3; } else { const s = W > 900 ? [.13, .24, .36, .64, .76, .87] : [.22, .5, .78]; let x; do x = s[floor(rnd() * s.length)]; while (abs(x - eye.x) < .05); eye.x = x; eye.want = 1; eye.t = 4.5 + rnd() * 4; eye.blink = 1.4 + rnd() * 2; } }
  eye.blink -= dt; const shut = eye.blink < 0 && eye.blink > -.16; if (eye.blink < -.16) eye.blink = 1.8 + rnd() * 2.6;
  eye.open += ((eye.want && !shut ? 1 : 0) - eye.open) * (1 - exp(-dt * (shut ? 38 : eye.want ? 7 : 9)));
  eye.up += ((eye.want ? 1 : 0) - eye.up) * (1 - exp(-dt * 5));
  const z = clamp(W / 26, 46, 78), y = DH - cam - max(grassH * .44, 122) + (1 - eye.up) * z * 1.1, X = eye.x * W, act = ma > .05, dx = act ? mx - X : sin(T * .5) * 260, dy = act ? hy - y : -60, d = hypot(dx, dy) + 1, e = 1 - exp(-dt * 9);
  eye.lx += (dx / d * min(1, d / 160) - eye.lx) * e; eye.ly += (dy / d * min(1, d / 160) - eye.ly) * e; eye.dil += ((act && d < 280 ? 1 : .22) - eye.dil) * (1 - exp(-dt * 4));
  const headX = X + eye.lx * z * .07, headY = y + eye.ly * z * .05, s = z * .30, tilt = eye.lx * .07; if (eye.up > .02) put(headX, headY, z, z, 1, 1, 1, min(1, eye.up * 3), tilt, 6, 0, 0);
  if (eye.open > .02) for (const k of [-1, 1]) put(headX + k * z * .355 + eye.lx * z * .03, headY + z * .30 + k * tilt * z * .35, s, s, eye.lx, eye.ly, eye.dil, eye.open, k * .16 + tilt, 5, 0, k);
}

let T = 20 + rnd() * 40, last = 0, lastY = -1, way = 1, seen = 0;
const uni = p => { gl.useProgram(p); const u = p.u, par = parallax(); gl.uniform2f(u.R, W, CH); gl.uniform1f(u.Y, cam); gl.uniform1f(u.V, H); gl.uniform1f(u.P, scrollY); gl.uniform1f(u.T, T); gl.uniform1f(u.K, K); gl.uniform1f(u.D, DH); gl.uniform4f(u.I, IMG[0], IMG[1] + par, IMG[2], IMG[3]); gl.uniform4f(u.B, B[0], B[1], B[2], B[3]); gl.uniform3f(u.M, mx, hy, ma); };
function draw(dt) {
  aim(); hy = my + scrollY - cam; const Y = cam, on = (a, b, m = 60) => b > Y - m && a < Y + CH + m, ix = IMG[0], iy = IMG[1] + parallax() - Y, iw = IMG[2], ih = IMG[3];
  T += dt; ma += ((performance.now() - mt < 3500 ? 1 : 0) - ma) * (1 - exp(-dt * 3)); mvx *= exp(-dt * 6); mvy *= exp(-dt * 6);
  const s0 = stream; stream += ((reel ? reelX : 0) - stream) * (1 - exp(-dt * 9)); sv += ((stream - s0) / max(dt, .004) - sv) * .3;
  ns = 0;
  if (on(0, B[0])) {
    const fade = clamp(1 - scrollY / (B[0] * .8), 0, 1);
    for (const s of stars) { const x = ix + s.x * iw, y = iy + s.y * ih; if (x < -20 || x > W + 20 || y < -20 || y > CH) continue; const near = ma * exp(-((x - mx) ** 2 + (y - hy) ** 2) / 26000), tw = .5 + .5 * sin(T * s.v + s.p), a = (.12 + .88 * tw * tw * tw) * fade + near * .9, z = s.s * (.75 + .45 * tw + near * 1.1) * clamp(iw / 1700, .72, 1.5); put(x, y, z, z, s.c > .8 ? 1 : .82, s.c > .8 ? .74 : .92, 1, a, 0, 1, 0, 0); }
    if (!still) { nextShot -= dt; if (nextShot < 0) { nextShot = rnd() < .22 ? .18 : 1.5 + rnd() * 1.9; const lo = max(.02, -ix / iw + .04); shoot(lo + .14 + rnd() * max(.1, .60 - lo - .14), .01 + rnd() * .13); } }
  } else shots.length = 0;
  if (on(B[2], B[3])) for (let i = 0; i < dust.length; i++) {
    const d = dust[i], tn = thin(i); if (!tn) continue;
    const vh = min(H, 1250), h = B[3] - B[2] + vh * .3, yy = B[2] - vh * .15 + ((d.y + T * .0035 * d.v + .012 * sin(T * .3 + d.p)) % 1) * h - Y; if (yy < -10 || yy > CH + 10) continue;
    let x = ((d.x * W * 1.1 + T * (5 + 9 * d.d) - stream * d.d * .55 + sin(T * .4 * d.v + d.p) * 14) % (W * 1.1)); if (x < 0) x += W * 1.1; x -= W * .05; let y = yy;
    const dx = x - mx, dy = y - hy, r2 = dx * dx + dy * dy, f = ma * exp(-r2 / 15000) * 46, r = Math.sqrt(r2) + 1; x += dx / r * f; y += dy / r * f;
    const st = min(abs(sv) * d.d * .016, 26), z = 2.4 + d.d * d.d * 9, lit = .28 + .72 * (.5 + .5 * sin(T * d.v * .9 + d.p)) + min(abs(sv) / 2600, .5); put(x, y, z + st, z, .74, .86, 1, tn * lit * (.72 + .45 * d.d) * (d.d > .8 ? .55 : 1) * clamp((yy + Y - B[2] + 60) / 160, 0, 1) * clamp((B[3] + 60 - yy - Y) / 160, 0, 1), 0, 3, 0, 0);
  }
  const a = ns;
  if (on(DH - grassH * 1.4, DH) && !still) eyes(dt, T);
  const b = ns;
  if (on(B[1] - H * .2, B[2] + H * .2)) {
    const vh = min(H, 1250), t0 = B[1] - vh * .15, h = B[2] - B[1] + vh * .30, gust = .5 + .5 * sin(T * .35) * sin(T * .13 + 1);
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i], tn = thin(i); if (!tn) continue;
      const fall = 26 + 44 * p.d, wind = 22 + 60 * gust * (.4 + p.d); let y = t0 + p.y * h - Y; const dx = p.x - mx, dy = y - hy, f = ma * exp(-(dx * dx + dy * dy) / 24000);
      p.vx += f * (mvx * 5.5 + dx * 1.6) * dt * 9; p.vy += f * (mvy * 5.5 + dy * 1.6) * dt * 9; const dr = exp(-dt * 1.7); p.vx *= dr; p.vy *= dr;
      p.x += (wind + sin(T * .9 + p.p) * 26 + p.vx) * dt; p.y += (fall + sin(T * 1.3 + p.p * 2) * 12 + p.vy) * dt / h; p.r += (p.vr + p.vx * .012) * dt; p.f += (p.vf + abs(p.vx) * .010) * dt;
      if (p.y > 1) { p.y -= 1; p.x = rnd() * W * 1.1 - W * .1; } if (p.y < -.05) p.y += 1; if (p.x > W + 60) p.x -= W + 120; if (p.x < -60) p.x += W + 120;
      if (y < -60 || y > CH + 60) continue; const tilt = cos(p.f), big = p.d > .93, e = clamp(min((p.y * h) / (H * .22), (h - p.y * h) / (H * .22)), 0, 1);
      put(p.x, y, p.s * (.22 + .78 * abs(tilt)), p.s * 1.12, .98, .47 + p.c * .17, .67 + p.c * .12, tn * (big ? .42 : .72 + .28 * p.d) * e * calm(p.x, y + Y), p.r, 2, big ? .55 : .10, tilt < 0 ? .78 : .92 + .12 * p.d);
    }
  }
  for (let i = 0; i < flies.length; i++) {
    const p = flies[i], tn = thin(i); if (!tn) { p.on = 0; continue; }
    const [z0, z1] = zone(p.z); if (!on(z0, z1, 260)) { p.on = 0; continue; }
    if (!p.on) { p.x = p.hx * W; p.y = z0 + p.hy * (z1 - z0); p.on = 1; }
    const ang = T * p.v * .55 + p.p, tx = cos(ang) + .8 * cos(ang * .43 + p.q), ty = sin(ang * 1.21 + p.q) * .7; let ax = tx * 38, ay = ty * 38;
    const dx = mx - p.x, dy = hy + Y - p.y, d = hypot(dx, dy) + 1, r = 46 + 120 * p.near;
    if (ma > .02 && d < 520) { const g = ma * (1 - d / 560), k = (d - r) / d; ax += dx * k * 2.6 * g - dy / d * 150 * g * (p.q > 3.1 ? 1 : -1); ay += dy * k * 2.6 * g + dx / d * 150 * g * (p.q > 3.1 ? 1 : -1); }
    if (p.y < z0) ay += (z0 - p.y) * 1.5; if (p.y > z1) ay += (z1 - p.y) * 1.5; if (p.x < 0) ax += 60; if (p.x > W) ax -= 60;
    p.vx = (p.vx + ax * dt) * exp(-dt * 1.1); p.vy = (p.vy + ay * dt) * exp(-dt * 1.1); p.x += p.vx * dt; p.y += p.vy * dt;
    const y = p.y - Y; if (y < -60 || y > CH + 60) continue; const bl = .5 + .5 * sin(T * (1 + p.v) + p.p), s = 38 * p.s * (.85 + .3 * bl), a = tn * (.22 + .78 * bl * bl) * (p.z === 0 ? clamp((p.y - z0 + 30) / 90, 0, 1) : calm(p.x, p.y)); put(p.x, y, s, s, 1, .76 + .1 * p.near, .30 + .16 * p.near, a, 0, 0, 0, 0);
  }
  for (let i = shots.length; i--;) { const s = shots[i]; s.t += dt / s.d; if (s.t > 1) { shots.splice(i, 1); continue; } const e = 1 - (1 - s.t) ** 1.7, dx = -.618, dy = .786, q = s.go * iw * e, L = s.l * iw * min(1, s.t * 4) * .5, x = ix + s.x * iw + dx * q, y = iy + s.y * ih + dy * q, w = clamp(iw / 62, 18, 40); put(x - dx * L * .93, y - dy * L * .93, L, w, s.c > .66 ? 1 : .55, s.c > .66 ? .62 : .80, 1, sin(PI * min(1, s.t * 1.02)) ** .6, Math.atan2(dy, dx), 4, L / w, 0); }

  gl.disable(gl.BLEND); gl.bindVertexArray(vaoE); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, lw, lh); uni(pSoft); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); uni(pMain); gl.bindTexture(gl.TEXTURE_2D, tex); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  if (ns) { gl.bindBuffer(gl.ARRAY_BUFFER, bufS); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sp.subarray(0, ns * 12)); }
  const part = (from, to) => { if (to <= from) return; uni(pSpr); gl.bindVertexArray(vaoS); gl.bindBuffer(gl.ARRAY_BUFFER, bufS); for (let i = 0; i < 3; i++) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16 + from * 48); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, to - from); };
  const grass = (from, n) => { uni(pGr); gl.bindVertexArray(vaoG); gl.bindBuffer(gl.ARRAY_BUFFER, bufG); for (let i = 0; i < 2; i++) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16 + from * 32); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 16, n); };
  const g = on(DH - grassH * 1.1, DH, 0);
  part(0, a); if (g) grass(0, nBack); part(a, b); if (g) grass(nBack, nFront); part(b, ns);
}

let reelX = 0, dirty = true; if (reel) reel.addEventListener("scroll", () => reelX = reel.scrollLeft, {passive: true});
const box = $("#lbx");
let used = performance.now(), rr = 16.7, pt = 0, life = 0, asleep = false, beats = 0, nap = 0;
const next = ms => { if (ms > 2) { pt = 0; nap = setTimeout(() => { nap = 0; requestAnimationFrame(loop); }, ms); } else requestAnimationFrame(loop); };
let rolled = -1e9, n = 0, late = 0, sum = 0, since = 0, strikes = 0, awful = 0, best = 3, trial = 0, was = 0;
function took(ms, limit) {
  if (fixed >= 0 || seen < 30 || ms > 600 || !document.hasFocus()) return;
  const now = performance.now(); if (!since) since = now; n++; sum += ms; if (ms > limit) late++; awful = ms > limit * 2 ? awful + 1 : 0;
  if (awful < 4 && n < 20 && (n < 4 || now - since < 300)) return;
  const avg = sum / n, bad = late > n * .4; strikes = bad ? strikes + (awful > 3 ? 2 : 1) : 0; n = late = sum = since = awful = 0;
  if (trial && --trial === 0 && avg > was * .85) { best = level - 1; down(best); return; }
  if (strikes > 1 && level < best) { was = avg; trial = level ? 4 : 0; down(level + 1); }
}
function down(l) { level = l; strikes = seen = 0; try { localStorage.setItem("night", l + " " + day); } catch (e) {} layout(); }
function loop(t) {
  if (pt) { const d = clamp(t - pt, 2, 17); rr += (d - rr) * (d < rr ? .2 : .01); beats++; } pt = t;
  const front = document.hasFocus(), moved = scrollY !== lastY, gap = max(front ? 16.7 : 33.4, level && t - rolled < 160 ? HOLD : LV[level].gap, t - max(used, rolled) > 6000 ? 41.7 : 0); /* untouched for a while: 24 a second, that costs half */ if (front || moved) life = t;
  if (t - max(life, mt) > 180000) { asleep = true; return; }
  if (box && box.open) { last = t; next(120); return; }
  const dt = t - last, now = level ? edge() || slide > 0 : moved; if (!now && dt < (level ? gap - 8 : gap - rr * .8)) { next((level ? gap - 8 : gap - rr * .8) - dt - rr); return; }
  if (moved) way = scrollY - lastY; last = t; lastY = scrollY; seen++;
  if (level) {
    if (slide > 0) { slide = scrollY < 2 || scrollY > H * 1.2 ? 0 : max(0, slide - dt / 300); window.nightSlide = slide; bg.style.transform = slide ? `translate3d(0,${parallax()}px,0)` : ""; if (!slide) root.classList.add("calm"); }
    if (few > LV[level].few) few = max(LV[level].few, few - dt / 5000);
  }
  draw(min(dt, 60) / 1000);
  if (level) { const t0 = performance.now(); requestAnimationFrame(() => took(performance.now() - t0, 42)); next(slide > 0 ? 0 : min(gap, 90) - 6); }
  else { took(dt, max(22, gap * 1.3)); next(moved || beats < 60 ? 0 : gap - rr - 1); }
}
cv.addEventListener("webglcontextlost", plain);
level = fixed >= 0 ? min(fixed, 3) : still ? 0 : max(kept(), weak ? 1 : 0); few = LV[level].few;
document.body.prepend(cv); root.classList.add("world"); layout();
new ResizeObserver(() => { layout(); if (still) draw(0); }).observe(document.body); addEventListener("resize", () => { layout(); if (still) draw(0); });
if (still) { ma = 0; draw(0); addEventListener("scroll", () => requestAnimationFrame(() => draw(0)), {passive: true}); }
else {
  const wake = () => { used = performance.now(); if (!asleep) return; asleep = false; requestAnimationFrame(t => { life = last = t; pt = 0; loop(t); }); };
  ["focus", "pointermove", "pointerdown", "touchstart", "scroll"].forEach(n => addEventListener(n, wake, {passive: true}));
  addEventListener("scroll", () => { rolled = performance.now(); if (nap && (!level || edge())) { clearTimeout(nap); nap = 0; requestAnimationFrame(loop); } }, {passive: true});
  requestAnimationFrame(t => { life = last = t; loop(t); });
}
})();
