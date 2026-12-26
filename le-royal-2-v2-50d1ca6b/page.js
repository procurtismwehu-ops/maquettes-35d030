(() => {
const $ = s => document.querySelector(s), corps = document.body;
const table = $('#table'), feu = $('#feu'), intro = $('#intro'), film = $('#film'), g = film.getContext('2d', {alpha: false});
const lueur = $('#lueur'), noir = $('#noir'), ombre = $('#ombre'), meche = $('#meche i'), son = $('#son');
const moments = [...document.querySelectorAll('.moment')].map(e => ({e, de: +e.dataset.de, a: +e.dataset.a}));
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const part = (x, a, b) => borne((x - a) / (b - a));
const doux = x => x * x * (3 - 2 * x);
const cloche = (x, a, m, n, b) => x < m ? doux(part(x, a, m)) : 1 - doux(part(x, n, b));

/* Images du film menées par le défilement : 0 à 98 les brochettes, 99 à 169 le plateau */
const N = 170, COUPE = 99, images = Array(N);
let charge = false;
function chargeFilm() {
  if (charge) return; charge = true;
  /* neuf paquets d'images, du plus espacé au plus fin : la scène marche dès le premier */
  window.__image = (i, d) => { const im = new Image(); im.onload = () => { images[i] = im; dessinee = -1; }; im.src = 'data:image/webp;base64,' + d; };
  let c = 0; (function paquet() { if (c > 8) return; const s = document.createElement('script'); s.src = 'f/' + c++ + '.js'; s.onload = s.onerror = paquet; document.head.append(s); })();
}
let dessinee = -1, zoomDessine = 0;
function dessine(pos, zoom, min, max, haut) {
  let i = borne(Math.round(pos), min, max), d = 0;
  while (d < N && !images[i]) { d++; const a = i - d, b = i + d; if (a >= min && images[a]) i = a; else if (b <= max && images[b]) i = b; }
  const im = images[i]; if (!im || (i === dessinee && zoom === zoomDessine)) return;
  dessinee = i; zoomDessine = zoom;
  const W = film.width, H = film.height, debout = H > W, B = debout ? H * .7 : H;      /* téléphone : l'image occupe le haut, le texte le bas */
  const e = Math.max(W / im.naturalWidth, B / im.naturalHeight) * zoom, w = im.naturalWidth * e, h = im.naturalHeight * e;
  const y = (B - h) / 2 - (debout ? 0 : haut * H);
  g.fillStyle = '#07060a'; g.fillRect(0, 0, W, H); g.drawImage(im, (W - w) / 2, y, w, h);
  const bas = Math.min(H, y + h), d2 = g.createLinearGradient(0, bas - H * .2, 0, bas); d2.addColorStop(0, 'rgba(7,6,10,0)'); d2.addColorStop(1, '#07060a');
  if (bas < H) { g.fillStyle = d2; g.fillRect(0, bas - H * .2, W, H * .2 + 2); }
}

/* Étincelles, toujours en vie */
const cb = $('#braises'), b = cb.getContext('2d'); let points = [], VW, VH;
function taille() {
  VW = innerWidth; VH = innerHeight; const d = Math.min(devicePixelRatio || 1, 2);
  const L = $('#plateau').clientHeight;
  film.width = Math.min(1920, VW * d); film.height = film.width * L / VW; dessinee = -1;
  cb.width = VW; cb.height = L;
}
addEventListener('resize', taille); taille();
function etincelles(dt, force, mx) {
  b.clearRect(0, 0, cb.width, cb.height);
  if (!calme && Math.random() < dt * (7 + 90 * force)) points.push({x: VW * (.5 + (Math.random() - .5) * mx), y: cb.height * (force > .2 ? 1 : .52), vx: (Math.random() - .5) * 40, vy: -60 - Math.random() * 190, v: 1, r: .7 + Math.random() * 1.5, s: Math.random() * 9});
  b.globalCompositeOperation = 'lighter';
  points = points.filter(p => {
    p.v -= dt * .5; p.s += dt * 4; p.x += (p.vx + Math.sin(p.s) * 26) * dt; p.y += p.vy * dt; p.vy *= 1 - dt * .3;
    if (p.v <= 0) return false;
    b.strokeStyle = `rgba(255,${120 + 110 * p.v | 0},${50 * p.v | 0},${p.v})`; b.lineWidth = p.r; b.lineCap = 'round';
    b.beginPath(); b.moveTo(p.x, p.y); b.lineTo(p.x - p.vx * .02, p.y - p.vy * .025); b.stroke();
    return true;
  });
}

/* La scène : p va de 0 (accueil) à 1 (fin) */
const FIN = 1.2;
let cible = 0, p = 0, avant = 0, repos = 0;
const course = () => document.documentElement.scrollHeight - innerHeight;
function scene(t, dt) {
  const enFilm = p > .29 && p < .885;
  table.style.visibility = enFilm ? 'hidden' : 'visible'; film.style.visibility = enFilm ? 'visible' : 'hidden';
  if (!enFilm) {
    const z = p < .5 ? 1 + 6.5 * Math.pow(part(p, .02, .29), 2.6) + .05 * part(p, 0, .12) : 1 + .55 * (1 - doux(part(p, 1.06, 1.17))) + .5 * Math.pow(1 - part(p, .885, .98), 2);
    table.style.transformOrigin = p < .5 ? '49% 43%' : '49% 12%';
    table.style.transform = `scale(${z.toFixed(4)})`;
    if (table.paused && !corps.classList.contains('intro')) table.play().catch(() => {});
  } else {
    if (!table.paused) table.pause();
    repos += dt; const vie = calme ? 0 : Math.sin(repos * 1.15) * 5;       /* l'image respire même sans défiler */
    if (p < .6) dessine(6 + 80 * (1 - Math.pow(1 - part(p, .3, .57), 1.9)) + vie, 1.04 + .5 * Math.pow(1 - part(p, .29, .37), 2) + .5 * Math.pow(part(p, .54, .6), 2), 0, COUPE - 1, .07);
    else dessine(COUPE + 6 + 58 * part(p, .6, .86) + vie, 1.04 + .4 * Math.pow(1 - part(p, .6, .69), 2), COUPE + 1, N - 1, .15);
  }
  const f = Math.max(cloche(p, .17, .275, .305, .39), cloche(p, .53, .59, .612, .69));
  feu.style.opacity = f; feu.style.transform = `scale(${1 + .5 * f},${1.05 + .75 * f})`;
  if (f > 0 && feu.paused) feu.play().catch(() => {}); if (f === 0 && !feu.paused) feu.pause();
  lueur.style.opacity = Math.max(cloche(p, .225, .28, .3, .345), cloche(p, .56, .595, .607, .645));
  noir.style.opacity = cloche(p, .845, .882, .89, .94);
  ombre.style.opacity = 1 - .6 * f;
  etincelles(dt, f, p > .29 && p < .6 ? .9 : .4);
  for (const m of moments) {
    const o = m.de < 0 ? 1 - part(p, m.a - .06, m.a) : m.a >= 2 ? part(p, m.de, m.de + .03) : Math.min(part(p, m.de, m.de + .035), 1 - part(p, m.a - .03, m.a));
    m.e.style.opacity = o; m.e.style.visibility = o > .01 ? 'visible' : 'hidden';
    m.e.style.transform = `translate3d(0,${((p < (m.de + m.a) / 2 && m.de > 0 ? 1 - o : o - 1) * 34).toFixed(1)}px,0)`;
  }
  meche.style.transform = `scaleX(${p / FIN})`;
}
function tour(t) {
  const dt = Math.min(.05, (t - avant) / 1000); avant = t;
  if (corps.classList.contains('intro')) {
    const x = intro.currentTime / (intro.duration || 15); meche.style.transform = `scaleX(${x})`;
    if (intro.currentTime > 14.9 || intro.ended) entre();
  } else {
    cible = borne(scrollY / course()) * FIN; p += (cible - p) * (calme ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(cible - p) < .0002) p = cible;
    scene(t, dt);
  }
  requestAnimationFrame(tour);
}

/* Son */
const ambiance = new Audio('ambiance.mp3'); ambiance.loop = true; ambiance.volume = .7;
let sonore = false;
function regleSon() {
  son.textContent = sonore ? 'Couper le son' : 'Activer le son'; son.setAttribute('aria-pressed', sonore);
  const dansIntro = corps.classList.contains('intro');
  intro.muted = !sonore; 
  if (sonore && !dansIntro) ambiance.play().catch(() => { sonore = false; son.textContent = 'Activer le son'; }); else ambiance.pause();
}
son.onclick = () => {
  sonore = !sonore;
  if (sonore && corps.classList.contains('intro')) ambiance.play().then(() => { if (corps.classList.contains('intro')) ambiance.pause(); }).catch(() => {}); /* débloque le son pour la suite */
  regleSon();
};
document.addEventListener('visibilitychange', () => { if (document.hidden) ambiance.pause(); else if (sonore) regleSon(); });

/* Entrée et retour */
function entre() {
  if (!corps.classList.contains('intro')) return;
  const suite = intro.currentTime > 11.9 ? intro.currentTime - 11.9 : 0;
  try { table.currentTime = suite; } catch (e) {}
  table.play().catch(() => {});
  intro.pause(); corps.classList.remove('intro'); scrollTo(0, 0); p = cible = 0; chargeFilm(); regleSon(); scene(0, 0);
}
$('#passer').onclick = entre;
$('#revoir').onclick = () => { corps.classList.add('intro'); intro.currentTime = 0; regleSon(); intro.play().catch(entre); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) entre(); });
document.querySelectorAll('[data-va]').forEach(a => a.onclick = e => { e.preventDefault(); va(+a.dataset.va); });
function va(x) {
  const d = scrollY, f = x / FIN * course(), t0 = performance.now(), T = 4200;
  if (calme) return scrollTo(0, f);
  let stop = false; const arret = () => stop = true;
  addEventListener('wheel', arret, {once: true, passive: true}); addEventListener('touchstart', arret, {once: true, passive: true});
  (function pas() { const k = borne((performance.now() - t0) / T); if (stop) return; scrollTo(0, d + (f - d) * doux(k)); if (k < 1) requestAnimationFrame(pas); })();
}
$('.marque').onclick = e => { e.preventDefault(); scrollTo({top: 0, behavior: calme ? 'auto' : 'smooth'}); };

/* La carte */
const CARTE = {
  "Mezze froids":[["Houmous","Pois chiches, crème de sésame, citron frais et huile d'olive vierge extra","10,00","61"],["Moutabal","Caviar d'aubergines grillées, crème de sésame, citron et pointe d'ail","11,00"],["Mouhamara","Poivrons rouges grillés, noix concassées et épices fumées","11,00","63"],["Taboulé","Persil haché, tomates, oignons nouveaux, menthe et boulgour","12,00","93"],["Fattouche","Crudités, herbes fraîches, pain pita grillé et vinaigrette au sumac","12,00"],["Labneh","Fromage blanc libanais à l'ail et à la menthe séchée","10,00","81"],["Warak Arich","Feuilles de vigne farcies au riz, tomates et persil, sauce citronnée","12,00","84"],["Moussaka","Aubergines, tomates, pois chiches et oignons mijotés à l'ail","13,00"],["M'dardara","Riz et lentilles brunes, oignons frits croustillants","10,00"],["Loubia B'zeit","Haricots verts mijotés à la tomate, ail et oignons","10,00"],["Bourgoul Bi Banadoura","Boulgour mijoté aux tomates fraîches et herbes","10,00"],["Kebbé Nayeh","Tartare de bœuf libanais au boulgour fin, oignons et menthe","16,00"]],
  "Beignets et accompagnements":[["Falafel (5 pc)","Boulettes végétariennes aux fèves et pois chiches","10,00","65"],["Kebbeh Meklieh","Boulettes de blé concassé farcies à la viande et aux pignons","13,00","42"],["Samboussik Lahmeh (4 pc)","Chaussons à la viande et pignons de pin","12,00","77"],["Rkakat Jibneh (4 pc)","Feuilletés au fromage, origan et thym","12,00","64"],["Samboussik Poulet (4 pc)","Chaussons farcis au poulet","11,00"],["Samboussik Jebneh (4 pc)","Chaussons au fromage et légumes","10,00"],["Samboussik aux épinards (4 pc)","","10,00"],["Riz aux vermicelles","Riz basmati aux vermicelles dorés au beurre","10,00"],["Frites fraîches","","11,00"],["Plat de frites","","9,00"]],
  "Mezze chauds":[["Arayess","Pain farci grillé, kofta, persil et oignon","15,00","70"],["Crevettes à la libanaise","Sautées à l'ail, tomates fraîches et coriandre","17,00"],["Houmous Bi Lahmeh","Houmous aux morceaux de viande et pignons de pin","15,00"],["Jawaneh","Ailes de poulet marinées, grillées, ail, citron et coriandre","14,00"],["Kellaj Halloumi","Pain grillé farci au halloumi","14,00"],["Makanek","Saucisse grillée, marmelade de grenade","16,00"],["Sejouk aux légumes","Saucisse grillée, légumes sautés, sauce citron rouge épicée","16,00"],["Sawda Djej","Foies de volaille poêlés au citron et à l'ail","15,00"],["Batata Harra","Pommes de terre épicées","11,00"]],
  "Plats":[["Brochettes mixtes","Viande, poulet et kefta, houmous, moutabal, salade et frites","25,00","36"],["Brochettes de kefta","3 kefta, houmous, moutabal, salade et frites","25,00","82"],["Brochettes de viande","3 brochettes, houmous, moutabal, salade et frites","27,00","51"],["Brochettes de poulet","3 brochettes, houmous, moutabal, salade et frites","25,00","95"],["Côtelettes d'agneau","3 portions, houmous, moutabal, salade et frites","28,00"],["½ poulet grillé","Houmous, moutabal, salade et frites","27,00"],["Ailes de poulet","8 ailes, houmous, moutabal, salade et frites","25,00"],["Brochettes de foie","3 brochettes, houmous, moutabal, salade et frites","24,00"],["Plat de falafels","5 pièces, houmous, moutabal, salade et frites","24,00"],["Plat végétarien","Salade, houmous, baba ganouj, boulgour, loubia","23,00","90"]],
  "Grillades":[["Grillade mixte ½ kg","","30,00","44"],["Grillade mixte 1 kg","Nombre de pièces au choix","50,00"],["Chiche taouk 1 kg","15 brochettes","50,00"],["Agneau, viande rouge 1 kg","","55,00"],["Kefta 1 kg","","55,00"],["Poulet grillé entier","Avec frites et salade","25,00"]],
  "Poissons":[["Dorade grillée","Filet de dorade, salade mixte, riz, sauce rouge","33,00","45"],["Espadon grillé","Filet d'espadon, sauce royale, salade et frites","33,00"]],
  "Desserts":[["Kunefe","Cheveux d'ange croustillants, fromage fondant, sirop","10,00","73"],["Katayef Ashta","Crêpes farcies à la crème","10,00"],["Baklava","Feuilleté croustillant au miel et aux fruits secs","10,00"]],
  "Boissons":[["Ayran","","2,50","71"],["Jus d'orange bio","","6,00"],["Sodas (Coca-Cola, Fanta, Schweppes, Tropico)","","2,50"],["Eau plate ou gazeuse 50 cl","","5,00"]]
  };
const el = (t, x) => { const e = document.createElement(t); if (x) e.textContent = x; return e; };
const noms = ['Formules', 'Mezze froids', 'Mezze chauds', 'Beignets et accompagnements', 'Grillades', 'Plats', 'Poissons', 'Desserts', 'Boissons'], onglets = $('.onglets'), plats = $('.plats');
CARTE.Formules = [['Formule Royale, pour 2', '3 mezze froids, 2 mezze chauds, salade mixte, brochettes de poulet et de kofta, 2 desserts', '65,00'], ['Formule Gold, pour 3', '3 mezze froids, 3 mezze chauds, salade mixte, brochettes de poulet, de kofta et d’agneau, 4 desserts', '120,00']];
function montre(n) {
  [...onglets.children].forEach(b => { const ici = b.textContent === n; b.setAttribute('aria-selected', ici); b.tabIndex = ici ? 0 : -1; });
  plats.replaceChildren(...CARTE[n].map(([nom, detail, prix]) => { const l = el('li'); l.append(el('b', nom), el('i', prix.replace(',00', '') + '\u00a0€')); if (detail) l.append(el('span', detail)); return l; }));
  $('#carte').scrollTop = 0;
}
noms.forEach(n => { const b = el('button', n); b.type = 'button'; b.setAttribute('role', 'tab'); b.onclick = () => montre(n); onglets.append(b); });
onglets.onkeydown = e => { const s = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (!s) return; const k = [...onglets.children], b = k[(k.indexOf(document.activeElement) + s + k.length) % k.length]; b.focus(); b.click(); };
montre('Formules');

/* La réservation, en démonstration : rien n'est envoyé ni gardé */
const f = $('#resa form'), merci = $('.merci');
const HEURES = [[690, 1650], [720, 1440], [720, 1410], [690, 1650], [690, 1650], [690, 1650], [690, 1650]];   /* dimanche à samedi, en minutes */
const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const demain = new Date(Date.now() + 864e5); f.jour.min = iso(new Date()); f.jour.value = iso(demain);
const lisible = m => `${Math.floor(m / 60) % 24} h${m % 60 ? ' ' + m % 60 : ''}${m >= 1440 ? ' (la nuit)' : ''}`;
function heures() {
  const garde = +f.heure.value || 1200, [a, z] = HEURES[new Date((f.jour.value || iso(demain)) + 'T12:00').getDay()];
  f.heure.replaceChildren(); for (let m = a; m <= z - 60; m += 30) { const o = el('option', lisible(m)); o.value = m; f.heure.append(o); }
  f.heure.value = Math.min(garde, z - 60);
}
f.jour.onchange = heures; heures();
for (let i = 1; i <= 20; i++) { const o = el('option', i === 1 ? '1 personne' : i + ' personnes'); o.value = i; f.nb.append(o); } f.nb.value = 4;
f.onsubmit = e => {
  e.preventDefault();
  const jour = new Date(f.jour.value + 'T12:00').toLocaleDateString('fr-BE', {weekday: 'long', day: 'numeric', month: 'long'});
  const a = el('a', 'Appeler le 0497 99 95 55'); a.className = 'b plein'; a.href = 'tel:+32497999555';
  merci.replaceChildren(el('h3', `${jour[0].toUpperCase() + jour.slice(1)}, ${lisible(+f.heure.value)}, ${f.nb.selectedOptions[0].textContent}.`), el('p', 'Voilà ce que le restaurant recevrait. Ce site est une démonstration, rien n’a été envoyé. Pour une vraie table, appelez-les.'), a);
  f.hidden = true; f.style.display = 'none'; merci.hidden = false; $('#resa').scrollTop = 0; f.reset(); f.jour.value = iso(demain); heures(); f.nb.value = 4;
};
document.querySelectorAll('[data-ouvre]').forEach(b => b.onclick = () => { const d = $('#' + b.dataset.ouvre); if (d.id === 'resa') { f.style.display = ''; f.hidden = false; merci.hidden = true; } d.showModal(); d.scrollTop = 0; });
document.querySelectorAll('dialog').forEach(d => { d.querySelector('[data-ferme]').onclick = () => d.close(); d.onclick = e => { if (e.target === d && e.clientX < d.getBoundingClientRect().left) d.close(); }; });

history.scrollRestoration = 'manual';
if (calme) entre();
else { const q = intro.play(); if (q) q.catch(entre); intro.addEventListener('error', entre); setTimeout(chargeFilm, 4000); }
requestAnimationFrame(tour);
})();
