(() => {
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],C=document.documentElement.classList,N='\u00a0';
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches,borne=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const eur=p=>p.toFixed(2).replace('.',',')+N+'€';
/* heure de Bruxelles, feu vert quand c'est ouvert */
const pt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Brussels',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()),g=k=>pt.find(x=>x.type===k).value;
const JJ=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],JF=['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'],auj=JJ.indexOf(g('weekday')),h=+g('hour')+g('minute')/60;
const ouvert=auj&&h>=7&&h<19;C.toggle('vert',!!ouvert);
const etat=ouvert?`C’est vert, ouvert jusqu’à 19${N}h`:auj&&h<7?`Le feu passe au vert à 7${N}h`:auj===6||(!auj)?`Fermé, on rouvre mardi à 7${N}h`:`Fermé, on rouvre demain à 7${N}h`;
$$('.etat span').forEach(e=>e.textContent=etat);
if(!ouvert){const s=$('#venir source'),i=$('#venir img');s.srcset='img/facade-l-rouge.webp';i.src='img/facade-p-rouge.webp';i.alt='La boulangerie d’angle en brique rouge, feu piéton au rouge'}
/* panier */
const L=$$('#liste li'),sac=new Map();
const parNom=n=>L.find(l=>l.dataset.n===n);
function ajoute(n,d=1){const q=(sac.get(n)||0)+d;q>0?sac.set(n,q):sac.delete(n);rend()}
L.forEach(l=>l.firstChild.onclick=()=>ajoute(l.dataset.n));
const qj=$('#qj'),qh=$('#qh');for(let i=0;i<7;i++){const d=(auj+i)%7;if(!d||(i===0&&h>=18))continue;qj.add(new Option(i===0?'Aujourd’hui':i===1?'Demain':JF[d][0].toUpperCase()+JF[d].slice(1),i===0?'aujourd’hui':i===1?'demain':JF[d]))}
function heures(){const a=qh.value,m=qj.value==='aujourd’hui'?Math.max(7,Math.floor(h)+1):7;qh.replaceChildren();for(let i=m;i<19;i++)qh.add(new Option(i+N+'h',i+' h'));qh.value=a||'9 h';if(!qh.value)qh.selectedIndex=0}heures();
function rend(){let n=0,t=0;L.forEach(l=>{const q=sac.get(l.dataset.n)||0;l.classList.toggle('pris',q>0);l.querySelector('em').textContent=q||'';n+=q;t+=q*l.dataset.p});
 $('#panier').hidden=!n;$('#voir span').textContent=n>1?`${n} articles`:'1 article';$('#voir b').textContent=eur(t);
 const u=$('#detail ul');u.replaceChildren(...[...sac].map(([k,q])=>{const l=document.createElement('li'),s=document.createElement('span'),m=document.createElement('button'),p=document.createElement('button');s.textContent=`${q} × ${k}`;m.textContent='−';p.textContent='+';m.type=p.type='button';m.setAttribute('aria-label','Retirer '+k);p.setAttribute('aria-label','Ajouter '+k);m.onclick=()=>ajoute(k,-1);p.onclick=()=>ajoute(k);l.append(s,m,p);return l}));
 $('#envoyer').href='https://wa.me/32493147199?text='+encodeURIComponent(`Bonjour Kapa, je voudrais réserver pour ${qj.value} vers ${qh.value} :\n`+[...sac].map(([k,q])=>`${q} × ${k}`).join('\n')+`\nTotal : ${eur(t)}. Merci !`)}
qj.onchange=()=>{heures();rend()};qh.onchange=rend;
$('#voir').onclick=()=>{const d=$('#detail');d.hidden=!d.hidden;$('#voir').setAttribute('aria-expanded',!d.hidden)};
/* recherche, sans accents */
const nu=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
$('#cherche').oninput=e=>{const q=nu(e.target.value.trim());let n=0;$$('#liste section').forEach(s=>{const c=nu(s.querySelector('h3').textContent);let v=0;s.querySelectorAll('li').forEach(l=>{const ok=!q||nu(l.dataset.n).includes(q)||c.includes(q);l.hidden=!ok;v+=ok});s.hidden=!v;n+=v});$('#rien').hidden=n>0};
/* le jour */
const J=$('.jours'),etal=$('.etal');
JF.forEach((j,i)=>{const b=document.createElement('button');b.type='button';b.textContent=j.slice(0,3);b.setAttribute('aria-label',j);b.onclick=()=>jour(i);J.append(b)});
function jour(i){[...J.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));const im=etal.querySelector('img'),u=etal.querySelector('ul'),h3=etal.querySelector('h3'),p=etal.querySelector('p');
 const T=i===0?['miche','Lundi, le four se repose.','Prenez votre pain le dimanche, ou revenez mardi dès 7 h.',[]]:i===6?['babka','Dimanche, la babka.','Elle ne sort que ce jour-là, avec les pains du week-end.',['Babka','Cardamom bun','Pain Nordique aux fruits','Pain Olives vertes']]:i===5?['table','Samedi, les pains du week-end.','Fruits, olives vertes et cardamome ne sortent que le samedi et le dimanche.',['Pain Nordique aux fruits','Pain Olives vertes','Cardamom bun','Cinnamon bun']]:['miche',`${JF[i][0].toUpperCase()+JF[i].slice(1)}, dès 7 h.`,'Les pains au levain de tous les jours, et la pâte filo pour midi.',['Pain Tradition','Pain Campagne','Pain Noix, noisettes, miel','Croissant']];
 im.src=`img/${T[0]}.webp`;h3.textContent=T[1].replace(' h',N+'h');p.textContent=T[2].replace(' h.',N+'h.');u.replaceChildren(...T[3].map(n=>{const l=document.createElement('li'),s=document.createElement('span'),b=document.createElement('b'),o=parNom(n);s.textContent=n;b.textContent=o?eur(+o.dataset.p):'';l.append(s,b);return l}))}
jour(auj);
/* la tourte qui tourne */
const G=L.filter(l=>l.closest('section').querySelector('h3').textContent==='Spécialités grecques').map(l=>l.dataset.n),roue=$('#roue'),disque=roue.firstChild,farce=$('#farce'),pas=360/G.length;
let ang=0,main_=0,vit=0,tire=null,idx=-1;roue.setAttribute('aria-valuemax',G.length);
const court=n=>n.replace('Spanakopita, é','É').replace('Tyropita, feta traditionnelle','Feta traditionnelle').replace('Bougatsa à la vanille','Bougatsa, vanille').replace('Bougatsa misitra','Bougatsa, misitra');
const sec=$('#tourte');
function tourne(){const q=borne(-sec.getBoundingClientRect().top/(sec.offsetHeight-innerHeight));ang=-q*(360-pas)+main_;disque.style.transform=`rotate(${ang}deg)`;let i=Math.round(-ang/pas)%G.length;if(i<0)i+=G.length;if(i!==idx){idx=i;farce.textContent=court(G[i]);roue.setAttribute('aria-valuenow',i+1);roue.setAttribute('aria-valuetext',G[i]);$('#prendre').textContent='Ajouter à ma commande'}}
const angle=e=>{const r=roue.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*57.2958};
roue.onpointerdown=e=>{tire=angle(e);vit=0;roue.setPointerCapture(e.pointerId);C.add('tourne')};
roue.onpointermove=e=>{if(tire===null)return;const a=angle(e);let d=a-tire;if(d>180)d-=360;if(d<-180)d+=360;tire=a;main_+=d;vit=d;tourne()};
roue.onpointerup=roue.onpointercancel=()=>{tire=null;(function f(){if(tire!==null||Math.abs(vit)<.05)return;vit*=.94;main_+=vit;tourne();requestAnimationFrame(f)})()};
roue.onkeydown=e=>{const d={ArrowRight:-1,ArrowUp:-1,ArrowLeft:1,ArrowDown:1}[e.key];if(d){e.preventDefault();main_+=d*pas;tourne()}};
$('#prendre').onclick=e=>{ajoute(G[idx]);e.currentTarget.textContent='Ajouté'};
const haut=$('#haut');
function defile(){tourne();const y=60,dans=s=>{const r=$(s).getBoundingClientRect();return r.top<y&&r.bottom>y};haut.classList.toggle('clair',dans('#tourte')||dans('#jour')||dans('#venir'));haut.classList.toggle('plein',dans('#carte')||dans('#images')||dans('#questions'));C.toggle('passe',scrollY>innerHeight*1.3)}
addEventListener('scroll',defile,{passive:true});defile();rend();
/* la feuille de filo */
const cv=$('#feuille'),gl=cv.getContext('webgl',{antialias:false});if(!gl)return;
const FS=`precision highp float;uniform vec2 R;uniform float t,s,m,as;uniform sampler2D I,T;uniform vec4 c;uniform vec3 d;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 uv=gl_FragCoord.xy/R;vec2 a=vec2(uv.x*as,uv.y);
 float no=n(a*3.+vec2(0.,s))*.6+n(a*8.)*.3+n(a*19.)*.1;
 vec2 v=a-vec2(d.x*as,d.y);float tir=exp(-dot(v,v)*9.)*d.z;
 float fin=clamp(s*1.35-.35*no+tir*.7,0.,1.);
 vec2 o=v*tir*-.05+vec2(sin(uv.y*7.+t*.7),cos(uv.x*6.+t*.6))*.0025;
 vec2 ui=(uv-.5+o)*c.xy/vec2(1.+.10*s,1.+.05*s)+c.zw;vec3 im=texture2D(I,ui).rgb;
 float L=dot(im,vec3(.3,.59,.11));float pate=smoothstep(.42,.66,L);
 float r=(1.-fin)*.028+.0006;float k=0.,q=0.;
 for(int i=0;i<12;i++){float f=float(i);float an=f*2.399;float ra=sqrt((f+.5)/12.)*r;vec2 e=uv+o*1.6+vec2(cos(an)/as,sin(an))*ra;vec4 x=texture2D(T,e);k+=x.r;q+=x.g;}
 k/=12.;q/=12.;float enc=max(k,q*smoothstep(0.,1.,m));
 vec3 brut=vec3(.90,.80,.65)*(.80+.25*no)*(.72+.42*L);
 vec3 col=mix(im*(1.+.06*s),brut,(1.-fin)*.72*pate);
 col*=mix(vec3(1.),vec3(.10,.19,.40),enc*mix(.35,1.,pate)*(.10+.84*fin));
 gl_FragColor=vec4(col,1.);}`;
const sh=(y,s)=>{const x=gl.createShader(y);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(x));return x};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
const U={};for(const k of 'R t s m as I T c d'.split(' '))U[k]=gl.getUniformLocation(pr,k);gl.uniform1i(U.I,0);gl.uniform1i(U.T,1);
const tex=(x,s)=>{const o=x||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return o};
let W,H,sens='',iT=null,iR=1,tT=null,s=0,tps=0,marche=false,der=0,dx=.5,dy=.5,dz=0,bz=0;
function ecrit(){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d'),k=cv.width/W;x.scale(k,k);x.fillStyle='#000';x.fillRect(0,0,W,H);x.globalCompositeOperation='lighter';const b=cv.getBoundingClientRect();
 for(const [e,co] of [[$('.nom'),'#f00'],...$$('.mots span').map(e=>[e,'#0f0'])]){const st=getComputedStyle(e),r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect();x.font=`${st.fontWeight} ${st.fontSize} Familjen`;if('letterSpacing'in x)x.letterSpacing=st.letterSpacing;x.fillStyle=co;const m=x.measureText(e.textContent);x.fillText(e.textContent,q.left-b.left,q.top-b.top+(q.height+m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2)}
 gl.activeTexture(gl.TEXTURE1);tT=tex(tT,c);reveil()}
function taille(){W=cv.clientWidth;H=cv.clientHeight;const D=Math.min(devicePixelRatio||1,W>900?1.5:2);cv.width=W*D|0;cv.height=H*D|0;gl.viewport(0,0,cv.width,cv.height);const o=W>H?'l':'p';if(o!==sens){sens=o;const i=new Image();i.onload=()=>{gl.activeTexture(gl.TEXTURE0);iT=tex(iT,i);iR=i.width/i.height;C.add('gl');reveil()};i.src=`img/filo-${o}.webp`}
 (document.fonts?document.fonts.load('700 60px Familjen').catch(()=>{}):Promise.resolve()).then(ecrit)}
function image(ts){const dt=Math.min(.05,(ts-der)/1000);der=ts;tps+=dt;const r=$('#pate').getBoundingClientRect(),q=borne(-r.top/(r.height-H)),but=.62+.38*borne(q*1.8);s+=(but-s)*(1-Math.exp(-dt*(calme?60:1.5)));dz+=(bz-dz)*(1-Math.exp(-dt*5));bz*=Math.exp(-dt*.8);
 if(iT&&tT){const a=W/H;let sx=1,sy=1;if(a>iR)sy=iR/a;else sx=a/iR;gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.t,calme?0:tps);gl.uniform1f(U.s,s);gl.uniform1f(U.m,borne(q*2.6-.35));gl.uniform1f(U.as,a);gl.uniform4f(U.c,sx,sy,.5,.5);gl.uniform3f(U.d,dx,dy,dz);gl.drawArrays(gl.TRIANGLES,0,3)}
 if(document.hidden||r.bottom<0||(calme&&Math.abs(but-s)<.002)){marche=false;return}requestAnimationFrame(image)}
function reveil(){if(!marche){marche=true;der=performance.now();requestAnimationFrame(image)}}
const tirer=e=>{const q=e.touches?e.touches[0]:e;dx=q.clientX/W;dy=1-q.clientY/H;bz=1;reveil()};
$('#pate').addEventListener('pointermove',tirer,{passive:true});$('#pate').addEventListener('pointerdown',tirer,{passive:true});$('#pate').addEventListener('touchmove',tirer,{passive:true});
addEventListener('scroll',reveil,{passive:true});document.addEventListener('visibilitychange',reveil);cv.addEventListener('webglcontextlost',()=>C.remove('gl'));
let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth===lw&&Math.abs(cv.clientHeight-H)<2)return;lw=innerWidth;taille()});taille();
})();
