/* La table, de midi à la nuit. Le défilement est l'heure : le soleil tourne, les ombres s'allongent, la bougie prend le relais. */
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), part = (x, a, b) => borne((x - a) / (b - a)), doux = x => x * x * (3 - 2 * x), mel = (a, b, k) => a + (b - a) * k;
const voile = $('#voile'), g = voile.getContext('2d'), feuilles = $('#feuilles'), heure = $('#heure'), dial = $('#cadran input'), aig = $('#aiguille');
const moments = $$('[data-h]').map(e => ({e, h: +e.dataset.h}));
const objets = $$('.o').map(e => ({e, o: e.querySelector('.ombre'), h: +(e.dataset.z || .06), bougie: e.classList.contains('bougie')}));
const bougies = objets.filter(o => o.bougie);
let W = innerWidth, H = innerHeight, VW = 0, VH = 0, L = [], resaY = 0;
/* positions dans la page, mesurées une fois : aucune lecture de mise en page pendant le défilement */
function mesure() {
  W = innerWidth; H = innerHeight; const y0 = scrollY;
  VW = voile.width = Math.max(40, Math.round(W / 10)); VH = voile.height = Math.max(40, Math.round(voile.clientHeight / 10));
  L = [];
  for (const m of moments) { const r = m.e.getBoundingClientRect(), a = r.top + y0, b = r.bottom + y0; L.push([a + Math.min(H * .5, (b - a) * .5), m.h]); if (m.e.dataset.hf) L.push([Math.max(b - H * .5, a + H * .5 + 1), +m.e.dataset.hf]); }
  for (const o of objets) { const r = o.e.getBoundingClientRect(); o.x = r.left + r.width / 2; o.y = r.top + y0 + r.height / 2; o.w = r.width; }
  resaY = $('#reserver').getBoundingClientRect().top + y0;
}
addEventListener('resize', mesure); addEventListener('load', mesure); if (document.fonts) document.fonts.ready.then(mesure);
document.querySelectorAll('details').forEach(d => d.addEventListener('toggle', mesure)); mesure();
function heureA(y) { const c = y + H * .5; if (c <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (c <= L[i][0]) return mel(L[i - 1][1], L[i][1], part(c, L[i - 1][0], L[i][0])); return L[L.length - 1][1]; }
function yA(h) { for (let i = 1; i < L.length; i++) if (h <= L[i][1]) return mel(L[i - 1][0], L[i][0], part(h, L[i - 1][1], L[i][1])) - H * .5; return L[L.length - 1][0] - H * .5; }
/* couleur du voile posé sur la table : heure, rouge, vert, bleu, force */
const CIEL = [[7, 18, 22, 48, .86], [10.5, 70, 80, 120, .30], [12, 255, 236, 190, .05], [14, 255, 226, 165, .09], [16.5, 255, 190, 105, .20], [17.9, 236, 120, 50, .34], [18.8, 112, 34, 34, .66], [19.4, 70, 24, 40, .74], [20.3, 30, 16, 40, .80], [22.3, 15, 9, 26, .86]];
const ciel = h => { let i = 1; while (i < CIEL.length - 1 && h > CIEL[i][0]) i++; const a = CIEL[i - 1], b = CIEL[i], k = part(h, a[0], b[0]); return [1, 2, 3, 4].map(j => mel(a[j], b[j], k)); };
let force = null, h = calme ? 12 : 8, t0 = performance.now(), avant = 0;
function rond(X, Y, R, stops) { const q = g.createRadialGradient(X, Y, 0, X, Y, R); for (const [p, c] of stops) q.addColorStop(p, c); g.fillStyle = q; g.fillRect(0, 0, VW, VH); }
function tour(t) {
  requestAnimationFrame(tour);
  const dt = Math.min(.05, (t - avant) / 1000), y = scrollY; avant = t;
  let but = heureA(y); if (force !== null && y + H * .6 > resaY) but = force;
  const ouvre = part(t - t0, 250, 2700);
  if (!calme && ouvre < 1) h = mel(8, but, doux(ouvre)); else h += (but - h) * (calme ? 1 : 1 - Math.exp(-dt * (force !== null ? 2.4 : 6)));
  const jour = 1 - part(h, 18.6, 19.8), nuit = part(h, 19.1, 20.4), [r, v, b, f] = ciel(h);
  /* soleil : ombres courtes vers 13 h 15, longues le soir, et elles tournent */
  const ang = mel(2.5, .28, part(h, 8, 19.4)), long = .4 + 2.7 * Math.pow(Math.abs(h - 13.2) / 5.6, 1.7), sx = Math.cos(ang), sy = Math.sin(ang);
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, VW, VH); g.fillStyle = `rgba(${r | 0},${v | 0},${b | 0},${f})`; g.fillRect(0, 0, VW, VH);
  if (jour > 0) { const q = g.createLinearGradient(0, 0, VW, VH); q.addColorStop(0, `rgba(255,246,214,${.30 * jour * part(h, 9, 12)})`); q.addColorStop(.7, 'rgba(255,240,200,0)'); g.fillStyle = q; g.fillRect(0, 0, VW, VH); }
  if (nuit > 0) for (const o of bougies) {
    const vac = calme ? 1 : 1 + .05 * Math.sin(t / 130 + o.x) + .04 * Math.sin(t / 61), X = o.x / 10, Y = (o.y - y) / 10, R = Math.max(W * .27, 260) / 10 * vac; if (Y < -R * 1.3 || Y > VH + R * 1.3) continue;
    g.globalCompositeOperation = 'destination-out'; rond(X, Y, R * 1.1, [[0, `rgba(0,0,0,${.98 * nuit})`], [.3, `rgba(0,0,0,${.66 * nuit})`], [.7, `rgba(0,0,0,${.2 * nuit})`], [1, 'rgba(0,0,0,0)']]);
    g.globalCompositeOperation = 'source-over'; rond(X, Y, R, [[0, `rgba(255,214,120,${.62 * nuit})`], [.07, `rgba(255,196,96,${.50 * nuit})`], [.2, `rgba(255,170,70,${.30 * nuit})`], [.5, `rgba(255,140,50,${.17 * nuit})`], [1, 'rgba(255,120,40,0)']]);
  }
  /* ombre du feuillage au-dessus de la table */
  const s = calme ? 0 : Math.sin(t / 2300) * 9 + Math.sin(t / 970) * 3;
  feuilles.style.opacity = (jour * part(h, 8.6, 10.5)).toFixed(3); feuilles.style.transform = `translate3d(${(-(h - 12) * W * .03 + s).toFixed(1)}px,${(-y * .12 % (H * .6) + s * .5).toFixed(1)}px,0) rotate(${((h - 12) * 1.6 + s * .06).toFixed(2)}deg)`;
  for (const o of objets) {
    const Y = o.y - y; if (!o.o || Y < -o.w || Y > H + o.w) continue;
    let dx = sx * long, dy = sy * long, op = .5 * jour;
    if (nuit > .01 && bougies.length) { let c = null, d = 1e9; for (const k of bougies) if (k !== o) { const e = Math.hypot(k.x - o.x, k.y - o.y); if (e < d) { d = e; c = k; } } if (c && !o.bougie) { const l = .7 + 1.5 * part(d, 0, W * .5); dx = mel(dx, (o.x - c.x) / (d || 1) * l, nuit); dy = mel(dy, (o.y - c.y) / (d || 1) * l, nuit); op = mel(op, .72, nuit); } }
    o.o.style.opacity = op.toFixed(3); o.o.style.transform = `translate3d(${(dx * o.h * o.w).toFixed(1)}px,${(dy * o.h * o.w).toFixed(1)}px,0)`;
  }
  document.body.classList.toggle('nuit', h > 18.55); document.body.classList.toggle('resa', y + H * .45 > resaY && W < 1100);
  const m = Math.round(h * 12) * 5, txt = (m / 60 | 0) + ' h ' + String(m % 60).padStart(2, '0');
  if (heure.textContent !== txt) heure.textContent = txt;
  if (!glisse) dial.value = h; aig.style.transform = `rotate(${(part(h, 12, 22.25) * 150 - 75).toFixed(1)}deg)`; dial.setAttribute('aria-valuetext', txt);
  truffe(y);
}
let glisse = false; dial.addEventListener('pointerdown', () => glisse = true); addEventListener('pointerup', () => glisse = false);
dial.addEventListener('input', () => { force = null; scrollTo({top: yA(+dial.value), behavior: 'instant'}); });

/* La truffe : les copeaux tombent sur les tagliolini pendant qu'on descend */
const assiette = $('#tartufo'), pluie = assiette.querySelector('.copeaux'), N = 12, cop = []; let graine = 7;
const al = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
function copeau(k, libre) {
  const i = new Image(), a = al() * 6.283, d = Math.sqrt(al()) * 22, c = {i, x: 50 + Math.cos(a) * d, y: 49 + Math.sin(a) * d, r: al() * 360, t: al() * 260 - 130, w: 8.5 + al() * 5, de: al() * .62, libre};
  i.src = `i/t${k % N}.webp`; i.alt = ''; i.draggable = false; i.style.width = c.w + '%'; i.style.left = c.x - c.w / 2 + '%'; i.style.top = c.y - c.w / 2 + '%'; pluie.append(i); cop.push(c); pose(c, 0); return c;
}
function pose(c, k) { const q = 1 - k, e = q * q; c.i.style.opacity = k > .01 ? Math.min(1, k * 6) : 0; c.i.style.transform = `translate3d(${(e * (c.x - 40) * 2).toFixed(1)}px,${(-e * 420).toFixed(1)}px,0) rotate(${(c.r + e * c.t * 2).toFixed(1)}deg) scale(${(1 + e * 2.1).toFixed(3)},${((1 + e * 2.1) * (1 - .55 * Math.abs(Math.sin(q * 5)) * q)).toFixed(3)})`; }
for (let k = 0; k < 26; k++) copeau(k);
const oT = objets.find(o => o.e === assiette); let der = -1;
function truffe(y) { const p = part(H * .86 - (oT.y - y), 0, H * .56); if (p === der) return; der = p; for (const c of cop) if (!c.libre) pose(c, calme ? 1 : part(p, c.de, c.de + .38)); }
$('#raper').onclick = () => { if (cop.length > 82) return; for (let k = 0; k < 7; k++) { const c = copeau(k * 5 + cop.length, true), t1 = performance.now() + k * 70; const pas = t => { const u = borne((t - t1) / 720); pose(c, calme ? 1 : 1 - Math.sqrt(1 - u)); if (u < 1) requestAnimationFrame(pas); }; pas(t1); } };

/* Réserver : midi rallume le soleil, soir allume la bougie */
function service(r, premier) { const midi = r.value === 'midi', s = $('#resa [name=heure]'); s.length = 0; for (let m = midi ? 720 : 1140; m <= (midi ? 825 : 1305); m += 15) s.add(new Option((m / 60 | 0) + ' h ' + String(m % 60).padStart(2, '0'))); if (!premier) force = midi ? 13 : 21.3; }
$$('[name=service]').forEach(r => r.addEventListener('change', () => service(r))); service($('[name=service]:checked'), true);
/* pousser une assiette à la souris */
if (matchMedia('(pointer:fine)').matches) for (const o of objets) { let d = null, x = 0, y = 0; o.e.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; d = [e.clientX - x, e.clientY - y, o.x - x, o.y - y]; o.e.setPointerCapture(e.pointerId); e.preventDefault(); }); o.e.addEventListener('pointermove', e => { if (!d) return; x = borne(e.clientX - d[0], -260, 260); y = borne(e.clientY - d[1], -260, 260); o.x = d[2] + x; o.y = d[3] + y; o.e.style.translate = `${x}px ${y}px`; }); o.e.addEventListener('pointerup', () => d = null); }
requestAnimationFrame(tour);
})();
