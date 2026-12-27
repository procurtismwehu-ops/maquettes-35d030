(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const borne=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),part=(x,a,b)=>borne((x-a)/(b-a)),doux=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;

/* ---------- Le film : photos en relief (carte de profondeur) et brume de glace ---------- */
const box=$('#film'),cv=box.firstElementChild,gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});
const FS=`precision highp float;
uniform vec2 R;uniform float T,M,F,S;uniform sampler2D A,dA,B,dB;uniform vec4 vA,vB;uniform vec2 cA,cB,aA,aB;uniform vec2 oA,oB;uniform vec2 L;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
vec4 img(sampler2D t,sampler2D d,vec4 v,vec2 c,vec2 a,vec2 o,vec2 p){
  vec2 uv=v.xy+(p-o)*v.z*a;vec2 s=c*a/6.;float z=1.;vec2 q=uv+c*a*.5;
  for(int i=0;i<6;i++){float e=texture2D(d,q).r;if(e>=z)break;q-=s;z-=.1667;}
  q+=vec2(sin(T*.7+q.y*7.),cos(T*.55+q.x*5.))*.0016*texture2D(d,q).r*S;
  float e=texture2D(d,q).r;vec2 b=smoothstep(vec2(0.),vec2(.13,.05),q)*smoothstep(vec2(0.),vec2(.13,.05),1.-q);
  return vec4(mix(vec3(.027,.067,.149),texture2D(t,q).rgb,b.x*b.y),e);}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;p.y=-p.y;
  float w=fbm(p*2.6+vec2(T*.05,T*.03)),f=fbm(p*vec2(1.7,3.)+vec2(-T*.06,T*.045)+w*1.3);
  float k=smoothstep(w*.75,w*.75+.28,M*1.12);
  vec4 c=k<.001?img(A,dA,vA,cA,aA,oA,p):k>.999?img(B,dB,vB,cB,aB,oB,p):mix(img(A,dA,vA,cA,aA,oA,p),img(B,dB,vB,cB,aB,oB,p),k);
  float bas=smoothstep(.05,.62,p.y+.12*w),brume=f*(.18+.55*bas)*(1.15-c.a*.8)*S;
  brume+=F*smoothstep(.15,.75,f+.35*F);
  vec3 g=mix(vec3(.36,.52,.72),vec3(.86,.93,1.),f);
  vec3 o=mix(c.rgb,g,clamp(brume,0.,.97));
  float om=L.x>0.?smoothstep(.75,-.45,p.x/(R.x/R.y)+.5)*L.x:0.;om=max(om,smoothstep(.02,.5-.22*smoothstep(.8,1.,L.y),p.y)*L.y);
  o=mix(o,vec3(.027,.067,.149),om);
  gl_FragColor=vec4(o+(h(gl_FragCoord.xy+T)-.5)*.018,1.);}`;
let U={},P,W,H,haut,ok=false;
const tex={},faire=(n,src)=>new Promise(fin=>{const i=new Image();i.decoding='async';i.onload=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);tex[n]={t,r:i.naturalWidth/i.naturalHeight};fin()};i.onerror=fin;i.src=src});
function taille(){W=innerWidth;H=box.clientHeight;const d=Math.min(devicePixelRatio||1,W<700?1.6:1.25,1900/W);cv.width=W*d;cv.height=H*d;haut=W/H<1}
if(gl){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
  P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(P,'p'),2,gl.FLOAT,false,0,0);
  for(const u of['R','T','M','F','S','A','dA','B','dB','vA','vB','cA','cB','aA','aB','oA','oB','L'])U[u]=gl.getUniformLocation(P,u)}
addEventListener('resize',taille);taille();const suf=haut?'-tel':'';
if(!gl||calme)box.style.backgroundImage=`url(dragon${suf}.webp)`;
if(gl)Promise.all([faire('dragon',`dragon${suf}.webp`),faire('dragonP',`dragon${suf}-p.webp`)]).then(()=>{ok=true;return Promise.all([0,1,2].flatMap(i=>[faire('p'+i,`plateau${i+1}.webp`),faire('p'+i+'P',`plateau${i+1}-p.webp`)]))});
/* cadrages : point de la photo (x, y), décalage à l'écran, échelle = part de la hauteur de photo visible */
const CAD=haut?{a:[.5,.5,0,0],b:[.52,.42,0,-.17]}:{a:[.5,.5,0,0],b:[.62,.52,.14,-.04]};
let sx=0,sy=0,tx=0,ty=0;addEventListener('pointermove',e=>{tx=e.clientX/W-.5;ty=e.clientY/H-.5},{passive:true});
function pose(n,q,t){ /* n : photo, q : avancée dans la scène 0..1 */
  const T=tex[n],D=tex[n+'P'];if(!T||!D)return null;const drag=n==='dragon',r=T.r,E=W/H;
  let v,o,c;
  if(drag){const k=doux(q),plein=Math.min(1,r/E);v=[mix(CAD.a[0],CAD.b[0],k),mix(CAD.a[1],CAD.b[1],k),plein*mix(.97,haut?.62:.52,k)];o=[mix(0,CAD.b[2],k),mix(0,CAD.b[3],k)];
    /* rester dans la photo */const mx=E/2*v[2]/r,my=.5*v[2];v[0]=borne(v[0],mx+o[0]*v[2]/r*0+.005,1-mx-.005);if(!haut)o=[0,0];v[1]=borne(v[1],my,1-my)}
  else{v=[.5,.5,haut?1.28/E*.62:1.02-.05*q];o=haut?[0,-.2]:[E*.2,.02]}
  c=[.018*Math.sin(t/3800)+sx*.03+(drag?mix(-.02,.03,q):mix(-.012,.012,q)),.01*Math.cos(t/4700)+sy*.02+(drag?.01*q:0)];if(calme)c=[0,0];
  return{T,D,v,o,c,a:[1/r,1]}}
function rend(t,A,B,m,f,L){
  if(!A)return;B=B||A;gl.viewport(0,0,cv.width,cv.height);
  const un=(i,x,s)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(s,i)};
  un(0,A.T.t,U.A);un(1,A.D.t,U.dA);un(2,B.T.t,U.B);un(3,B.D.t,U.dB);
  gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.T,calme?3:t/1000);gl.uniform1f(U.M,m);gl.uniform1f(U.F,f);gl.uniform1f(U.S,calme?.6:1);
  for(const[k,s]of[['A',A],['B',B]]){gl.uniform4f(U['v'+k],s.v[0],s.v[1],s.v[2],0);gl.uniform2f(U['c'+k],...s.c);gl.uniform2f(U['a'+k],...s.a);gl.uniform2f(U['o'+k],...s.o)}
  gl.uniform2f(U.L,...L);gl.drawArrays(gl.TRIANGLES,0,3)}

/* ---------- Plateaux ---------- */
const LG={fr:{},nl:{h1:'Hier eet je de draak',intro:'Brasserie en oesterbank in Schaarbeek, tussen Meiser en Plasky. 7 dagen op 7 open.',reserver:'Reserveren',voircarte:'Bekijk de kaart',carte:'De kaart',venir:'Adres',saut:'Naar de kaart',dragon:'Een hele voor u?',entier:'de hele kreeft',demi:'een halve',prep:'Gegrild, belle vue, met lookboter, op Parijse wijze, met dragonboter of op Thaise wijze.',pp:'per persoon',combien:'Met hoeveel bent u?',saison:'Ook oesters gaan met vakantie',saisonp:'Oesters en schotels van september tot eind juni. In de zomer blijven ze in zee.',amer:'De filet americain wordt voor uw ogen bereid',amerp:'Het vlees wordt in de zaal gemalen. Daarna kiest u: kappertjes, augurken, ui, mosterd.',lacarte:'De kaart',lieu:'1030 Schaarbeek. Parkeren gaat vlot in de buurt.',midi:'Middag',soir:'Avond',cuisine:'Keuken',jours:'Dagen',sept:'7 dagen op 7',except:'Vrijdag 1 januari: ’s middags gesloten, open vanaf 18 u.',route:'Route',avis:'4,3 op 5 bij Google, 949 reviews. Al meer dan 30 jaar in de wijk.',table:'Reserveer een tafel',jour:'Dag',heure:'Uur',personnes:'Personen',nom:'Naam',tel:'Telefoon'},
en:{h1:'Here, you eat the dragon',intro:'Brasserie and oyster bar in Schaerbeek, between Meiser and Plasky. Open 7 days a week.',reserver:'Book',voircarte:'See the menu',carte:'Menu',venir:'Find us',saut:'Skip to the menu',dragon:'Want the whole beast?',entier:'whole lobster',demi:'half',prep:'Grilled, belle vue, garlic butter, parisienne, tarragon butter or Thai style.',pp:'per person',combien:'How many are you?',saison:'Even oysters take a holiday',saisonp:'Oysters and platters from September to the end of June. In summer they stay in the sea.',amer:'Steak tartare, prepared in front of you',amerp:'The beef is minced in the dining room. Then you choose: capers, pickles, onion, mustard.',lacarte:'The menu',lieu:'1030 Schaerbeek. Parking is easy in the area.',midi:'Lunch',soir:'Dinner',cuisine:'Kitchen',jours:'Days',sept:'7 days a week',except:'Friday 1 January: closed for lunch, open from 6 pm.',route:'Directions',avis:'4.3 out of 5 on Google, 949 reviews. In the neighbourhood for over 30 years.',table:'Book a table',jour:'Day',heure:'Time',personnes:'Guests',nom:'Name',tel:'Phone'}};
$$('[data-t]').forEach(e=>LG.fr[e.dataset.t]=e.innerHTML);
let lg='fr';const L3=(a,b,c)=>({fr:a,nl:b,en:c})[lg];
const BR=[['6 huîtres creuses','6 holle oesters','6 rock oysters'],['2 langoustines','2 langoustines','2 langoustines'],['crevettes royales','koningsgarnalen','king prawns'],['crevettes grises','grijze garnalen','grey shrimps'],['bulots','wulken','whelks'],['bigorneaux','kreukels','periwinkles'],['palourde','tapijtschelp','clam'],['amandes de mer','amandelschelpen','dog cockles']],
PL=[{p:43,l:BR,n:[]},{p:55,l:BR,n:[['½ tourteau','½ noordzeekrab','½ brown crab']]},{p:95,l:BR,n:[['½ tourteau','½ noordzeekrab','½ brown crab'],['½ homard','½ kreeft','½ lobster'],['2 huîtres plates','2 platte oesters','2 flat oysters']]}];
let qui=-1,gens=2,vu=43;
function total(){$('#gens').textContent=gens;$('#total').textContent=gens*PL[Math.max(0,qui)].p+' €'}
function plateau(i,force){if(i===qui&&!force)return;qui=i;const w=PL[i],k=lg==='fr'?0:lg==='nl'?1:2;$$('.choix button').forEach((b,j)=>{b.classList.toggle('ici',j===i);b.setAttribute('aria-pressed',j===i)});
  $('#contenu').innerHTML=w.n.map(x=>`<li class="neuf">${x[k]}</li>`).join('')+w.l.map(x=>`<li>${x[k]}</li>`).join('');total()}
$('#moins').onclick=()=>{gens=Math.max(1,gens-1);total()};$('#plus').onclick=()=>{gens=Math.min(12,gens+1);total()};
const ETAPES=[.45,.68,.93];$$('.choix button').forEach((b,i)=>b.onclick=()=>scrollTo({top:piste.offsetTop+ETAPES[i]*(piste.offsetHeight-H),behavior:calme?'auto':'smooth'}));

/* ---------- Défilement ---------- */
const piste=$('#piste'),tete=$('#haut'),saison=$('#saison'),moments=[['#accueil',-1,.07],['#dragon',.13,.27],['#plateau',.36,2]].map(([s,a,b])=>({e:$(s),a,b}));
let p=0,av=0;
function tour(t){requestAnimationFrame(tour);const dt=Math.min(.05,(t-av)/1000);av=t;const r=piste.getBoundingClientRect(),c=borne(-r.top/(r.height-H)),sur=r.bottom>0;
  p+=(c-p)*(calme?1:1-Math.exp(-dt*6));if(Math.abs(c-p)<.0004)p=c;sx+=(tx-sx)*dt*3;sy+=(ty-sy)*dt*3;
  tete.classList.toggle('pose',saison.getBoundingClientRect().top<70);box.style.visibility=sur?'visible':'hidden';
  for(const m of moments){const o=sur?Math.min(m.a<0?1:part(p,m.a,m.a+.04),m.b>1?1:1-part(p,m.b-.04,m.b)):0;m.e.style.opacity=o;m.e.style.visibility=o>.01?'visible':'hidden'}
  const i=p<.565?0:p<.805?1:2;plateau(i);vu+=(PL[i].p-vu)*(calme?1:Math.min(1,dt*7));$('#prix').textContent=Math.round(vu)+' €';
  if(!sur||!gl||!ok)return;
  let A,B,m=0,f=0,L;
  if(p<.37){m=part(p,.27,.36);f=Math.sin(Math.PI*part(p,.24,.39))*.9;A=pose('dragon',part(p,0,.28),t);B=m>0?pose('p0',0,t):null;const z=m;L=haut?[0,mix(.78+.22*part(p,.07,.14),.96,z)]:[mix(.3+.5*part(p,.07,.15),.5,z),mix(.25,0,z)]}
  else{const e=p<.62?[0,.53,.6]:[1,.77,.84];m=part(p,e[1],e[2]);f=Math.sin(Math.PI*m)*.55+Math.sin(Math.PI*part(p,.24,.39))*.9*(p<.39);A=pose('p'+e[0],part(p,.36,1),t);B=pose('p'+(e[0]+1),part(p,.36,1),t);L=haut?[0,.96]:[.5,0]}
  rend(t,A,B,m,f,L)}
requestAnimationFrame(tour);

/* ---------- Mois des huîtres ---------- */
const auj=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Brussels'}).format(new Date()),M=+auj.slice(5,7)-1;
function mois(){$('#mois').innerHTML=Array.from({length:12},(_,i)=>{const o=i<6||i>7,n=new Date(Date.UTC(2026,i,1)).toLocaleDateString(lg==='en'?'en-GB':lg+'-BE',{month:'long',timeZone:'UTC'});return`<li class="${o?'':'ferme'}${i===M?' la':''}"><img src="huitre.webp" alt="" width="260" height="330" style="rotate:${(i*47)%70-35}deg">${n}</li>`}).join('')}

/* ---------- Carte ---------- */
const tabs=$$('.onglets button');function onglet(i){tabs.forEach((b,j)=>{b.setAttribute('aria-selected',i===j);b.tabIndex=i===j?0:-1;$('#'+b.getAttribute('aria-controls')).hidden=i!==j})}
tabs.forEach((b,i)=>{b.dataset.fr=b.textContent;b.onclick=()=>{onglet(i);b.scrollIntoView({block:'nearest',inline:'center'})};b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const j=(i+d+tabs.length)%tabs.length;onglet(j);tabs[j].focus()}}});onglet(0);

/* ---------- Horaires, à l'heure de Bruxelles ---------- */
const OUV=[[660,870],[1080,1410]],CUI=[[720,840],[1080,1320]],J1='2027-01-01',plages=(k,t)=>k===J1?t.slice(1):t,hm=m=>lg==='en'?`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`:`${Math.floor(m/60)} ${lg==='nl'?'u':'h'}${m%60?' '+m%60:''}`;
function etat(){const f=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Brussels',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value])),m=f.hour*60+ +f.minute;
  for(const[a,b]of plages(auj,OUV)){if(m>=a&&m<b)return L3('Ouvert, jusqu’à ','Open tot ','Open until ')+hm(b);if(m<a)return L3('Fermé, ouvre à ','Gesloten, open om ','Closed, opens at ')+hm(a)}
  const d=new Date(+new Date(auj+'T00:00Z')+864e5).toISOString().slice(0,10);return L3('Fermé, ouvre demain à ','Gesloten, morgen open om ','Closed, opens tomorrow at ')+hm(plages(d,OUV)[0][0])}

/* ---------- Réservation de démonstration : rien n'est envoyé ---------- */
const f=$('#resa'),hs=$('#heures'),err=$('.err');f.jour.min=auj;f.jour.value=auj;
function creneaux(){const s=hs.querySelector(':checked')?.dataset.m;hs.textContent='';let n=0;for(const[a,b]of f.jour.value?plages(f.jour.value,CUI):[])for(let m=a;m<=b;m+=30){const l=document.createElement('label'),i=document.createElement('input'),e=document.createElement('span');i.type='radio';i.name='h';i.value=hm(m);i.dataset.m=m;i.checked=s?+s===m:m===1140;e.textContent=hm(m);l.append(i,e);hs.append(l);n++}}
f.jour.onchange=creneaux;f.nb.onchange=()=>err.textContent=f.nb.value==='9'?L3('À partir de 9 personnes, appelez le 02 736 78 26.','Vanaf 9 personen: bel 02 736 78 26.','For 9 guests or more, call 02 736 78 26.'):'';
f.onsubmit=e=>{e.preventDefault();if(f.nb.value==='9')return f.nb.onchange();if(!f.jour.value){err.textContent=L3('Choisissez un jour.','Kies een dag.','Pick a day.');return f.jour.focus()}
  if(!f.nom.value.trim()){err.textContent=L3('Il manque votre nom.','Uw naam ontbreekt.','Your name is missing.');return f.nom.focus()}if(f.tel.value.replace(/\D/g,'').length<9){err.textContent=L3('Il manque un chiffre au numéro.','Er ontbreekt een cijfer.','The number is too short.');return f.tel.focus()}
  const j=new Date(f.jour.value+'T00:00Z').toLocaleDateString(lg==='en'?'en-GB':lg+'-BE',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}),D=document.createElement('div');D.className='fait';D.tabIndex=-1;
  D.innerHTML=`<h3>${L3('C’est noté','Genoteerd','All set')}</h3><p></p><p>${L3('Ceci est une démonstration, rien n’a été envoyé. Pour une vraie table :','Dit is een demo, er is niets verstuurd. Voor een echte tafel:','This is a demo, nothing was sent. For a real table:')} <a href="tel:+3227367826">02 736 78 26</a>.</p>`;D.children[1].textContent=`${f.nom.value.trim()}, ${f.nb.value} p., ${j}, ${f.querySelector('[name=h]:checked').value}.`;f.replaceChildren(D);D.focus()};

/* ---------- Langues ---------- */
function langue(l){lg=l;document.documentElement.lang=l;$$('[data-t]').forEach(e=>e.innerHTML=LG[l][e.dataset.t]??LG.fr[e.dataset.t]);tabs.forEach(b=>b.textContent=b.dataset[l]);$$('.langues button').forEach(b=>b.setAttribute('aria-pressed',b.lang===l));plateau(Math.max(0,qui),true);mois();$('#etat').textContent=etat();if(f.jour)creneaux();$$('dl dd:not([data-t])').forEach((d,i)=>d.textContent=[[660,870],[1080,1410]][i]?`${hm(OUV[i][0])} ${L3('à','tot','to')} ${hm(OUV[i][1])}`:`${hm(720)} ${L3('à','tot','to')} ${hm(870)}, ${hm(1080)} ${L3('à','tot','to')} ${hm(1350)}`)}
$$('.langues button').forEach(b=>b.onclick=()=>langue(b.lang));langue('fr');
})();
