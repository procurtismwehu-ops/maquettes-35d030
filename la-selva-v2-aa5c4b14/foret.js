// La forêt : chaque clairière est une image et sa carte de profondeur. On avance dedans en perspective. Aucune bibliothèque.
(function(){
const VS=`attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0,1);}`;
const FS=`precision highp float;varying vec2 v;uniform sampler2D img,prof,txt;uniform vec2 res,c,m;uniform float z,t,pt,ombre,vt,pl;uniform vec4 tb;uniform vec3 enc;
const float AR=1.75;
// atlas de 3 x 5 tuiles : profondeur de 4 plans, découpe de 3 plans, 3 fonds reconstruits, 3 masques élargis
vec3 tuile(float n,vec2 u){u=clamp(u,vec2(.0012,.002),vec2(.9988,.998));return texture2D(prof,vec2((mod(n,3.)+u.x)/3.,(floor(n/3.+.01)+u.y)/5.)).rgb;}
vec2 voir(vec2 u0,float d){return c+(u0-c)/(1.06+z*(.08+.9*d*d))-m*(d-.3);}
void main(){
  float ar=res.x/res.y; vec2 u0=ar>AR?vec2(v.x,.5+(v.y-.5)*AR/ar):vec2(.5+(v.x-.5)*ar/AR,v.y);
  vec2 s=(v-tb.xy)/tb.zw; s=(s-.5)/(1.+z*(.08+.9*pt*pt)*.55)+.5; s-=m*(pt-.3);
  float mot=(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.)?texture2D(txt,s).a*vt:0.;
  vec3 o=vec3(0.);float reste=1.;
  for(int j=0;j<4;j++){ if(reste<.01)break; float k=3.-float(j);
    vec2 u=voir(u0,.2+.22*k); float d=0.; for(int i=0;i<4;i++){d=tuile(k,u).r;u=voir(u0,d);}
    u+=vec2(sin(t*.9+u.y*17.+u.x*9.),cos(t*.7+u.x*15.))*.0011*smoothstep(.25,.9,d);
    float a=k>.5?smoothstep(.12,.88,tuile(3.+k,u).r):1.; if(a<.004)continue;
    vec3 q=texture2D(img,clamp(u,.001,.999)).rgb;
    if(k<2.5)q=mix(q,tuile(7.+k,u),tuile(10.+k,u).r);
    q=mix(q,enc*(.93+.07*q.g),mot*step(k,pl-.5));
    o+=q*a*reste; reste*=1.-a; }
  vec2 w=v-.5; o*=1.-.38*dot(w,w)*1.6; o=mix(o,vec3(.035,.085,.05),ombre);
  gl_FragColor=vec4(o,1.);}`;
window.Foret=function(cv){
  const gl=cv.getContext('webgl',{antialias:false,alpha:false});if(!gl)return null;
  const sh=(y,s)=>{const o=gl.createShader(y);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
  const Pg=gl.createProgram();gl.attachShader(Pg,sh(gl.VERTEX_SHADER,VS));gl.attachShader(Pg,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(Pg);gl.useProgram(Pg);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);const l=gl.getAttribLocation(Pg,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  const U={};['img','prof','txt','res','c','m','z','t','pt','ombre','vt','tb','enc','pl'].forEach(k=>U[k]=gl.getUniformLocation(Pg,k));gl.uniform1i(U.img,0);gl.uniform1i(U.prof,1);gl.uniform1i(U.txt,2);
  const tex=im=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(([a,b])=>gl.texParameteri(gl.TEXTURE_2D,a,b));return x};
  return{tex,libere(x){x&&gl.deleteTexture(x)},taille(w,h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h);gl.uniform2f(U.res,w,h)},
    dessine(s,e){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,s.img);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,s.prof);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,s.txt);
      gl.uniform2f(U.c,...s.c);gl.uniform1f(U.pt,s.pt);gl.uniform1f(U.pl,s.pl);gl.uniform3f(U.enc,...s.enc);gl.uniform4f(U.tb,...s.tb);gl.uniform2f(U.m,e.mx,e.my);for(const k of ['z','t','ombre','vt'])gl.uniform1f(U[k],e[k]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}};
})();
