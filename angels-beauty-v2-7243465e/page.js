(() => {
const $ = s => document.querySelector(s), corps = document.body;
const intro = $('#intro'), film = $('#film'), g = film.getContext('2d', {alpha: false}), son = $('#son'), ombre = $('#ombre');
const vies = [$('#v0'), $('#v1'), $('#v2')];
const moments = [...document.querySelectorAll('.moment')].map(e => ({e, de: +e.dataset.de, a: +e.dataset.a}));
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), part = (x, a, b) => borne((x - a) / (b - a)), doux = x => x * x * (3 - 2 * x);

/* Images menées par le défilement : 0-33 l'envol, 34-59 les nuages, 60-115 les jambes, 116-175 le salon.
   Entre deux trajets, une vidéo en boucle prend le relais au même instant du décor : la scène ne s'arrête jamais. */
const N = 176, POSE = 110;
const TRAJETS = [[.09, .25, 0, 34], [.25, .34, 34, 60], [.34, .56, 60, POSE], [.77, .945, POSE, N - 1]];
const HALTES = [{v: vies[0], de: -1, a: .09, t: 0}, {v: vies[1], de: .56, a: .77, t: 3.64}, {v: vies[2], de: .945, a: 2, t: 1}];
/* Téléphone debout : où regarder dans l'image large (0 gauche, 1 droite), selon l'image du film et selon la seconde de l'intro */
const VISEE = [[0, .89], [12, .78], [24, .55], [34, .5], [56, .5], [64, .28], [82, .30], [96, .46], [110, .58], [116, .56], [132, .46], [150, .74], [162, .88], [175, .9]];
const VISEE_INTRO = [[0, .62], [1.6, .58], [4, .56], [5, .5], [7, .5], [7.6, .66], [9.6, .89], [12, .89]];
const debout = () => innerWidth <= 760 || innerWidth < innerHeight;
const images = Array(N); let charge = false, faite = -1;
function chargeFilm() {
  if (charge) return; charge = true;
  /* 8 paquets : d'abord une image sur huit, puis on affine */
  window.recoit = paquet => { for (const i in paquet) { const im = new Image(); im.onload = () => { images[i] = im; faite = -1; }; im.src = 'data:image/webp;base64,' + paquet[i]; } };
  const paquet = k => { if (k > 7) return; const e = document.createElement('script'); e.src = 'film' + k + '.js'; e.onload = e.onerror = () => paquet(k + 1); document.head.append(e); };
  paquet(0);
  vies[1].preload = vies[2].preload = 'auto';
}
function visee(T, i) { let k = 1; while (k < T.length - 1 && T[k][0] < i) k++; const [a, x] = T[k - 1], [b, y] = T[k]; return x + (y - x) * doux(part(i, a, b)); }
function dessine(pos) {
  let i = borne(Math.round(pos), 0, N - 1), d = 0; const v = i;
  while (d < N && !images[i]) { d++; if (images[v - d]) i = v - d; else if (images[v + d]) i = v + d; }
  const im = images[i]; if (!im || pos === faite) return; faite = pos;
  const L = film.width, H = film.height, e = Math.max(L / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * e, h = im.naturalHeight * e;
  g.drawImage(im, (L - w) * (debout() ? visee(VISEE, pos) : .5), (H - h) / 2, w, h);
}
function taille() { const p = $('#plateau'), d = Math.min(devicePixelRatio || 1, 2, 1920 / p.clientWidth); film.width = p.clientWidth * d; film.height = p.clientHeight * d; faite = -1; }
addEventListener('resize', taille); taille();

let cible = 0, p = 0, avant = 0, halte = -1, voileFilm = 0;
const course = () => document.documentElement.scrollHeight - innerHeight;
function scene(dt) {
  const h = HALTES.findIndex(x => p >= x.de && p < x.a);
  if (h !== halte) {
    if (h >= 0) { const {v, t} = HALTES[h]; try { v.currentTime = t; } catch (e) {} if (!calme) v.play().catch(() => {}); }
    halte = h;
  }
  /* la vidéo ne se montre qu'une fois prête ; d'ici là, l'image du film reste */
  const pret = h >= 0 && HALTES[h].v.readyState >= 2 && !HALTES[h].v.seeking;
  voileFilm = calme ? (pret ? 0 : 1) : borne(voileFilm + (pret ? -dt : dt) * 4.5);
  film.style.opacity = voileFilm;
  vies.forEach((v, k) => { const vu = k === h || (h < 0 && voileFilm < 1 && k === derniere); v.style.visibility = vu ? 'visible' : 'hidden'; if (!vu && !v.paused) v.pause(); });
  if (h >= 0) derniere = h;
  if (h < 0) { const [a, b, i, j] = TRAJETS.find(x => p < x[1]) || TRAJETS[3]; dessine(i + (j - i) * part(p, a, b)); }
  else if (voileFilm > 0 && faite < 0) dessine([0, POSE, N - 1][h]);
  let texte = 0;
  for (const m of moments) {
    const o = m.de < 0 ? 1 - part(p, m.a - .05, m.a) : m.a > 1 ? part(p, m.de, m.de + .03) : Math.min(part(p, m.de, m.de + .03), 1 - part(p, m.a - .03, m.a));
    m.e.style.opacity = o; m.e.style.visibility = o > .01 ? 'visible' : 'hidden'; texte = Math.max(texte, o);
    m.e.style.transform = `translate3d(0,${((m.de > 0 && p < (m.de + Math.min(m.a, 1)) / 2 ? 1 - o : o - 1) * 30).toFixed(1)}px,0)`;
  }
  ombre.style.opacity = texte; ombre.className = p > .85 ? 'fin' : '';
}
let derniere = 0;
function tour(t) {
  const dt = Math.min(.05, (t - avant) / 1000); avant = t;
  if (corps.classList.contains('intro')) { if (debout()) intro.style.objectPosition = visee(VISEE_INTRO, intro.currentTime) * 100 + '% 50%'; if (intro.ended || (intro.duration && intro.currentTime > intro.duration - .05)) entre(); }
  else { cible = borne(scrollY / course()); p += (cible - p) * (calme ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(cible - p) < .0002) p = cible; scene(dt); }
  requestAnimationFrame(tour);
}

/* Son */
const ambiance = new Audio('ambiance.mp3'); ambiance.loop = true; let sonore = false;
function regleSon() {
  son.textContent = sonore ? 'Couper le son' : 'Activer le son'; son.setAttribute('aria-pressed', sonore);
  if (sonore) ambiance.play().catch(() => { sonore = false; son.textContent = 'Activer le son'; }); else ambiance.pause();
}
son.onclick = () => { sonore = !sonore; regleSon(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) ambiance.pause(); else if (sonore) regleSon(); });

/* Entrée : l'intro finit exactement sur la première image de la boucle */
function entre() {
  if (!corps.classList.contains('intro')) return;
  corps.classList.remove('intro'); intro.pause(); scrollTo(0, 0); p = cible = 0; halte = -1; voileFilm = 0; chargeFilm(); scene(0);
}
$('#passer').onclick = entre;
$('#revoir').onclick = () => { scrollTo(0, 0); corps.classList.add('intro'); intro.currentTime = 0; intro.play().catch(entre); };
addEventListener('keydown', e => { if (e.key === 'Escape') entre(); });
document.querySelectorAll('[data-va]').forEach(a => a.onclick = e => { e.preventDefault(); va(+a.dataset.va); });
function va(x) {
  const d = scrollY, f = x * course(), t0 = performance.now(), T = 5200; if (calme) return scrollTo(0, f);
  let stop = false; const arret = () => stop = true; addEventListener('wheel', arret, {once: true, passive: true}); addEventListener('touchstart', arret, {once: true, passive: true});
  (function pas() { const k = borne((performance.now() - t0) / T); if (stop) return; scrollTo(0, d + (f - d) * doux(k)); if (k < 1) requestAnimationFrame(pas); })();
}
$('.marque').onclick = e => { e.preventDefault(); scrollTo({top: 0, behavior: calme ? 'auto' : 'smooth'}); };
history.scrollRestoration = 'manual';
if (calme) entre();
else { const q = intro.play(); if (q) q.catch(entre); intro.addEventListener('error', entre); setTimeout(chargeFilm, 5000); }
requestAnimationFrame(tour);
})();
