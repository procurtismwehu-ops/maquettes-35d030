(() => {
const $=s=>document.querySelector(s),C=document.documentElement.classList;
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- les soins selon le temps ---------- */
const T=[
 {m:10,t:'10 min',c:'10 min',i:'jambes',l:[['Cire, jambes','dès 10 min','dès 15 €'],['Cire, ventre','10 min','15 €'],['Cire, visage','dès 15 min','dès 15 €'],['Cire, sourcils','25 min','20 €']]},
 {m:30,t:'30 min',c:'30 min',i:'nuque',l:[['Dos, épaules et nuque','30 min','50 €'],['Maillot intégral et sillon','30 min','55 €']]},
 {m:50,t:'50 min',c:'50 min',i:'mains',l:[['Spa manucure','50 min','40 €'],['Massage relaxant','dès 45 min','dès 75 €'],['Maillot simple, homme','45 min','70 €']]},
 {m:60,t:'1 h',c:'1 h',i:'visage',l:[['Hydrafacial','dès 1 h','dès 120 €'],['Soin apaisant','1 h','100 €'],['Microneedling','1 h','120 €'],['Spa pédicure','1 h','60 €']]},
 {m:90,t:'1 h 30',c:'1 h 30',i:'corps',l:[['Massage relaxant','1 h 30','dès 75 €']]}];
const nb=s=>s.replace(/ (?=min|h|€|\d)/g,'\u00a0');
let cran=-1;
const choix=$('#choix'),duree=$('#duree'),regle=$('#regle');
T.forEach((x,i)=>{const b=document.createElement('button');b.type='button';b.textContent=nb(x.c);b.onclick=()=>va(i);$('#crans').append(b)});
function montre(i){if(i===cran)return;cran=i;const u=document.createElement('ul');
 for(const [n,d,p] of T[i].l){const li=document.createElement('li');for(const [t,v] of [['span',n],['i',nb(d)],['b',nb(p)]]){const e=document.createElement(t);e.textContent=v;li.append(e)}u.append(li)}
 choix.replaceChildren(u);duree.textContent=nb(T[i].t);regle.setAttribute('aria-valuetext',T[i].t);
 [...$('#crans').children].forEach((b,k)=>b.setAttribute('aria-current',k===i))}
montre(0);
const temps=$('#temps');
const plage=()=>[temps.offsetTop,temps.offsetHeight-innerHeight];
function va(v,doux=true){const [a,h]=plage();scrollTo({top:a+h*(v+.5)/5,behavior:doux&&!calme?'smooth':'auto'})}
let tient=false;
regle.addEventListener('input',()=>{tient=true;const [a,h]=plage();scrollTo(0,a+h*(.1+.8*regle.value/4))});
for(const e of ['change','pointerup','touchend'])regle.addEventListener(e,()=>{tient=false});
/* ---------- tarifs ---------- */
$('.filtre').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 document.querySelectorAll('.filtre button').forEach(x=>x.setAttribute('aria-pressed',x===b));
 document.querySelectorAll('#liste section').forEach(s=>s.hidden=b.dataset.f!=='tout'&&s.dataset.c!==b.dataset.f)});
/* ---------- ouvert maintenant ? heure de Bruxelles ---------- */
{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Brussels',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()),g=k=>p.find(x=>x.type===k).value;
 const d=g('weekday')==='Sun',h=+g('hour')+g('minute')/60,o=d?11:9,f=d?18:20;
 $('#ouvert').textContent=h<o?`Ouvre aujourd’hui à ${o} h`:h<f?`Ouvert, jusqu’à ${f} h`:`Fermé, ouvre demain à ${g('weekday')==='Sat'?11:9} h`}
/* ---------- son : une goutte et l'eau, fabriqués ici ---------- */
let ac,mer;
$('#son').onclick=e=>{const b=e.currentTarget,on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);
 if(!ac){ac=new(window.AudioContext||webkitAudioContext)();const n=ac.sampleRate*6,bu=ac.createBuffer(2,n,ac.sampleRate);
  for(let c=0;c<2;c++){const d=bu.getChannelData(c);let x=0;for(let i=0;i<n;i++){x=x*.985+(Math.random()*2-1)*.05;d[i]=x*Math.min(1,i/8e3,(n-i)/8e3)}}
  const s=ac.createBufferSource();s.buffer=bu;s.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=520;mer=ac.createGain();mer.gain.value=0;s.connect(f).connect(mer).connect(ac.destination);s.start()}
 ac.resume();mer.gain.setTargetAtTime(on?.28:0,ac.currentTime,.6);if(on)goutte(1)};
function goutte(v){if(!ac||$('#son').getAttribute('aria-pressed')!=='true')return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),f=[392,440,523,587,659][Math.random()*5|0];
 o.frequency.setValueAtTime(f*.8,t);o.frequency.exponentialRampToValueAtTime(f*2,t+.09);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16*v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.55);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.6)}
/* ---------- l'eau ---------- */
const cv=$('#eau'),gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});
const haut=$('#haut'),papier=$('#papier');
/* scène : image, calme (0 plat, 1 agité), cadrage horizontal et vertical */
const S={lotus:{a:.10},jambes:{a:.62,y:.07},nuque:{a:.40},mains:{a:.26,y:.05},visage:{a:.13,y:.07},corps:{a:.03}};
function scene(){const y=scrollY,[a,h]=plage(),v=innerHeight;
 if(y<a-v*.45)return'lotus';
 if(papier.getBoundingClientRect().bottom<v*.75)return'lotus';
 return T[Math.max(0,Math.min(4,Math.floor((y-a)/h*5)))].i}
function defile(){const y=scrollY,[a,h]=plage(),k=Math.max(0,Math.min(1,(y-a)/h));
 if(!tient)regle.value=Math.max(0,Math.min(4,(k-.1)/.8*4));
 montre(Math.max(0,Math.min(4,Math.floor(k*5))));
 C.toggle('passe',y>innerHeight*.6);
 const r=papier.getBoundingClientRect(),s=r.top<60&&r.bottom>60;haut.classList.toggle('papier',s);C.toggle('surpapier',s)}
addEventListener('scroll',defile,{passive:true});defile();
if(!gl)return;
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;
uniform vec2 R;uniform float t,ag,prog,nomA;uniform sampler2D A,B,N;uniform vec4 ca,cb;uniform vec3 go;uniform vec4 on[8];
/* pente d'une onde ronde qui s'ouvre */
vec2 rond(vec2 p,vec2 c,float age,float f){vec2 d=p-c;float l=length(d)+1e-4,fr=age*.42;float e=exp(-pow((l-fr)*7.,2.))*exp(-age*.95)*f;return d/l*cos((l-fr)*46.)*e;}
vec2 houle(vec2 p,float T){vec2 g=vec2(0.);float a=.52;vec2 d=vec2(.8,.6);float f=3.1;
 for(int i=0;i<5;i++){float ph=dot(p,d)*f+T*(.55+.17*float(i))+sin(dot(p.yx,d)*f*.55+T*.4)*1.3;g+=d*cos(ph)*a;d=vec2(d.x*.36-d.y*.933,d.x*.933+d.y*.36);f*=1.62;a*=.66;}return g;}
void main(){vec2 uv=gl_FragCoord.xy/R;float as=R.x/R.y,k=min(1.,as);vec2 p=vec2(uv.x*as,uv.y)/max(k,.5);
 vec2 g=houle(p*1.15,t)*(.012+ag*.50);
 for(int i=0;i<8;i++)if(on[i].w>0.)g+=rond(p,on[i].xy,on[i].z,on[i].w);
 vec2 c=go.xy;float l=distance(p,c),r=prog*go.z;
 float bord=exp(-pow((l-r)*9.,2.))*step(.001,prog)*(1.-smoothstep(.75,1.,prog));
 g+=(p-c)/(l+1e-4)*cos((l-r)*40.)*bord*1.25;
 vec2 o=g*.021;o.x/=as;
 vec2 ua=(uv+o-.5)*ca.xy+ca.zw,ub=(uv+o-.5)*cb.xy+cb.zw;
 float m=prog<=0.?0.:smoothstep(r+.012,r-.012,l+g.x*.01);
 vec3 col=mix(texture2D(A,ua).rgb,texture2D(B,ub).rgb,m);
 float n=texture2D(N,vec2(uv.x,1.-uv.y)+o*vec2(1.5,-1.5)).a;
 col=mix(col,vec3(.078,.172,.22),n*nomA);
 vec3 nn=normalize(vec3(-g*.55,1.)),L=normalize(vec3(-.35,.62,.72));
 float sp=pow(max(dot(reflect(-L,nn),vec3(0.,0.,1.)),0.),46.);
 float pt=dot(g,vec2(-.35,.62));
 col+=vec3(1.,.95,.94)*sp*.55*smoothstep(.02,.4,length(g))+pt*.055;
 gl_FragColor=vec4(col,1.);}`;
const sh=(ty,s)=>{const x=gl.createShader(ty);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(x));return x};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');const lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
const U={};for(const n of ['R','t','ag','prog','nomA','A','B','N','ca','cb','go','on'])U[n]=gl.getUniformLocation(pr,n);
gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);gl.uniform1i(U.N,2);
const tex=(src,flip)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
 for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return x};
let W,H,D,sens='';const im={};
const charge=n=>{const k=n+sens;if(!im[k]){const g=im[k]={};const i=new Image();i.onload=()=>{g.tx=tex(i,true);g.r=i.width/i.height;reveil()};i.src=`img/${n}-${sens}.webp`}return im[k]};
let nomT=null,nomL=0;
function dessineNom(){const el=$('.nom'),r=el.getBoundingClientRect(),cs=getComputedStyle(el),c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');x.scale(cv.width/W,cv.height/H);
 x.font=`${cs.fontWeight} ${cs.fontSize} Ysabeau`;if('letterSpacing'in x)x.letterSpacing=cs.letterSpacing;x.textBaseline='alphabetic';const m=x.measureText('Sérénissime'),s=r.width&&!('letterSpacing'in x)?1:1;
 x.fillText('Sérénissime',r.left,r.top+scrollY+(r.height+m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2*s);
 if(nomT)gl.deleteTexture(nomT);nomT=tex(c,false);reveil()}
function taille(){W=cv.clientWidth;H=cv.clientHeight;D=Math.min(devicePixelRatio||1,W>900?1.25:1.75);cv.width=W*D|0;cv.height=H*D|0;gl.viewport(0,0,cv.width,cv.height);
 const s=W>H?'l':'p';if(s!==sens){sens=s;cur=scene();nxt=null;charge(cur)}
 (document.fonts?document.fonts.load('200 60px Ysabeau').catch(()=>{}):Promise.resolve()).then(dessineNom)}
let cur,nxt=null,prog=0,agit=4.5,t0=performance.now(),dern=t0,temps0=0,ronds=[],marche=false,gx=.5,gy=.5;
const P=(x,y)=>{const as=W/H,k=Math.max(Math.min(1,as),.5);return[x/W*as/k,(1-y/H)/k]};
function onde(x,y,f){const [a,b]=P(x,y);ronds.push([a,b,0,f]);if(ronds.length>8)ronds.shift();reveil()}
const cadre=(n,g,z)=>{const s=W/H,r=g.r;let sx=1,sy=1;if(s>r)sy=r/s;else sx=s/r;const d=sens==='p'?S[n].y||0:0;const q=sens==='l'&&n!=='lotus'?.11:0;z*=1+d*2+q*2.4;sx/=z;sy/=z;return[sx,sy,Math.max(sx/2,.5-q),Math.max(sy/2,.5-d)]};
function image(ts){const dt=Math.min(.05,(ts-dern)/1000);dern=ts;temps0+=dt;
 const y=scrollY,sc=scene();if(sc!==cur&&!nxt){const g=charge(sc);if(g.tx){nxt=sc;prog=.0001;agit=Math.max(agit,.9);const v=[[.5,.5],[.3,.6],[.7,.55],[.5,.35]][Math.random()*4|0];[gx,gy]=P(W*v[0],H*v[1]);goutte(.7);const i=T.findIndex(x=>x.i===sc);if(T[i+1])charge(T[i+1].i)}}
 if(nxt){prog+=dt/(calme?.01:1.15);if(prog>=1){cur=nxt;nxt=null;prog=0}}
 const but=S[sc].a;agit+=(but-agit)*(1-Math.exp(-dt*(agit>but?1.25:2.6)));
 ronds.forEach(r=>r[2]+=dt);ronds=ronds.filter(r=>r[2]<4);
 const A=charge(cur);if(A.tx){C.add('gl');
  const B=nxt?charge(nxt):A,z=1.05+.018*Math.sin(temps0*.22),e=1-Math.pow(1-prog,1.7);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,A.tx);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,B.tx);
  if(nomT){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,nomT)}gl.activeTexture(gl.TEXTURE3);
  gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.t,temps0*(calme?0:1));gl.uniform1f(U.ag,calme?.03:agit);gl.uniform1f(U.prog,nxt?e:0);
  gl.uniform1f(U.nomA,nomT?Math.max(0,1-y/(H*.4)):0);
  gl.uniform4fv(U.ca,cadre(cur,A,z));gl.uniform4fv(U.cb,cadre(nxt||cur,B,z));const as=W/H/Math.max(Math.min(1,W/H),.5),ha=1/Math.max(Math.min(1,W/H),.5);gl.uniform3f(U.go,gx,gy,Math.hypot(as,ha)*.85);
  const o=new Float32Array(32);ronds.forEach((r,i)=>o.set(r,i*4));gl.uniform4fv(U.on,o);gl.drawArrays(gl.TRIANGLES,0,3)}
 const r=papier.getBoundingClientRect();if(document.hidden||(r.top<=0&&r.bottom>=innerHeight)||(calme&&A.tx&&!nxt&&!ronds.length)){marche=false;return}requestAnimationFrame(image)}
function reveil(){if(!marche){marche=true;dern=performance.now();requestAnimationFrame(image)}}
addEventListener('scroll',reveil,{passive:true});document.addEventListener('visibilitychange',reveil);
let lx=0,ly=0;
addEventListener('pointerdown',e=>{if(e.target.closest('#papier,a,button,input'))return;onde(e.clientX,e.clientY,1.5);goutte(1);lx=e.clientX;ly=e.clientY});
addEventListener('pointermove',e=>{if(e.pointerType==='touch'||e.target.closest('#papier'))return;if(Math.hypot(e.clientX-lx,e.clientY-ly)>90){lx=e.clientX;ly=e.clientY;onde(lx,ly,.5)}},{passive:true});
let lw=0;addEventListener('resize',()=>{if(innerWidth===lw&&Math.abs(cv.clientHeight-H)<2)return;lw=innerWidth;taille()});
cv.addEventListener('webglcontextlost',()=>C.remove('gl'));
lw=innerWidth;taille();reveil();
window.__eau=()=>({cur,nxt,prog,agit});
})();
