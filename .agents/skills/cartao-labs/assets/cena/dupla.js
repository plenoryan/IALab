import {T,V,shader,objeto,uniform,lib,gauss,ease} from './base.js'

const paleta=[
 ['Esfera',V(.012,.276,1.),V(.007,.94,1.),V(.018,.047,.413)],
 ['Triângulo',V(.368,.851,.008),V(.731,1.,.082),V(.017,.237,.132)],
 ['Quadrado',V(1.,.021,.31),V(1.,.248,.721),V(.377,.015,.195)]
]
function volume(i){
 const g=new T.SphereGeometry(.5,160,128),p=g.attributes.position
 for(let k=0;k<p.count;k++){
  let x=p.getX(k)*2,y=p.getY(k)*2,z=p.getZ(k)*2
  let a=Math.atan2(x,y),r=Math.hypot(x,y)
  if(i===1){

   const edge=1+.184*Math.cos(a*3)*r*r+.035*Math.cos(6*a)*r**4
   x*=edge*.996;y*=edge*.996;z*=.842
  }
  if(i===2){

   const q=4.8,b=2.75,radial=(Math.abs(x)**q+Math.abs(y)**q)**(1/q)
   const s=(radial**b+Math.abs(z)**b)**(-1/b)
   x*=s;y*=s;z*=s*.771
  }
  p.setXYZ(k,.5*x,.5*y,.5*z)
 }
 g.computeBoundingBox()
 const span=g.boundingBox.getSize(V()).y
 g.center();g.scale(1/span,1/span,1/span);g.computeVertexNormals()

 const norm=g.attributes.normal,row=g.parameters.widthSegments+1
 for(let j=0;j<=g.parameters.heightSegments;j++){
  const u=j*row,v=u+row-1,n=V().fromBufferAttribute(norm,u).add(V().fromBufferAttribute(norm,v)).normalize()
  if(!j||j===g.parameters.heightSegments){
   for(let k=u;k<=v;k++)norm.setXYZ(k,0,j?-1:1,0)
  }else{norm.setXYZ(u,n.x,n.y,n.z);norm.setXYZ(v,n.x,n.y,n.z)}
 }
 return g
}
const vs=`
varying vec3 normalCam,normalLocal,olho,local,olhoLocal;
void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 normalCam=normalMatrix*normal;
 normalLocal=normal;
 olho=-p.xyz;
 olhoLocal=inverse(modelViewMatrix)[3].xyz-position;
 local=position*2.;
 gl_Position=projectionMatrix*p;
}`
const fs=lib+`
varying vec3 normalCam,normalLocal,olho,local,olhoLocal;
uniform vec3 tinta,tubo,traco;
uniform vec2 olhar,pisca;
uniform float tipo,tempo,alegria,surpresa,pulso;
float friso(float x,float w,float edge){return sm(w+edge,w-edge,abs(x));}
float foco(vec3 r,vec3 l,float q){return pow(sat(dot(r,normalize(l))),q);}
float linha(float x){float aa=max(.0021,.66*fwidth(x));return sm(aa,-aa,x);}
float perfil(vec2 p){
 if(tipo<.5)return length(p);
 if(tipo<1.5){
  p.y+=.173;
  float a=atan(p.x,p.y);
  return length(p)*1.034/(1.+.184*cos(3.*a)+.035*cos(6.*a));
 }
 return pow(pow(abs(p.x),4.8)+pow(abs(p.y),4.8),1./4.8);
}
void main(){
 vec3 n=normalize(normalCam),v=normalize(olho),r=reflect(-v,n);
 vec3 N=normalize(normalLocal),V=normalize(olhoLocal);
 vec3 ray=refract(-V,N,1./1.466);
 float facing=sat(dot(n,v));
 float fres=pow(1.-facing,3.2);
 float light=foco(n,vec3(-.47,.72,.5),1.7);
 float fase=tempo*2.173+tipo*1.9;
 float cel=sin(.87*fase);
 float altura=.8*n.y-.34*n.x;
 float back=foco(r,vec3(.17,-.79,-1.),6.);

 float s=r.y-.26*r.x+.033*cel;
 float key=friso(s-.806,.085,.063)*friso(r.x+.354,.417,.093)*sm(-.095,.31,r.z);
 float kick=friso(r.x+.25*r.y-.894,.044,.031)*friso(r.y-.222,.356,.065)*sm(-.25,.14,r.z);
 float arc=friso(r.z+.58,.032,.028)*sm(.21,.99,-.8*r.x+.5*r.y);
 float rim=foco(r,vec3(-.71,1.,-.167),103.);
 float floorLight=friso(r.y+.63-.18*r.x,.039,.041)*sm(.3,-.69,r.x)*sm(-.15,.3,r.z);
 vec3 spec=vec3(.84,.925,1.)*(key*(.302+.418*sm(.713,.956,s))+.543*kick+.41*arc+.582*rim+.109*floorLight);
 spec+=vec3(.85,.977,1.)*.121*foco(r,vec3(-.63,.83,.119),27.);
 spec+=vec3(.73,.91,1.)*(.22+.73*sat(.64*n.y-.52*n.x+.29))*pow(1.-facing,7.);

 float thickness=.099+.034*(1.-facing);
 vec3 p=local+thickness*ray;
 float edge=perfil(p.xy);
 float az=atan(p.y,p.x);
 float ampl=.523-.187*sin(az+.51*cel)+.157*cos(az*3.+fase)+.115*pulso;
 float wire=(tipo<1.5?.829:.857)+.009*cos(az*2.+fase);
 float nearEdge=edge-wire;
 float internal=ga(nearEdge,.138)*.53+ga(nearEdge-.01,.032)*.42;
 float line2=ga(nearEdge+.081,.018)*sm(-.19,-.82,p.y)*.36;
 float flux=.337*back+.613*foco(r,vec3(-.52,-.645,-1.),22.);

 vec3 shell=tinta*(.28+.266*light+.205*facing+.222*sm(.955,.754,edge));
 float depth=sm(.89,.08,edge);
 float fill=depth*(.491+.06*pulso+.12*light+.051*cel);
 shell+=tubo*(ampl*internal+.28*flux+line2+fill);
 shell+=vec3(.142,.113,.197)*depth*(.57+.45*light);
 shell+=mix(tinta,tubo,.39)*(.29+.17*altura)*fres;
 float shade=ga(n.x-.73-.15*n.y,.169)*sm(.46,-.2,n.y);
 shell*=1.-.374*shade;
 shell+=tubo*.241*ga(nearEdge-.044,.033)*sat(.48-.63*n.x);
 float caustic=friso(dot(r.xy,vec2(.824,.565))-.841,.034,.038);
 spec+=vec3(.69,.76,.9)*.243*caustic*sm(.32,-.52,r.z)*sm(.64,.92,edge);
 shell*=1.-.61*ga(edge-.923,.043);
 shell+=tubo*(.43*ga(facing-.33,.083))*(.62+.37*sin(az+fase*.67));
 shell+=vec3(.245,.317,.407)*ga(nearEdge+.027,.013)*sm(.1,.89,altura);
 float peak=max(shell.r,max(shell.g,shell.b));
 shell*=mix(1.,(.88+.12*(1.-exp(-max(0.,peak-.88)*6.94)))/max(peak,.001),sm(.87,.97,peak));

 float pass=.47+.39*cos(az-1.76-.51*cel)+.13*sin(az*3.-fase);
 float lip=ga(nearEdge-.023,.023)*(.71-.26*tipo)+ga(edge-.89,.064)*.39;
 shell+=tubo*lip*(.26+.81*pass);
 shell+=mix(tubo,vec3(.989,.988,1.),.63)*foco(r,vec3(.66,.82,-.27),127.)*.508;
 vec3 c=shell+spec;
 c+=tinta*.039*foco(r,vec3(.7,-.336,.78),10.);

 vec2 ctr=tipo>.5&&tipo<1.5?vec2(0.,-.165):vec2(0.);
 float size=tipo<.5?1.065:tipo<1.5?.953:1.115;
 vec2 uv=(local.xy+.035*ray.xy-ctr)/vec2(size,size*.97)-olhar;
 float blink=uv.x<0.?pisca.x:pisca.y;
 vec2 eye=vec2(abs(uv.x)-.254,uv.y-.073);
 float arch=blink+(1.-blink)*.91*alegria;
 eye.y-=arch*(.051-min(.079,4.12*eye.x*eye.x));
 float width=mix(.078,.035,arch);
 float tall=(.123+.02*surpresa)*(1.-blink)*(1.-1.055*alegria);
 eye-=clamp(eye,vec2(-.109*arch,-tall),vec2(.109*arch,tall));
 float cut=length(eye)-width;
 vec2 m=uv+vec2(0.,.235);
 float halfW=.121+.032*alegria-.118*surpresa;
 m.y-=3.13*pow(min(abs(m.x),halfW),2.);
 m.x-=clamp(m.x,-halfW,halfW);
 float smile=length(m)-.034-.027*surpresa;
 float oh=length(vec2(uv.x,(uv.y+.219)*.881))-.061;
 float glyph=min(cut,mix(smile,oh,sm(.58,1.,surpresa)));
 float flush=0.;
 for(int j=0;j<2;j++){
   vec2 q=vec2(abs(uv.x)-.342-.053*float(j),uv.y+.14);
   flush+=linha(length(q)-.015);
 }
 float front=sm(.103,.311,local.z);
 float slope=clamp((dFdx(glyph)*.44-dFdy(glyph)*.89)/max(fwidth(glyph),.0001),-1.,1.);
 float bevel=ga(glyph+.006,.011);
 vec3 paint=traco*(.88+.19*light+.29*facing);
 paint+=bevel*vec3(.15,.177,.211)*max(slope,0.);
 paint+=vec3(.74,.91,1.)*ga(eye.x+.019,.014)*ga(uv.y-.170,.028)*.40*(1.-arch);
 c=mix(c,mix(tubo,traco,.26),flush*.73*front);
 c*=1.-.163*front*ga(glyph-.004,.022);
 c=mix(c,paint,front*linha(glyph));
 c+=.031*spec*front*linha(glyph);
 gl_FragColor=vec4(c,1.);
}`
function personagem(grupo,i){
 const [nome,tinta,tubo,traco]=paleta[i]
 const piv=new T.Group();piv.name=nome;grupo.add(piv)
 const u=uniform({tinta,tubo,traco,tipo:i,tempo:0,olhar:new T.Vector2(),pisca:new T.Vector2(),surpresa:0,alegria:0,pulso:0})
 const b=objeto(piv,volume(i),shader(vs,fs,u))
 const lado=[1,-1,0][i]
 return t=>{
  const s=t-i*.052
  const g=(peak,sigma)=>gauss(s,peak,sigma)
  const gaze=ease(s,.058,.682)*(1.-ease(s,1.177,1.956))
  const blink=at=>ease(s,at-.096,at)-ease(s,at+.014,at+.137)
  const close=blink(1.531+.12*i)+blink(3.085+.173*i)
  const joy=.914*(ease(s,2.001,2.347)-ease(s,2.529,2.916))
  const pop=g(.592,.154)-.30*g(.83,.143)+.096*g(1.043,.143)
  const land=g(1.931,.129)-.365*g(2.149,.122)+.12*g(2.338,.131)
  const kick=.041*pop+.054*land
  const wave=2.624*s+2.06*i
  u.tempo.value=t
  u.olhar.value.set(.046*lado*gaze+.007*Math.sin(wave),gaze*(i===2?-.049:.018)+.007*Math.cos(wave))
  u.pisca.value.set(close,close)
  u.surpresa.value=ease(s,.257,.48)-ease(s,.575,.908)
  u.alegria.value=joy
  u.pulso.value=g(.67,.197)+g(1.947,.186)+.24*joy
  b.scale.set(1.+kick*.574,1.-kick,1.+kick*.343)
  b.rotation.set(.026*Math.sin(wave+.64)+.047*land+(i===2?.114*gaze:0),.147*lado*gaze+.034*Math.cos(wave*.671),.031*Math.sin(wave)+.038*lado*pop)
  b.position.set(.005*Math.sin(wave*.756),.008*Math.cos(wave)+.019*land,.009*Math.sin(wave))
 }
}
export function dupla(){
 const grupo=new T.Group();grupo.name='Agentes LABS'
 const elenco=paleta.map((_,i)=>personagem(grupo,i))
 const animar=t=>{for(const f of elenco)f(t)}
 animar(0)
 return {grupo,animar}
}
