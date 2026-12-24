(async () => {
const frag = `#version 300 es
precision highp float; out vec4 o; uniform vec2 R, W; uniform float K, T, Y; uniform vec3 M, C;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(.8,.6,-.6,.8)*p*2.05+11.3;a*=.5;}return s;}
const vec3 INK[4]=vec3[4](vec3(1.,.373,.635),vec3(1.,.80,.235),vec3(.655,.545,.98),vec3(.31,.89,.757));
vec3 lay(vec3 c,vec3 ink,float a){return mix(c,mix(ink,vec3(1),.10)*mix(vec3(1),c,.25),a);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y*K-gl_FragCoord.y)/K; float big=max(R.x,R.y); vec2 s=p/R, q=vec2(p.x,p.y+Y*.22)/big;
  vec3 c=mix(mix(vec3(1.,.955,.975),vec3(1.,.968,.905),smoothstep(0.,.55,(s.x+s.y)*.5)),vec3(.962,.940,1.),smoothstep(.55,1.,(s.x+s.y)*.5));
  vec2 w=vec2(fbm(q*2.3+vec2(T*.013,0.)),fbm(q*2.3+vec2(4.7,-T*.011))); vec2 z=q*1.5+(w-.5)*1.15;
  float grain=h2(floor(p*.75))*.5+n2(p*.33)*.5;
  vec2 at[4]=vec2[4](vec2(.08,.22),vec2(.93,.25),vec2(.38,1.02),vec2(.92,.96));
  for(int i=0;i<4;i++){ float fi=float(i); vec2 d=(s-at[i]-.05*vec2(sin(T*.06+fi*2.),cos(T*.05+fi*1.7)))*vec2(R.x/R.y>1.?1.25:.85,1.); float f=fbm(z+fi*7.7+vec2(T*.010*(fi-1.5),T*.008))+.66*exp(-dot(d,d)*4.2)-.46;
    float a=smoothstep(.17,.66,f), rim=exp(-pow((f-.190)/.011,2.))+.7*exp(-pow((f-.345)/.008,2.))*step(.0,f);
    c=lay(c,INK[i],clamp(a*.60+smoothstep(.170,.195,f)*.10+rim*.20,0.,.75)*(.95+.10*(grain-.5))); }
  for(int i=0;i<3;i++){ float fi=float(i), len=19.+fi*5., t=T/len+fi*.37+.18, n=floor(t), u=fract(t), r=h2(vec2(n,fi+3.)), r2=h2(vec2(n+9.,fi)); float dir=r2<.5?-1.:1.;
    float x=(dir>0.?p.x:R.x-p.x)/R.x, head=smoothstep(0.,.24,u)*1.25-.1, wide=(38.+46.*r)*clamp(R.y/1080.,.7,1.4); float y=R.y*(.10+.80*r)+R.y*.10*sin(x*(3.+2.*r2)+r*6.)+(x-.5)*R.y*.22*(r2-.5)*2.;
    float v=(p.y-y)/wide, br=n2(vec2(x*7.+n*3.,v*9.+fi*20.))*.65+n2(vec2(x*28.,v*26.))*.35; float body=smoothstep(1.,.80,abs(v)+.24*(br-.5)), dry=mix(1.,smoothstep(.30,.62,br),smoothstep(.10,.95,x/max(head,.01)));
    float a=body*dry*smoothstep(head,head-.02-.04*br,x)*smoothstep(-.02,.02,x)*(1.-smoothstep(.62,1.,u)); vec3 ink=INK[int(mod(n+fi*2.,4.))]; c=lay(c,ink,a*.44*(.86+.28*br)); c=lay(c,ink*.85,smoothstep(.10,.0,abs(abs(v)-.90))*a*.22); }
  if(C.z<9.){ vec2 d=p-C.xy; float an=atan(d.y,d.x), rr=length(d), g=(1.-exp(-C.z*1.7))*(118.+34.*n2(vec2(an*1.6+C.x,3.))+20.*n2(vec2(an*5.,C.y))); float in_=smoothstep(g,g-10.,rr), rim=exp(-pow((rr-g+5.)/5.,2.)); float a=(in_*.42*(.7+.5*fbm(d*.018+C.xy))+rim*.32)*(1.-smoothstep(4.,9.,C.z)); c=lay(c,INK[int(mod(floor(C.x*.013+C.y*.021),4.))],a); }
  c*=1.-.016*(grain-.5); c=mix(c,vec3(1.,.990,.992),.40);
  vec2 g=vec2(p.x,p.y+Y*.22+T*9.)/132., id=floor(g); float r=h2(id+2.); vec2 e=abs(fract(g)-.25-.5*vec2(h2(id+5.),h2(id+8.)))*132.; float tw=.35+.65*pow(.5+.5*sin(T*(.8+r)+r*40.),2.); float sz=(5.+5.*h2(id+1.));
  float st=smoothstep(1.,.80,pow(e.x/sz,.55)+pow(e.y/sz,.55))*step(.42,r); c=mix(c,INK[int(r*37.)%3]*.95,st*tw*.85);
  c+=(h2(gl_FragCoord.xy+fract(T)*61.)-.5)/255.; o=vec4(clamp(c,0.,1.),1.);
}`;
const root = document.documentElement, big = document.getElementById("big");
if (big) new MutationObserver(() => root.classList.toggle("alive-off", big.open)).observe(big, {attributeFilter: ["open"]});
const find = (sel, name) => document.querySelector(sel)?.getAnimations().find(a => a.animationName === name), tick = find(".ticker div", "tick"), shine = find("h1 em", "shine");
const spots = document.querySelector(".sky canvas")?.getContext("2d");
const PASS = 5, EVERY = 20; let at = 0;
const along = S => { if (window.pulse) return; const d = Math.min(.1, Math.max(0, S.t - at)); at = S.t; if (tick) tick.currentTime = (tick.currentTime + d * 1000) % tick.effect.getTiming().duration;
  if (shine) { const u = Math.min(1, (S.t % EVERY) / PASS), v = u * u * (3 - 2 * u) * shine.effect.getTiming().duration * .999; if (Math.abs(v - shine.currentTime) > .5) shine.currentTime = v; } };
window.SCENE = await ALIVE({frag, nap: "rest", fps: 30, beat: true, setup: () => { if (!window.pulse) { tick?.pause(); shine?.pause(); } if (spots) spots.fillRect = () => {}; }, extra: (gl, S) => along(S), gone: () => { if (!window.pulse) { tick?.play(); shine?.play(); } if (spots) delete spots.fillRect; }, pixels: 1.7e6, uniforms: {Y: S => S.y}});
})();
