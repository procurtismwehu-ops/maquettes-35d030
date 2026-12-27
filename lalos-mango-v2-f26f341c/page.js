const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const doux=matchMedia('(prefers-reduced-motion:reduce)').matches,lis=x=>x*x*(3-2*x),borne=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),eu=p=>p.toFixed(2).replace('.',',')+' €';
/* ---------- horaires, heure de Bruxelles ---------- */
const H={0:[12,19.5],1:[12,18],2:null,3:[11,19.5],4:[11,19.5],5:[11,19.5],6:[11,21]},J=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const bxl=()=>new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Brussels'})),hh=h=>Math.floor(h)+'\u00a0h'+(h%1?'\u00a0'+String(Math.round(h%1*60)).padStart(2,'0'):'');
(function(){const d=bxl(),h=d.getHours()+d.getMinutes()/60,o=H[d.getDay()];let s;
 if(o&&h>=o[0]&&h<o[1])s='Ouvert, ferme à '+hh(o[1]);else{let k=o&&h<o[0]?0:1;while(!H[(d.getDay()+k)%7])k++;const j=(d.getDay()+k)%7;s='Fermé, ouvre '+(k==0?'':k==1?'demain ':J[j]+' ')+'à '+hh(H[j][0])}
 $('#etat').textContent=s;$(`#horaires tr[data-j="${d.getDay()}"]`).className='auj'})();
/* ---------- le toucan ---------- */
const cv=$('#toucan'),plateau=$('.plateau'),scene=$('.scene'),place=$('.place');
const G={citron:{c:['#7fb51f','#d8ec8a'],t:"Citron vert."},tajin:{c:['#c8321a','#f0e6d0'],t:"Tajín : piment, citron vert et sel."},chamoy:{c:['#8c1210','#b81d14'],t:"Chamoy : sauce de fruits salée et pimentée."},miel:{c:['#e79a12','#ffd36b'],t:"Miel."},choco:{c:['#3a1b10','#5b2d1a'],t:"Chocolat fondu."},creme:{c:['#ffffff','#fff3da'],t:"Crème fouettée."}};
const T=Toucan(cv,{peau:'img/peau.webp',chair:'img/chair.webp',noyau:'img/noyau.webp',masque:'masque.png'});
let W,Ht,mob,chez='haut',vx=0,vy=0,claque=-9,cligne=2,actif=[],im={},niv={},gc=document.createElement('canvas'),gx=gc.getContext('2d'),sale=false;gc.width=1344;gc.height=768;
const po=$('#poudre'),px=po.getContext('2d');let grains=[];
function taille(){const r=(chez=='haut'?plateau:place).getBoundingClientRect();W=r.width;Ht=r.height;mob=W<=760;if(!T)return;T.taille(W,Ht);po.width=W;po.height=Ht;
 let s=mob?Math.max(W/930,Math.min(W/800,Ht*.5/768)):Math.min(Ht*.86/768,W/1344*1.0);if(!mob)s=Math.max(s,W/1650);
 if(chez!='haut'&&!mob)s=Math.min(s,Ht*.82/768);
 T.O.s=s;T.O.y=Ht-768*s;T.O.x=mob?-70*s:W-1344*s}
const pend=k=>new Promise(r=>{if(im[k])return r();const i=new Image();i.onload=()=>{im[k]=i;r()};i.onerror=r;i.src='img/g-'+k+'.webp'});
function garniture(){gx.clearRect(0,0,1344,768);for(const k of ['miel','tajin','chamoy','choco','creme','citron']){const n=niv[k]||0;if(!n||!im[k])continue;gx.save();if(n<1){gx.beginPath();const x=60+n*760;gx.moveTo(0,0);gx.lineTo(x+60,0);for(let y=0;y<=768;y+=24)gx.lineTo(x+Math.sin(y*.05)*22+(y<250?40:0),y);gx.lineTo(0,768);gx.clip()}gx.drawImage(im[k],0,0,1344,768);gx.restore()}T.set('garni',gc)}
function verse(k){const [a,b]=G[k].c,O=T.O;for(let i=0;i<150;i++){const u=Math.random(),x=120+u*620,y=330-Math.sin(Math.PI*Math.min(1,u*.62+.0))*215+Math.random()*40;grains.push({x:O.x+x*O.s,y:O.y+y*O.s-Ht*(.35+Math.random()*.5)-u*120,f:O.y+y*O.s,v:200+Math.random()*250,r:(1+Math.random()*3)*Math.max(.6,O.s),c:Math.random()<.7?a:b})}}
function bouton(k){const b=$(`[data-g=${k}]`),i=actif.indexOf(k);if(i>=0){actif.splice(i,1);niv[k]=0;sale=true;b.ariaPressed='false'}else{actif.push(k);b.ariaPressed='true';pend(k).then(()=>{if(!actif.includes(k))return;if(!doux)verse(k);niv[k]=doux?1:.001;sale=true;claque=now+.55})}
 $('#dit').textContent=actif.length?G[actif.at(-1)].t:"Nature, sans rien dessus."}
$$('[data-g]').forEach(b=>{b.ariaPressed='false';b.onclick=()=>bouton(b.dataset.g)});
addEventListener('pointermove',e=>{vx=e.clientX/innerWidth*2-1;vy=e.clientY/innerHeight*2-1},{passive:true});
plateau.addEventListener('pointerdown',e=>{if(!e.target.closest('a,button'))claque=now});place.addEventListener('pointerdown',()=>claque=now);
let now=0,av=0,p=0,vis=true,volet=0;
function defile(){const r=scene.getBoundingClientRect();p=borne(-r.top/(r.height-innerHeight));document.body.classList.toggle('defile',scrollY>innerHeight*.6);
 const v=p<.12?1:p>.5?2:0;if(v!=volet){volet=v;$('.v1').classList.toggle('on',v==1);$('.v2').classList.toggle('on',v==2);$('.geant').style.visibility=p>.5?'hidden':''}
 const c=lis(borne((p-.14)/.36));$('.fond2').style.clipPath=`circle(${c*150}% at 14% 62%)`;if(c>=1)$('.fond2').style.clipPath='none';
 $('meta[name=theme-color]').content=scrollY>innerHeight*1.2?'#0fa79f':'#b3d334';
 const bas=$('#fin').getBoundingClientRect().top<innerHeight,ici=bas?'fin':'haut';if(ici!=chez){chez=ici;(bas?place:plateau).insertBefore(cv,bas?null:$('#secours'));taille()}
 vis=bas||r.bottom>0}
const vers=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
function image(ms){const t=ms/1000,dt=Math.min(.05,t-av);av=t;now=t;requestAnimationFrame(image);if(!vis||!T)return;const E=T.E;
 const u=lis(borne((p-.16)/.34));E.ep=chez=='haut'?u:1;const f=$('#fin').getBoundingClientRect();E.fin=chez=='fin'?1:0;
 const lent=Math.sin(t*.55)*.018+Math.sin(t*.23+1)*.02;E.tete=vers(E.tete,doux?0:lent+(mob?0:vy*.055)+(chez=='haut'?Math.sin(u*Math.PI)*-.05:0)-(t-claque<.5?.05:0),5,dt);
 E.ox=vers(E.ox,borne(vx-.2,-1,1),8,dt);E.oy=vers(E.oy,borne(vy*1.1),8,dt);
 const q=t-claque;E.bec=q>=0&&q<.62&&!doux?Math.max(0,Math.sin(q/.62*Math.PI*2.0))*-.0+Math.pow(Math.abs(Math.sin(q/.62*Math.PI*2)),.8)*.15*(1-q/.9):0;
 if(t>cligne+.2)cligne=t+2+Math.random()*4;const c=(t-cligne)/.17;E.cil=c>0&&c<1&&!doux?Math.sin(c*Math.PI):0;
 let ch=sale;for(const k of actif)if(niv[k]>0&&niv[k]<1){niv[k]=Math.min(1,niv[k]+dt/.8);ch=true}if(ch){garniture();sale=false}
 T.dessine(doux?0:t);
 if(grains.length){px.clearRect(0,0,W,Ht);grains=grains.filter(g=>{g.v+=1500*dt;g.y+=g.v*dt;if(g.y>g.f)return false;px.fillStyle=g.c;px.fillRect(g.x,g.y,g.r,g.r*1.8);return true});if(!grains.length)px.clearRect(0,0,W,Ht)}}
if(!T){cv.hidden=true;$('#secours').hidden=false}else{taille();T.load('masque');T.load('peau').then(()=>{claque=now+.5;T.load('chair').then(()=>{T.load('noyau');Object.keys(G).forEach(pend)})})}
addEventListener('resize',()=>{taille();defile()});addEventListener('scroll',defile,{passive:true});defile();requestAnimationFrame(image);
/* ---------- commande ---------- */
let P=[],jour=null,heure=null;
const lance=(n,p,d='')=>{const x=P.find(i=>i.n==n&&i.d==d);x?x.q++:P.push({n,p,d,q:1});claque=now;panier()};
$$('.plus[data-n]').forEach(b=>b.onclick=()=>{lance(b.dataset.n,+b.dataset.p);b.textContent='Ajouté';b.classList.add('fait');clearTimeout(b.t);b.t=setTimeout(()=>{b.textContent='Ajouter';b.classList.remove('fait')},1100)});
$('#prendre').onclick=e=>{lance('Mango à composer',11.9,actif.map(k=>$(`[data-g=${k}]`).textContent).join(', ')||'Nature');e.target.textContent='Ajouté à ma commande';clearTimeout(e.target.t);e.target.t=setTimeout(()=>e.target.textContent='Ajouter à ma commande, 11,90 €',1300)};
function panier(){const n=P.reduce((a,i)=>a+i.q,0),s=P.reduce((a,i)=>a+i.q*i.p,0);$('#nb').textContent=n||'';
 $('#panier').innerHTML=P.length?P.map((i,k)=>`<li><div>${i.n}<small>${i.d}</small></div><div class="qte"><button data-k="${k}" data-d="-1" aria-label="Un de moins">−</button><span>${i.q}</span><button data-k="${k}" data-d="1" aria-label="Un de plus">+</button></div><b>${eu(i.p*i.q)}</b></li>`).join('')+`<li class="total"><span>Total</span><span>${eu(s)}</span></li>`:'<li class="vide">Rien pour l\'instant. <a href="#carte">Choisir dans la carte</a></li>';resume()}
$('#panier').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=P[b.dataset.k];i.q+=+b.dataset.d;if(!i.q)P.splice(b.dataset.k,1);panier()};
const jours=[];(function(){const d=bxl();for(let k=0;jours.length<5;k++){const x=new Date(d);x.setDate(d.getDate()+k);const o=H[x.getDay()];if(!o)continue;if(k==0&&d.getHours()+d.getMinutes()/60>o[1]-1)continue;jours.push({x,o,k})}})();
const puce=(b,l,a,f)=>{b.innerHTML='';l.forEach(v=>{const x=document.createElement('button');x.type='button';x.textContent=v[1];x.ariaPressed=String(v[0]===a);x.onclick=()=>f(v[0]);b.append(x)})};
function choixJour(j){jour=j;puce($('#jours'),jours.map(d=>[d,d.k==0?"aujourd'hui":d.k==1?'demain':J[d.x.getDay()]+' '+d.x.getDate()]),j,choixJour);const d=bxl(),n=d.getHours()+d.getMinutes()/60+.4,l=[];for(let h=j.o[0]+.5;h<=j.o[1]-.25;h+=.5)if(j.k||h>n)l.push(h);if(!l.includes(heure))heure=l[0];choixHeure(heure,l)}
let liste=[];function choixHeure(h,l){if(l)liste=l;heure=h;puce($('#heures'),liste.map(x=>[x,hh(x)]),h,x=>choixHeure(x));resume()}
function resume(){if(jour)$('#resume').textContent=P.length?`À prendre ${jour.k==0?"aujourd'hui":jour.k==1?'demain':J[jour.x.getDay()]+' '+jour.x.getDate()} à ${hh(heure)}, avenue Chazal 45.`:''}
panier();choixJour(jours[0]);
$('#f').onsubmit=e=>{e.preventDefault();if(!P.length){$('#resume').textContent="Ajoutez d'abord un plat.";return}const n=e.target.prenom.value.trim();$('#resume').textContent=`Merci ${n}. Rendez-vous à ${hh(heure)}, avenue Chazal 45. (Démonstration : rien n'est parti.)`};
