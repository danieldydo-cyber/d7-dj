// Super Studio 7 · gfx.js — "7 Core GFX": wizualizer WebGL sterowany analizatorem audio, 7 trybów.
// "7 core" = 7 shaderowych trybów, nie 7 rdzeni sprzętowych. Fallback: Canvas 2D.
export const GFX_MODES = ['Tunel', 'Kalejdoskop', 'Plazma', 'Pierścienie', 'Siatka Retro', 'Spektrum', 'Fraktal'];
const FS = `precision mediump float;uniform vec2 R;uniform float T,M,K;uniform float B[8];
vec3 pal(float t){return .5+.5*cos(6.2832*(vec3(.95,.2,.75)*t+vec3(.0,.33,.67)));}
float band(float x){int i=int(clamp(x*8.,0.,7.));float v=0.;for(int k=0;k<8;k++){if(k==i)v=B[k];}return v;}
void main(){vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;float r=length(uv),a=atan(uv.y,uv.x),b=B[0],m=B[3],h=B[6];vec3 c=vec3(0.);
if(M<.5){float z=.3/max(r,.02)+T*(.6+b*2.);float s=step(.5,fract(z*2.+a*1.2732));c=pal(z*.08+h)*(s*.8+.2)*smoothstep(0.,.5,r)*(.4+b);}
else if(M<1.5){float n=6.;float aa=mod(a,6.2832/n);aa=abs(aa-3.1416/n);vec2 p=r*vec2(cos(aa),sin(aa));p+=vec2(sin(T*.3),cos(T*.2))*.2;
 float v=sin(p.x*14.+T*2.)*cos(p.y*14.-T)+sin(r*20.-T*3.-b*6.);c=pal(v*.3+T*.05)*(.35+.65*abs(v))*(.5+m);}
else if(M<2.5){vec2 p=uv*3.;float v=sin(p.x+T)+sin(p.y*1.3-T*.7)+sin((p.x+p.y)*.8+T*.5)+sin(length(p+vec2(sin(T*.4),cos(T*.3)))*2.-T*1.3);
 c=pal(v*.2+b*.5)*(.6+.6*m);}
else if(M<3.5){float v=0.;for(int k=0;k<8;k++){float rr=.08+float(k)*.08+B[k]*.06;v+=smoothstep(.012+B[k]*.02,0.,abs(r-rr));}c=pal(r+T*.1)*v*1.4+vec3(.02,0.,.04)*b;}
else if(M<4.5){vec2 p=uv;float hz=-.05;if(p.y<hz){float z=1./(hz-p.y);vec2 g=vec2(p.x*z,z+T*(2.+b*4.));vec2 f=abs(fract(g)-.5);float l=smoothstep(.06,0.,min(f.x,f.y))*min(1.,1.5/z);c=vec3(1.,.15,.8)*l*(.6+b);}
 else{float sun=smoothstep(.36,.34,length(p-vec2(0.,.15)));float stripes=step(.0,sin(p.y*90.-T*2.));c=mix(vec3(.05,0.,.12),vec3(1.,.5,.1)*(stripes*.5+.5)*(.8+m),sun);}}
else if(M<5.5){vec2 p=gl_FragCoord.xy/R;float v=band(p.x);float bar=step(p.y,v*.9+.02)*step(.15,fract(p.x*8.));c=pal(p.x+T*.05)*bar+vec3(.0,.02,.03);
 c+=vec3(.2,1.,.4)*smoothstep(.006,0.,abs(p.y-.5-.25*sin(p.x*20.+T*4.)*(b+.1)))*.6;}
else{vec2 z=uv*1.6;vec2 cc=vec2(-.75+.15*sin(T*.13),.12+.1*cos(T*.17)+b*.05);float it=0.;for(int i=0;i<48;i++){z=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y)+cc;if(dot(z,z)>4.)break;it+=1.;}
 c=pal(it/48.+T*.05+h)*(it/48.)*1.4;}
c+=K*.25*vec3(1.,.2,.7)*(1.-r);gl_FragColor=vec4(pow(max(c,0.),vec3(.9)),1.);}`;
export class Gfx {
  constructor(canvas, getAnalyser) { this.c = canvas; this.ga = getAnalyser; this.mode = 0; this.bands = new Float32Array(8); this.kick = 0; this.t0 = performance.now(); this.ok = false;
    try { this.initGL(); } catch (e) { console.warn('GFX WebGL off:', e.message); }
    if (!this.ok) this.g2 = canvas.getContext('2d');
    this.loop = this.loop.bind(this); requestAnimationFrame(this.loop); }
  initGL() {
    const gl = this.gl = this.c.getContext('webgl', { antialias: false, preserveDrawingBuffer: true }); if (!gl) throw new Error('brak WebGL');
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = { R: gl.getUniformLocation(p, 'R'), T: gl.getUniformLocation(p, 'T'), M: gl.getUniformLocation(p, 'M'), K: gl.getUniformLocation(p, 'K'), B: gl.getUniformLocation(p, 'B') };
    this.ok = true;
  }
  hit() { this.kick = 1; }
  read() { const a = this.ga(); if (!a) { const t = (performance.now() - this.t0) / 1000; for (let i = 0; i < 8; i++) this.bands[i] = 0.08 + 0.05 * Math.sin(t * 1.3 + i); return; }
    const d = this.fd || (this.fd = new Uint8Array(a.frequencyBinCount)); a.getByteFrequencyData(d); const n = d.length;
    for (let i = 0; i < 8; i++) { const lo = Math.floor(Math.pow(n, i / 8)), hi = Math.max(lo + 1, Math.floor(Math.pow(n, (i + 1) / 8))); let s = 0; for (let k = lo; k < hi; k++) s += d[k]; this.bands[i] = s / (hi - lo) / 255; } }
  loop() { requestAnimationFrame(this.loop); const c = this.c, w = c.clientWidth | 0, h = c.clientHeight | 0; if (!w || !h) return;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1); if (c.width !== (w * dpr | 0)) { c.width = w * dpr | 0; c.height = h * dpr | 0; }
    this.read(); this.kick *= 0.88; const t = (performance.now() - this.t0) / 1000;
    if (this.ok) { const gl = this.gl; gl.viewport(0, 0, c.width, c.height); gl.uniform2f(this.u.R, c.width, c.height); gl.uniform1f(this.u.T, t); gl.uniform1f(this.u.M, this.mode); gl.uniform1f(this.u.K, this.kick); gl.uniform1fv(this.u.B, this.bands); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return; }
    const g = this.g2; g.fillStyle = 'rgba(5,0,12,.35)'; g.fillRect(0, 0, c.width, c.height); const bw = c.width / 8;
    for (let i = 0; i < 8; i++) { const v = this.bands[i]; g.fillStyle = `hsl(${300 - i * 30 + this.mode * 20},100%,${40 + v * 30}%)`; g.fillRect(i * bw + 2, c.height * (1 - v), bw - 4, c.height * v); }
  }
}
