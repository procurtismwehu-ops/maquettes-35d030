(() => {
const $=s=>document.querySelector(s),C=document.documentElement.classList,N='\u00a0';
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
const V=[['Bordeaux','#5c0a26','#f0486f'],['Cerise','#a30f26','#ff8a84'],['Rose poudré','#c98592','#fff0f0'],['Nuit','#141c4a','#6fa0ff'],['Sapin','#0c3a2f','#66e0b0'],['Prune','#3b1346','#d78bff']];
const F=[['Mains et pieds',[['Manucure','dès 25 €'],['Pose complète','65 €'],['Pédicure','dès 25 €']]],
['Cils et sourcils',[['Rehaussement de cils','dès 55 €'],['Teinture des cils','20 €'],['Brow lift','50 €']]],
['Visage',[['Hydrodermabrasion','dès 60 €'],['Avec infusion d’oxygène','dès 80 €'],['Massage visage et cou','35 €']]],
['Maquillage',[['Maquillage','65 €'],['Henné et épilation des sourcils','40 €']]],
['Corps et cire',[['Pressothérapie, corps entier','45 €'],['Jambes complètes','40 €'],['Demi-jambes','20 €']]]];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
let teinte=0,fam=0,vC=rgb(V[0][1]),kC=rgb(V[0][2]);
V.forEach(([n,c,k],i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',n);b.innerHTML='<i></i>';b.style.setProperty('--c',c);b.style.setProperty('--k',k);b.onclick=()=>{teinte=i;peint();reveil()};$('#teintes').append(b)});
function peint(){[...$('#teintes').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===teinte));$('#onglets').style.setProperty('--v',V[teinte][2])}
F.forEach(([n],i)=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>cueille(i);$('#onglets').append(b)});
let selA=0;
function cueille(i){fam=i;selA=0;[...$('#onglets').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
 const u=document.createElement('ul');u.className='prix';for(const [a,p] of F[i][1]){const l=document.createElement('li'),s=document.createElement('span'),b=document.createElement('b');s.textContent=a;b.textContent=p.replace(/ /g,N);l.append(s,b);u.append(l)}$('#famille').replaceChildren(u);reveil()}
{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Brussels',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()),g=k=>p.find(x=>x.type===k).value,d=g('weekday'),h=+g('hour')+g('minute')/60,f=d==='Sat'?18:19;
 $('#ouvert').textContent=d==='Sun'?'Fermé, ouvre lundi à 9\u00a0h':h<9?'Ouvre aujourd’hui à 9 h':h<f?`Ouvert, jusqu’à ${f} h`:`Fermé, ouvre ${d==='Sat'?'lundi':'demain'} à 9 h`}
const papier=$('#papier'),haut=$('#haut');
const secs=['vitrine','ongles','fleur'].map(i=>$('#'+i));
function scene(){if(papier.getBoundingClientRect().bottom<innerHeight*.7)return'vitrine';let s='vitrine';for(const e of secs)if(e.getBoundingClientRect().top<innerHeight*.5)s=e.id;return s==='ongles'?'main':s}
const sort=$('#vitrine .bas');function defile(){sort.style.opacity=Math.max(0,1-scrollY/(innerHeight*.35));sort.style.visibility=scrollY>innerHeight*.35?'hidden':'';const r=papier.getBoundingClientRect(),s=r.top<60&&r.bottom>60;haut.classList.toggle('papier',s)}
addEventListener('scroll',defile,{passive:true});defile();
const cv=$('#scene'),gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});
let marche=false,dern=0;function reveil(){if(gl&&!marche){marche=true;dern=performance.now();requestAnimationFrame(image)}}
peint();cueille(0);
if(!gl)return;
const FS=`precision highp float;
uniform vec2 R;uniform float t,prog,sel,selA,ka,kb;uniform sampler2D A,B,MA,MB,K;uniform vec4 ca,cb;uniform vec3 vc,kc;uniform vec2 mag;
float h(vec2 p){return fract(sin(dot(floor(p),vec2(12.9898,78.233)))*43758.5453);}
vec3 peau(sampler2D T,sampler2D M,vec2 u,float k,vec2 px){vec3 c=texture2D(T,u).rgb;vec4 m=texture2D(M,u);float L=dot(c,vec3(.3,.5,.2));
 if(k>.5&&k<1.5){float a=smoothstep(.35,.75,m.r);float x=m.g,y=m.b;
  float ce=.5+mag.x*.46+(y-.5)*mag.y*.35;float d=(x-ce);float s=exp(-d*d*42.)*(.72+.28*h(px/1.6));float large=exp(-d*d*7.);
  float bord=smoothstep(0.,.22,x)*smoothstep(1.,.78,x);
  vec3 n=vc*(.42+.75*bord)*(.75+L*.9)+kc*s*.78*(.45+.55*bord)+vc*large*.5;
  float hi=smoothstep(.42,.85,L);n=mix(n,vec3(1.,.97,.97),hi*.75);c=mix(c,n,a);}
 else if(k>1.5){float a=smoothstep(.3,.7,m.r)*(1.-smoothstep(.06,.14,abs(m.g-sel*.2-.1)));float g=smoothstep(0.,1.,selA*1.6-m.b*.6);
  vec3 n=vc*(.12+L*1.55)+kc*pow(L,3.5)*.7;c=mix(c,n,a*g*.94);}
 return c;}
void main(){vec2 uv=gl_FragCoord.xy/R;
 vec4 k=texture2D(K,uv);float f=(prog*1.32-k.r)/.26;
 vec3 col;
 if(prog<=0.||f<0.)col=peau(A,MA,(uv-.5)*ca.xy+ca.zw,ka,gl_FragCoord.xy);
 else if(f>1.)col=peau(B,MB,(uv-.5)*cb.xy+cb.zw,kb,gl_FragCoord.xy);
 else col=mix(vec3(.80,.66,.70),vec3(1.,.975,.975),k.g)*(.86+.14*k.b);
 gl_FragColor=vec4(col,1.);}`;
const sh=(y,s)=>{const x=gl.createShader(y);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(x));return x};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
const U={};for(const n of 'R t prog sel selA ka kb A B MA MB K ca cb vc kc mag'.split(' '))U[n]=gl.getUniformLocation(pr,n);
['A','B','MA','MB','K'].forEach((n,i)=>gl.uniform1i(U[n],i));
const tex=(s,flip=true)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return x};
/* pétale dessiné : contour de fleur de cerisier, échancré au bout */
function forme(x,s){x.beginPath();x.moveTo(0,s*.5);x.bezierCurveTo(-s*.62,s*.22,-s*.5,-s*.46,-s*.1,-s*.5);x.quadraticCurveTo(-s*.03,-s*.47,0,-s*.4);x.quadraticCurveTo(s*.03,-s*.47,s*.1,-s*.5);x.bezierCurveTo(s*.5,-s*.46,s*.62,s*.22,0,s*.5);x.closePath()}
let kT;
function tempete(){const w=512,h=Math.max(288,Math.min(1024,Math.round(512*H/W))),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='rgb(252,200,200)';x.fillRect(0,0,w,h);
 const T=[],s=Math.sqrt(w*h)*.17,pas=s*.42;for(let i=-pas;i<w+pas;i+=pas)for(let j=-pas;j<h+pas;j+=pas){const a=i+(Math.random()-.5)*pas,b=j+(Math.random()-.5)*pas;T.push([a,b,Math.max(0,Math.min(.97,(a/w*.62+(1-b/h)*.38)*.86+Math.random()*.16))])}
 T.sort((a,b)=>b[2]-a[2]);for(const [a,b,v] of T){x.save();x.translate(a,b);x.rotate(Math.random()*6.283);const z=s*(.8+Math.random()*.5);forme(x,z);const g=x.createLinearGradient(-z*.3,z*.5,z*.2,-z*.5),r=Math.round(v*255),q=Math.random()*90+165|0;g.addColorStop(0,`rgb(${r},60,${q})`);g.addColorStop(.45,`rgb(${r},190,${q})`);g.addColorStop(1,`rgb(${r},250,${q})`);x.fillStyle=g;x.fill();x.restore()}
 if(kT)gl.deleteTexture(kT);kT=tex(c)}
const vide=(()=>{const c=document.createElement('canvas');c.width=c.height=2;return tex(c)})();
let W,H,sens='',cur='vitrine',nxt=null,prog=0,tps=0;const im={},KIND={vitrine:0,main:1,fleur:2};
const load=(u,f)=>{const i=new Image();i.onload=()=>f(i);i.src=u};
function charge(n){const k=n+sens;if(!im[k]){const g=im[k]={m:vide};load(`img/${n}-${sens}.webp`,i=>{g.r=i.width/i.height;g.tx=tex(i);reveil()});if(KIND[n])load(`img/${n}-${sens}-m.webp`,i=>{g.m=tex(i);reveil()})}return im[k]}
const PETALES={p:{c:[.5,690/1800,.44],a:[0,1,2,3,4].map(i=>(-90+72*i)*Math.PI/180)},l:{c:[1150/1600,.5,.26],a:[0,1,2,3,4].map(i=>(-90+72*i)*Math.PI/180)}};
const pc=$('#petales'),px=pc.getContext('2d');
function taille(){W=cv.clientWidth;H=cv.clientHeight;const D=Math.min(devicePixelRatio||1,W>900?1.5:2);cv.width=W*D|0;cv.height=H*D|0;gl.viewport(0,0,cv.width,cv.height);const d=Math.min(devicePixelRatio||1,1.5);pc.width=W*d;pc.height=H*d;px.setTransform(d,0,0,d,0,0);const s=W>H?'l':'p';if(s!==sens){sens=s;nxt=null;prog=0;cur=scene();charge(cur)}tempete();reveil()}
let mx=0,my=0,tx=-.6,ty=.3,touche=0,vent=0;
const CAD={'vitrine-p':[.5,.5,.26,.78],'vitrine-l':[.5,.5,.3,.68],'main-p':[.5,.5],'main-l':[.5,.5],'fleur-p':[.5,.5],'fleur-l':[.5,.5],...(window.CADRES||{})};
function cadre(n,g){const s=W/H,r=g.r;let sx=1,sy=1;if(s>r)sy=r/s;else sx=s/r;const c=CAD[n+'-'+sens];let cx=c[0],cy=c[1],z=1.03+.012*Math.sin(tps*.25);
 if(n==='vitrine'){const e=secs[0].getBoundingClientRect(),q=Math.max(0,Math.min(1,-e.top/(e.height-H)));if(e.bottom>0){const k=q*q*(3-2*q);z=1.02+k*1.25;cx+=(c[2]-cx)*k;cy+=(c[3]-cy)*k}else if(sens==='l'){z=1.95;cx=.2;cy=.9}}
 sx/=z;sy/=z;cx=Math.max(sx/2,Math.min(1-sx/2,cx));cy=Math.max(sy/2,Math.min(1-sy/2,cy));return[sx,sy,cx,cy]}
/* pétales qui tombent */
const spr=[0,1,2].map(i=>{const c=document.createElement('canvas');c.width=c.height=80;const x=c.getContext('2d');x.translate(40,40);x.filter=i===2?'blur(3px)':'blur(.6px)';forme(x,62);const g=x.createLinearGradient(-10,30,8,-30);g.addColorStop(0,'#c98d9b');g.addColorStop(.35,'#f0dadf');g.addColorStop(1,'#fffafa');x.fillStyle=g;x.fill();return c});
const neufs=(h)=>({x:Math.random(),y:h?Math.random():-.08,s:8+Math.random()*13,a:Math.random()*6,b:Math.random()*6,v:.028+Math.random()*.035,k:Math.random()*2.35|0});
const PT=Array.from({length:calme?0:22},()=>neufs(1));
function pleut(dt){px.clearRect(0,0,W,H);vent*=Math.exp(-dt*1.1);for(const p of PT){p.a+=dt*(.8+Math.abs(vent)*2);p.b+=dt*1.3;p.y+=dt*p.v*(1+Math.abs(vent)*.6);p.x+=dt*(.012*Math.sin(p.b)+vent*.12*(20/p.s)*.6);if(p.y>1.06||p.x>1.1||p.x<-.1)Object.assign(p,neufs(0));
 const z=p.k===2?p.s*2.1:p.s;px.save();px.translate(p.x*W,p.y*H);px.rotate(p.a);px.scale(1,.35+.65*Math.abs(Math.cos(p.b)));px.globalAlpha=p.k===2?.55:.92;px.drawImage(spr[p.k],-z,-z,z*2,z*2);px.restore()}}
function image(ts){const dt=Math.min(.05,(ts-dern)/1000);dern=ts;tps+=dt;const sc=scene();
 if(sc!==cur&&!nxt){const g=charge(sc);if(g.tx){nxt=sc;prog=.0001;vent=1.6}}
 if(nxt){prog+=dt/(calme?.01:1.25);if(prog>=1){cur=nxt;nxt=null;prog=0;if(cur==='vitrine')charge('main');if(cur==='main')charge('fleur')}}
 const A=charge(cur);touche=Math.max(0,touche-dt);if(!touche){tx=Math.sin(tps*.8)*.75;ty=Math.cos(tps*.5)*.5}mx+=(tx-mx)*(1-Math.exp(-dt*7));my+=(ty-my)*(1-Math.exp(-dt*7));
 selA=Math.min(1,selA+dt*1.5);const a=rgb(V[teinte][1]),b=rgb(V[teinte][2]),e=1-Math.exp(-dt*7);for(let i=0;i<3;i++){vC[i]+=(a[i]-vC[i])*e;kC[i]+=(b[i]-kC[i])*e}
 if(A.tx){if(cur==='vitrine'&&!im['main'+sens])charge('main');C.add('gl');const B=nxt?charge(nxt):A;[A.tx,B.tx,A.m,B.m,kT].forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x)});gl.activeTexture(gl.TEXTURE7);
  gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.prog,nxt?prog:0);gl.uniform1f(U.sel,fam);gl.uniform1f(U.selA,selA);gl.uniform1f(U.ka,KIND[cur]);gl.uniform1f(U.kb,KIND[nxt||cur]);
  gl.uniform4fv(U.ca,cadre(cur,A));gl.uniform4fv(U.cb,cadre(nxt||cur,B));gl.uniform3fv(U.vc,vC);gl.uniform3fv(U.kc,kC);gl.uniform2f(U.mag,mx,my);gl.drawArrays(gl.TRIANGLES,0,3)}
 pleut(dt);const r=papier.getBoundingClientRect();if(document.hidden||(r.top<=0&&r.bottom>=innerHeight)||(calme&&A.tx&&!nxt&&selA>=1)){marche=false;return}requestAnimationFrame(image)}
addEventListener('scroll',reveil,{passive:true});document.addEventListener('visibilitychange',reveil);
let lx=0;addEventListener('pointermove',e=>{tx=(e.clientX/W-.5)*2.3;ty=(e.clientY/H-.5)*2;touche=2.5;vent=Math.max(-2,Math.min(2,vent+(e.clientX-lx)*.004));lx=e.clientX;reveil()},{passive:true});
addEventListener('touchmove',e=>{const q=e.touches[0];tx=(q.clientX/W-.5)*2.3;ty=(q.clientY/H-.5)*2;touche=2.5},{passive:true});
/* toucher un pétale de la fleur */
$('#fleur').addEventListener('click',e=>{if(e.target.closest('button,a,.panneau')||cur!=='fleur')return;const g=im['fleur'+sens],c=cadre('fleur',g),u=(e.clientX/W-.5)*c[0]+c[2],v=1-((1-e.clientY/H-.5)*c[1]+c[3]);const P=PETALES[sens];if(!P)return;const [ox,oy,rm]=P.c,dx=u-ox,dy=(v-oy)/g.r;if(Math.hypot(dx,dy)>rm)return;const an=Math.atan2(dy,dx);let m=0,bd=9;P.a.forEach((q,i)=>{const d=Math.abs(Math.atan2(Math.sin(an-q),Math.cos(an-q)));if(d<bd){bd=d;m=i}});cueille(m)});
let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth===lw&&Math.abs(cv.clientHeight-H)<2)return;lw=innerWidth;taille()});
cv.addEventListener('webglcontextlost',()=>C.remove('gl'));
taille();window.__mir=()=>({cur,nxt,prog});
})();
