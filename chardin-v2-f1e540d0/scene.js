/* Le tableau verni. Un seul écran WebGL : la peinture ancienne dessus, le vrai burger dessous, et le masque de ce qui a été frotté. */
(() => {
const $ = s => document.querySelector(s), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), part = (x, a, b) => borne((x - a) / (b - a)), doux = x => x * x * (3 - 2 * x);
const toile = $('#toile'), gl = toile.getContext('webgl', {alpha: false, antialias: false, powerPreference: 'high-performance'});
const bandes = [...document.querySelectorAll('.bande')];
const SC = bandes.map(e => ({e, nom: e.dataset.img, vap: (e.dataset.vapeur || '.5,.5').split(',').map(Number), tex: null, masque: null, trait: 0, moment: e.querySelector('.moment')}));
const MW = 640, MH = 360;
for (const s of SC) { const c = document.createElement('canvas'); c.width = MW; c.height = MH; s.m = c; s.g = c.getContext('2d'); s.g.fillStyle = '#000'; s.g.fillRect(0, 0, MW, MH); s.sale = true; }

/* Un coup de chiffon : plusieurs passages doux et un bord irrégulier */
function frotte(s, x, y, r, f = .5) {
  const g = s.g; for (let k = 0; k < 5; k++) { const a = Math.random() * 6.28, d = Math.random() * r * .45, R = r * (.55 + Math.random() * .5), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; const q = g.createRadialGradient(X, Y, 0, X, Y, R); q.addColorStop(0, `rgba(255,255,255,${f})`); q.addColorStop(.55, `rgba(255,255,255,${f * .6})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(X - R, Y - R, 2 * R, 2 * R); } s.sale = true;
}
/* Trajet du nettoyage : un zigzag à la main, centré sur le burger, qui finit par tout ouvrir */
const TRAJET = []; (() => { const n = 9; for (let i = 0; i <= n; i++) { const y = .20 + .66 * i / n, l = (.35 + .65 * doux(borne(i / 3))) * (.15 + .07 * Math.sin(i * 1.9 + 1)), c = .5 + .02 * Math.sin(i * 2.7); TRAJET.push([c + (i % 2 ? 1 : -1) * (l + .06), y]); } })();
const point = t => { const u = borne(t) * (TRAJET.length - 1), i = Math.min(TRAJET.length - 2, u | 0), k = doux(u - i), a = TRAJET[i], b = TRAJET[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(k * 3.14) * .02]; };
function avance(s, t) { while (s.trait < t) { s.trait = Math.min(t, s.trait + .006); const [x, y] = point(s.trait); frotte(s, x * MW, y * MH, 46, .42); } }

const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
uniform sampler2D R,P,D,M,C;uniform vec2 res,cam,vap;uniform float t,zoom,foc,noir,prof,foy;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(7.1,3.3);a*=.5;}return s;}
void main(){
 vec2 q=gl_FragCoord.xy/res;q.y=1.-q.y;
 float A=16./9.,a=res.x/res.y;vec2 e=a>A?vec2(1.,A/a):vec2(a/A,1.);e/=zoom;
 vec2 o=vec2(foc,foy);
 vec2 uv=o+(q-.5)*e;
 float d=texture2D(D,uv).r;vec2 w=uv+cam*(d-.45)*prof;d=texture2D(D,w).r;w=uv+cam*(d-.45)*prof;
 float m=texture2D(M,w).r,mx=texture2D(M,w+vec2(.004,0.)).r-m,my=texture2D(M,w+vec2(0.,.007)).r-m;
 float g=fbm(w*vec2(90.,50.));m=smoothstep(.28,.62,m+(g-.5)*.34);
 vec3 r=texture2D(R,w).rgb,p=texture2D(P,w).rgb;
 vec3 c=texture2D(C,w*vec2(2.4,1.35)).rgb;
 /* vernis : jaune brun, sombre, craquelé, avec un reflet qui suit le point de vue */
 float l=dot(p,vec3(.3,.59,.11));
 vec3 v=mix(p,vec3(l)*vec3(1.05,.8,.45),.5)*vec3(.74,.62,.42)+vec3(.030,.019,.006);
 v*=.92+.16*(c.g-.5)*2.;v*=1.-.55*c.r;v+=vec3(.30,.24,.14)*pow(max(0.,1.-abs((uv.x-uv.y*.35)-(.42+cam.x*2.6+.03*sin(t*.4)))*3.2),3.)*(.12+.22*c.g)*(1.-c.r);
 /* lumière vivante sur le vrai */
 r=pow(r,vec3(.93))*1.06;{float q0=dot(r,vec3(.3,.59,.11));r=mix(r,q0*vec3(1.22,.98,.76),(1.-smoothstep(.10,.30,q0))*.75);}r*=1.+.035*sin(t*1.7)+.02*sin(t*4.3);
 vec2 s=(w-vap)*vec2(A,1.);float up=-s.y;
 float f=fbm(vec2(s.x*5.5+.9*fbm(vec2(s.y*4.+t*.35,t*.12)),s.y*3.4+t*.42));
 float st=smoothstep(.42,.86,f)*smoothstep(.20,.0,abs(s.x)-up*.22)*smoothstep(-.02,.10,up)*smoothstep(.46,.12,up);
 r+=vec3(.95,.88,.78)*st*.42;
 float b=smoothstep(.0,.5,m)*smoothstep(1.,.5,m);
 vec3 k=mix(v,r,m);k=mix(k,k*vec3(.62,.42,.22),b*.75);k+=vec3(1.,.9,.7)*b*max(0.,mx*3.+my*2.)*.9;
 k*=1.-smoothstep(.99,1.12,uv.y);float vg=smoothstep(1.25,.35,length((q-.5)*vec2(1.25,1.05)));k*=mix(.55,1.,vg);
 k*=1.-noir;k+=(h(gl_FragCoord.xy+t)-.5)*.018;gl_FragColor=vec4(k,1.);}`;
let pr, U = {};
if (gl) { const sh = (T, s) => { const x = gl.createShader(T); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  for (const u of ['R', 'P', 'D', 'M', 'C', 'res', 'cam', 'vap', 't', 'zoom', 'foc', 'noir', 'prof', 'foy']) U[u] = gl.getUniformLocation(pr, u);
  ['R', 'P', 'D', 'M', 'C'].forEach((u, i) => gl.uniform1i(U[u], i)); }
function texture(src, repete) { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); const w = repete ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); return x; }
const image = u => new Promise((ok, ko) => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = ko; i.src = u; });
let craq = null;
function charge(s) { if (s.att || !gl) return s.att; return s.att = Promise.all([image(`i/${s.nom}.webp`), image(`i/${s.nom}-p.webp`), image(`i/${s.nom}-d.webp`)]).then(([a, b, c]) => { s.tex = [texture(a), texture(b), texture(c), texture(s.m)]; }).catch(() => { s.att = null; }); }

let L = 1, H = 1, curseur = [.5, .5], cam = [0, 0], actif = 0, parti = false, t0 = performance.now(), depart = 0, avant = 0, pas = 0;
const petit = () => innerWidth < innerHeight;
function taille() { const d = Math.min(devicePixelRatio || 1, petit() ? 2 : 1.6, 2200 / innerWidth); L = toile.width = Math.round(toile.clientWidth * d); H = toile.height = Math.round(toile.clientHeight * d); gl && gl.viewport(0, 0, L, H); }
addEventListener('resize', taille); taille();
let vue = {ex: 1, ey: 1, ox: .5, oy: .5};
function cadre(zoom, foc, foy) { const A = 16 / 9, a = L / H; let ex = a > A ? 1 : a / A, ey = a > A ? A / a : 1; ex /= zoom; ey /= zoom; vue = {ex, ey, ox: borne(foc, ex / 2, 1 - ex / 2), oy: ey > 1 ? .5 + .15 * ey : borne(foy, ey / 2, 1 - ey / 2)}; }
/* Frotter soi-même : souris (en passant) ou doigt (en glissant de côté, le défilement vertical reste libre) */
let der = null;
const zone = $('#zone');
function touche(e) { curseur = [e.clientX / innerWidth, e.clientY / innerHeight]; const s = SC[actif]; if (!s || !s.tex || document.querySelector('dialog[open]')) return; const r = toile.getBoundingClientRect(), x = (vue.ox + ((e.clientX - r.left) / r.width - .5) * vue.ex) * MW, y = (vue.oy + ((e.clientY - r.top) / r.height - .5) * vue.ey) * MH; if (y < 0 || y > MH) return; const R = petit() ? 22 : 26; if (der) { const n = Math.ceil(Math.hypot(x - der[0], y - der[1]) / 8); if (n < 40) for (let k = 1; k <= n; k++) frotte(s, der[0] + (x - der[0]) * k / n, der[1] + (y - der[1]) * k / n, R, .4); } frotte(s, x, y, R, .4); der = [x, y]; document.body.classList.add('frotte'); }
addEventListener('pointermove', e => { if (e.target.closest && e.target.closest('.scenes')) touche(e); else der = null; }, {passive: true});
addEventListener('pointerup', () => der = null); addEventListener('pointercancel', () => der = null);

function tour(t) {
  requestAnimationFrame(tour); const dt = Math.min(.05, (t - avant) / 1000); avant = t;
  const bas = $('.scenes').getBoundingClientRect(); document.body.classList.toggle('passe', bas.bottom < 90); if (bas.bottom < -10) { if (!parti) { parti = true; SC.forEach(x => x.moment.style.visibility = 'hidden'); } return; } parti = false;
  /* quelle toile, et où en est-on dedans */
  let k = 0, q = 0; bandes.forEach((b, i) => { const r = b.getBoundingClientRect(); if (r.top <= innerHeight * .5) { k = i; q = borne(-r.top / Math.max(1, r.height - (i === bandes.length - 1 ? innerHeight : 0)), -1, 1); } });
  if (k !== actif) { actif = k; der = null; } const s = SC[k]; charge(s); if (SC[k + 1] && (depart || k)) charge(SC[k + 1]); if (k > 0) charge(SC[k - 1]);
  const r = bandes[k].getBoundingClientRect(), H1 = innerHeight, entree = k ? part(-r.top, -H1 * .5, H1 * .02) : 1, sortie = k < SC.length - 1 ? part(-r.top, r.height - H1 * .82, r.height - H1 * .5) : 0;
  let noir = Math.max(1 - entree, sortie);
  if (!s.tex) noir = 1; else if (!s.ne) s.ne = t;
  if (s.ne) noir = Math.max(noir, 1 - part(t - s.ne, 0, k ? 250 : 1500));
  if (k === 0 && s.ne) { if (!depart) depart = t; avance(s, calme ? 1 : Math.max(doux(part(t - depart, 1100, 4300)), 0)); } else if (s.tex) avance(s, calme ? 1 : doux(part(-r.top, -H1 * .12, r.height * .42)));
  const op = 1 - part(noir, .15, .7); s.moment.style.opacity = k === 0 && !s.ne ? 1 : op; SC.forEach((x, i) => x.moment.style.visibility = i === k && (op > .02 || (k === 0 && !s.ne)) ? 'visible' : 'hidden');
  document.body.dataset.scene = k;
  if (!gl || !s.tex) { if (gl) { gl.clearColor(.05, .035, .02, 1); gl.clear(gl.COLOR_BUFFER_BIT); } return; }
  const T = (t - t0) / 1000, vx = calme ? 0 : (curseur[0] - .5) * .9 + Math.sin(T * .31) * .28, vy = calme ? 0 : (curseur[1] - .5) * .5 + Math.cos(T * .23) * .2;
  cam[0] += (vx - cam[0]) * Math.min(1, dt * 2.5); cam[1] += (vy - cam[1]) * Math.min(1, dt * 2.5);
  const av = k ? part(-r.top, -H1 * .5, r.height) : part(-r.top, 0, r.height), nz = part(t - (s.ne || t), 0, 4200), zoom = (petit() ? .66 : 1.05) + av * (petit() ? .08 : .16) + (k ? 0 : (1 - doux(nz)) * .10), foc = petit() ? .5 : .40, foy = petit() ? .5 : .52;
  cadre(zoom, foc, foy);
  [s.tex[0], s.tex[1], s.tex[2], s.tex[3], craq].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); if (i === 3 && s.sale) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s.m); s.sale = false; } });
  gl.uniform2f(U.res, L, H); gl.uniform2f(U.cam, cam[0] * .06, cam[1] * .05); gl.uniform2f(U.vap, s.vap[0], s.vap[1]); gl.uniform1f(U.t, T % 1000); gl.uniform1f(U.zoom, zoom); gl.uniform1f(U.foc, vue.ox); gl.uniform1f(U.foy, vue.oy); gl.uniform1f(U.noir, noir); gl.uniform1f(U.prof, 1);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
if (gl) image('i/craquelure.webp').then(i => { craq = texture(i, true); requestAnimationFrame(tour); }); else { document.body.classList.add('sansgl'); requestAnimationFrame(tour); }

/* La salle : chaque tableau accroché se frotte aussi */
const vus = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; vus.unobserve(e.target); accroche(e.target); }), {rootMargin: '300px'});
document.querySelectorAll('.cadre canvas').forEach(c => vus.observe(c));
async function accroche(c) {
  const n = c.dataset.img, [a, b] = await Promise.all([image(`i/${n}-s.webp`), image(`i/${n}-ps.webp`)]).catch(() => []); if (!a) return;
  c.width = a.naturalWidth; c.height = a.naturalHeight; const g = c.getContext('2d'), p = document.createElement('canvas'); p.width = c.width; p.height = c.height; const h = p.getContext('2d'); h.drawImage(b, 0, 0);
  const rends = () => { g.drawImage(a, 0, 0); g.drawImage(p, 0, 0); }; rends(); c.classList.add('la');
  const gomme = (x, y, R) => { h.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 4; k++) { const X = x + (Math.random() - .5) * R * .8, Y = y + (Math.random() - .5) * R * .8, q = h.createRadialGradient(X, Y, 0, X, Y, R); q.addColorStop(0, 'rgba(0,0,0,.6)'); q.addColorStop(.6, 'rgba(0,0,0,.35)'); q.addColorStop(1, 'rgba(0,0,0,0)'); h.fillStyle = q; h.fillRect(X - R, Y - R, 2 * R, 2 * R); } };
  let d = null; const R = c.width * .11;
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * c.width, y = (e.clientY - r.top) / r.height * c.height; const m = d ? Math.ceil(Math.hypot(x - d[0], y - d[1]) / (R * .3)) : 1; for (let k = 1; k <= m; k++) gomme(d ? d[0] + (x - d[0]) * k / m : x, d ? d[1] + (y - d[1]) * k / m : y, R); d = [x, y]; c.touche = true; rends(); }, {passive: true});
  c.addEventListener('pointerleave', () => d = null);
  /* un premier coup de chiffon quand le tableau arrive, pour montrer le geste */
  const o = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; o.disconnect(); const t1 = performance.now(), dur = calme ? 1 : 1500; let f = 0; (function pas(t) { const k = borne((t - t1) / dur); while (f < k) { f += .02; const u = f * 3; gomme(c.width * (.5 + .22 * Math.sin(u * 3.14 - 1.57)), c.height * (.3 + .5 * f), R * 1.05); } rends(); if (k < 1) requestAnimationFrame(pas); })(t1); }, {threshold: .55}); o.observe(c);
}
})();
