/* Commande à emporter et réservation, version de démonstration : rien ne part. Partagé par plusieurs sites. */
(() => {
const $ = s => document.querySelector(s), eur = n => n.toLocaleString('fr-BE', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2}) + ' €';
const panier = new Map(), dlg = $('#commande'), lignes = $('#lignes'), bouton = $('#panier');
function rends() {
  let n = 0, t = 0; lignes.replaceChildren();
  for (const [nom, {prix, q}] of panier) {
    n += q; t += prix * q;
    const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'), i = document.createElement('i');
    b.textContent = nom; i.textContent = eur(prix * q);
    for (const [signe, d, dit] of [['−', -1, 'Retirer un '], ['+', 1, 'Ajouter un ']]) { const k = document.createElement('button'); k.type = 'button'; k.textContent = signe; k.setAttribute('aria-label', dit + nom); k.onclick = () => { const e = panier.get(nom); e.q += d; if (e.q < 1) panier.delete(nom); rends(); }; s.append(k); if (d < 0) { const c = document.createElement('span'); c.textContent = q; s.append(c); } }
    li.append(b, s, i); lignes.append(li);
  }
  if (!n) { const li = document.createElement('li'); li.className = 'vide'; li.textContent = 'Rien pour le moment. Ajoutez un plat depuis la carte.'; lignes.append(li); }
  $('#total').textContent = eur(t); $('#envoi').disabled = !n; $('#livr') && ($('#livr').hidden = n < 2);
  bouton.hidden = !n; bouton.querySelector('span').textContent = n + (n > 1 ? ' plats, ' : ' plat, ') + eur(t); document.body.classList.toggle('plein', n > 0);
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-plat]'), o = e.target.closest('[data-ouvre]'), f = e.target.closest('[data-ferme]');
  if (a) { const nom = a.dataset.plat, x = panier.get(nom) || {prix: +a.dataset.prix, q: 0}; x.q++; panier.set(nom, x); rends(); const avant = a.dataset.mot || (a.dataset.mot = a.textContent); a.textContent = 'Ajouté'; clearTimeout(a.t); a.t = setTimeout(() => a.textContent = avant, 1100); }
  if (o) { e.preventDefault(); document.getElementById(o.dataset.ouvre).showModal(); }
  if (f) f.closest('dialog').close();
  if (e.target.matches('dialog')) e.target.close();
});
bouton.onclick = () => dlg.showModal();
document.querySelectorAll('dialog form').forEach(f => {
  const j = f.querySelector('[type=date]'), h = f.querySelector('[name=heure]'), fermes = (f.dataset.fermes || '').split(',').filter(Boolean).map(Number);
  const jour = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
  if (j) { const d = new Date(); while (fermes.includes(d.getDay())) d.setDate(d.getDate() + 1); j.min = jour(new Date()); j.value = jour(d); j.onchange = () => j.setCustomValidity(j.value && fermes.includes(new Date(j.value + 'T12:00').getDay()) ? 'La maison est fermée ce jour-là. Choisissez un autre jour.' : ''); }
  if (h && f.dataset.heures) for (const p of f.dataset.heures.split(',')) { const [a, b] = p.split('-').map(x => { const [u, v] = x.split(':'); return u * 60 + +v; }); for (let m = a; m <= b; m += 15) h.add(new Option(String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'))); }
  f.onsubmit = e => { e.preventDefault(); const m = f.parentElement.querySelector('.merci'), nom = f.elements.nom.value.trim(); m.querySelector('b').textContent = f.dataset.merci.replace('{nom}', nom).replace('{heure}', h ? h.value : ''); f.hidden = true; m.hidden = false; };
});
document.querySelectorAll('dialog').forEach(d => d.addEventListener('close', () => { const f = d.querySelector('form'), m = d.querySelector('.merci'); if (f && m && !m.hidden) { m.hidden = true; f.hidden = false; if (d === dlg) { panier.clear(); rends(); } } }));
rends();
/* jour en cours dans les horaires */
document.querySelectorAll('[data-j]').forEach(l => { if (l.dataset.j.split(',').includes(String(new Date().getDay()))) l.setAttribute('aria-current', 'date'); });
})();
