const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const doux=matchMedia('(prefers-reduced-motion:reduce)').matches,borne=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lis=x=>x*x*(3-2*x),mel=(a,b,t)=>a+(b-a)*t,eu=p=>p.toFixed(2).replace('.',',')+' €';
/* ---------- horaires, heure de Bruxelles ---------- */
const M=[11.5,14.5],S=[18,21.5],H={0:[S],1:[],2:[M,S],3:[[12,14.5],S],4:[M,S],5:[M,S],6:[M,S]},J=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const REPRISE=new Date(2027,0,3); // Google affiche fermé jusqu'au 2 janvier 2027 inclus
const bxl=()=>new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Brussels'})),hh=h=>Math.floor(h)+'\u00a0h'+(h%1?'\u00a0'+String(Math.round(h%1*60)).padStart(2,'0'):'');
(function(){const d=bxl(),h=d.getHours()+d.getMinutes()/60;let s;if(d<REPRISE){s='Fermé cette semaine';$('#conge').hidden=false}else{const o=H[d.getDay()].find(x=>h>=x[0]&&h<x[1]);if(o)s='Ouvert, ferme à '+hh(o[1]);else{const n=H[d.getDay()].find(x=>x[0]>h);let k=0;if(!n){k=1;while(!H[(d.getDay()+k)%7].length)k++}const j=(d.getDay()+k)%7;s='Fermé, ouvre '+(k==0?'':k==1?'demain ':J[j]+' ')+'à '+hh((n||H[j][0])[0])}}
 $('#etat').textContent=s;$(`#horaires tr[data-j="${d.getDay()}"]`).className='auj'})();
/* ---------- la rose ----------
   Une seule vraie rose, celle de leur assiette. Chaque pétale est une découpe ; il tombe et laisse voir la rose suivante. */
const N=['carotte','nem','riz','boeuf','nouilles','canard','scampi','concombre'];
const FD=['#6b1030','#f3bcc9','#1c4a37','#e6ecc9','#3a1538','#f2b632','#0f4f5c','#6b1030'],EN=['#fff6ea','#6b1030','#fff6ea','#6b1030','#fff6ea','#4a1410','#fff6ea','#fff6ea'];
const cv=$('#rose'),g=cv.getContext('2d'),scene=$('.scene'),K=896,IM={},PC={};let masques=null,A=null;
const charge=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s});
const rose=k=>IM[k]===undefined?(IM[k]=null,charge(`img/r-${N[k]}.webp`).then(i=>{IM[k]=i})):0;
let W,Ht,D,mob,p=0,t0=0,mx=0,my=0,cx=0,cy=0,actuel=-1,vis=true;
const PH=[1600,1067],RO=[415,555,330]; // rose dans la photo : centre et taille du carré
let R,C,k0,X0,Y0;
function taille(){W=cv.clientWidth;Ht=cv.clientHeight;mob=W<=760;D=Math.min(devicePixelRatio||1,2);cv.width=W*D;cv.height=Ht*D;
 R=mob?Math.min(W*1.2,Ht*.56):Math.min(Ht*1.2,W*.65);C=mob?[W*.5,Ht*.285]:[W*.72,Ht*.51];
 if(mob){k0=W*1.18/1000;X0=W*.25-415*k0;Y0=Ht*.72-533*k0}else{k0=Math.max(Ht/1067*1.02,W*.62/1000);X0=W*.77-865*k0;Y0=Ht*.5-533*k0}}
/* le plan des pétales : une image d'indices, une valeur par pétale, du plus extérieur au plus intérieur */
async function plan(){const im=await charge('petales.png');if(!im)return;const c=document.createElement('canvas');c.width=c.height=K;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,K,K).data,B={};
 for(let y=0;y<K;y++)for(let X=0;X<K;X++){const v=Math.round(d[(y*K+X)*4]/16);if(!v)continue;const b=B[v]||(B[v]=[K,K,0,0]);if(X<b[0])b[0]=X;if(y<b[1])b[1]=y;if(X>b[2])b[2]=X;if(y>b[3])b[3]=y}
 masques=Object.keys(B).map(Number).sort((a,b)=>a-b).map(v=>{const [a,b,e,f]=B[v],w=e-a+3,h=f-b+3,m=document.createElement('canvas');m.width=w;m.height=h;const q=m.getContext('2d'),o=q.createImageData(w,h);for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=((y+b-1)*K+X+a-1)*4;if(Math.round(d[i]/16)==v)o.data[(y*w+X)*4+3]=255}q.putImageData(o,0,0);return{x:a-1,y:b-1,w,h,m}})}
const QS=1.4;function pieces(k){if(PC[k])return PC[k];const im=IM[k];if(!im||!masques)return null;return PC[k]=masques.map(m=>{const c=document.createElement('canvas');c.width=m.w*QS;c.height=m.h*QS;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(m.m,0,0,c.width,c.height);x.globalCompositeOperation='source-in';const f=im.width/K;x.drawImage(im,m.x*f,m.y*f,m.w*f,m.h*f,0,0,c.width,c.height);return{...m,c}})}
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),coul=(a,b,t)=>{const x=hex(a),y=hex(b);return`rgb(${x.map((v,i)=>Math.round(mel(v,y[i],t)))})`};
let ajout=0; // un pétale vient de partir dans la commande
function dessine(ms){requestAnimationFrame(dessine);if(!vis)return;const t=doux?0:ms/1000,dt=Math.min(.05,(ms-t0)/1000);t0=ms;cx+=(mx-cx)*Math.min(1,dt*5);cy+=(my-cy)*Math.min(1,dt*5);
 const e=p*8,s=Math.min(7,Math.floor(e)),u=e-s;g.setTransform(D,0,0,D,0,0);g.imageSmoothingQuality='high';
 const souffle=1+Math.sin(t*.9)*.006,rot=Math.sin(t*.5)*.012+cx*.02;
 let taillR=R,ctr=C,ar=1;
 if(s==0){const z=lis(borne((u-.06)/.8)),k=k0*Math.pow(R/RO[2]/k0,z),sx=mel(X0+RO[0]*k0,C[0],z),sy=mel(Y0+RO[1]*k0,C[1],z);
  g.fillStyle='#120f11';g.fillRect(0,0,W,Ht);if(A){const v=doux?0:(1-z)*4;g.drawImage(A,sx-RO[0]*k-cx*v,sy-RO[1]*k-cy*v,PH[0]*k,PH[1]*k)}
  ar=lis(borne((z-.3)/.35));const c=borne((z-.45)/.55);if(c>0){g.fillStyle=FD[0];g.beginPath();g.arc(sx,sy,c*c*Math.hypot(W,Ht),0,7);g.fill()}
  taillR=RO[2]*k;ctr=[sx,sy];if(ar>0&&IM[0]){g.save();g.globalAlpha=ar;g.translate(...ctr);g.rotate(rot*z);g.scale(souffle,souffle);g.drawImage(IM[0],-taillR/2,-taillR/2,taillR,taillR);g.restore()}
  if(z>.5)rose(1);return}
 const a=s-1,b=s,f=borne(u/.62);rose(a);rose(b);if(b<7&&u>.3)rose(b+1);
 g.fillStyle=coul(FD[a],FD[b],lis(borne((f-.1)/.7)));g.fillRect(0,0,W,Ht);
 const base=IM[b]||IM[a];if(!base)return;const q=R/K;
 g.save();g.translate(...C);g.rotate(rot);g.scale(souffle,souffle);g.translate(-R/2,-R/2);
 const pb=pieces(b),n=masques?masques.length:0;
 g.drawImage(f>0&&f<.02&&IM[a]?IM[a]:base,0,0,R,R);
 if(pb)pb.forEach((m,i)=>{const h=i/n;g.drawImage(m.c,m.x*q+cx*h*7+Math.sin(t*1.1+i)*h*1.4,m.y*q+cy*h*7,m.w*q,m.h*q)});
 g.restore();
 if(f<1){const pa=pieces(a);if(pa)for(let i=n-1;i>=0;i--){}
  if(pa)pa.forEach((m,i)=>{const d=i/n*.55,x=borne((f-d)/.45),y=x*x;if(x>=1)return;const px=(m.x+m.w/2)*q-R/2,py=(m.y+m.h/2)*q-R/2,sg=px<0?-1:1,l=Math.sin(i*2.3);
   g.save();g.translate(C[0],C[1]);if(x<=0){g.rotate(rot);g.scale(souffle,souffle)}
   g.translate(px+sg*x*R*.10+l*x*R*.12+Math.sin(x*7+i)*x*R*.05,py+y*(Ht-C[1]-py+m.h*q)*1.05-Math.sin(Math.min(1,x*4)*Math.PI)*R*.015);
   g.rotate((l*1.6+sg*.5)*y);g.scale(mel(1,Math.cos(x*5+i*.7),borne(x*2)),1);g.drawImage(m.c,-m.w*q/2,-m.h*q/2,m.w*q,m.h*q);g.restore()})}}
/* ---------- défilement ---------- */
const vol=$$('.volet'),idx=$$('#index button');vol.forEach(v=>{const k=+v.dataset.s;v.style.color=EN[k];v.style.setProperty('--enc',EN[k]);v.style.setProperty('--fd',FD[k])});
function defile(){const r=scene.getBoundingClientRect();p=borne(-r.top/(r.height-innerHeight));vis=r.bottom>0;document.body.classList.toggle('defile',p>.1);
 const e=p*8,s=Math.min(7,Math.floor(e)),u=e-s,k=s==0?(u<.12?0:-1):u>.42?s:-1;
 const dans=r.bottom>innerHeight*.5,ton=dans?(s==0?EN[0]:u>.3?EN[s]:EN[s-1]):null;
 if(k!=actuel){actuel=k;$('.titre').classList.toggle('on',k==0);vol.forEach(v=>v.classList.toggle('on',+v.dataset.s==k))}
 const sec=[...$$('main section[id]'),$('footer')].find(x=>{const b=x.getBoundingClientRect();return b.top<44&&b.bottom>44});
 document.body.style.setProperty('--enc',ton||(sec&&/carte|commande/.test(sec.id)?'#6b1030':'#fff6ea'));
 const ix=$('#index');ix.classList.toggle('on',e>.9);ix.style.color=EN[Math.max(0,u>.3?s:s-1)];ix.style.setProperty('--enc',EN[s]);ix.style.setProperty('--fd',FD[s]);
 idx.forEach(b=>{const o=+b.dataset.v==(u>.3?s:s-1);if((b.getAttribute('aria-current')=='true')!=o){b.setAttribute('aria-current',o);if(o&&mob)ix.scrollTo({left:b.offsetLeft-W/2+40,behavior:'smooth'})}})}
const vers=k=>{const h=scene.offsetHeight-innerHeight;scrollTo({top:h*Math.min(1,(k+.78)/8),behavior:doux?'auto':'smooth'})};
idx.forEach(b=>b.onclick=()=>vers(+b.dataset.v));cv.onclick=()=>{const e=p*8,s=Math.floor(e);e>7.7?$('#carte').scrollIntoView():vers(e-s>.7||s==0?s+1:s)};$('#suivre').onclick=()=>vers(1);
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}},{passive:true});
addEventListener('scroll',defile,{passive:true});addEventListener('resize',()=>{taille();defile()});taille();defile();
charge('img/assiette.webp').then(i=>{A=i;rose(0);plan().then(()=>{rose(1)})});requestAnimationFrame(dessine);
/* ---------- un pétale part vers la commande ---------- */
function petale(b){if(doux)return;const k=vis&&actuel>0?actuel:0,l=pieces(k);if(!l)return;const m=l[Math.floor(Math.random()*l.length)],c=document.createElement('canvas'),z=90/Math.max(m.w,m.h);c.width=m.w*z*2;c.height=m.h*z*2;c.style.width=m.w*z+'px';c.className='vol';c.getContext('2d').drawImage(m.c,0,0,c.width,c.height);document.body.append(c);
 const r=b.getBoundingClientRect(),o=$('nav .fort').getBoundingClientRect(),x=r.left-20,y=r.top-20,X=o.left+o.width/2-20,Y=o.top;
 c.animate([{transform:`translate(${x}px,${y}px) rotate(0) scale(.6)`},{transform:`translate(${mel(x,X,.45)}px,${Math.min(y,Y)+Math.abs(y-Y)*.35-60}px) rotate(200deg) scale(1)`,offset:.5},{transform:`translate(${X}px,${Y}px) rotate(380deg) scale(.25)`}],{duration:750,easing:'cubic-bezier(.4,.1,.5,1)'}).onfinish=()=>c.remove()}
/* ---------- recherche ---------- */
const nu=s=>s.toLowerCase().replace(/đ/g,'d').replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
$$('#liste li').forEach(l=>l.r=nu(l.dataset.t+' '+l.closest('section').querySelector('.fam').textContent));
$('#q').oninput=e=>{const m=nu(e.target.value).trim().split(/\s+/).map(x=>x.replace(/s$/,''));let n=0;$$('#liste section').forEach(s=>{let v=0;s.querySelectorAll('li').forEach(l=>{const o=m.every(x=>l.r.includes(x));l.hidden=!o;v+=o});s.hidden=!v;n+=v});$('#rien').hidden=n>0};
/* ---------- commande ---------- */
let P=[],mode='emporter',jour=null,heure=null,liste=[];
$$('.plus[data-n]').forEach(b=>b.onclick=()=>{const n=b.dataset.n,x=P.find(i=>i.n==n);x?x.q++:P.push({n,p:+b.dataset.p,q:1});petale(b);setTimeout(panier,doux?0:620)});
function panier(){const n=P.reduce((a,i)=>a+i.q,0),s=P.reduce((a,i)=>a+i.q*i.p,0);$('#nb').textContent=n||'';
 $('#panier').innerHTML=P.length?P.map((i,k)=>`<li><div>${i.n}</div><div class="qte"><button data-k="${k}" data-d="-1" aria-label="Un de moins">−</button><span>${i.q}</span><button data-k="${k}" data-d="1" aria-label="Un de plus">+</button></div><b>${eu(i.p*i.q)}</b></li>`).join('')+`<li class="total"><span>Total</span><span>${eu(s)}</span></li>`:'<li class="vide">Rien pour l\'instant. <a href="#carte">Choisir dans la carte</a></li>';resume()}
$('#panier').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=P[b.dataset.k];i.q+=+b.dataset.d;if(!i.q)P.splice(b.dataset.k,1);panier()};
const puce=(b,l,a,f)=>{b.innerHTML='';l.forEach(v=>{const x=document.createElement('button');x.type='button';x.textContent=v[1];x.setAttribute('aria-pressed',v[0]===a);x.onclick=()=>f(v[0]);b.append(x)})};
const plages=j=>mode=='emporter'?H[j]:[[12,14],[18.5,21]].filter(x=>x[0]>15||H[j].length>1);
const creneaux=d=>{const n=bxl(),h=n.getHours()+n.getMinutes()/60+.6,l=[];if(d.k<0)return l;plages(d.x.getDay()).forEach(o=>{for(let x=o[0]+(mode=='emporter'?.5:0);x<=o[1];x+=.5)if(d.k||x>h)l.push(x)});return l};
const jours=[];(function(){const n=bxl(),d=n<REPRISE?new Date(REPRISE):n,dec=n<REPRISE?2:0;for(let k=0;jours.length<5;k++){const x=new Date(d);x.setDate(d.getDate()+k);if(!H[x.getDay()].length)continue;const o={x,k:k+dec};if(creneaux(o).length)jours.push(o)}})();
const nomJ=d=>d.k==0?"aujourd'hui":d.k==1?'demain':J[d.x.getDay()]+' '+d.x.getDate()+(d.x.getDate()==1?'er':'');
function choixMode(m){mode=m;puce($('#modes'),[['emporter','Je viens chercher'],['livraison','Livraison offerte']],m,choixMode);$('#adr').hidden=m!='livraison';choixJour(jour||jours[0])}
function choixJour(j){jour=j;puce($('#jours'),jours.map(d=>[d,nomJ(d)]),j,choixJour);liste=creneaux(j);if(!liste.includes(heure))heure=liste.find(h=>h>=18.5)||liste[0];choixHeure(heure)}
function choixHeure(h){heure=h;puce($('#heures'),liste.map(x=>[x,hh(x)]),h,choixHeure);resume()}
function resume(){if(jour)$('#resume').textContent=P.length?(mode=='emporter'?`À prendre ${nomJ(jour)} à ${hh(heure)}, avenue Rogier 339.`:`Livré ${nomJ(jour)} vers ${hh(heure)}.`):''}
choixMode('emporter');panier();
$('#f').onsubmit=e=>{e.preventDefault();if(!P.length){$('#resume').textContent="Ajoutez d'abord un plat.";return}const f=e.target;if(mode=='livraison'&&!f.adresse.value.trim()){$('#resume').textContent='Indiquez votre adresse.';f.adresse.focus();return}$('#resume').textContent=`Merci ${f.prenom.value.trim()}. ${mode=='emporter'?'Rendez-vous':'Livraison'} ${nomJ(jour)} à ${hh(heure)}. (Démonstration : rien n'est parti.)`};
