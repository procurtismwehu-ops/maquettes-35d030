(()=>{'use strict';
const $=s=>document.querySelector(s),film=$('#film'),g=film.getContext('2d'),calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const borne=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),part=(x,a,b)=>borne((x-a)/(b-a)),doux=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
/* Tout est mesuré dans la photo de la noix (1344 x 768). MX, MY : la marge ajoutée autour. */
const NX=671,NY=385,NW=640,CX=655,CY=397,MY=430;let MX=330,tel=false;
const ECLATS=[[[786.0,507.0],[800.0,507.0],[816.7,501.0],[832.0,492.0],[841.6,464.5],[843.8,435.4],[837.5,429.3],[813.9,429.8],[790.3,430.8],[774.1,454.3],[764.9,481.2],[767.8,496.8],[776.2,510.3]],[[655.7,297.9],[641.1,324.0],[626.4,350.2],[640.6,362.6],[651.4,378.0],[674.9,377.6],[698.4,378.0],[706.7,360.4],[699.7,337.9],[697.6,314.5],[676.8,305.8]],[[455.0,304.7],[454.0,306.0],[438.0,314.0],[437.0,323.0],[447.3,333.8],[459.0,343.0],[466.0,359.0],[465.0,367.0],[442.2,378.0],[456.0,379.5],[469.8,378.0],[460.4,341.9],[458.2,304.8]],[[789.3,304.9],[752.7,297.7],[717.2,286.0],[706.2,299.4],[697.6,314.5],[699.7,337.9],[706.7,360.4],[747.1,347.9],[784.9,328.7],[789.5,316.2]],[[598.0,509.0],[636.4,509.0],[674.0,516.6],[669.4,498.3],[670.1,479.4],[641.1,477.1],[612.3,472.4],[600.4,487.6],[588.0,502.3]],[[843.8,435.4],[841.6,464.5],[832.0,492.0],[834.0,491.0],[851.8,468.9],[872.8,449.8],[867.0,441.3]],[[626.4,350.2],[605.2,344.9],[584.4,338.2],[567.8,345.1],[569.3,361.5],[567.6,378.0],[609.5,376.6],[651.4,378.0],[640.6,362.6]],[[567.4,421.1],[587.7,429.3],[606.3,413.1],[628.3,402.0],[597.9,404.6],[567.5,402.0]],[[807.7,264.9],[805.0,261.0],[798.0,259.0],[784.0,265.0],[763.0,261.0],[750.3,264.7],[737.0,264.0],[716.0,252.0],[711.3,255.6],[711.7,271.3],[717.2,286.0],[752.7,297.7],[789.3,304.9],[800.5,285.8]],[[479.6,402.0],[464.3,402.2],[449.0,402.0],[469.0,406.0],[482.0,424.0],[482.5,428.2],[485.3,413.2]],[[868.0,327.0],[861.0,320.0],[837.0,316.0],[830.0,310.0],[828.0,300.0],[818.0,291.0],[816.0,277.0],[807.7,264.9],[800.5,285.8],[789.3,304.9],[789.5,316.2],[826.1,326.2],[861.3,340.3],[862.0,340.0],[864.4,337.9]],[[584.4,338.2],[605.2,344.9],[626.4,350.2],[641.1,324.0],[655.7,297.9],[646.0,276.0],[637.2,278.9],[633.0,284.0],[609.0,291.0],[602.3,290.6],[595.3,293.0],[594.2,316.6]],[[561.4,423.5],[550.5,453.5],[537.3,482.5],[559.5,492.5],[583.0,499.0],[588.0,502.3],[600.4,487.6],[612.3,472.4],[598.4,451.8],[587.7,429.3],[567.4,421.1]],[[567.8,345.1],[584.4,338.2],[594.2,316.6],[595.3,293.0],[593.6,290.1],[591.0,290.0],[582.0,301.0],[560.0,309.0],[550.0,309.0],[532.0,299.0],[522.0,301.0],[520.6,304.8],[532.2,324.6],[549.8,339.3]],[[698.4,378.0],[741.4,375.1],[784.4,378.0],[792.0,353.2],[784.9,328.7],[747.1,347.9],[706.7,360.4]],[[774.6,409.9],[777.0,402.0],[755.1,406.0],[733.3,402.0],[754.0,405.8]],[[790.3,430.8],[813.9,429.8],[837.5,429.3],[842.9,416.2],[842.8,402.0],[809.9,399.6],[777.0,402.0],[774.6,409.9],[784.3,419.0]],[[792.0,353.2],[784.4,378.0],[808.6,378.3],[832.8,378.0],[812.7,365.2]],[[784.9,328.7],[792.0,353.2],[812.7,365.2],[832.8,378.0],[854.5,378.0],[855.8,376.8],[857.7,364.7],[848.0,357.0],[848.0,347.0],[861.3,340.3],[826.1,326.2],[789.5,316.2]],[[868.0,373.0],[857.7,364.7],[855.8,376.8],[862.4,378.0],[877.0,378.0],[891.6,378.0]],[[837.5,429.3],[843.8,435.4],[867.0,441.3],[883.9,430.9],[888.0,411.0],[900.4,402.0],[871.6,403.5],[842.8,402.0],[842.9,416.2]],[[485.3,413.2],[482.5,428.2],[484.0,440.0],[500.3,461.3],[522.0,477.0],[537.3,482.5],[550.5,453.5],[561.4,423.5],[523.0,421.2]],[[688.5,456.6],[727.5,466.4],[764.9,481.2],[774.1,454.3],[790.3,430.8],[784.3,419.0],[774.6,409.9],[754.0,405.8],[733.3,402.0],[712.0,400.0],[690.7,402.0],[686.6,429.2]],[[872.8,449.8],[882.0,440.0],[883.9,430.9],[867.0,441.3]],[[688.5,456.6],[679.6,468.3],[670.1,479.4],[669.4,498.3],[674.0,516.6],[706.1,519.0],[738.0,523.0],[757.9,518.9],[776.2,510.3],[767.8,496.8],[764.9,481.2],[727.5,466.4]],[[567.5,402.0],[523.5,405.7],[479.6,402.0],[485.3,413.2],[523.0,421.2],[561.4,423.5],[567.4,421.1]],[[567.8,345.1],[549.8,339.3],[525.7,359.2],[500.8,378.0],[534.2,381.1],[567.6,378.0],[569.3,361.5]],[[717.2,286.0],[711.7,271.3],[711.3,255.6],[695.0,268.0],[686.0,266.0],[666.0,270.0],[653.0,265.0],[648.1,266.6],[646.0,276.0],[655.7,297.9],[676.8,305.8],[697.6,314.5],[706.2,299.4]],[[473.6,293.0],[470.0,292.0],[463.0,294.0],[455.0,304.7],[458.2,304.8]],[[469.8,378.0],[485.3,377.6],[500.8,378.0],[525.7,359.2],[549.8,339.3],[532.2,324.6],[520.6,304.8],[517.0,315.0],[502.0,324.0],[488.0,317.0],[488.0,301.0],[484.0,296.0],[473.6,293.0],[458.2,304.8],[460.4,341.9]],[[587.7,429.3],[598.4,451.8],[612.3,472.4],[641.1,477.1],[670.1,479.4],[679.6,468.3],[688.5,456.6],[686.6,429.2],[690.7,402.0],[659.5,399.6],[628.3,402.0],[606.3,413.1]]].map(P=>{let x=0,y=0;for(const q of P){x+=q[0];y+=q[1]}x/=P.length;y/=P.length;const p=new Path2D();P.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath();
  const dx=x-CX,dy=y-CY,h=n=>{const v=Math.sin(x*12.9898*n+y*78.233)*43758.5453;return v-Math.floor(v)};
  const xs=P.map(q=>q[0]),ys=P.map(q=>q[1]),bx=Math.min(...xs)-2,by=Math.min(...ys)-2,bw=Math.max(...xs)+2-bx,bh=Math.max(...ys)+2-by;
  return{p,bx,by,bw,bh,x,y,dx,dy,quand:Math.hypot(dx/255,dy/125)*.42+h(1)*.16,rot:(h(2)-.5)*3.4,z:.5+h(3)*1.5,v:.8+h(4)*.7}}).sort((a,b)=>a.z-b.z);
const im={},charge=(n,src)=>new Promise(ok=>{const i=new Image();i.decoding='async';i.onload=()=>{im[n]=i;ok()};i.onerror=ok;i.src=src});
let L,H,d,haut;
function taille(){L=innerWidth;H=film.clientHeight;d=Math.min(devicePixelRatio||1,2,2400/L);film.width=L*d;film.height=H*d;haut=L/H<1}
const poussieres=Array.from({length:34},(_,i)=>({a:(i*.618)%1,b:(i*.371)%1,c:.4+(i*.271)%.6}));
/* chaque éclat est découpé une fois dans la photo, puis seulement déplacé */
function taille_eclats(){const R=tel?1.3:1.9;for(const e of ECLATS){const c=document.createElement('canvas');c.width=e.bw*R;c.height=e.bh*R;const q=c.getContext('2d');q.scale(R,R);q.translate(-e.bx,-e.by);q.clip(e.p);q.drawImage(im.fermee,-MX,-MY,1344+2*MX,768+2*MY);e.c=c}}
/* V : x, y = point de la photo posé en X, Y de l'écran ; s = échelle */
const repere=V=>g.setTransform(d*V.s,0,0,d*V.s,d*(V.X-V.x*V.s),d*(V.Y-V.y*V.s)),nette=()=>g.setTransform(d,0,0,d,0,0);
const entiere=i=>g.drawImage(i,-MX,-MY,1344+2*MX,768+2*MY);
function vueSalle(z,p,V){ /* la vraie salle, vue par le trou puis plein écran */
  const s=im.salle,w=s.naturalWidth,h=s.naturalHeight,A=accueil(),S0=A.l*1.1/NW*600/w,S1=Math.max(L/w,H/h)*1.03,trou=Math.min(560*V.s/w,S1),S=Math.max(S0*Math.pow(S1/S0,z),trou),glisse=(p-.9)*.1;
  let x=mix(.5,haut?.47:.5,z)*w+(haut?glisse*w*1.4:glisse*w*.3),y=mix(.44,.5,z)*h;
  if(z>.6){x=borne(x,L/2/S,w-L/2/S);y=borne(y,H/2/S,h-H/2/S)}
  return{S,x,y,w,h}}
function noix(V,casse,t,z,p){
  repere(V);
  if(casse<=0||!im.ouverte){entiere(im.fermee)}
  else{
    if(im.salle){nette();const r=vueSalle(z,p,V),X=mix(V.X+(CX-V.x)*V.s,L/2,z),Y=mix(V.Y+(CY-V.y)*V.s,H/2,z);g.drawImage(im.salle,X-r.x*r.S,Y-r.y*r.S,r.w*r.S,r.h*r.S);
      if(z<1){const R=290*V.s,q=g.createRadialGradient(X,Y-20*V.s,R*.1,X,Y,R);q.addColorStop(0,'rgba(255,150,30,'+.1*(1-z)+')');q.addColorStop(.55,'rgba(60,22,0,'+.22*(1-z)+')');q.addColorStop(1,'rgba(20,6,0,'+.86*(1-z)+')');g.fillStyle=q;g.fillRect(0,0,L,H)}}
    if(z<.985){repere(V);entiere(im.ouverte)}
    if(casse<.05){repere(V);g.globalAlpha=1-casse/.05;entiere(im.fermee);g.globalAlpha=1}
  }
  /* la lumière respire */
  nette();const souffle=calme?.5:.5+.5*Math.sin(t/900)*Math.sin(t/2300+1),cx=V.X+(CX-V.x)*V.s,cy=V.Y+(390-V.y)*V.s,r=NW*V.s*(.4+.25*casse),f=(.12+.13*souffle)*(1+casse*.5)*(1-z);
  if(f>.004){g.globalCompositeOperation='lighter';g.save();g.translate(cx,cy);g.scale(1,.55+.2*casse);const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,`rgba(255,176,60,${f})`);q.addColorStop(.4,`rgba(255,140,30,${f*.35})`);q.addColorStop(1,'rgba(255,120,20,0)');g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r);g.restore();
    if(!calme&&casse>.08)for(const o of poussieres){const k=(o.b+t/9000*o.c)%1,x=CX+(o.a-.5)*420+Math.sin(t/1400+o.a*9)*14,y=CY+60-k*430;g.fillStyle=`rgba(255,200,120,${.75*Math.sin(Math.PI*k)*casse*(1-z)})`;g.beginPath();g.arc(V.X+(x-V.x)*V.s,V.Y+(y-V.y)*V.s,(1+o.c*1.5)*V.s,0,7);g.fill()}
    g.globalCompositeOperation='source-over'}
  /* les éclats de coquille */
  if(casse>0&&casse<1)for(const e of ECLATS){
    const fissure=part(casse,e.quand*.35,e.quand*.35+.14),k=part(casse,.12+e.quand*.55,.62+e.quand*.55);if(k>=1)continue;
    const vol=k*k*(1.4-.4*k)*e.v,n=Math.hypot(e.dx/2,e.dy)||1,dist=vol*1050+fissure*5,ux=e.dx/2/n*.9,uy=e.dy/n*.62-.12,ech=1+vol*e.z*1.7;
    const x=e.x+ux*dist*(haut?.55:1),y=e.y+uy*dist*(haut?1.25:1)+vol*vol*260;
    g.setTransform(d*V.s,0,0,d*V.s,d*(V.X+(x-V.x)*V.s),d*(V.Y+(y-V.y)*V.s));g.rotate(e.rot*vol+(e.rot*.02)*fissure);g.scale(ech,ech*(1-.35*Math.sin(Math.min(vol*2.2,1)*Math.PI)*.5));g.translate(-e.x,-e.y);
    g.save();g.translate(0,4*fissure+3*vol);g.fillStyle='#5a3312';g.fill(e.p);g.restore();
    g.drawImage(e.c,e.bx,e.by,e.bw,e.bh);if(vol>0){g.fillStyle=`rgba(4,20,8,${Math.min(.4,vol*.5)})`;g.fill(e.p)}
  }
  nette();
}
const accueil=()=>haut?{l:Math.min(L*.93,H*.56),y:H*.53}:{l:Math.min(H*.72,L*.5),y:H*.53};
function dessine(p,t){
  nette();g.imageSmoothingQuality='high';if(!im.fermee)return;
  const A=accueil(),casse=part(p,.05,.5),k=doux(part(p,.04,.42)),z=doux(part(p,.44,.8)),l=mix(A.l,A.l*1.1,k);
  noix({x:mix(NX,CX,k),y:mix(NY,CY,k),s:l/NW*Math.pow(haut?13:9,z),X:L/2,Y:mix(A.y,H*.47,k)},casse,t,z,p);
}

const piste=$('#piste'),venir=$('#venir'),semaine=$('#semaine'),tete=$('#haut'),moments=[['#accueil',-1,.1],['#dedans',.3,.52],['#vraie',.78,2]].map(([s,a,b])=>({e:$(s),a,b}));
let p=0,avant=0,cache=false;
function tour(t){
  requestAnimationFrame(tour);const dt=Math.min(.05,(t-avant)/1000);avant=t;
  const r=piste.getBoundingClientRect(),cible=borne(-r.top/(r.height-H)),v=venir.getBoundingClientRect(),fin=v.top<H;
  p+=(cible-p)*(calme?1:1-Math.exp(-dt*7));if(Math.abs(cible-p)<.0004)p=cible;
  tete.classList.toggle('pose',p>.54||semaine.getBoundingClientRect().top<70);
  const surFilm=r.bottom>0;
  for(const m of moments){const o=surFilm?Math.min(m.a<0?1:part(p,m.a,m.a+.05),m.b>1?1:1-part(p,m.b-.05,m.b)):0;m.e.style.opacity=o;m.e.style.visibility=o>.01?'visible':'hidden'}
  if(surFilm){film.style.visibility='visible';dessine(p,t)}
  else if(fin){film.style.visibility='visible';nette();g.fillStyle='#04230f';g.fillRect(0,0,L,H);if(im.fermee){const h=parseFloat(getComputedStyle(venir).paddingTop),l=haut?L*.92:Math.min(L*.5,H*.78),c=v.top+h*.53;noix({x:NX,y:NY,s:l/NW,X:L/2,Y:c},.62*(1-doux(part(-v.top+H,H*.55,H*1.2))),t,0,0)}}
  else film.style.visibility='hidden';
}
addEventListener('resize',taille);taille();
tel=Math.min(L,H)<700;if(tel)MX=50;const suf=tel?'-tel':'';
charge('fermee',`fermee${suf}.webp`).then(()=>{if(im.fermee)taille_eclats();return Promise.all([charge('ouverte',`ouverte${suf}.webp`),charge('salle','salle.webp')])});
requestAnimationFrame(tour);

/* Les noix de la semaine */
const jourB=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Brussels'}).format(new Date());let ouvert=false;
document.querySelectorAll('#noix li').forEach(li=>{const b=li.querySelector('button'),j=li.dataset.jour;
  if(j<jourB)li.classList.add('passe');if(j===jourB)li.classList.add('auj');
  if(!ouvert&&j>=jourB&&!b.classList.contains('tetue')){ouvert=true;const o=new IntersectionObserver(x=>{if(x[0].isIntersecting){setTimeout(()=>b.setAttribute('aria-expanded','true'),350);o.disconnect()}},{threshold:.6});o.observe(b)}
  b.onclick=()=>{if(b.classList.contains('tetue')){b.classList.remove('non');void b.offsetWidth;b.classList.add('non');return}b.setAttribute('aria-expanded',b.getAttribute('aria-expanded')!=='true')}});
if(!ouvert)$('#semaine .tete p').textContent='Un nouveau plat chaque midi, à 15 €. Voici les derniers. Le suivant est à l’ardoise.';

/* Onglets de la carte */
const ong=[...document.querySelectorAll('.onglets a')];
ong.forEach(a=>a.addEventListener('click',()=>{ong.forEach(o=>o.classList.toggle('ici',o===a))}));

/* Ouvert ou fermé, à l'heure de Bruxelles */
const SEM={2:[[720,840],[1110,1320]],3:[[720,840],[1110,1320]],4:[[720,840],[1110,1320]],5:[[720,840],[1110,1320]],6:[[1110,1320]]},EXC={'2027-01-01':[[1110,1320]]},NOMS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const plages=x=>{const k=x.toISOString().slice(0,10);return EXC[k]||SEM[x.getUTCDay()]||[]},hm=m=>`${Math.floor(m/60)} h${m%60?' '+m%60:''}`;
function etat(){const f=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Brussels',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  const j=new Date(Date.UTC(f.year,f.month-1,f.day)),m=f.hour*60+ +f.minute;
  for(const [a,b] of plages(j)){if(m>=a&&m<b)return`Ouvert, la cuisine tourne jusqu’à ${hm(b)}`;if(m<a)return`Fermé, ouvre aujourd’hui à ${hm(a)}`}
  for(let i=1;i<8;i++){const x=new Date(+j+i*864e5),q=plages(x);if(q.length)return`Fermé, ouvre ${i===1?'demain':NOMS[x.getUTCDay()]} à ${hm(q[0][0])}`}}
$('#etat').textContent=etat();

/* Réservation de démonstration : rien n'est envoyé */
const f=$('#resa'),heures=$('#heures'),err=$('.err');f.jour.min=jourB;
{let x=new Date(jourB+'T00:00Z');while(!plages(x).length)x=new Date(+x+864e5);f.jour.value=x.toISOString().slice(0,10)}
function creneaux(){const q=f.jour.value?plages(new Date(f.jour.value+'T00:00Z')):[];heures.textContent='';let n=0;
  for(const [a,b] of q)for(let m=a;m<=b-(b===840?30:60);m+=30){const l=document.createElement('label'),i=document.createElement('input'),s=document.createElement('span');i.type='radio';i.name='h';i.value=hm(m);i.checked=!n++;s.textContent=hm(m);l.append(i,s);heures.append(l)}
  err.textContent=q.length?'':'Le restaurant est fermé ce jour-là. Choisissez du mardi au samedi.'}
f.jour.onchange=creneaux;creneaux();
f.onsubmit=e=>{e.preventDefault();const h=f.querySelector('[name=h]:checked');
  if(!h)return creneaux();if(!f.prenom.value.trim()){err.textContent='Il manque votre prénom.';return f.prenom.focus()}
  if(f.tel.value.replace(/\D/g,'').length<9){err.textContent='Il manque un chiffre au numéro de téléphone.';return f.tel.focus()}
  const q=new Date(f.jour.value+'T00:00Z').toLocaleDateString('fr-BE',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}),D=document.createElement('div');D.className='fait';D.tabIndex=-1;
  D.innerHTML='<h3>C’est noté.</h3><p></p><p style="margin-top:12px">Ceci est une démonstration, rien n’a été envoyé. Pour une vraie table : <a href="tel:+3227331402">02 733 14 02</a>.</p>';
  D.querySelector('p').textContent=`${f.prenom.value.trim()}, table pour ${f.nb.value}, ${q} à ${h.value}.`;f.replaceChildren(D);D.focus()};
})();
