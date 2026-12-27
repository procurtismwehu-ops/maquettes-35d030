/* Le vol au-dessus des pizzas. Une image, sa profondeur, et des nuages de farine calculés en direct. Entre deux escales, on traverse un nuage : jamais deux paysages à la fois. */
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), part = (x, a, b) => borne((x - a) / (b - a)), doux = x => x * x * (3 - 2 * x);
const toile = $('#toile'), gl = toile.getContext('webgl', {alpha: false, antialias: false, powerPreference: 'high-performance'}), S = $$('.escale').map(e => ({e, m: e.querySelector('.mot'), nom: e.dataset.img}));
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
uniform sampler2D R,D;uniform vec2 res,cam;uniform float t,av,foc,nuee,bas,debout;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
void main(){
 vec2 q=gl_FragCoord.xy/res;q.y=1.-q.y;float A=16./9.,a=res.x/res.y;vec2 e=a>A?vec2(1.,A/a):vec2(a/A,1.);float P=step(a,1.);e/=mix(1.05,.64,P);
 vec2 o=vec2(clamp(foc,e.x*.5,1.-e.x*.5),P>.5?.45+.13*e.y:.5),c=vec2(o.x,.42);
 vec2 uv=o+(q-.5)*e,w=uv;
 /* avancer dans l'image : ce qui est près grandit plus vite */
 for(int i=0;i<3;i++){float d=texture2D(D,w).r;w=c+(uv-c)/(1.+av*(.06+.34*d))+cam*(d-.35);}
 float d=texture2D(D,w).r;vec3 r=texture2D(R,w).rgb;
 /* la sauce tomate bouge comme de l'eau */
 float rouge=smoothstep(.16,.42,r.r-max(r.g,r.b)*1.25)*smoothstep(.2,.5,r.r);
 vec2 v=vec2(fbm(w*vec2(26.,40.)+vec2(t*.22,t*.1)),fbm(w*vec2(30.,38.)-vec2(t*.13,t*.2)+9.))-.47;
 vec3 r2=texture2D(R,w+v*.011*rouge).rgb;float eclat=pow(fbm(w*vec2(60.,120.)+v*5.+vec2(0.,t*.3)),5.)*rouge;
 r=mix(r,r2,rouge)+vec3(1.,.72,.5)*eclat*1.2;
 r=pow(r,vec3(.95))*1.05;
 /* brume au loin, dorée */
 r=mix(r,vec3(1.,.93,.80),smoothstep(.22,.0,d)*.28);
 /* nuages de farine : un banc en bas, et la grande traversée */
 vec2 k=(q-.5)*vec2(a,1.);float z=1.-nuee*.45;
 float f=fbm(k*z*3.1+vec2(t*.030,-t*.012)+cam*7.+av*.9),g=fbm(k*z*6.4+vec2(-t*.05,t*.01)+f*1.5+20.);
 float m=f*.68+g*.42;
 float y=q.y-bas+.045*sin(q.x*4.+t*.12);float banc=smoothstep(-.20,.22,y+(m-.52)*.62);
 float tr=smoothstep(1.02-nuee*1.32,1.30-nuee*1.32,m*.72+.30*(1.-length(k)*.6)+.2);
 float co=max(max(banc,tr),smoothstep(.90,1.03,w.y+(m-.5)*.12));
 vec3 nuage=mix(vec3(.90,.80,.70),vec3(1.,.972,.925),smoothstep(.30,.72,m+(1.-co)*.1));nuage=mix(nuage,vec3(1.,.965,.918),max(smoothstep(.10,.34,y),nuee*nuee));
 r=mix(r,nuage,co);
 gl_FragColor=vec4(r+(h(gl_FragCoord.xy+t)-.5)*.012,1.);}`;
let pr, U = {};
if (gl) { const sh = (T, s) => { const x = gl.createShader(T); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  for (const u of ['R', 'D', 'res', 'cam', 't', 'av', 'foc', 'nuee', 'bas']) U[u] = gl.getUniformLocation(pr, u); gl.uniform1i(U.R, 0); gl.uniform1i(U.D, 1); }
function texture(src) { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); return x; }
const image = u => new Promise((ok, ko) => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = ko; i.src = u; });
const charge = s => { if (s.att || !gl) return; s.att = Promise.all([image(`i/${s.nom}.webp`), image(`i/${s.nom}-d.webp`)]).then(([a, b]) => { s.tex = [texture(a), texture(b)]; }).catch(() => { s.att = null; }); };
const petit = () => innerWidth < innerHeight || innerWidth < 821;
function taille() { const d = Math.min(devicePixelRatio || 1, petit() ? 1.75 : 1.4, 1920 / innerWidth); toile.width = Math.round(toile.clientWidth * d); toile.height = Math.round(toile.clientHeight * d); gl && gl.viewport(0, 0, toile.width, toile.height); }
addEventListener('resize', taille); taille();
let vis = [.5, .5], cam = [0, 0], avant = 0; const liens = $$('#escales a'), esc = $('#escales');
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') vis = [e.clientX / innerWidth, e.clientY / innerHeight]; }, {passive: true});
function tour(t) {
  requestAnimationFrame(tour); const dt = Math.min(.05, (t - avant) / 1000), H = innerHeight; avant = t;
  const v = $('.vol').getBoundingClientRect(); if (v.bottom < -20) return;
  let k = 0; const R = S.map(s => s.e.getBoundingClientRect()); R.forEach((r, i) => { if (r.top <= H * .5) k = i; });
  const s = S[k], r = R[k]; charge(s); if (S[k - 1]) charge(S[k - 1]); if (S[k + 1] && (s.tex || k)) charge(S[k + 1]);
  const ent = k ? part(-r.top, -H * .5, H * .06) : 1, sor = part(-r.top, r.height - H * 1.02, r.height - H * .5);
  let nu = Math.max(1 - ent, sor); if (!s.tex) nu = 1; else { if (!s.ne) s.ne = t; nu = Math.max(nu, 1 - part(t - s.ne, 0, k ? 420 : 2400)); }
  const op = k === 0 && !(sor > 0) ? 1 : 1 - part(nu, .25, .75); S.forEach((x, i) => { x.m.style.visibility = i === k && op > .02 ? 'visible' : 'hidden'; }); s.m.style.opacity = op; s.m.style.transform = `translate3d(0,${((k && ent < 1 ? 1 - op : op - 1) * 46).toFixed(1)}px,0)`;
  liens.forEach((a, i) => { if (i === k - 1) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); esc.style.opacity = v.bottom < H * 1.02 ? 0 : 1; esc.style.visibility = v.bottom < H * 1.02 ? 'hidden' : 'visible';
  if (!gl) return; if (!s.tex) { gl.clearColor(1, .965, .918, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; }
  const T = t / 1000, X = calme ? 0 : (vis[0] - .5) * -.05 + Math.sin(T * .27) * .016, Y = calme ? 0 : (vis[1] - .5) * -.03 + Math.cos(T * .21) * .010; cam[0] += (X - cam[0]) * Math.min(1, dt * 2); cam[1] += (Y - cam[1]) * Math.min(1, dt * 2);
  const av = calme ? .2 : (k ? part(-r.top, -H * .5, r.height - H * .5) * 1.5 : -.0 + part(-r.top, 0, r.height - H * .5) * 1.5 + (1 - Math.pow(1 - part(t - (s.ne || t), 0, 5200), 3)) * .35) + Math.sin(T * .17) * .03;
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.tex[0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, s.tex[1]);
  gl.uniform2f(U.res, toile.width, toile.height); gl.uniform2f(U.cam, cam[0], cam[1]); gl.uniform1f(U.t, T % 2000); gl.uniform1f(U.av, av); gl.uniform1f(U.foc, .5); gl.uniform1f(U.nuee, nu); gl.uniform1f(U.bas, petit() ? .62 : .80 - (v.bottom < H * 2 ? 0 : 0)); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
requestAnimationFrame(tour);
/* Trier la carte */
$$('.filtres button').forEach(b => b.onclick = () => { $$('.filtres button').forEach(x => x.setAttribute('aria-pressed', x === b)); let i = 0; $$('.departs li').forEach(l => { const ok = !b.dataset.t || l.dataset.f.includes(b.dataset.t); l.hidden = !ok; if (ok && !calme && l.animate) l.querySelectorAll('b,i').forEach(z => z.animate([{transform: 'rotateX(-90deg)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 260, delay: i * 22, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)'})); if (ok) i++; }); });
})();
