import {T,lib,shader,objeto} from './base.js'
export function tirarLacre(g,uniforms){
 const tile=new T.InstancedBufferGeometry().copy(new T.BoxGeometry())
 const cells=[]
 for(let j=-15;j<15;j++)for(let i=-78;i<78;i++){
  if(Math.hypot(Math.max(0,Math.abs(i+.5)-63),j+.5)<14.68)cells.push(i,j)
 }
 tile.setAttribute('localTile',new T.InstancedBufferAttribute(new Float32Array(cells),2))
 tile.instanceCount=cells.length/2
 const m=objeto(g,tile,shader(lib+`
 attribute vec2 localTile;
 uniform float open,k;uniform vec2 mira;
 varying vec3 ink;
 varying vec2 cut;
 void main(){
   vec2 pt=(localTile+.5)*2.18;
   vec2 offset=pt/vec2(346.,68.);
   vec3 H=vec3(hash(localTile),hash(localTile.yx+3.9),hash(localTile+41.));
   float birth=.047+.37*length(offset*vec2(1.,.71))+.218*noise(localTile/3.8)+.134*H.x;
   float u=sat((open-birth)*1.33);
   float dt=k-.466-birth*.419;
   float pulse=sm(.0,.103,u)*sm(.42,.213,dt);
   if(pulse<.001){gl_Position=vec4(-2.,-2.,2.,1.);return;}
   vec3 axis=normalize(H-.5);float phi=8.5*u*(.56+H.x);
   float a=cos(phi),b=sin(phi);
   vec3 off=a*position+axis*dot(axis,position)*(1.-a)+cross(axis,position)*b;
   vec3 n=a*normal+axis*dot(axis,normal)*(1.-a)+cross(axis,normal)*b;
   float e=sm(.015,.364,dt);
   vec2 vec=normalize(pt*vec2(.3,1.)+vec2(.15));
   float r=e*(12.+58.*H.z*H.z);
   vec3 p=vec3(pt+vec*r+e*(H.xy-.5)*37.,1.9+e*(17.+89.*H.z));
   vec2 ray=p.xy-mira;
   float halo=sm(.49,.588,k)*sm(.951,.806,k)*sm(41.,9.,length(ray));
   p.xy+=vec2(.62,1.)*normalize(ray+vec2(.01))*halo*17.;
   pulse*=1.-.94*halo;
   vec3 P=p+off*(1.28+1.32*H.y)*pulse*(1.-e*.52);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
   float glint=max(0.,dot(n,normalize(vec3(-.52,.64,.58))));
   vec3 c=mix(vec3(.045,.47,1.),vec3(.45,.951,1.),H.y);
   c=mix(c,vec3(.71,1.,.031),sm(.67,.99,H.x)*sm(.8,.07,u));
   ink=c*(.45+.77*glint)+.19*pow(H.z,3.)+.36*ga(u-.16,.177);
   cut=uv;
 }`,lib+`
 varying vec3 ink;varying vec2 cut;
 void main(){
  float rim=max(abs(cut.x-.5),abs(cut.y-.5));
  gl_FragColor=vec4(ink+vec3(.31,.42,.442)*sm(.32,.47,rim),1.);
 }`,uniforms))
 m.frustumCulled=false
 return m
}
