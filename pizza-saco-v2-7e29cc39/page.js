/* La suite de la page. Cartes, prix, adresses, horaires et téléphones : pizzasaco.com, relevés le 26/12/2026.
   Notes, nombres d'avis et mots les plus cités : fiches Google Maps, relevées le même jour. */
{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const lignes=t=>t.trim().split('\n').map(l=>{const[n,p,r='']=l.split('|');return{n,p,r}});

const LIEUX={
milcamps:{
 nom:'Avenue Milcamps',rue:'Avenue Milcamps 154',ville:'1030 Schaerbeek',court:'Avenue Milcamps 154, Schaerbeek',tel:'02 608 39 31',
 heures:'Lundi au samedi, 18 h à 23 h',midi:false,
 note:'4,5',avis:'907',maps:'https://www.google.com/maps/search/?api=1&query=Pizza+Saco+Avenue+Milcamps+154+Schaerbeek',
 mots:[['vin',22],['terrasse',10],['italienne',10],['succulentes',8]],
 pizzas:lignes(`
Base|13,50|Sauce tomate, mozzarella, origan
Prosciutto|14,50|Jambon
Chèvre|17,00|Fromage de chèvre, courgette, tomates séchées, crème de truffe
Rucola|16,50|Roquette, parmesan, tomates séchées
Torino|21,50|Aubergine, burrata, bresaola, roquette, tomates séchées
Soprana|19,50|Jambon de parme, roquette, parmesan, tomates séchées
Burrata|18,50|Burrata, courgette, aubergine, ail
Formaggi|16,50|Mozzarella, parmesan, gorgonzola, provolone
Bufapic|17,50|Chorizo, bufala, oignons
Vay Vay|19,50|Bufala cuite, courgette, speck, crème de truffe
Porcini|20,50|Cèpes, bufala, speck, crème de truffe
Coppa|19,50|Coppa, courgette, fromage de chèvre, crème de truffe
Ligure|17,00|Courgette, pignons, parmesan, basilic
Bufala|17,00|Bufala, tomates cerise, basilic
Bresaola|19,50|Bresaola, roquette, parmesan, tomates séchées
Lolik|19,50|Jambon de parme, bufala, tomates cerise, basilic
Lusine|19,50|Jambon de parme, courgette, pignons, parmesan, basilic
Mio|20,50|Fleur de brocoli, saucisson frais, ricotta, tomates cerise, tomates séchées
Pimo|19,50|Saucisson frais, piment, bufala
Carnaval|19,00|Chorizo, 4 fromages, oignons, piment
Speck|19,50|Speck, roquette, parmesan, crème de truffe
Country|18,50|4 fromages, œuf, tomates cerise, roquette
La Jay|19,50|Chorizo, bufala, œuf, artichaut, parmesan, tomates cerise
Tartufina|20,50|Ricotta, coppa, oignons, tomates cerise, tomates séchées, crème de truffe
Quattro|18,00|Champignons, artichaut, jambon, olives, ail
Crousti|17,00|Câpres, roquette, parmesan, tomates séchées (sans mozzarella)
Follia|20,00|Chorizo, courgette, piment, pignons, tomates cerise, bufala
Lorenzo|19,50|Saucisson frais, piment, tomates cerise, bufala
Rita|17,50|Sauce tomate, bufala, parmesan, basilic
Troffel|23,00|Bufala fumée, carpaccio de truffes, cèpes, bresaola, tomates cerise, roquette
Bufalabis|20,00|Bufala cuite et crue, tomates cerise, basilic
Boscaiol|20,50|Cèpes, bufala fumée, saucisson frais, piment, tomates cerise
Simone|20,50|Chorizo, saucisson frais, artichaut, provolone, pistaches
Lampadaria|22,50|Bufala cuite et crue, bresaola, tomates cerise, basilic
La Tnak|22,50|Burrata à la truffe, courgette, coppa
Guejouk|22,50|Saucisson frais, oignons, cèpes, bufala, ail
Mich Mich|20,50|4 fromages, saucisson, oignons`),
 autres:[['Salades',lignes(`
Campagne|17,00|Roquette, feta, olives, tomates cerise, oignons, pignons
Burratino|17,00|Burrata, roquette, tomates cerise, tomates séchées, artichaut
Bresaolina|19,00|Bresaola, roquette, mozzarella de bufala, pignons, tomates séchées
Parmigiano|19,00|Jambon de parme, parmesan, roquette, bufala, tomates cerise, tomates séchées`)],
 ['Desserts',lignes(`
Tiramisu|8,50
Mousse au chocolat|8,50
Coupe aux fruits des bois|8,50|Crème, fruits des bois
Coupe mascarpone|8,50|Mascarpone et framboises, pistaches
Coco givré|8,50|Glace`)]]},
croix:{
 nom:'Croix de Fer',rue:'Rue de la Croix de Fer 39',ville:'1000 Bruxelles',court:'Rue de la Croix de Fer 39, Bruxelles',tel:'02 511 02 07',
 heures:'Lundi au vendredi, 12 h à 15 h et 18 h à 23 h\nSamedi, 18 h à 23 h',midi:true,
 note:'4,5',avis:'164',maps:'https://www.google.com/maps/search/?api=1&query=Pizza+Saco+Rue+de+la+Croix+de+Fer+39+Bruxelles',
 mots:[['burrata',3],['bufala',2],['truffe',2],['pizza napolitaine',2]],
 pizzas:lignes(`
Base|15,50|Sauce tomate, mozzarella, origan
Chèvre|18,50|Tomates séchées, crème de truffe
Rucola|18,50|Roquette, parmesan, tomates séchées
Torino|22,50|Bresaola, roquette, tomates séchées
Soprana|20,50|Jambon de parme, roquette, parmesan, tomates séchées
Burrata|19,50|Burrata, courgette, aubergine, ail
Bufapic|19,50|Chorizo, bufala, oignons
Vay Vay|20,50|Bufala cuite, courgette, speck, crème de truffe
Porcini|23,00|Bufala, speck, crème de truffe
Coppa|21,50|Coppa, courgette, fromage de chèvre, crème de truffe
Ligure|19,50|Courgette, pignons, parmesan, basilic
Bufala|19,50|Bufala, tomates cerise, basilic
Bresaola|20,50|Bresaola, roquette, parmesan, tomates séchées
Lolik|21,50|Jambon de parme, bufala, tomates cerise, basilic
Lusine|21,50|Jambon de parme, courgette, pignons, parmesan, basilic
Mio|22,50|Fleur de brocoli, saucisson frais, tomates cerise, tomates séchées
Pimo|21,00|Saucisson frais, piment, bufala
Carnaval|20,50|Chorizo, 4 fromages, oignons, piment
Speck|24,00|Speck, roquette, parmesan, crème de truffe
Country|19,50|4 fromages, œuf, tomates cerise, roquette
La Jay|20,50|Chorizo, bufala, œuf, artichaut, parmesan, tomates cerise
Tartufina|23,50|Ricotta, coppa, oignons, tomates cerise, tomates séchées, crème de truffe
Crousti|18,50|Câpres, roquette, parmesan, tomates séchées (sans mozzarella)
Follia|22,50|Chorizo, courgette, piment, pignons, tomates cerise, bufala
Lorenzo|21,50|Saucisson frais, piment, tomates cerise, bufala
Rita|18,50|Sauce tomate, bufala, parmesan, basilic
Troffel|25,00|Bufala fumée, carpaccio de truffes, cèpes, bresaola, tomates cerise
Bufalabis|22,50|Bufala cuite et crue, tomates cerise
Boscaiola|22,50|Cèpes, bufala fumée, saucisson frais, piment, tomates cerise
Simone|22,50|Chorizo, saucisson frais, provolone, pistaches
Lampadaria|24,50|Bufala cuite et crue, bresaola, tomates cerise, basilic
La Tnak|26,00|Burrata à la truffe, courgette, coppa
Guejouk|24,50|Saucisson frais, oignons, cèpes, bufala, ail
Mich Mich|20,50|4 fromages, saucisson, oignons`),
 autres:[['Salades',lignes(`
Campagne|17,00|Roquette, feta, olives, tomates cerise, oignons, pignons
Burratino|18,00|Burrata, roquette, tomates cerise, tomates séchées, artichaut
Bresaolina|18,00|Bresaola, roquette, mozzarella de bufala, pignons, tomates séchées
Parmigiano|18,00|Jambon de parme, parmesan, roquette, bufala, tomates cerise, tomates séchées`)],
 ['Entrées à partager',lignes(`
Pour 2 personnes|13,50|Charcuterie, fromages, légumes italiens
Pour 4 personnes|18,50|Charcuterie, fromages, légumes italiens`)]]}
};

/* image, étiquette, mot cherché dans la recette */
const ENVIES=[['bufala','Bufala','bufala'],['burrata','Burrata','burrata'],['cepe','Cèpes','cèpes'],['chorizo','Chorizo','chorizo'],['parme','Jambon de parme','jambon de parme'],['coppa','Coppa','coppa'],['speck','Speck','speck'],['courg','Courgette','courgette'],['tom','Tomates cerise','tomates cerise'],['roquette','Roquette','roquette'],['basil','Basilic','basilic'],['oignon','Oignons','oignons'],['piment','Piment','piment']];
let lieu='milcamps';const envies=new Set();
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};

/* ---- la carte ---- */
const rang=(p,tourne)=>{const li=el('li');const n=el(tourne?'button':'span','n',p.n),r=el('span','r',p.r),x=el('span','x',p.p+'\u00a0€');
 const tete=el('div','tete'),d=el('div');tete.append(n,x);d.append(tete);if(p.r)d.append(r);
 if(tourne){const im=el('img');im.src=`img/v/${window.__saco.cle(p)}.webp`;im.alt='';im.width=im.height=78;im.loading='lazy';li.append(im);n.type='button';n.setAttribute('aria-label','Voir tourner la '+p.n);
  n.onclick=()=>{scrollTo({top:0,behavior:doux()});window.__saco.voir(p.n)}}
 li.append(d);li.dataset.r=p.r.toLowerCase();return li};
const doux=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
function carte(){
 const L=LIEUX[lieu];
 $('#pizzas').replaceChildren(...L.pizzas.map(p=>rang(p,true)));
 $('#autres').replaceChildren(...L.autres.map(([t,l])=>{const s=el('section');s.append(el('h3','',t));const u=el('ul');u.append(...l.map(p=>rang(p)));s.append(u);return s}));
 trier();
}
function trier(){
 let k=0;const v=[...envies];
 $$('#pizzas li').forEach(li=>{const ok=v.every(m=>li.dataset.r.includes(m));li.className=!v.length?'':ok?'oui':'non';k+=ok});
 $('#compte').textContent=k;$('#compte-mot').textContent=(k>1?'pizzas':'pizza')+(v.length?(k?' pour vous':''):' au feu de bois');
 $$('#envies button').forEach(b=>b.setAttribute('aria-pressed',envies.has(b.dataset.m)));
 $('#vider').hidden=!v.length;
}
ENVIES.forEach(([i,t,m])=>{const b=el('button');b.type='button';b.dataset.m=m;const im=el('img');im.src=`img/${i}.webp`;im.alt='';im.width=im.height=84;im.loading='lazy';b.append(im,el('span','',t));b.onclick=()=>{envies.has(m)?envies.delete(m):envies.add(m);trier()};$('#envies').append(b)});
$('#vider').onclick=()=>{envies.clear();trier()};

/* ---- réserver ---- */
const JOURS=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'],JL=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'],MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
let n=2,jour=null,heure=null;
const table=$('#table');
function couverts(){
 $('#n').textContent=n;$('#moins').disabled=n<2;$('#plus').disabled=n>7;
 while(table.children.length>n)table.lastChild.remove();
 while(table.children.length<n){const i=el('img');i.src=`img/p/${['la-tnak','bufala','carnaval','porcini','lolik'][table.children.length%5]}.webp`;i.alt='';i.style.setProperty('--r',(table.children.length*67%360)+'deg');table.append(i)}
 table.style.setProperty('--c',n<2?1:n<5?2:n<7?3:4);table.setAttribute('aria-label',n+(n>1?' pizzas sur la table':' pizza sur la table'));phrase();
}
$('#moins').onclick=()=>{n--;couverts()};$('#plus').onclick=()=>{n++;couverts()};
function creneaux(d){const o=[],a=new Date(),j=d.getDay(),add=(h1,h2)=>{for(let m=h1*60;m<=h2*60;m+=30){const q=new Date(d);q.setHours(0,m,0,0);if(q>a)o.push(Math.floor(m/60)+' h'+(m%60?' '+m%60:''))}};
 if(j===0)return o;if(LIEUX[lieu].midi&&j<6)add(12,14);add(18,22);return o}
const choix=(boite,liste,actif,clic)=>boite.replaceChildren(...liste.map(([v,t,s])=>{const b=el('button','',t);b.type='button';if(s)b.append(el('small','',s));b.setAttribute('aria-pressed',v===actif());b.onclick=()=>{clic(v);[...boite.children].forEach(c=>c.setAttribute('aria-pressed',c===b))};return b}));
let jours=[];
function agenda(){
 jours=[];for(let i=0;jours.length<6&&i<12;i++){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+i);if(creneaux(d).length)jours.push(d)}
 const cles=jours.map(d=>+d);if(!cles.includes(jour))jour=cles[0];
 choix($('#jours'),jours.map(d=>[+d,JOURS[d.getDay()],d.getDate()]),()=>jour,v=>{jour=v;heures()});heures();
}
function heures(){const l=creneaux(new Date(jour));if(!l.includes(heure))heure=l.includes('19 h 30')?'19 h 30':l[0];choix($('#heures'),l.map(h=>[h,h]),()=>heure,v=>{heure=v;phrase()});phrase()}
function phrase(){if(!jour||!heure)return;const d=new Date(jour);
 $('#phrase').textContent=`Une table pour ${n}, ${JL[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]} à ${heure}, ${LIEUX[lieu].rue.replace(/^./,c=>c.toLowerCase())}.`;$('#reponse').hidden=true}
$('#resa').onsubmit=e=>{e.preventDefault();$('#reponse').hidden=false;$('#reponse').focus()};

/* ---- changer d'adresse : la carte, les prix, les heures, le téléphone et la note suivent ---- */
function adresse(id){
 lieu=id;const L=LIEUX[id];
 $$('[data-lieu]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lieu===id));
 const[a,...b]=L.heures.split('\n');$('#entete').replaceChildren(L.court,el('br'),id==='croix'?'Lundi au samedi, midi en semaine':a);
 $$('.tel').forEach(t=>{t.textContent=L.tel;t.href='tel:+32'+L.tel.slice(1).replace(/ /g,'')});
 $('#note').textContent=L.note;$('#nb').textContent=L.avis;$('#vers-avis').href=L.maps;$('#avis-lieu').textContent=L.nom==='Croix de Fer'?'rue de la Croix de Fer':'avenue Milcamps';
 $('#mots').replaceChildren(...L.mots.map(([m,k])=>{const li=el('li','',m);li.style.setProperty('--k',k/L.mots[0][1]);li.append(el('small','',k+' avis'));return li}));
 const plein=n=>LIEUX.milcamps.pizzas.find(q=>q.n===(n==='Boscaiola'?'Boscaiol':n)).r;
 window.__saco.charger(L.pizzas.map(p=>({...p,recette:plein(p.n)})));
 carte();agenda();
}
$$('[data-lieu]').forEach(b=>b.onclick=()=>adresse(b.dataset.lieu));
$('#lieux').replaceChildren(...Object.values(LIEUX).map(L=>{const a=el('article');L.heures=L.heures.replace(/(\d+) h/g,'$1\u00a0h');a.append(el('h3','',L.rue),el('p','',L.ville));const h=el('p','h',L.heures);const t=el('a','',L.tel);t.href='tel:+32'+L.tel.slice(1).replace(/ /g,'');const m=el('a','','Itinéraire');m.href=L.maps;m.target='_blank';m.rel='noopener';const q=el('p','liens');q.append(t,m);a.append(h,q);return a}));
$$('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();$(a.getAttribute('href')).scrollIntoView({behavior:doux()})});
couverts();adresse('milcamps');
}
