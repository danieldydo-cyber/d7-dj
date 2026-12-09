// Cosmos Bandit D7 · v2.3.0 Pro 3D club visuals
// 77 generators (11 families × 7 variants), 3D raymarch + orbit camera, FFT bands, crossfade, HiDPI.
export const VIS_FAMILIES = [
  { id: 'psy',    name: 'Psychedelic 3D' },
  { id: 'halo',   name: 'Star Halo' },
  { id: 'rocket', name: 'Launch Plume' },
  { id: 'galaxy', name: 'Galaxy' },
  { id: 'nebula', name: 'Nebula' },
  { id: 'deck',   name: 'Orbital Deck 3D' },
  { id: 'warp',   name: 'Starfield Warp' },
  { id: 'portal', name: 'Mandala Portal' },
  { id: 'planet', name: 'Planet Holo 3D' },
  { id: 'rings',  name: 'Orbital Rings' },
  { id: 'aurora', name: 'Aurora Dragon' }
];
export const VIS_VARIANTS = ['Core', 'Pulse', 'Wide', 'Tight', 'Flare', 'Drift', 'DragonMoon'];
export const PALETTES = [
  { id: 'neon',   name: 'Neon Cyber',  a: [0.08, 0.95, 1.00], b: [1.00, 0.16, 0.85] },
  { id: 'dragon', name: 'DragonMoon',  a: [0.18, 0.88, 1.00], b: [0.55, 0.22, 1.00] },
  { id: 'space',  name: 'Deep Space',  a: [0.18, 0.32, 0.95], b: [0.06, 0.10, 0.28] },
  { id: 'mars',   name: 'Mars Red',    a: [1.00, 0.34, 0.10], b: [0.95, 0.55, 0.12] },
  { id: 'acid',   name: 'Alien Acid',  a: [0.30, 1.00, 0.18], b: [0.85, 0.15, 1.00] }
];

export const VIS_GENS = [];
VIS_FAMILIES.forEach((f, fi) => {
  VIS_VARIANTS.forEach((v, vi) => {
    VIS_GENS.push({
      id: fi * 7 + vi, family: fi, familyId: f.id, familyName: f.name,
      variant: vi, variantName: v, agent: vi, name: f.name + ' · ' + v
    });
  });
});

export function gensForAgent(agentIndex) {
  return VIS_GENS.filter(g => g.variant === ((agentIndex % 7) + 7) % 7);
}
export function paletteById(id) {
  return PALETTES.find(p => p.id === id) || PALETTES[0];
}

const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

const HEAD = [
  'precision mediump float;',
  'uniform vec2 R;uniform float T,K,V,BA,MI,HI,GLOW,SYM,ORB,CAM,FLASH;',
  'uniform vec3 C;',
  'uniform float B[8];',
  'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
  'float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
  'return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}',
  'float fbm(vec2 p){float a=0.,w=0.5;for(int i=0;i<5;i++){a+=w*n2(p);p=p*2.03+vec2(1.7,9.2);w*=0.55;}return a;}',
  'vec2 kale(vec2 uv){if(SYM<0.5)return uv;float a=atan(uv.y,uv.x),r=length(uv);float ta=3.14159/6.;a=mod(a,ta*2.);a=abs(a-ta);return vec2(cos(a),sin(a))*r;}',
  'mat2 rm(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}',
  'vec3 pal(float t,vec3 c){return c*.42+.58*c*vec3(.5+.5*sin(t+c.r*2.),.5+.5*sin(t+2.+c.g*2.),.5+.5*sin(t+4.+c.b*2.));}',
  'vec3 light(vec3 n,vec3 rd,vec3 col,vec3 lp){vec3 l=normalize(lp);float diff=pow(max(0.,dot(n,l)),1.2);float sp=pow(max(0.,dot(reflect(-l,n),-rd)),40.)*GLOW*1.25;',
  'float rim=pow(1.-max(0.,dot(n,-rd)),2.6);float ao=.08+.90*diff;return col*ao+vec3(1.08,1.0,.94)*sp*.9+col*rim*(.32+HI*.4+GLOW*.15);}'
].join('\n');

function fs(body) {
  return HEAD + '\nvoid main(){\nvec2 uv=(gl_FragCoord.xy-.5*R)/R.y;\n' + body + '\n}';
}

const SHADERS = [
  fs([
    'uv=kale(uv);',
    'vec3 ro=vec3(sin(ORB)*CAM,0.15,cos(ORB)*CAM);',
    'vec3 rd=normalize(vec3(uv,1.6)); rd.xz=rm(-ORB)*rd.xz;',
    'vec3 col=vec3(0.01,0.012,0.05);',
    'float acc=0.; vec3 p;',
    'for(int i=0;i<24;i++){',
    ' float fi=float(i)/24.;',
    ' p=ro+rd*fi*2.8;',
    ' float d=fbm(p.xy*1.6+p.z*.8+T*(.25+.1*V))+BA*.4+K*.25;',
    ' acc+=max(0.,d-.45)*(.04+.02*MI);',
    '}',
    'col+=pal(acc*4.+T*.2+V,C)*acc*2.2;',
    'col+=C*K*.3*(1.-smoothstep(0.,1.2,length(uv)));',
    'col+=vec3(1.,.8,1.)*HI*hash(gl_FragCoord.xy+T)*0.35;',
    'gl_FragColor=vec4(pow(max(col,0.),vec3(.9)),1.);'
  ].join('\n')),
  fs([
    'uv=kale(uv); float r=length(uv); float a=atan(uv.y,uv.x)+ORB*.2;',
    'float core=1.2/(r*16.*(1.15-.25*V)+.12);',
    'core*=1.+BA*.6+K*.8;',
    'float rays=pow(max(0.,cos(a*8.+T*(.3+.15*V))), 10.+V*3.);',
    'float spike=pow(max(0.,cos(a*2.)), 32.);',
    'float star=0.;',
    'for(int i=0;i<24;i++){float fi=float(i); vec2 id=vec2(hash(vec2(fi,1.7)),hash(vec2(fi,3.1)));',
    ' vec2 sp=(id*2.-1.)*vec2(1.8,1.); star+=smoothstep(.025,.0,length(uv-sp))*(.5+.5*hash(vec2(fi,T)));}',
    'vec3 col=C*(core*(1.1+B[6])+rays*(.3+MI*.5)+spike*(.18+K)+star*(.6+HI));',
    'col+=vec3(.7,.85,1.)*core*.45*GLOW;',
    'col+=C*FLASH*K*.35;',
    'col*=1.-.3*dot(uv,uv);',
    'gl_FragColor=vec4(pow(max(col,0.),vec3(.82)),1.);'
  ].join('\n')),
  fs([
    'uv=kale(uv);',
    'vec3 ro=vec3(sin(ORB*.5)*0.3, -0.9, 2.2+cos(ORB*.5)*0.2);',
    'vec3 rd=normalize(vec3(uv,1.5));',
    'vec3 col=vec3(0.015,0.02,0.06);',
    'for(int i=0;i<28;i++){',
    ' float fi=float(i); float z=fi/28.;',
    ' vec3 p=ro+rd*z*3.2;',
    ' float rad=0.08+z*0.22*(1.+BA*.4+K*.5);',
    ' float n=fbm(p.xz*3.+T*1.6);',
    ' float plume=smoothstep(rad,0.,length(p.xy)+n*.08-z*.05);',
    ' vec3 flame=mix(vec3(1.,.45,.08), C, z);',
    ' col+=flame*plume*(.12+.1*K)*(1.2-z);',
    '}',
    'float shock=abs(sin(length(uv)*8.-T*3.-K*4.));',
    'col+=C*(1.-smoothstep(0.,.15,shock))*(.12+K*.4+BA*.2);',
    'for(int i=0;i<10;i++){float fi=float(i); float x=(hash(vec2(fi,2.))-.5)*1.6; float y=fract(hash(vec2(fi,9.))+T*.3)-.2;',
    ' col+=C*smoothstep(.07,0.,length(uv-vec2(x,y*1.8)))*(.3+HI);}',
    'col+=vec3(1.,.7,.3)*K*.25;',
    'gl_FragColor=vec4(pow(max(col,0.),vec3(.9)),1.);'
  ].join('\n')),
  fs([
    'uv=kale(uv);',
    'float ang=T*(.06+.03*V)+ORB; mat2 rot=rm(ang);',
    'vec2 p=rot*(uv/(1.+.15*CAM));',
    'p.y*=1.25;',
    'float r=length(p); float a=atan(p.y,p.x);',
    'float arms=sin(a*3.-log(r+.08)*7.+T*(.2+.1*V));',
    'float dens=smoothstep(1.15,0.,r)*(.35+.65*max(0.,arms));',
    'dens*=.7+BA*.4+MI*.3;',
    'float dust=n2(p*4.+T*.05)*n2(p*8.);',
    'vec3 col=C*dens*(.7+dust+K*.35);',
    'col+=vec3(.95,.88,1.)*smoothstep(.14,0.,r)*(1.1+K+BA);',
    'float stars=step(.993,hash(floor(gl_FragCoord.xy*.45)))*(.5+HI);',
    'col+=stars*(C*.4+vec3(.8,.9,1.));',
    'gl_FragColor=vec4(pow(max(col,0.),vec3(.9)),1.);'
  ].join('\n')),
  fs([
    'uv=kale(uv);',
    'vec2 p=uv*(1.5+.4*V)+vec2(T*.04+ORB*.1,-T*.02);',
    'float f=fbm(p); float g=n2(p*3.+f+T*.1);',
    'vec3 col=mix(C*.12, pal(f*3.+V,C), f);',
    'col=mix(col, C*vec3(.6,.8,1.), g*MI);',
    'col*=.4+f+BA*.4+K*.25;',
    'col+=C*GLOW*.15*smoothstep(.9,.15,length(uv));',
    'col+=vec3(1.)*HI*step(.996,hash(floor(gl_FragCoord.xy*.3)))*.6;',
    'gl_FragColor=vec4(pow(max(col,0.),vec3(.9)),1.);'
  ].join('\n')),
  fs([
    'uv=kale(uv);',
    'vec3 ro=vec3(sin(ORB)*CAM, 0.55+sin(ORB*.7)*.15, cos(ORB)*CAM);',
    'vec3 ta=vec3(0.,0.05,0.);',
    'vec3 ww=normalize(ta-ro), uu=normalize(cross(vec3(0.,1.,0.),ww)), vv=cross(ww,uu);',
    'vec3 rd=normalize(uu*uv.x+vv*uv.y+ww*1.5);',
    'float t=0.; vec3 p; int hit=0; vec3 n=vec3(0.,1.,0.); float id=0.;',
    'for(int i=0;i<56;i++){',
    ' p=ro+rd*t;',
    ' float d1=length(vec2(length(p.xz)-0.9,p.y))-0.045;',
    ' float d2=length(vec2(length(p.xz)-0.62,p.y-0.02))-0.03;',
    ' float d3=length(vec2(length(p.xz)-1.18,p.y+0.04))-0.025;',
    ' float core=length(p)-0.22;',
    ' float deck=max(abs(p.y+0.18)-0.02, length(p.xz)-0.5);',
    ' float d=min(min(d1,d2),min(min(d3,core),deck));',
    ' id=d==core?1.:(d==deck?2.:0.);',
    ' if(d<0.002){hit=1;break;} if(t>8.)break; t+=d;',
    '}',
    'vec3 col=vec3(0.01,0.015,0.05);',
    'float star=step(.995,hash(floor(gl_FragCoord.xy*.4)))*(.5+HI); col+=star*vec3(.8,.9,1.);',
    'if(hit==1){',
    ' vec3 e=vec3(0.004,0.,0.);',
    ' float sd=length(vec2(length(p.xz)-0.9,p.y))-0.045;',
    ' n=normalize(vec3(',
    '  (length(vec2(length((p+e).xz)-0.9,(p+e).y))-0.045)-sd,',
    '  (length(vec2(length((p+e.yxy).xz)-0.9,(p+e.yxy).y))-0.045)-sd,',
    '  (length(vec2(length((p+e.yyx).xz)-0.9,(p+e.yyx).y))-0.045)-sd));',
    ' if(id>0.5&&id<1.5) n=normalize(p);',
    ' vec3 albedo=id>1.5?C*vec3(.3,.6,1.):(id>0.5?pal(T+BA,C):C);',
    ' col=light(n,rd,albedo,vec3(.6,1.2,.4));',
    ' col+=C*(BA+K)*.35*max(0.,n.y);',
    ' if(id<0.5){float grid=abs(fract(atan(p.z,p.x)/3.1416*10.)-.5); col+=C*smoothstep(.08,0.,grid)*(.2+MI);}',
    '}',
    'col+=C*FLASH*K*.3;',
    'col*=1.-.2*dot(uv,uv);',
    'gl_FragColor=vec4(pow(max(col,0.),vec3(.88)),1.);'
  ].join('\n')),
  fs([
    'uv=kale(uv);',
    'vec3 col=vec3(0.02,0.015,0.04);',
    'vec2 wuv=uv; wuv=rm(ORB*.15)*wuv;',
    'for(int i=0;i<40;i++){',
    ' float fi=float(i);',
    ' vec2 id=vec2(hash(vec2(fi,1.3)),hash(vec2(fi,8.1)));',
    ' float z=fract(id.x+T*(.35+.4*V+BA*.2));',
    ' vec2 pos=(id*2.-1.)*1.6; pos/=max(0.08,z);',
    ' float streak=smoothstep(.04,0.,abs(wuv.x-pos.x))*smoothstep(.3,0.,abs(wuv.y-pos.y))*z;',
    ' col+=mix(C,vec3(1.,.6,.3),id.y)*streak*(.5+HI+K*.3);',
    '}',
    'float tunnel=1./(length(wuv)+.12);',
    'col+=C*tunnel*.12*(.6+BA+K);',
    'float dust=fbm(wuv*2.+T*.3);',
    'col+=vec3(.8,.25,.08)*dust*.15;',
    'col+=C*FLASH*K*.25;',
    'gl_FragColor=vec4(pow(max(col,0.),vec3(.9)),1.);'
  ].join('\n')),
  fs([
    'uv=kale(uv);',
    'float segs=6.+floor(V);',
    'float a=atan(uv.y,uv.x), r=length(uv);',
    'float ta=3.14159/segs; float aa=mod(a+T*.1+ORB*.2, ta*2.); aa=abs(aa-ta);',
    'vec2 p=vec2(cos(aa),sin(aa))*r*(2.1+.3*V);',
    'float z=fbm(p*1.4)+sin(r*14.-T*(1.+.3*V)+V+BA)*0.35;',
    'float rings=abs(sin(r*18.-T*1.2-K*2.));',
    'vec3 col=pal(z*2.+V,C)*(.45+MI+K*.3);',
    'col+=C*smoothstep(.2,0.,rings)*(.25+BA);',
    'float portal=smoothstep(.45,.1,r)*smoothstep(0.0,.18,r);',
    'col+=vec3(.9,.7,1.)*portal*(.3+GLOW*.3+K*.4);',
    'col*=smoothstep(1.35,.05,r);',
    'col+=HI*step(.996,hash(floor(gl_FragCoord.xy*.5)))*C;',
    'gl_FragColor=vec4(pow(max(col,0.),vec3(.9)),1.);'
  ].join('\n')),
  fs([
    'uv=kale(uv);',
    'float ang=T*(.12+.05*V)+ORB; mat2 rot=rm(ang);',
    'vec3 col=vec3(.012,.016,.05);',
    'float star=step(.996,hash(floor(gl_FragCoord.xy*.32)))*(.45+.55*HI);',
    'col+=star*(C*.4+vec3(.75,.9,1.));',
    'vec2 q=rot*(uv/(1.+K*.1)); float rad=.40+.05*V; float r=length(q);',
    'if(r<rad){',
    ' float zz=sqrt(max(0.,rad*rad-r*r)); vec3 n=vec3(q/rad,zz/rad);',
    ' vec3 rd=vec3(0.,0.,-1.);',
    ' vec3 alb=C*(.35+.25*n2(n.xy*4.)+.2*BA);',
    ' col=light(n,rd,alb,vec3(.45,.8,.9));',
    ' float atmo=pow(1.-n.z,2.2);',
    ' col+=C*atmo*(.35+K*.25+MI*.2);',
    '}else{',
    ' float ring=smoothstep(.02,0.,abs(r-rad*1.28-.05*sin(atan(q.y,q.x)*7.+T)))*(.3+B[3]+K*.25);',
    ' col+=ring*C*GLOW;',
    '}',
    'col+=C*FLASH*K*.28*(1.-smoothstep(0.,1.2,length(uv)));',
    'float sl=.78+.22*sin(gl_FragCoord.y*1.5+T*8.); col*=sl;',
    'gl_FragColor=vec4(pow(max(col,0.),vec3(.88)),1.);'
  ].join('\n')),
  fs([
    'uv=kale(uv);',
    'vec3 ro=vec3(sin(ORB)*CAM*.9, .4, cos(ORB)*CAM*.9);',
    'vec3 rd=normalize(vec3(uv,1.55)); rd.xz=rm(-ORB)*rd.xz;',
    'vec3 col=vec3(0.01,0.02,0.06);',
    'float t=0.;',
    'for(int i=0;i<40;i++){',
    ' vec3 p=ro+rd*t;',
    ' float d=length(vec2(length(p.xz)-0.8,p.y))-0.05;',
    ' d=min(d,length(vec2(length(p.xz)-1.15,p.y+.08))-0.03);',
    ' d=min(d,length(p)-0.16);',
    ' if(d<0.003){',
    '  vec3 n=normalize(p);',
    '  col=light(n,rd,C*(.7+BA*.4),vec3(.5,1.,.3));',
    '  break;',
    ' }',
    ' if(t>7.)break; t+=d;',
    '}',
    'float sh=abs(sin(length(uv)*9.-T*2.5-K*6.));',
    'col+=C*(1.-smoothstep(0.,.18,sh))*(.15+K*.5+BA*.25);',
    'col+=C*FLASH*K*.35;',
    'col+=HI*step(.995,hash(floor(gl_FragCoord.xy*.38)))*vec3(.8,.9,1.);',
    'gl_FragColor=vec4(pow(max(col,0.),vec3(.9)),1.);'
  ].join('\n')),
  fs([
    'uv=kale(uv); vec2 p=uv; p.y+=.12;',
    'float w=0.;',
    'for(int i=0;i<5;i++){',
    ' float fi=float(i);',
    ' float y=p.y+sin(p.x*(2.+fi)+T*(.45+.12*V)+fi+ORB*.3)*(.16+.05*V+BA*.08);',
    ' w+=exp(-y*y*(16.-V*2.))*(.4+.2*sin(p.x*6.+T+fi+MI));',
    '}',
    'w+=fbm(vec2(p.x*3.,T*.2))*.22;',
    'vec3 col=mix(vec3(.02,.03,.08), pal(p.x+T*.1+V,C), clamp(w,0.,1.));',
    'col+=C*w*(.5+B[4]+K);',
    'float moon=smoothstep(.13,0.,length(uv-vec2(.42+sin(ORB)*.05,.26)));',
    'col+=(C*.4+vec3(.7,.9,1.))*moon*(1.+K*.3+GLOW*.2);',
    'col+=HI*step(.996,hash(floor(gl_FragCoord.xy*.35)))*1.1;',
    'col+=C*FLASH*K*.2;',
    'gl_FragColor=vec4(pow(max(col,0.),vec3(.9)),1.);'
  ].join('\n'))
];

const FALLBACK_FS = fs([
  'float z=sin(uv.x*6.+T)+sin(uv.y*6.-T)+BA;',
  'vec3 col=pal(z+V,C)*(0.5+K);',
  'gl_FragColor=vec4(pow(max(col,0.),vec3(.9)),1.);'
].join('\n'));

const COMP_FS = ['precision mediump float;','uniform vec2 R;','uniform float Fade,Glow,Flash,K;','uniform sampler2D TexA,TexB;','void main(){','vec2 uv=gl_FragCoord.xy/R;','vec3 a=texture2D(TexA,uv).rgb;','vec3 b=texture2D(TexB,uv).rgb;','vec3 col=mix(a,b,clamp(Fade,0.,1.));','vec3 acc=col;','vec2 px=1.5/R;','acc+=texture2D(TexA,uv+vec2(px.x,0.)).rgb* (1.-Fade);','acc+=texture2D(TexA,uv-vec2(px.x,0.)).rgb* (1.-Fade);','acc+=texture2D(TexB,uv+vec2(0.,px.y)).rgb* Fade;','acc+=texture2D(TexB,uv-vec2(0.,px.y)).rgb* Fade;','acc+=texture2D(TexB,uv+px).rgb*Fade;','acc+=texture2D(TexA,uv-px).rgb*(1.-Fade);','acc/=7.;','col+= (acc-col)*Glow*1.1;','col+=col*Flash*K*0.35;','gl_FragColor=vec4(col,1.);','}'].join('\n');

const OVERLAY_FS = [
  'precision mediump float;',
  'uniform vec2 R;uniform float K,BA,MI,HI,GLOW,FLASH;',
  'uniform vec3 C;uniform float B[8];',
  'void main(){',
  'vec2 uv=gl_FragCoord.xy/R;',
  'vec2 p=(gl_FragCoord.xy-.5*R)/R.y;',
  'float bars=0.;',
  'for(int i=0;i<8;i++){',
  ' float x=(float(i)+0.08)/8.;',
  ' float w=0.10;',
  ' float h=B[i]*0.16*(0.65+K*0.55+BA*0.25);',
  ' float inx=step(x,uv.x)*step(uv.x,x+w);',
  ' bars+=inx*step(uv.y,h)*smoothstep(0.0,0.025,h-uv.y);',
  '}',
  'float rad=0.78+0.07*BA+0.04*K;',
  'float ring=smoothstep(0.022,0.0,abs(length(p)-rad))*(0.22+K*0.55+BA*0.28);',
  'float vig=0.18*pow(smoothstep(0.35,1.2,length(p)),1.4);',
  'vec3 col=C*bars*(0.55+GLOW*0.6)+C*ring;',
  'col+=C*FLASH*K*0.10;',
  'float a=clamp(bars*0.9+ring+FLASH*K*0.08,0.,0.92);',
  'gl_FragColor=vec4(col,a);',
  '}'
].join('\n');

const UNIFORMS = ['R','T','K','V','C','B','BA','MI','HI','GLOW','SYM','ORB','CAM','FLASH'];

export class Holovis {
  constructor(canvas, getAnalyser, getTint) {
    this.c = canvas;
    this.ga = getAnalyser;
    this.gt = getTint;
    this.bands = new Float32Array(8);
    this.bass = 0; this.mid = 0; this.high = 0;
    this.kick = 0;
    this.t0 = performance.now();
    this._lastT = this.t0;
    this.ok = false;
    this.running = true;
    this.genId = 5 * 7; // Orbital Deck 3D · Core — pro 3D default
    this.prevId = this.genId;
    this.fade = 1;
    this.fadeSec = 0.48;
    this.auto = false;
    this.autoEvery = 1;
    this.locked = false;
    this._lastBar = -1;
    this.magicK = 1;
    this.magicT = 1;
    this.glow = 0.72;
    this.camEase = 2.15;
    this.orbVel = 0;
    this.speed = 1;
    this.sym = false;
    this.flash = true;
    this.orbit = true;
    this.orbitSpeed = 0.22;
    this.orb = 0.8;
    this.camDist = 2.15;
    this.pal = 'dragon';
    this.progs = [];
    this.comp = null;
    this.fbo = null;
    try { this.initGL(); } catch (e) { console.warn('Holo7 WebGL off, 2D fallback:', e && e.message); this.ok = false; this.gl = null; }
    if (!this.ok) this.g2 = canvas.getContext('2d');
    this.loop = this.loop.bind(this);
    this.ensureSize(true);
    this.drawFrame(0);
    requestAnimationFrame(this.loop);
  }
  get gen() { return VIS_GENS[this.genId] || VIS_GENS[0]; }
  get prev() { return VIS_GENS[this.prevId] || this.gen; }
  setPalette(id) { if (PALETTES.some(p => p.id === id)) this.pal = id; }
  setGen(id, instant) {
    const n = VIS_GENS.length;
    id = ((id % n) + n) % n;
    if (id === this.genId && this.fade >= 1) return;
    this.prevId = this.genId;
    this.genId = id;
    this.fade = instant ? 1 : 0;
  }
  setFamilyVariant(fi, vi, instant) { this.setGen((fi % 11) * 7 + (vi % 7), instant); }
  randomGen() {
    let id = (Math.random() * VIS_GENS.length) | 0;
    if (id === this.genId) id = (id + 7) % VIS_GENS.length;
    this.setGen(id);
    return this.gen;
  }
  onBar(step, agentIndex) {
    if (!this.auto || this.locked) return;
    const bar = Math.floor(step / 16);
    if (step % 16 !== 0 || bar <= 0) return;
    if (bar === this._lastBar) return;
    if (bar % Math.max(1, this.autoEvery | 0) !== 0) return;
    this._lastBar = bar;
    const ai = ((agentIndex % 7) + 7) % 7;
    const owned = gensForAgent(ai);
    const cur = owned.findIndex(g => g.id === this.genId);
    const next = owned[(cur + 1) % owned.length];
    this.setGen(next.id);
    return next;
  }
  compile(gl, type, src) {
    const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) || 'shader');
    return o;
  }
  link(gl, vs, fsSrc) {
    const p = gl.createProgram();
    const fs = this.compile(gl, gl.FRAGMENT_SHADER, fsSrc);
    gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
    return p;
  }
  locs(gl, p) {
    const u = {};
    UNIFORMS.forEach(n => { u[n] = gl.getUniformLocation(p, n); });
    return u;
  }
  initGL() {
    const gl = this.gl = this.c.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: true, premultipliedAlpha: false });
    if (!gl) throw new Error('brak WebGL');
    this.progs = [];
    const vs = this.compile(gl, gl.VERTEX_SHADER, VS);
    const quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    this.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);
    for (let i = 0; i < SHADERS.length; i++) {
      try {
        const p = this.link(gl, vs, SHADERS[i]);
        const loc = gl.getAttribLocation(p, 'p');
        this.progs.push({ p, loc, u: this.locs(gl, p) });
      } catch (e) {
        console.warn('Holo7 shader family ' + i + ' fallback:', e && e.message);
        const p = this.link(gl, vs, FALLBACK_FS);
        const loc = gl.getAttribLocation(p, 'p');
        this.progs.push({ p, loc, u: this.locs(gl, p) });
      }
    }
    const cp = this.link(gl, vs, COMP_FS);
    this.comp = {
      p: cp,
      loc: gl.getAttribLocation(cp, 'p'),
      u: {
        R: gl.getUniformLocation(cp, 'R'),
        Fade: gl.getUniformLocation(cp, 'Fade'),
        Glow: gl.getUniformLocation(cp, 'Glow'),
        Flash: gl.getUniformLocation(cp, 'Flash'),
        K: gl.getUniformLocation(cp, 'K'),
        TexA: gl.getUniformLocation(cp, 'TexA'),
        TexB: gl.getUniformLocation(cp, 'TexB')
      }
    };
    try {
      const op = this.link(gl, vs, OVERLAY_FS);
      this.over = {
        p: op,
        loc: gl.getAttribLocation(op, 'p'),
        u: {
          R: gl.getUniformLocation(op, 'R'),
          K: gl.getUniformLocation(op, 'K'),
          BA: gl.getUniformLocation(op, 'BA'),
          MI: gl.getUniformLocation(op, 'MI'),
          HI: gl.getUniformLocation(op, 'HI'),
          GLOW: gl.getUniformLocation(op, 'GLOW'),
          FLASH: gl.getUniformLocation(op, 'FLASH'),
          C: gl.getUniformLocation(op, 'C'),
          B: gl.getUniformLocation(op, 'B')
        }
      };
    } catch (e) {
      console.warn('Holo7 overlay shader off:', e && e.message);
      this.over = null;
    }
    this.ok = true;
    this._fboSize = [0, 0];
  }
  makeFbo(gl, w, h) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!ok) return null;
    return { fb, tex, w, h };
  }
  ensureFbo() {
    if (!this.ok || !this.gl) return false;
    const gl = this.gl, w = this.c.width, h = this.c.height;
    if (!w || !h) return false;
    if (this.fbo && this._fboSize[0] === w && this._fboSize[1] === h) return true;
    if (this.fbo) {
      this.fbo.forEach(f => { gl.deleteFramebuffer(f.fb); gl.deleteTexture(f.tex); });
      this.fbo = null;
    }
    const a = this.makeFbo(gl, w, h), b = this.makeFbo(gl, w, h);
    if (!a || !b) { this.fbo = null; return false; }
    this.fbo = [a, b];
    this._fboSize = [w, h];
    return true;
  }
  rebuild() {
    this.ok = false;
    this.progs = [];
    this.g2 = null;
    this.fbo = null;
    try { this.initGL(); this.ensureSize(true); this.drawFrame(0); } catch (e) {
      console.warn('Holo7 WebGL rebuild failed:', e && e.message);
      this.ok = false;
      try { this.g2 = this.c.getContext('2d'); } catch (e2) { this.g2 = null; }
    }
  }
  hit() { this.kick = 1; }
  read() {
    const a = this.ga && this.ga();
    if (!a) {
      const t = (performance.now() - this.t0) / 1000;
      for (let i = 0; i < 8; i++) this.bands[i] = 0.08 + 0.05 * Math.sin(t * 1.3 + i);
      this.bass = this.bands[0]; this.mid = this.bands[3]; this.high = this.bands[6];
      return;
    }
    const d = this.fd || (this.fd = new Uint8Array(a.frequencyBinCount));
    try { a.getByteFrequencyData(d); } catch (e) { return; }
    const n = d.length;
    for (let i = 0; i < 8; i++) {
      const lo = Math.floor(Math.pow(n, i / 8)), hi = Math.max(lo + 1, Math.floor(Math.pow(n, (i + 1) / 8)));
      let s = 0; for (let k = lo; k < hi; k++) s += d[k];
      this.bands[i] = s / (hi - lo) / 255;
    }
    this.bass = this.bands[0] * 0.55 + this.bands[1] * 0.45;
    this.mid = this.bands[2] * 0.35 + this.bands[3] * 0.4 + this.bands[4] * 0.25;
    this.high = this.bands[5] * 0.35 + this.bands[6] * 0.4 + this.bands[7] * 0.25;
  }
  tint() {
    const a = (this.gt && this.gt()) || [0.18, 0.88, 1];
    const p = paletteById(this.pal);
    return [
      a[0] * 0.32 + p.a[0] * 0.68,
      a[1] * 0.32 + p.a[1] * 0.68,
      a[2] * 0.32 + p.a[2] * 0.68
    ];
  }
  ensureSize(force) {
    const c = this.c;
    let w = c.clientWidth | 0, h = c.clientHeight | 0;
    if (!w || !h) {
      const p = c.parentElement;
      w = (p && p.clientWidth) || window.innerWidth || 1280;
      h = (p && p.clientHeight) || Math.max(200, (window.innerHeight * 0.34) | 0);
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(2, w * dpr | 0), H = Math.max(2, h * dpr | 0);
    if (force || c.width !== W || c.height !== H) { c.width = W; c.height = H; return true; }
    return false;
  }
  bindQuad(gl, loc) {
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    if (loc >= 0) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    }
  }
  setUnis(gl, pr, t, kick, variant, tint) {
    const u = pr.u;
    gl.uniform2f(u.R, this.c.width, this.c.height);
    gl.uniform1f(u.T, t);
    gl.uniform1f(u.K, kick);
    gl.uniform1f(u.V, variant);
    gl.uniform3f(u.C, tint[0], tint[1], tint[2]);
    if (u.B) gl.uniform1fv(u.B, this.bands);
    gl.uniform1f(u.BA, this.bass);
    gl.uniform1f(u.MI, this.mid);
    gl.uniform1f(u.HI, this.high);
    gl.uniform1f(u.GLOW, this.glow);
    gl.uniform1f(u.SYM, this.sym ? 1 : 0);
    gl.uniform1f(u.ORB, this.orb);
    gl.uniform1f(u.CAM, this.camDist);
    gl.uniform1f(u.FLASH, this.flash ? 1 : 0);
  }
  drawFamily(gl, gen, t, kick, tint) {
    const pr = this.progs[gen.family] || this.progs[0];
    gl.useProgram(pr.p);
    this.bindQuad(gl, pr.loc);
    this.setUnis(gl, pr, t, kick, gen.variant, tint);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  drawFrame(dt) {
    this.read();
    this.kick *= Math.pow(0.88, Math.max(0.5, dt * 60));
    const sp = (this.speed || 1);
    if (this.orbit) {
      this.orbVel += ((this.orbitSpeed * sp) - this.orbVel) * Math.min(1, dt * 3.2);
      this.orb += dt * this.orbVel;
    } else {
      this.orbVel *= Math.max(0, 1 - dt * 4);
    }
    const camT = 2.15 + this.kick * 0.07 + this.bass * 0.05;
    this.camEase += (camT - (this.camEase || 2.15)) * Math.min(1, dt * 5);
    this.camDist = this.camEase;
    if (this.fade < 1) this.fade = Math.min(1, this.fade + dt / this.fadeSec);
    const t = ((performance.now() - this.t0) / 1000) * (this.magicT || 1) * (this.speed || 1);
    const tint = this.tint();
    const kick = this.kick * (this.magicK || 1) * (this.flash ? 1.15 : 1);
    const ginfo = this.gen;
    if (this.ok && this.gl) {
      const gl = this.gl;
      const useFbo = this.ensureFbo() && this.fade < 0.999 && this.prevId !== this.genId;
      if (useFbo) {
        const A = this.fbo[0], B = this.fbo[1];
        gl.bindFramebuffer(gl.FRAMEBUFFER, A.fb);
        gl.viewport(0, 0, this.c.width, this.c.height);
        this.drawFamily(gl, this.prev, t, kick, tint);
        gl.bindFramebuffer(gl.FRAMEBUFFER, B.fb);
        gl.viewport(0, 0, this.c.width, this.c.height);
        this.drawFamily(gl, ginfo, t, kick, tint);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, this.c.width, this.c.height);
        gl.useProgram(this.comp.p);
        this.bindQuad(gl, this.comp.loc);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.tex);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.tex);
        gl.uniform1i(this.comp.u.TexA, 0);
        gl.uniform1i(this.comp.u.TexB, 1);
        gl.uniform2f(this.comp.u.R, this.c.width, this.c.height);
        gl.uniform1f(this.comp.u.Fade, this.fade);
        gl.uniform1f(this.comp.u.Glow, this.glow);
        gl.uniform1f(this.comp.u.Flash, this.flash ? 1 : 0);
        gl.uniform1f(this.comp.u.K, kick);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, this.c.width, this.c.height);
        this.drawFamily(gl, ginfo, t, kick, tint);
      }
      this.drawOverlay(gl, kick, tint);
      return;
    }
    this.draw2d(t, tint, ginfo, kick);
  }
  loop() {
    if (this.running) requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = Math.min(0.05, (now - this._lastT) / 1000);
    this._lastT = now;
    this.ensureSize(false);
    if (!this.c.width || !this.c.height) return;
    this.drawFrame(dt);
  }
  drawOverlay(gl, kick, tint) {
    if (!this.over) return;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.over.p);
    this.bindQuad(gl, this.over.loc);
    const u = this.over.u;
    gl.uniform2f(u.R, this.c.width, this.c.height);
    gl.uniform1f(u.K, kick || 0);
    gl.uniform1f(u.BA, this.bass);
    gl.uniform1f(u.MI, this.mid);
    gl.uniform1f(u.HI, this.high);
    gl.uniform1f(u.GLOW, this.glow);
    gl.uniform1f(u.FLASH, this.flash ? 1 : 0);
    gl.uniform3f(u.C, tint[0], tint[1], tint[2]);
    if (u.B) gl.uniform1fv(u.B, this.bands);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
  }
  draw2d(t, tint, ginfo, kick) {
    const g = this.g2, c = this.c; if (!g) return;
    if (kick == null) kick = this.kick;
    const W = c.width, H = c.height;
    const rgb = 'rgb(' + ((tint[0]*255)|0) + ',' + ((tint[1]*255)|0) + ',' + ((tint[2]*255)|0) + ')';
    g.fillStyle = 'rgba(4,6,18,0.42)'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#cfefff';
    for (let i = 0; i < 80; i++) {
      const hx = ((i * 97 + 13 + ginfo.family * 11) % 200) / 200, hy = ((i * 53 + 29) % 200) / 200;
      g.globalAlpha = (0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))) * (0.5 + this.high);
      g.fillRect(hx * W, hy * H, 2, 2);
    }
    g.globalAlpha = 1;
    const cx = W / 2, cy = H / 2, rad = Math.min(W, H) * (0.18 + ginfo.variant * 0.02) * (1 + kick * 0.1);
    g.save(); g.translate(cx, cy);
    g.rotate(this.orb * 0.4 + t * 0.05);
    g.strokeStyle = rgb; g.lineWidth = 1.5 + this.glow;
    for (let r = 1; r <= 3; r++) { g.beginPath(); g.ellipse(0, 0, rad * r * 0.55, rad * r * 0.22, 0, 0, Math.PI * 2); g.stroke(); }
    g.beginPath(); g.arc(0, 0, rad * 0.35 * (1 + this.bass), 0, Math.PI * 2); g.stroke();
    g.restore();
    const bw = W / 8;
    for (let i = 0; i < 8; i++) {
      const v = this.bands[i];
      g.globalAlpha = 0.45; g.fillStyle = rgb;
      g.fillRect(i * bw + 2, H * (1 - v * 0.35), bw - 4, H * v * 0.35);
    }
    g.globalAlpha = 1;
  }
}
