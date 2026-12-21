import {impulso} from './velocidade.js'
import {liquido,pressionar} from './vidro.js'
import {T,V,d,PI,tau,spline,soft,ease,gauss,uniform,geoVS,front,lib,studio,plano3d,objeto,shader} from './base.js'
import {ui} from './interface.js'
import {beat} from './produto.js'

export const caminho=spline([

 [5.,11.,6.4,-4.4,-86,-21,-26,201,437],
 [5.39,9.2,5.2,-2.5,-71,-7,-21,201,437],
 [5.92,8.20,2.23,.18,-38,3,-7,201,437],
 [6.38,8.66,1.83,.01,-24,2,-4,201,437],
 [6.96,8.37,1.67,-.01,-19,4,-3,201,437],
 [7.38,8.03,1.24,.0,-14,5,-3,201,437],
 [7.96,5.82,.11,0,-8,6,-3,201,365],
 [8.54,3.48,-.11,0,9,5,2,201,323],
 [9.08,3.24,-.057,.018,10,4,1.82,201,318],
 [9.52,3.25,.02,0,0,2,0,201,329],
 [10.11,3.32,.064,.013,-11,1,-3,201,327],
 [10.51,3.44,.04,.03,-8,-1,-3,201,328],
 [10.856,5.638,.034,.035,-.8,1,.7,201,385],
 [11.25,7.758,.046,.014,14,3,-4.7,201,437],
 [11.82,9.147,.197,-.031,23,4.4,-8.4,201,437]
])
const aluminio=front+studio+`
uniform float tom;
void main(){
 vec3 r=reflect(-normalize(V),normalize(N));
 vec3 c=reflection(r,.078);float brushed=(noise(local.xy*vec2(69.,1333.))-.5)*.05;
 float hi=pow(1.-abs(dot(normalize(V),normalize(N))),3.);
 vec3 a=vec3(.110,.147,.19)+.60*c+.088*hi+brushed;
 if(tom<.5)a=vec3(.028,.03,.043)+c*.095;
 if(tom>1.5)a*=.54;
 gl_FragColor=vec4(a,1.);
}`

const ondaVS='uniform vec4 onda,janela,alcance;uniform float t;\n'+geoVS.replace('local=position;',`

  vec3 deform=position;
  vec2 pt=vec2(position.x*201.+201.,437.-position.y*201.);
  vec2 delta=pt-onda.xy;
  float age=max(onda.z,0.),r=length(delta);
  float radius=mix(18.,582.,1.-pow(max(0.,1.-age/.735),1.45));
  vec2 fence=smoothstep(vec2(0.),vec2(23.),min(pt,vec2(402.,874.)-pt));
  float env=fence.x*fence.y*onda.w*smoothstep(.0,.036,age)*(1.-smoothstep(.13,.64,age))/(1.+.0011*radius);
  float crest=(r-radius)/(14.0+.06*radius);
  float back=(r-.74*radius-2.)/(10.+.044*radius);
  float z=env*(.082*exp(-crest*crest)+.029*exp(-back*back)-.0062*exp(-r*r/4200.-pow(abs((age-.061)/.07),2.)));
  if(t>7.27&&t<8.77){
    float q=max(0.,(t-7.795)*.69);
    vec2 p=pt-vec2(279.,329.);
    float radial=length(p);
    float radius2=18.+860.*q;
    float profile=(radial-radius2)/(16.+.045*radius2);
    float amplitude=fence.x*fence.y*smoothstep(0.,.033,q)*(1.-smoothstep(.068,.6,q));
    z+=amplitude*(.044*exp(-profile*profile)+.014*exp(-pow(abs((radial-radius2*.688)/(17.+.037*radius2)),2.)));
  }

  float lock=step(690.,onda.y)*(1.-smoothstep(36.,73.,abs(pt.y-748.)));
  lock=max(lock,(1.-step(50.,onda.x))*(1.-smoothstep(44.,89.,abs(pt.y-656.))));

  lock=max(lock,step(430.,onda.y)*(1.-smoothstep(52.,96.,abs(pt.y-274.))));
  if(abs(onda.x-154.)<.01&&abs(onda.y-412.)<.01){
    float label=abs(mod(pt.y-156.+50.5,101.)-50.5);
    float guard=1.-smoothstep(5.,22.,label);
    z*=1.-.42*guard;

    if(alcance.x>0.){
     vec2 fora=smoothstep(vec2(-8.),vec2(22.),abs(pt-janela.xy)-janela.zw);
     z*=max(fora.x,fora.y);
    }
  }
  z*=1.-.998*lock;
  deform.z+=z;
  deform.xy+=vec2(1.,-1.)*delta/max(r,1.)*.38*z;
  local=position;`).replace('modelMatrix*vec4(position','modelMatrix*vec4(deform')
const tela=front+beat+`
uniform sampler2D panel,live,mapaUI,artwork;
uniform vec4 alcance,janela;
${liquido}
uniform vec4 AOV;uniform float reduceMap; uniform vec4 square; uniform vec2 crop;
uniform float t;
void main(){
 vec3 realN=normalize(cross(dFdx(W),dFdy(W)));
 vec3 r=reflect(-normalize(V),realN);
 vec2 p=local.xy/vec2(2.,4.348)+.5;
 float q=rect(local.xy,vec2(1.,2.174),.277);
 if(q>0.)discard;
 vec3 l;
 vec2 point=toScreen(p);
 vec2 bend=refractTouch(point,l);
 vec3 arc=vec3(.0);
 if(t>7.27&&t<8.77){
  float q=max(0.,(t-7.795)*.69);
  vec2 p=point-vec2(279.,329.);
  float radial=length(p);
  vec2 dir=p/max(.01,radial);
  float radius2=18.+860.*q;
  float profile=(radial-radius2)/(16.+.045*radius2);
  float after=(radial-radius2*.688)/(17.+.037*radius2);
  float amplitude=sm(0.,.033,q)*(1.-sm(.068,.6,q));
  bend+=dir*(profile*ga(profile,1.)*10.4-after*ga(after,1.)*5.5)*amplitude;

  vec2 axis=normalize(vec2(-.728,-.57));
  float st=dot(dir,axis)+q*.825;
  vec3 hue=mix(vec3(.42,.92,1.),vec3(.24,.51,1.),sm(-1.0,-.65,st));
  hue=mix(hue,vec3(.852,.895,1.),sm(-.37,-.2,st));
  hue=mix(hue,vec3(.765,1.,.34),sm(.16,.32,st));
  hue=mix(hue,vec3(1.,.337,.677),sm(.51,.844,st));
  arc+=amplitude*((.18*ga(profile-.14,.64)+.074*ga(after,.92))*hue-.081*ga(profile+1.072,.884));
  arc+=vec3(.061,.131,.176)*amplitude*ga(profile-.36,.228);
  float radius=18.+564.*(1.-pow(max(.0,1.-onda.z/.735),1.45));
  float distanceToRing=length(point-onda.xy)-radius;
  arc+=vec3(.077,.19,.25)*ga(distanceToRing,4.+radius*.014)*sm(.0,.081,onda.z)*(1.-sm(.21,.54,onda.z));
 }
 if(t>7.27&&t<8.77){

  float labels=max(ga(point.y-151.,33.),ga(point.y-567.,20.));
  labels=max(labels,max(ga(point.y-652.,19.),ga(point.y-717.,19.)));
  bend=mix(bend,point,.845*labels);
 }
 if(abs(onda.x-154.)<.01&&abs(onda.y-412.)<.01){
   float label=abs(mod(point.y-157.+50.5,101.)-50.5);
   float guard=sm(25.,4.,label);
   bend=mix(bend,point,.68*guard);
   l*=.86-.23*guard;
 }
 vec3 c=texture2D(panel,clamp(onPanel(bend),.0001,.9999)).rgb;
 if(t<7.96){
  vec2 loc=vec2(bend.x-201.,322.-bend.y);
  vec2 pt=loc/vec2(340.,216.)+.5;
  if(rect(loc,vec2(170.,108.),14.)<0.){
    vec2 cell=floor(pt*vec2(72.,45.));
    float dt=t-joinAt(cell);
    if(dt>=0.){
      c=texture2D(artwork,pt).rgb;
      c+=vec3(.39,.89,1.)*ga(dt,.07)*(.88+.35*hash(cell));
    }
  }
 }
 c+=arc;
 if(reduceMap>.001){

   vec2 uv=gl_FragCoord.xy/AOV.xy;
   vec2 delta=(p-square.xy)*vec2(2.,4.348);
   float r=rect(delta,square.zw*.5,min(.268,min(square.z,square.w)*.47));
   float alpha=sm(.003,-.002,r);
   float k=AOV.z;
   vec2 loc=delta/vec2(crop.x,.5625*crop.x)+.5;
   vec2 warped=mix(uv,loc,k);
   vec3 pic=texture2D(live,clamp(warped,.001,.999)).rgb;
   float dEdge=max(abs(warped.x-.5),abs(warped.y-.5));
   vec3 air=mix(vec3(.905,.94,.99),vec3(.49,.696,.944),sm(.51,1.33,dEdge));
   pic=mix(pic,air,k*sm(.458,.596,dEdge));
   pic+=.46*ga(r+.011,.006)*k;
   c=mix(c,pic,alpha*reduceMap);
 }
 c+=.57*l+vec3(.28,.61,1.)*ga(r.x-.51*r.y-.31,.17)*sm(.064,.47,length(realN-normalize(N)))*.33;
 if(alcance.x>0.){

   float k=alcance.x,theta=alcance.z;
   vec2 v=(point-janela.xy)*vec2(1.,-1.);
   vec2 q=mat2(cos(theta),-sin(theta),sin(theta),cos(theta))*v;
   float sombra=rect(q-vec2(.37,-.64)*alcance.w,janela.zw,alcance.y);
   float borda=rect(q,janela.zw,alcance.y);
   float largura=4.+.51*alcance.w;
   c*=1.-k*(.30+.54*sm(1.4*largura,-largura,sombra));
   c+=k*vec3(.014,.095,.201)*ga(borda,3.1+.17*alcance.w);
 }

 float fres=ga(r.x-.48*r.y+.42,.14);
 float lin=sm(.32,.99,r.y-r.x);
 c+=vec3(.75,.88,1.)*(.054*fres+.036*lin+.13*ga(q+.002,.003))*(1.-sm(11.7,12.4,t));
 gl_FragColor=vec4(c,1.);
}`
const pixvs=lib+beat+`
 uniform mat4 src,dst;
 uniform float t,size;
 attribute vec2 cell;attribute float familia;
 varying vec4 pigment;varying vec3 norm; varying vec2 tile;
 void main(){
  vec2 p=(cell+.5)/vec2(72.,45.);
  float a=exitAt(cell),b=joinAt(cell);
  float k=clamp((t-a)/(b-a),0.,1.);
  float u=k*k*(3.-2.*k);float d=sin(k*3.14159265);
  vec3 A=(src*vec4((p.y-.5)*2.16,(.5-p.x)*3.422,.035,1.)).xyz;
  vec3 B=(dst*vec4((p.x-.5)*1.69154,(p.y-.5)*1.07463,0.,1.)).xyz;
  vec3 J=vec3(hash(cell),hash(cell.yx+17.),hash(cell+40.));
  vec3 D=vec3(hash(cell+familia*151.),hash(cell.yx-familia*4.),hash(cell+174.+familia*207.));
  float dust=step(.5,familia);
  float mass=mix(.41,1.84,D.x);
  float az=6.2831853*(p.y*.873+.17*p.x-.56*k);
  float wave=sin(az+1.71*k)+.31*cos(k*3.4+p.y*10.);
  float curl=sin(3.14159265*u);
  vec2 folded=vec2(cos(az),sin(az))*(.55+.64*J.z);
  float tail=ga(u-.48,.306);
  vec3 P=mix(A,B,u)+d*(J-.5)*vec3(.152,.116,.152)*(1.+.58*tail);
  P.y+=d*(.33*wave+.18*cos(k*5.-.8))*(1.-.41*u);
  P.yz+=.363*folded*curl;
  P.x+=.303*curl*folded.y;
  P.y=mix(P.y,B.y,d*.285); P.x+=.14*d*sin(p.y*5.+k*2.6);
  P.z+=d*(.32+.285*sin(p.x*4.+k*7.)+.27*tail);
  float drag=1.81/mass;
  vec3 eject=vec3((D.z-.5)*.643,(D.y-.5)*1.35,.33+D.x*.76);
  float pull=(1.-exp(-k*drag))/drag;
  P+=dust*(eject*pull+vec3(0.,-.419*k*k,0.))*sm(1.,.49,k);
  P+=dust*d*vec3(.064*sin(az+4.*k),.085*cos(az-8.*k),.134*sin(az));
  float roll=(.54+J.x*1.43+dust*D.y*1.8)*6.283*u;
  vec3 ax=normalize(J-.5+vec3(.002));
  vec3 a3=vec3(0.,-1.,0.),b3=vec3(1.,0.,0.);
  vec3 A1=(src*vec4(a3,0.)).xyz, A2=(src*vec4(b3,0.)).xyz;
  vec3 q=mix((src*vec4(position.y,-position.x,position.z,0.)).xyz,position,u);
  vec3 n=mix((src*vec4(normal.y,-normal.x,normal.z,0.)).xyz,normal,u);
  float sz=mix(.0468,.02325,u)*(.99+d*(J.x*.54-.448))*mix(1.,(.174+.224*D.z)*d,dust);
  float cs=cos(roll),sn=sin(roll);
  vec3 off=q*cs+cross(ax,q)*sn+ax*dot(ax,q)*(1.-cs);
  norm=normalize(n*cs+cross(ax,n)*sn+ax*dot(ax,n)*(1.-cs));tile=uv;
  vec4 eye=viewMatrix*vec4(P+off*sz,1.);
  gl_Position=projectionMatrix*eye;
  gl_PointSize=size*(.741+.814*J.y)*(.971-.31*u)*(1.+.129*tail)*7.3/(-eye.z);
  if(k<=0.||k>=1.)gl_Position=vec4(-2.,-2.,2.,1.);
  vec3 c=mix(vec3(.14,.69,1.),vec3(.31,.48,1.),p.x);
  c=mix(c,vec3(.35,.58,1.),sm(.44,.99,p.x+p.y*.2));
  float glint=ga(k-.31-.30*p.y,.072);
  pigment=vec4(mix(c,vec3(.88,.986,1.),pow(J.x,4.)+.38*glint+.39*D.z*dust),(.55+.395*J.x)*(.82+.106*wave+.203*glint));
 }`
const pixfs=lib+`varying vec4 pigment;varying vec3 norm; varying vec2 tile;
void main(){
 float l=dot(normalize(norm),normalize(vec3(-.42,.69,.64)));
 vec2 rim=min(tile,1.-tile);float e=sm(.106,.018,min(rim.x,rim.y));
 vec3 body=vec3(.025,.13,.44)+(.52+.42*l)*pigment.rgb*(.53+.52*pigment.a);
 body+=vec3(.45,.84,1.)*(.42*e+.49*pow(max(l,.0),15.));
 gl_FragColor=vec4(body,1.);
}`

const abreVS='uniform vec4 janela,alcance;\n'+geoVS.replace('local=position;',`
 vec2 s=sign(position.xy);
 vec2 base=s*(janela.zw-alcance.y);
 local=vec3(base+(position.xy-s*16.22)*(alcance.y/15.78),position.z);
 vec3 real=vec3(local.xy,(position.z-5.15)*alcance.x);
`).replace('modelMatrix*vec4(position','modelMatrix*vec4(real')
const abreFS=front+studio+`
 uniform sampler2D pintura;
 uniform vec4 janela,alcance;
 uniform float etapa;
 void main(){
  vec2 halfSize=janela.zw;
  float k=alcance.x;
  vec2 uv=vec2(.5)+local.xy/vec2(2.*halfSize.x,2.*halfSize.x*874./402.);
  vec3 f=texture2D(pintura,clamp(uv,.0001,.9999)).rgb;
  vec2 q=local.xy/halfSize;
  vec3 nr=normalize(cross(dFdx(W),dFdy(W)));
  vec3 spec=reflection(reflect(-normalize(V),nr),.058);
  float edge=rect(local.xy,halfSize,alcance.y);
  vec2 dir=normalize(q+vec2(.00001));
  float a=1.4-etapa*6.68;
  float spot=pow(max(0.,dot(dir,vec2(cos(a),sin(a)))),9.);
  float glint=ga(q.x-.41*q.y+1.82-etapa*3.69,.239);
  float metal=sm(4.79,2.56,local.z);
  vec3 side=vec3(.023,.059,.207)+spec*vec3(.36,.57,.75);
  side+=vec3(.09,.24,.308)*ga(local.z+2.33,1.84);
  vec3 tint=mix(vec3(.076,.38,1.),vec3(.27,.94,1.),sm(-.74,.76,q.y-.58*q.x));
  f+=k*(.046*spec+glint*vec3(.045,.103,.117))*(1.-f);
  f=mix(f,side,metal);
  float cut=ga(edge+1.14,.81)+.24*ga(edge+1.,3.2);
  f+=k*cut*(1.-metal)*(.54*tint+spot*vec3(.62,.91,1.));
  f+=k*tint*spot*.5*ga(edge,8.);
  gl_FragColor=vec4(f,1.);
 }`
function janelaDoApp(phone,view,u){
 const arte=document.createElement('canvas')
 arte.width=view.canvas.width;arte.height=view.canvas.height
 const c=arte.getContext('2d',{alpha:false})
 const pintura=new T.CanvasTexture(arte)
 pintura.generateMipmaps=false;pintura.minFilter=T.LinearFilter
 const janela=new T.Vector4(),alcance=new T.Vector4()
 u.janela={value:janela};u.alcance={value:alcance}
 const data=uniform({pintura,janela,alcance,etapa:0})
 const placa=objeto(phone,plano3d(64,64,15.78,10.3,2.06),shader(abreVS,abreFS,data))
 placa.visible=false;placa.frustumCulled=false
 placa.scale.set(1/201,4.348/874,1/201)
 view.relevo=(t,a,w)=>{
  placa.visible=t>13.737 && t<14.113
  alcance.x=0
  if(!placa.visible)return false
  c.drawImage(view.canvas,0,0);pintura.needsUpdate=true
  const k=soft(t,13.737,13.872)*(1.-ease(t,13.882,14.113))
  const h=w+(874-w)*a*soft(a,.062,.856)

  const diagonal=w*.0846+h*.0451
  const lean=k/Math.pow(1+Math.pow(diagonal/22.,4),.25)
  const z=-4.4*d*k
  const cx=153.5+47.5*a,cy=412+25*a-17*k
  const raio=Math.min(w*.257,15.78+40.22*a)
  const altitude=k*16.4+lean*diagonal
  janela.set(cx,cy,w*.5,h*.5)
  alcance.set(k,raio,z,altitude)
  data.etapa.value=soft(t,13.734,14.119)
  placa.rotation.set(5.17*d*lean,9.74*d*lean,z,'ZXY')
  placa.position.set((cx-201)/201,(437-cy)*4.348/874,.0018+altitude/201)
  return true
 }
}
export async function fazerTelefone(svg,prod,w,h){
 const view=await ui(svg),phone=new T.Group();prod.scene.add(phone)
 const alum=k=>shader(geoVS,aluminio,uniform({tom:k}))
 const metal=alum(1),graphite=alum(0),black=alum(2)
 objeto(phone,plano3d(2.154,4.517,.352,.222,.040),metal,0,0,-.130)
 objeto(phone,plano3d(2.113,4.477,.329,.086,.022),graphite,0,0,-.048)
 objeto(phone,plano3d(2.125,4.49,.342,.011,.004),black,0,0,-.064)
 for(let [s,y,r] of [[-1,1.36,.216],[-1,.76,.38],[-1,.25,.38],[1,.45,.62],[1,-1.18,.48]]){
   objeto(phone,plano3d(.046,r,.022,.113,.009),metal,s*1.079,y,-.136)
 }
 const u=uniform({onda:new T.Vector4(0,0,-1,0),lamina:new T.Vector4(0,0,1,0),aviso:null,AOV:new T.Vector4(w,h,0,0),reduceMap:0,mapaUI:null,crop:new T.Vector2(1,0),square:new T.Vector4(.5,.5,2,4.348),live:null,panel:view.texture,t:0,artwork:view.front,src:prod.cards[0].matrixWorld,dst:new T.Matrix4(),size:h/43})
 const panel=objeto(phone,new T.PlaneGeometry(2,4.348,176,376),shader(ondaVS,tela,u),0,0,.001)
 janelaDoApp(phone,view,u)

 const arrival=new T.Object3D();phone.add(arrival)
 arrival.position.set(0,(437-322)*4.348/874,.0023)
 const cells=[]
 for(let j=0;j<45;j++)for(let i=0;i<72;i++){
   if(Math.hypot(Math.max(0,Math.abs(i-35.5)-32.8),Math.max(0,Math.abs(j-22)-19.4))<=3.45)cells.push(i,j)
 }
 const geo=new T.InstancedBufferGeometry().copy(new T.BoxGeometry(.98,.98,.65))
 const family=[],blocks=[]
 for(let i=0;i<cells.length;i+=2)for(let q=0;q<4;q++){blocks.push(cells[i],cells[i+1]);family.push(q)}
 geo.setAttribute('cell',new T.InstancedBufferAttribute(new Float32Array(blocks),2));geo.instanceCount=blocks.length/2
 geo.setAttribute('familia',new T.InstancedBufferAttribute(new Float32Array(family),1))
 const flakes=new T.Mesh(geo,shader(pixvs,pixfs,u))
 prod.scene.add(flakes);flakes.frustumCulled=false
 function setup(t){
  view.relevo(0)
  u.onda.value.set(248.5,407,t-12.225,.56);u.reduceMap.value=0;phone.visible=t>5.19;flakes.visible=t>5.98&&t<7.99
  if(!phone.visible)return
  if(t>7.27&&t<8.77)u.onda.value.set(124.,321.,(t-7.27)*.536,.93)
  const [dist,x,y,ry,rx,rz,px,py]=caminho(t)
  u.t.value=t
  const dock=.70*impulso(t,7.336,.625)+.51*impulso(t,7.803,.535)+.16*gauss(t,7.408,.157)
  phone.rotation.set((rx-1.71*dock)*d,(ry+3.75*dock)*d,(rz-.87*dock)*d,'YXZ')
  phone.position.copy(V((px-201)/201,(437-py)*4.348/874,0).applyQuaternion(phone.quaternion)).multiplyScalar(-1).add(V(x,y,prod.cam.position.z-dist-.107*dock))
  phone.updateMatrixWorld(true);u.dst.value.copy(arrival.matrixWorld)
  arrival.visible=false
  if(!setup.init||t>8.35||((setup.init<2)!==(t<7.96))){view.draw(t);setup.init=t>=7.96?2:1}
  return panel
 }
 function lente(t){
   const k=view.icon(t),sx=(x,y)=>V((x-201)/201,(437-y)*4.348/874,.001).applyMatrix4(phone.matrixWorld).project(prod.cam)
   const a=sx(k.x,k.y),b=sx(k.x+k.r,k.y)
   return new T.Vector3(.5+.5*a.x,.5+.5*a.y,Math.abs(b.x-a.x)*w/h*.5)
 }
 return {setup,phone,view,lente,flakes,panel,arrival,uniforms:u}
}
