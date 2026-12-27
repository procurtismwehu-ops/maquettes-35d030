const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const doux=matchMedia('(prefers-reduced-motion:reduce)').matches,borne=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lis=x=>x*x*(3-2*x);
/* ---------- horaires, heure de Bruxelles ---------- */
const M=[12,14.75],S=[18,22.75],J=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'],H=[0,1,2,3,4,5,6].map(j=>j==3?[]:[M,S]);
const REPRISE=new Date(2027,0,2); // Google affiche fermé jusqu'au samedi 2 janvier 2027 à midi
const bxl=()=>new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Brussels'})),hh=h=>Math.floor(h)+'\u00a0h'+(h%1?'\u00a0'+String(Math.round(h%1*60)).padStart(2,'0'):'');
(function(){const d=bxl(),h=d.getHours()+d.getMinutes()/60;let s;if(d<REPRISE){s='Rouvre samedi 2 janvier';$('#conge').hidden=false}else{const o=H[d.getDay()].find(x=>h>=x[0]&&h<x[1]);if(o)s='Ouvert, ferme à '+hh(o[1]);else{const n=H[d.getDay()].find(x=>x[0]>h);let k=0;if(!n){k=1;while(!H[(d.getDay()+k)%7].length)k++}const j=(d.getDay()+k)%7;s='Fermé, ouvre '+(k==0?'':k==1?'demain ':J[j]+' ')+'à '+hh((n||H[j][0])[0])}}
 $('#etat').textContent=s;$(`#horaires tr[data-j="${d.getDay()}"]`).className='auj'})();
/* ---------- la forêt ---------- */
const SC=window.CLAIRIERES,N=SC.length,scene=$('.scene'),cv=$('#foret'),f2=$('#feuilles'),x2=f2.getContext('2d'),F=Foret(cv);
let W,Ht,D,mob,p=0,mx=0,my=0,cx=0,cy=0,vis=true,actuel=-1,av=0;const etat=SC.map(()=>({pret:0}));let feu=[];
const charge=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s});
function titre(k){const s=SC[k],c=document.createElement('canvas'),q=mob?s.mt:s.dt,w=Math.min(2048,Math.round(q[2]*W*D)),h=Math.round(w*(q[3]*Ht)/(q[2]*W));c.width=w;c.height=h;const x=c.getContext('2d');x.font=`italic 700 100px Bodoni`;const m=x.measureText(s.n),z=Math.min(w*.94/m.width,h*.92/112);x.font=`italic 700 ${100*z}px Bodoni`;x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle='#fff';x.fillText(s.n,w/2,h/2+30*z);return c}
async function prepare(k){const e=etat[k];if(!SC[k]||e.pret||!F)return;e.pret=1;const [a,b]=await Promise.all([charge(`img/${SC[k].k}.webp`),charge(`img/${SC[k].k}-p.webp`)]);await document.fonts.load('italic 700 40px Bodoni');e.img=F.tex(a);e.prof=F.tex(b);e.txt=F.tex(titre(k));e.c=SC[k].c;e.pt=SC[k].pt;e.pl=SC[k].pl;e.enc=(SC[k].enc||[1,.965,.88]);e.tb=mob?SC[k].mt:SC[k].dt;e.pret=2}
function taille(){const w0=W,m0=mob;W=cv.clientWidth;Ht=cv.clientHeight;mob=W<=760;D=Math.min(devicePixelRatio||1,mob?2:1.5);F&&F.taille(Math.round(W*D),Math.round(Ht*D));f2.width=W*Math.min(D,1.25);f2.height=Ht*Math.min(D,1.25);x2.setTransform(Math.min(D,1.25),0,0,Math.min(D,1.25),0,0);if(w0&&(w0!=W||m0!=mob))etat.forEach((e,k)=>{if(e.pret==2){F.libere(e.txt);e.txt=F.tex(titre(k));e.tb=mob?SC[k].mt:SC[k].dt}})}
/* les feuilles que l'on écarte pour passer d'une clairière à l'autre */
const L=[...Array(22)].map((_,i)=>{const c=i%6,r=i%4,x=(c+.5)/6-.5+((i*37)%10-5)/70,y=(r+.5)/4-.5+((i*53)%10-5)/60;return{x,y,a:Math.atan2(y||.05,x||.05),s:.8+((i*29)%10)/20,o:((i*53)%10)/10*6.28,d:((i*7)%5)*.035,k:i%3==0?0:1,q:Math.hypot(x,y)}}).sort((a,b)=>b.q-a.q);
const mo=[...Array(46)].map((_,i)=>({x:Math.random(),y:Math.random(),v:.004+Math.random()*.012,r:.6+Math.random()*1.8,f:Math.random()*6.28}));
function feuilles(g,t){x2.clearRect(0,0,W,Ht);
 const s=SC[borne(Math.round(p*N-.5),0,N-1)];x2.fillStyle=s.poudre||'#ffeec0';if(!doux)for(const m of mo){m.y+=(s.neige?1:-.35)*m.v*.016*8;m.x+=Math.sin(t*.4+m.f)*.0002;if(m.y<-.02)m.y=1.02;if(m.y>1.02)m.y=-.02;x2.globalAlpha=.25+.35*Math.sin(t*1.3+m.f)**2;x2.beginPath();x2.arc(m.x*W+cx*m.r*8,m.y*Ht+cy*m.r*6,m.r*(s.neige?1.5:1),0,7);x2.fill()}x2.globalAlpha=1;
 if(g<=0||g>=1||!feu.length)return;const Dg=Math.hypot(W,Ht);
 /* elles entrent par les bords, ferment la vue, puis s'ouvrent sur la clairière suivante */
 for(const l of L){const c=lis(borne((1-Math.abs(2*g-1)-l.d)/.72));if(c<=0)continue;const loin=(1-c)*Dg*.95,im=feu[l.k],w=Dg*(mob?.46:.42)*l.s*(1.25-.25*c);x2.save();x2.translate(W/2+l.x*W*1.05+Math.cos(l.a)*loin+cx*14,Ht/2+l.y*Ht*1.05+Math.sin(l.a)*loin);x2.rotate(l.o+(g-.5)*(l.k?1.1:-1.1));x2.drawImage(im,-w/2,-w/2,w,w);x2.restore()}}
function image(ms){requestAnimationFrame(image);const t=doux?0:ms/1000,dt=Math.min(.05,(ms-av)/1000);av=ms;if(!vis||!F)return;cx+=(mx-cx)*Math.min(1,dt*3);cy+=(my-cy)*Math.min(1,dt*3);
 /* chaque clairière : on avance, puis on écarte les feuilles */
 const e=p*N,s=borne(Math.floor(e+.0001),0,N-1),u=e-s,T=.16;let k=s,z=u,g=0;
 if(s<N-1&&u>1-T)g=(u-1+T)/(2*T);else if(s>0&&u<T)g=.5+u/(2*T);prepare(k);prepare(k+1);
 const om=g?Math.min(1,Math.max(0,1.35-Math.abs(g-.5)*4.6)):0,q=etat[k];if(q.pret==2)F.dessine(q,{z:lis(borne(z))*.5+z*.5,t,mx:cx*.012+Math.sin(t*.21)*.003,my:cy*.008+Math.sin(t*.17)*.002,ombre:lis(borne(om)),vt:1});
 feuilles(g,t)}
/* ---------- défilement ---------- */
const vol=$$('.volet'),idx=$$('#index button');
function defile(){const r=scene.getBoundingClientRect();p=borne(-r.top/(r.height-innerHeight));vis=r.bottom>0;const e=p*N,s=borne(Math.floor(e),0,N-1),u=e-s,k=s==0?(u<.5?0:-1):u>.2&&(u<.85||s==N-1)?s:-1;
 if(k!=actuel){actuel=k;vol.forEach(v=>v.classList.toggle('on',+v.dataset.s==k))}document.body.classList.toggle('dedans',r.bottom>60);
 $('#index').classList.toggle('on',e>.8);idx.forEach(b=>b.setAttribute('aria-current',+b.dataset.v==s))}
const vers=k=>{const h=scene.offsetHeight-innerHeight;scrollTo({top:h*(k+(k?.42:0))/N,behavior:doux?'auto':'smooth'})};idx.forEach(b=>b.onclick=()=>vers(+b.dataset.v));$('#entrer').onclick=()=>vers(1);
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}},{passive:true});
addEventListener('scroll',defile,{passive:true});addEventListener('resize',()=>{taille();defile()});taille();defile();if(!F)document.body.classList.add('fixe');prepare(0).then(()=>{prepare(1);Promise.all([charge('img/f1.webp'),charge('img/f2.webp')]).then(a=>feu=a.filter(Boolean).length==2?a:[])});requestAnimationFrame(image);
/* ---------- recherche dans la carte ---------- */
const nu=s=>s.toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
$$('#liste li').forEach(l=>l.r=nu(l.dataset.t+' '+l.closest('section').querySelector('.fam').textContent));
$('#q').oninput=e=>{const m=nu(e.target.value).trim().split(/\s+/).map(x=>x.replace(/s$/,''));let n=0;$$('#liste section').forEach(s=>{let v=0;s.querySelectorAll('li').forEach(l=>{const o=m.every(x=>l.r.includes(x));l.hidden=!o;v+=o});s.hidden=!v;n+=v});$('#rien').hidden=n>0};
/* ---------- réservation ---------- */
let nb=2,jour=null,heure=null;const puce=(b,l,a,f)=>{b.innerHTML='';l.forEach(v=>{const x=document.createElement('button');x.type='button';x.textContent=v[1];x.setAttribute('aria-pressed',v[0]===a);x.onclick=()=>f(v[0]);b.append(x)})};
const creneaux=d=>{const n=bxl(),h=n.getHours()+n.getMinutes()/60+.5,l=[];H[d.x.getDay()].forEach(o=>{for(let x=o[0];x<=o[1]-.75;x+=.5)if(d.k||x>h)l.push(x)});return l};
const jours=[];(function(){const n=bxl(),f=n<REPRISE,d=f?new Date(REPRISE):n;for(let k=0;jours.length<6;k++){const x=new Date(d);x.setDate(d.getDate()+k);const o={x,k:f?k+2:k};if(H[x.getDay()].length&&creneaux(o).length)jours.push(o)}})();
const nomJ=d=>d.k==0?"aujourd'hui":d.k==1?'demain':J[d.x.getDay()]+' '+d.x.getDate()+(d.x.getDate()==1?'er':'');
const pers=n=>{nb=n;puce($('#pers'),[1,2,3,4,5,6,7,8].map(x=>[x,x]),n,pers);resume()},jr=j=>{jour=j;puce($('#jours'),jours.map(d=>[d,nomJ(d)]),j,jr);const l=creneaux(j);if(!l.includes(heure))heure=l.find(h=>h>=19.5)||l[0];hr(heure)},hr=h=>{heure=h;puce($('#heures'),creneaux(jour).map(x=>[x,hh(x)]),h,hr);resume()};
function resume(){if(jour)$('#resume').textContent=`Une table pour ${nb}, ${nomJ(jour)} à ${hh(heure)}.`}
pers(2);jr(jours[0]);$('#f').onsubmit=e=>{e.preventDefault();$('#resume').textContent=`Merci ${e.target.prenom.value.trim()}. Une table pour ${nb}, ${nomJ(jour)} à ${hh(heure)}. (Démonstration : rien n'est parti.)`};
