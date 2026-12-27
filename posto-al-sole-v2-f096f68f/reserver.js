/* Demande de table, version de démonstration : rien ne part. */
(() => {
const f = document.querySelector('#resa form'), m = document.querySelector('#resa .merci'), j = f.elements.jour, fermes = f.dataset.fermes.split(',').map(Number);
const jour = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
const d = new Date(); while (fermes.includes(d.getDay())) d.setDate(d.getDate() + 1); j.min = jour(new Date()); j.value = jour(d);
j.onchange = () => j.setCustomValidity(j.value && fermes.includes(new Date(j.value + 'T12:00').getDay()) ? 'Le restaurant est fermé le samedi et le dimanche.' : '');
f.onsubmit = e => { e.preventDefault(); m.querySelector('b').textContent = f.dataset.merci.replace('{nom}', f.elements.nom.value.trim()).replace('{heure}', f.elements.heure.value); f.hidden = true; m.hidden = false; };
document.querySelectorAll('[data-j]').forEach(l => { if (l.dataset.j.split(',').includes(String(new Date().getDay()))) l.setAttribute('aria-current', 'date'); });
})();
