(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const borne=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),part=(x,a,b)=>borne((x-a)/(b-a)),doux=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
/* ---------- Le film : on entre dans la bière, la place y est à l'envers, on vide le verre ---------- */
const box=$('#film'),cv=box.firstElementChild,gl=cv.getContext('webgl',{alpha:false,antialias:false});
const FS=`precision highp float;uniform vec2 R;uniform float T,Z,E,N,G,S,K;uniform vec2 C,rA,rB,O;uniform vec2 V;uniform sampler2D A,B;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
/* bulles : disques clairs sur une grille qui monte */
vec3 bul(vec2 p,float g,float v,float q){p*=g;p.y+=T*v;vec2 i=floor(p);float r=h(i+q);if(r<.62)return vec3(0.);vec2 c=vec2(.5+.26*sin(T*1.3+r*40.),.5)+.18*(vec2(h(i+7.),h(i+13.))-.5);float R0=.05+.15*fract(r*17.);vec2 d=fract(p)-c;float l=length(d);float ri=smoothstep(R0,R0*.86,l)*smoothstep(R0*.45,R0*.95,l);float hl=smoothstep(R0*.32,0.,length(d+R0*.4));return vec3(d*smoothstep(R0,0.,l),ri*.75+hl);}
/* mousse : cellules */
float cel(vec2 p){vec2 i=floor(p);float m=1.,m2=1.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y);float d=length(g+vec2(h(i+g),h(i+g+31.))-fract(p));if(d<m){m2=m;m=d;}else m2=min(m2,d);}return m2-m;}
vec3 fac(vec2 p,float a,float z){float c=cos(a),s=sin(a);p=mat2(c,s,-s,c)*p;vec2 u=V+p*rB*z*K;u=abs(mod(u+1.,2.)-1.);return texture2D(B,u).rgb;}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;p.y=-p.y;vec3 o;
  vec2 ua=C+(p-O)*rA/Z;vec3 a=texture2D(A,ua).rgb;
  float dans=E;
  if(dans>.001){
    float nv=N+.012*sin(p.x*5.+T*1.4)+.008*sin(p.x*11.-T*1.9);float d=p.y-nv; /* >0 : dans la bière */
    vec3 b1=bul(p,5.,.34,0.),b2=bul(p+.37,9.,.5,5.),b3=bul(p+.71,17.,.8,9.);
    vec2 rf=vec2(n(p*3.+T*.25)-.5,n(p*3.+9.-T*.22)-.5)*.055*S-(b1.xy*1.6/5.+b2.xy*1.6/9.);
    vec3 v=fac(p+rf,G,1.);float lu=dot(v,vec3(.3,.59,.11));
    vec3 bi=mix(vec3(.52,.2,0.),vec3(1.,.74,.12),smoothstep(0.,.62,lu));bi=mix(bi,v*vec3(1.5,1.02,.36)+vec3(.1,.04,0.),.55);bi+=vec3(1.,.82,.4)*(b1.z*.5+b2.z*.45+b3.z*.3);bi*=1.06-.3*dot(p,p);
    vec3 cl=fac(p,G,.94);
    float ep=.13+.02*sin(p.x*7.+1.);float haut=d+ep;
    vec2 q=vec2(p.x,p.y-N);float m1=cel(q*44.+n(q*9.)*2.),m2=cel(q*105.+4.);float gr=smoothstep(.0,.2,m1)*.5+smoothstep(0.,.25,m2)*.5;
    float bord=haut+.02*(n(q*24.)-.5)+.03*(n(q*7.)-.5);
    vec3 mo=mix(vec3(.96,.88,.7),vec3(1.,.985,.94),.82+.18*gr);mo*=mix(.86,1.,smoothstep(0.,ep*.8,-d));
    o=mix(cl,mo,smoothstep(0.,.006,bord));o=mix(o,bi,smoothstep(-.012,.012,d+.012*(n(q*30.)-.5)));
    o=mix(a,o,dans);
  }else o=a;
  gl_FragColor=vec4(o,1.);}`;
let U={},P,W,H,tel,ok=false;const tex={};
const faire=(k,src)=>new Promise(fin=>{const i=new Image();i.decoding='async';i.onload=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);tex[k]={t,r:i.naturalWidth/i.naturalHeight};fin()};i.onerror=fin;i.src=src});
function taille(){W=innerWidth;H=box.clientHeight;const d=Math.min(devicePixelRatio||1,W<700?1.6:1.25,1900/W);cv.width=W*d;cv.height=H*d;tel=W/H<1}
if(gl){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
  P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  for(const u of['R','T','Z','E','N','G','S','C','rA','rB','V','O','A','B','K'])U[u]=gl.getUniformLocation(P,u)}
addEventListener('resize',taille);taille();const suf=tel?'-tel':'';box.style.backgroundImage=`url(biere${suf}.webp)`;
if(gl)faire('a',`biere${suf}.webp`).then(()=>{ok=true;return faire('b','facade.webp')});
/* centre de la bière dans la photo, à mesurer ; VUE : point de la façade au centre de l'écran */
const CB=tel?[.5,.563]:[.4995,.5195],PART=tel?.388:.487;
const piste=$('#piste'),tete=$('#haut'),press=$('#pression'),moments=[['#accueil',-1,.1],['#envers',.26,.42],['#endroit',.84,2]].map(([s,a,b])=>({e:$(s),a,b}));
let p=0,av=0;
function film(t){const a=tex.a;if(!a)return;const b=tex.b||a,E=W/H,un=(i,x,s)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x.t);gl.uniform1i(s,i)};
  gl.viewport(0,0,cv.width,cv.height);un(0,a,U.A);un(1,b,U.B);
  const k=doux(part(p,.02,.28)),couv=Math.max(1,E/a.r),ZF=couv*(tel?2.7:2.9),z=couv*Math.pow(ZF/couv,k),c=[mix(.5,CB[0],k),mix(.5,CB[1],k)];const mx=E/2/z/a.r,my=.5/z;c[0]=borne(c[0],mx,1-mx);c[1]=borne(c[1],my,1-my);
  const ang=Math.PI*(1-doux(part(p,.4,.62))),sb=Math.max(1,E/b.r),dd=doux(part(p,.12,.24)),fz=mix(.98/PART/z*sb,1,doux(part(p,.2,.46))),vx=tel?mix(.4,.36,doux(part(p,.34,.6)))+.26*doux(part(p,.72,1)):mix(.4,.5,doux(part(p,.34,.6)));gl.uniform1f(U.K,fz);
  gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.T,calme?2:t/1000);gl.uniform1f(U.Z,z);gl.uniform1f(U.E,tex.b?dd:0);gl.uniform1f(U.N,mix(-.72,.75,doux(part(p,.6,.86))));gl.uniform1f(U.G,ang);gl.uniform1f(U.S,calme?.4:1);
  gl.uniform2f(U.C,...c);gl.uniform2f(U.O,0,0);gl.uniform2f(U.rA,1/a.r,1);gl.uniform2f(U.rB,1/b.r/sb,1/sb);gl.uniform2f(U.V,vx,.5);gl.drawArrays(gl.TRIANGLES,0,3)}
function tour(t){requestAnimationFrame(tour);const dt=Math.min(.05,(t-av)/1000);av=t;const r=piste.getBoundingClientRect(),c=borne(-r.top/(r.height-H)),sur=r.bottom>0;
  p+=(c-p)*(calme?1:1-Math.exp(-dt*6));if(Math.abs(c-p)<.0004)p=c;tete.classList.toggle('pose',p>.6||press.getBoundingClientRect().top<70);tete.classList.toggle('clair',p>.14);box.style.visibility=sur?'visible':'hidden';
  for(const m of moments){const o=sur?Math.min(m.a<0?1:part(p,m.a,m.a+.04),m.b>1?1:1-part(p,m.b-.04,m.b)):0;m.e.style.opacity=o;m.e.style.visibility=o>.01?'visible':'hidden'}
  if(sur&&ok)film(t);verre(t,dt)}
/* ---------- Le verre et les tailles ---------- */
const euro=x=>(x%1?x.toFixed(2).replace('.',','):x)+' €',NIV=[232,150,34],vague=$('#vague'),mousse=$('#mousse'),bulles=$('#bulles');let ta=1,y=410,dedans=false;
const B=Array.from({length:16},(_,i)=>{const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('r',2+(i*7%5));bulles.append(c);return{c,x:46+(i*37)%108,v:26+(i*13)%34,y:(i*53)%400}});
function choisir(i){ta=i;$$('.taille button').forEach((b,j)=>{b.classList.toggle('ici',i===j);b.setAttribute('aria-pressed',i===j)});$$('#fut li').forEach(l=>l.querySelector('b').textContent=euro(+l.dataset.p.split(',')[i]))}
$$('.taille button').forEach((b,i)=>b.onclick=()=>choisir(i));choisir(1);
new IntersectionObserver(x=>dedans=x[0].isIntersecting,{threshold:.15}).observe($('.verre'));
function verre(t,dt){if(!dedans)return;const c=NIV[ta];y+=(c-y)*(calme?1:Math.min(1,dt*2.6));const am=calme?0:3+Math.min(14,Math.abs(c-y)*.12);let d='',m='';
  for(let x=0;x<=200;x+=10){const q=y+Math.sin(x/32+t/420)*am*.6+Math.sin(x/17-t/610)*am*.4;d+=(x?'L':'M')+x+' '+q.toFixed(1);m=`L${x} ${(q+2).toFixed(1)}`+m}
  vague.setAttribute('d',d+'V420H0Z');let h='M0 '+(y-26);for(let x=0;x<200;x+=25)h+=`q12.5 ${-12-(x%50?5:0)} 25 0`;mousse.setAttribute('d',h+m+'Z');
  for(const b of B){b.y-=b.v*dt;if(b.y<y+8)b.y=404;b.c.setAttribute('cx',b.x+Math.sin(t/500+b.x)*3);b.c.setAttribute('cy',b.y)}}
requestAnimationFrame(tour);
/* ---------- Ouvert ? à l'heure de Bruxelles : lundi à vendredi, 12 h à minuit ---------- */
const auj=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Brussels'}).format(new Date()),js=new Date(auj+'T00:00Z').getUTCDay(),J=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const [hh,mm]=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Brussels',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date()).split(':').map(Number),mn=hh*60+mm,sem=js>0&&js<6;
let e,plein;if(sem&&mn>=720){const r=1440-mn;plein=r/720;e=`Ouvert, encore ${r>=60?Math.floor(r/60)+' h ':''}${r%60?String(r%60).padStart(r>=60?2:1,'0')+(r>=60?'':' min'):''}`.trim()+' avant minuit'}
else{plein=0;e=sem?'Le bar ouvre à midi':js===6?'Samedi : appelez avant de passer':'Le bar ouvre demain à midi'}
$('#etat').textContent=e;$('#reste').textContent=e;const hy=74-68*plein;$('#niveau').setAttribute('y',plein?hy:90);$('#col').setAttribute('y',plein?hy-5:90);
if(js>3)$('#m-steak .quand').textContent='Du jeudi au samedi, donc aujourd’hui';
/* ---------- Réservation de démonstration : rien n'est envoyé ---------- */
const f=$('#resa'),err=$('.err');f.jour.min=auj;{let d=new Date(auj+'T00:00Z');while(d.getUTCDay()%6===0)d=new Date(+d+864e5);f.jour.value=d.toISOString().slice(0,10)}
for(let m=720;m<=1320;m+=30){const o=document.createElement('option');o.textContent=`${Math.floor(m/60)} h${m%60?' 30':''}`;o.selected=m===1140;f.h.append(o)}
f.jour.onchange=()=>{const d=f.jour.value?new Date(f.jour.value+'T00:00Z').getUTCDay():1;err.textContent=d===0?'Le dimanche, le bar est fermé.':d===6?'Pour un samedi, appelez le 0484 67 05 25.':''};
f.onsubmit=v=>{v.preventDefault();f.jour.onchange();if(err.textContent)return;if(!f.jour.value){err.textContent='Choisissez un jour.';return f.jour.focus()}if(!f.prenom.value.trim()){err.textContent='Il manque votre prénom.';return f.prenom.focus()}if(f.tel.value.replace(/\D/g,'').length<9){err.textContent='Il manque un chiffre au numéro de téléphone.';return f.tel.focus()}
  const D=document.createElement('div');D.className='fait';D.tabIndex=-1;D.innerHTML='<h3>C’est noté, à bientôt</h3><p></p><p>Ceci est une démonstration, rien n’a été envoyé. Pour une vraie table : <a href="tel:+32484670525">0484 67 05 25</a>.</p>';D.children[1].textContent=`${f.prenom.value.trim()}, table pour ${f.nb.value}, ${new Date(f.jour.value+'T00:00Z').toLocaleDateString('fr-BE',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})} à ${f.h.value}.`;f.replaceChildren(D);D.focus()};
})();
