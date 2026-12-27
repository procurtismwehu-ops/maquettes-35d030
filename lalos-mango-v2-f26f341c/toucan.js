// Le toucan : une photo déformée en direct (respiration, tête, bec, paupière). Aucune bibliothèque.
(function(){
const VS=`attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a*2.-1.,0,1);}`;
const FS=`precision highp float;varying vec2 v;
uniform sampler2D peau,chair,noyau,masque,garni;uniform vec2 res,ori;uniform float ech,t,tete,bec,cil,ep,fin,souf;uniform vec2 oeil;
const vec2 I=vec2(1344.,768.);
vec2 rot(vec2 p,vec2 c,float a){float s=sin(a),k=cos(a);p-=c;return c+vec2(p.x*k-p.y*s,p.x*s+p.y*k);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec4 S(sampler2D s,vec2 p){vec2 u=p/I;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec4(0);vec4 c=texture2D(s,u);return c;}
vec4 oiseau(vec2 p){
  float w=ep*1000.-120.; float b=(n(p*.016)-.5)*170.+(n(p*.06)-.5)*40.;
  float k=smoothstep(-14.,14.,w-(p.x-60.)-b);
  vec4 a=S(peau,p),c=S(chair,p); vec4 g=S(garni,p); c=vec4(mix(c.rgb,g.rgb/max(g.a,.001),g.a),max(c.a,g.a));
  float bord=smoothstep(0.,1.,k)*(1.-smoothstep(0.,1.,k))*4.;
  vec4 o=mix(a,c,k); o.rgb*=1.-bord*.25*step(p.x,790.);
  float w2=fin*1000.-120.,k2=smoothstep(-10.,10.,w2-(p.x-60.)-b); if(fin>0.)o=mix(o,S(noyau,p),k2);
  return o;}
void main(){
  vec2 p=vec2(v.x*res.x,(1.-v.y)*res.y); p=(p-ori)/ech;
  vec2 piv=vec2(1010.,480.); float d=dot(p-piv,normalize(vec2(-.62,-.78)));
  float w=smoothstep(-40.,330.,d); p=rot(p,piv,-tete*w);
  float poi=exp(-pow((p.x-860.)/190.,2.)-pow((p.y-610.)/170.,2.)); p.x+=souf*7.*poi; p.y+=souf*3.*(1.-w);
  if(p.x>1343.5)p.x=1343.5; if(p.y>767.5)p.y=767.5;
  vec4 m=S(masque,p);
  vec2 q=rot(p,vec2(778.,296.),bec); vec4 mq=S(masque,q);
  vec4 o=oiseau(p); o.a*=1.-m.r*step(.002,abs(bec)); o.rgb*=o.a;
  if(abs(bec)>.002){
    vec4 L=oiseau(q); float la=L.a*mq.r; vec3 ls=L.rgb*(1.-.22*smoothstep(0.,.18,abs(bec)));
    float gi=m.r*smoothstep(100.,240.,p.x); vec3 dedans=mix(vec3(.30,.03,.05),vec3(.10,.0,.02),smoothstep(250.,780.,p.x));
    o=vec4(dedans*gi+o.rgb*(1.-gi),gi+o.a*(1.-gi)); o=vec4(ls*la+o.rgb*(1.-la),la+o.a*(1.-la)); }
  vec2 e=(p-vec2(796.,202.)); float r=length(e/vec2(1.,.96));
  if(r<41.){ vec2 g=oeil*6.*(1.-smoothstep(16.,38.,r)); vec4 c=oiseau(p-g); 
    float hp=mix(-44.,4.,cil),bp=mix(44.,2.,cil); float pau=max(smoothstep(hp+1.5,hp-1.5,e.y),smoothstep(bp-1.5,bp+1.5,e.y))*smoothstep(41.,38.,r);
    vec3 peauC=vec3(.17,.74,.74)*(.80+.24*smoothstep(38.,-30.,e.y))*(.93+.14*n(p*.25)); peauC*=1.-.5*smoothstep(5.,0.,abs(e.y-hp))*step(e.y,hp+1.);
    c.rgb=mix(c.rgb,peauC,pau*step(.01,cil)); o=vec4(c.rgb,1.);}
  gl_FragColor=o;}`;
window.Toucan=function(cv,src){
  const gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false}); if(!gl)return null;
  const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
  const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);const la=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(la);gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);
  const U={};['peau','chair','noyau','masque','garni','res','ori','ech','t','tete','bec','cil','ep','fin','souf','oeil'].forEach(k=>U[k]=gl.getUniformLocation(P,k));
  const T={};const tex=(k,i)=>{T[k]=[gl.createTexture(),i];gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,T[k][0]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
    [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(([a,c])=>gl.texParameteri(gl.TEXTURE_2D,a,c));gl.uniform1i(U[k],i)};
  ['peau','chair','noyau','masque','garni'].forEach(tex);
  const set=(k,im)=>{gl.activeTexture(gl.TEXTURE0+T[k][1]);gl.bindTexture(gl.TEXTURE_2D,T[k][0]);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k=='garni');gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)};
  const E={tete:0,bec:0,cil:0,ep:0,fin:0,ox:0,oy:0};const O={x:0,y:0,s:1};let dpr=1;
  const load=k=>new Promise(r=>{const i=new Image();i.onload=()=>{set(k,i);r()};i.onerror=r;i.src=src[k]});
  return {E,O,load,set,
    taille(w,h){dpr=Math.min(devicePixelRatio||1,2);cv.width=w*dpr;cv.height=h*dpr;gl.viewport(0,0,cv.width,cv.height)},
    dessine(t){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U.res,cv.width,cv.height);gl.uniform2f(U.ori,O.x*dpr,O.y*dpr);gl.uniform1f(U.ech,O.s*dpr);gl.uniform1f(U.t,t);
      for(const k of ['tete','bec','cil','ep','fin'])gl.uniform1f(U[k],E[k]);gl.uniform2f(U.oeil,E.ox,E.oy);gl.uniform1f(U.souf,Math.sin(t*1.7));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}
};})();
