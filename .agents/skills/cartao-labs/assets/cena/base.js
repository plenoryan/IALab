import * as T from './lib/three.module.min.js'
import {spline} from './curva.js'
export {T,spline}
export const V=(...a)=>new T.Vector3(...a),C=(...a)=>new T.Color(...a),Q=()=>new T.Quaternion(),d=Math.PI/180,PI=Math.PI,tau=2*PI
export const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,s)=>a+(b-a)*s,lin=(t,a,b)=>clamp((t-a)/(b-a)),smo=x=>x*x*(3-2*x)
export const soft=(t,a,b)=>smo(lin(t,a,b)),ease=(t,a,b)=>{const u=lin(t,a,b);return u*u*u*(10-15*u+6*u*u)}
export const gauss=(t,c,w)=>Math.exp(-(((t-c)/w)**2))
export const uniform=(a)=>Object.fromEntries(Object.entries(a).map(([k,v])=>[k,{value:v}]))
export const shader=(vs,fs,uniforms,other={})=>new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:fs,...other})
export function objeto(group,geometry,material,x=0,y=0,z=0){
 let m=new T.Mesh(geometry,material);group.add(m);m.position.set(x,y,z);return m
}
export const screenVs='varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}'
export const screen=(scene,fs,u,order=-100)=>{
 const m=objeto(scene,new T.PlaneGeometry(2,2),shader(screenVs,'varying vec2 coord;\n'+fs,u,{depthWrite:false,depthTest:false}))
 m.renderOrder=order;m.frustumCulled=false;return m
}
export const geoVS=`
 varying vec2 vUv; varying vec3 local,N,V,W,axis;
 void main(){
  local=position; vUv=uv;
  W=(modelMatrix*vec4(position,1.)).xyz;
  N=normalize(mat3(modelMatrix)*normal); axis=normalize(modelMatrix[0].xyz);
  V=cameraPosition-W;
  gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
 }`
export const lib=`
float sat(float x){return clamp(x,0.,1.);}
float sm(float a,float b,float v){return smoothstep(0.,1.,(v-a)/(b-a));}
float ga(float x,float w){return exp(-x*x/(w*w));}
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 p){vec2 a=floor(p);vec2 f=fract(p);f*=f*(3.-2.*f);return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,r=0.;mat2 M=mat2(1.69,-1.19,1.19,1.69);for(int i=0;i<5;i++){r+=a*noise(p);p=M*p+1.9;a*=.49;}return r;}
float rect(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec3 satCol(vec3 c){return min(c,vec3(1.0));}
`
export const front=geoVS.substring(0,geoVS.indexOf('void main'))+lib
export const studio=`
float panel(vec3 r,vec3 P,float rad,float edge){
 return sm(rad+edge,rad-edge,length(r-normalize(P)));
}
vec3 reflection(vec3 r,float gloss){
 float h=atan(r.x,r.z),v=r.y;
 float a=dot(r,vec3(.69,.71,.16)),w=gloss;
 vec3 m=vec3(.038,.055,.085);
 m+=vec3(.45,.58,.79)*sm(-.03,.76,v);
 m+=vec3(.95,.985,1.)*(.74*ga(a-.29,.135+w)+.48*ga(a-.43,.037+w*.77));
 m+=vec3(.97,1.,1.)*ga(h-.18*v+.98,.19+w);
 m+=vec3(.44,.70,.97)*ga(h+.81*v-.98,.16+w);
 m+=vec3(1.,.80,.71)*.84*panel(r,vec3(.7,-.38,.47),.32,.04+w);
 m+=vec3(.48,.57,.88)*.82*ga(h-.4*v-2.4,.4+w);
 m+=vec3(.78,.92,1.)*ga(v+.86,.055+w);
 m+=vec3(.18,.27,.45)*panel(r,vec3(-.6,-.31,.45),.48,.27+w);
 return m;
}`
export function plano3d(w,h,raio,z=.02,bevel=.006) {
 const s=new T.Shape(),x=w*.5-bevel,y=h*.5-bevel,r=raio-bevel
 s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-PI/2,0,false);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,PI/2,false);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,PI/2,PI,false);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,PI,PI*1.5,false)
 const g=new T.ExtrudeGeometry(s,{curveSegments:14,depth:z-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:6,steps:1})
 g.translate(0,0,-(z-2*bevel)/2);return g
}
export function textura(draw,w=2048,h=1024){
 let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(a);tex.anisotropy=8;return tex
}
export function rng(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
export const logoData=async()=>{if(window.logoSVG)return window.logoSVG; const r=await fetch('./LABS.svg');return await r.text()}
